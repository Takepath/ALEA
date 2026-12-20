import { useEffect, useRef, useState } from "react";
import { useAtomValue } from "jotai";
import { itemsAtom, type Item } from "../Store/SettingAtoms";
import { getCapsuleImage } from "../Util/capsuleStorage";
import { pickRandom } from "../Util/randomlogic";
import VolumeControl from "../Component/VolumeControl";
import gotchaBack from "../../assets/imgs/gotcha_back.png";
import kuInUrl from "../../assets/music/キュイン.mp4";
import bellUrl from "../../assets/music/教会の鐘2.mp3";
import "./CapsuleToy.css";

type DrawPhase = "idle" | "spinning" | "sound" | "result";

const SPIN_DURATION_MS = 3_000;

const wait = (duration: number) =>
    new Promise<void>((resolve) => window.setTimeout(resolve, duration));

export default function CapsuleToy() {
    const items = useAtomValue(itemsAtom).capsuletoy;
    const [phase, setPhase] = useState<DrawPhase>("idle");
    const [result, setResult] = useState<Item | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [message, setMessage] = useState("");
    const [volume, setVolume] = useState(0.7);
    const [muted, setMuted] = useState(false);
    const requestId = useRef(0);
    const urVideoRef = useRef<HTMLVideoElement | null>(null);
    const pendingVideoStart = useRef<((video: HTMLVideoElement) => void) | null>(null);
    const spinSoundRef = useRef<HTMLAudioElement | null>(null);
    const resultImageRef = useRef<string | null>(null);

    useEffect(() => {
        return () => {
            requestId.current += 1;
            urVideoRef.current?.pause();
            spinSoundRef.current?.pause();
            spinSoundRef.current = null;
            pendingVideoStart.current = null;
            if (resultImageRef.current) {
                URL.revokeObjectURL(resultImageRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (spinSoundRef.current) {
            spinSoundRef.current.volume = muted ? 0 : volume;
        }
        if (urVideoRef.current) {
            urVideoRef.current.volume = muted ? 0 : volume;
            urVideoRef.current.muted = muted;
        }
    }, [muted, volume]);

    const playUrVideo = () => new Promise<void>((resolve, reject) => {
        const startVideo = (video: HTMLVideoElement) => {
            video.currentTime = 0;
            video.onended = () => resolve();
            video.onerror = () => reject(new Error("UR演出動画を再生できませんでした。"));
            void video.play().catch(reject);
        };

        if (urVideoRef.current) {
            startVideo(urVideoRef.current);
        } else {
            pendingVideoStart.current = startVideo;
        }
    });

    const onDraw = async () => {
        if (phase === "spinning" || phase === "sound") return;

        const selected = pickRandom(items);
        if (!selected) {
            setMessage("設定画面で抽選項目を登録してください。");
            return;
        }

        const currentRequest = requestId.current + 1;
        requestId.current = currentRequest;

        urVideoRef.current?.pause();
        spinSoundRef.current?.pause();
        spinSoundRef.current = null;
        pendingVideoStart.current = null;
        if (resultImageRef.current) {
            URL.revokeObjectURL(resultImageRef.current);
            resultImageRef.current = null;
        }

        setResult(null);
        setResultImage(null);
        setMessage("");
        setPhase("spinning");

        const spinSound = new Audio(bellUrl);
        spinSound.loop = true;
        spinSound.volume = muted ? 0 : volume;
        spinSoundRef.current = spinSound;
        void spinSound.play().catch(() => undefined);

        const imagePromise = getCapsuleImage(selected.id);
        await wait(SPIN_DURATION_MS);
        spinSound.pause();
        spinSound.currentTime = 0;
        if (spinSoundRef.current === spinSound) spinSoundRef.current = null;
        if (requestId.current !== currentRequest) return;

        let record;
        try {
            record = await imagePromise;
        } catch (error) {
            console.error("当選画像を読み込めませんでした", error);
            setResult(selected);
            setResultImage(null);
            setPhase("result");
            return;
        }

        if (!record) {
            setResult(selected);
            setResultImage(null);
            setPhase("result");
            return;
        }

        if (record.frame === "ur") {
            setPhase("sound");
            try {
                await playUrVideo();
            } catch (error) {
                console.error("UR演出動画を再生できませんでした", error);
            }
            if (requestId.current !== currentRequest) return;
        }

        const imageUrl = URL.createObjectURL(record.image);
        resultImageRef.current = imageUrl;
        setResult(selected);
        setResultImage(imageUrl);
        setPhase("result");
    };

    const isBusy = phase === "spinning" || phase === "sound";

    return (
        <main className="capsule-toy-page">
            <div className="capsule-toy-audio-row">
                <VolumeControl
                    volume={volume}
                    muted={muted}
                    onVolumeChange={setVolume}
                    onToggleMute={() => setMuted((value) => !value)}
                />
            </div>

            <div className="capsule-toy-stage" aria-live="polite">
                {phase === "result" && result && (
                    <p className="capsule-toy-result-text">{result.name}</p>
                )}

                {phase === "sound" ? (
                    <video
                        ref={(video) => {
                            urVideoRef.current = video;
                            if (video) {
                                video.volume = muted ? 0 : volume;
                                video.muted = muted;
                                pendingVideoStart.current?.(video);
                                pendingVideoStart.current = null;
                            }
                        }}
                        className="capsule-toy-ur-video"
                        src={kuInUrl}
                        playsInline
                        preload="auto"
                        aria-label="URガチャ演出動画"
                    />
                ) : phase === "result" && resultImage ? (
                    <img
                        className="capsule-toy-result"
                        src={resultImage}
                        alt={`${result?.name ?? "当選"}のガチャ画像`}
                    />
                ) : phase === "result" && result ? (
                    <div className="capsule-toy-placeholder-card">
                        {result.name}
                    </div>
                ) : (
                    <img
                        className={`capsule-toy-back ${phase === "spinning" ? "is-spinning" : ""}`}
                        src={gotchaBack}
                        alt={phase === "spinning" ? "ガチャ演出中" : "ガチャの裏面"}
                    />
                )}
            </div>

            <div className="capsule-toy-actions">
                <button
                    type="button"
                    className="capsule-toy-spin"
                    onClick={() => void onDraw()}
                    disabled={items.length === 0 || isBusy}
                >
                    {isBusy ? "抽選中..." : "ガチャを回す"}
                </button>

                {message && (
                    <p className="capsule-toy-message" role="status">
                        {message}
                    </p>
                )}
            </div>
        </main>
    );
}
