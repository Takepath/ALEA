import { useEffect, useRef, useState } from "react";
import { useAtom, useAtomValue } from "jotai";
import {
    itemsAtom,
    raceColorsAtom,
    raceStrategiesAtom,
    raceStrategies,
    type Item,
    type RaceStrategy,
} from "../Store/SettingAtoms";
import RaceWinner from "../Component/RaceWinner";
import VolumeControl from "../Component/VolumeControl";
import { createRaceScene } from "../Util/raceScene";
import { randomInt, shuffle } from "../Util/randomlogic";
import fanfareUrl from "../../assets/music/ファンファーレ.mp3";
import startUrl from "../../assets/music/競馬のレーススタート.mp3";
import runningUrl from "../../assets/music/馬が走る1.mp3";
import "./Race.css";

// 到着時間とSEの重なり幅はここで調整する。
const RACE_DURATION_MIN_MS = 13_500;
const RACE_DURATION_MAX_MS = 15_000;
const STRATEGY_PHASE_END_MS = 11_000;
const START_SOUND_OVERLAP_MS = 1_000;
const DEFAULT_RIDER_COLORS = [
    "#ffffff",
    "#202039",
    "#f63833",
    "#2468ee",
    "#ffdc20",
    "#04af65",
    "#ff8721",
    "#ff73bf",
];

const STRATEGY_PACE_VARIATION: Record<RaceStrategy, number> = {
    "逃げ": 0.45,
    "先行": 0.2,
    "差し": -0.2,
    "追い込み": -0.45,
};

// 基礎速度を保ち、11秒地点で差が自然に収束する波形を加える。
const getPaceProgress = (
    elapsed: number,
    finishTime: number,
    strategy: RaceStrategy,
) => {
    const baseProgress = Math.min(elapsed / finishTime, 1);
    if (elapsed >= STRATEGY_PHASE_END_MS) return baseProgress;

    const phaseProgress = elapsed / STRATEGY_PHASE_END_MS;
    const progressAtPhaseEnd = STRATEGY_PHASE_END_MS / finishTime;
    const smoothPaceWave =
        16 *
        phaseProgress ** 2 *
        (1 - phaseProgress) ** 2 *
        (1 - 2 * phaseProgress);
    const strategyOffset =
        progressAtPhaseEnd * STRATEGY_PACE_VARIATION[strategy] * smoothPaceWave;

    return Math.max(0, Math.min(1, baseProgress + strategyOffset));
};
type RaceAudio = {
    fanfare: HTMLAudioElement;
    start: HTMLAudioElement;
    running: HTMLAudioElement;
};

export default function Race() {
    const items = useAtomValue(itemsAtom).race;
    const riderColors = useAtomValue(raceColorsAtom);
    const [raceStrategyById, setRaceStrategyById] = useAtom(raceStrategiesAtom);

    const hostRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<Awaited<ReturnType<typeof createRaceScene>> | null>(null);
    const frameRef = useRef<number | null>(null);
    const audioRef = useRef<RaceAudio | null>(null);
    const runningRef = useRef(false);
    const skipFanfareRef = useRef<(() => void) | null>(null);

    const [order, setOrder] = useState<Item[]>([]);
    const [running, setRunning] = useState(false);
    const [starting, setStarting] = useState(false);
    const [finished, setFinished] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [showWinner, setShowWinner] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const [volume, setVolume] = useState(0.7);
    const [muted, setMuted] = useState(false);

    // レース用の音声を作成し、このページを離れるときに停止する。
    useEffect(() => {
        const fanfare = new Audio(fanfareUrl);
        const start = new Audio(startUrl);
        const runningSound = new Audio(runningUrl);
        runningSound.loop = true;
        audioRef.current = { fanfare, start, running: runningSound };

        return () => {
            [fanfare, start, runningSound].forEach((audio) => {
                audio.pause();
                audio.currentTime = 0;
            });
            audioRef.current = null;
        };
    }, []);

    // 音量とミュート状態をすべてのレース音声へ反映する。
    useEffect(() => {
        if (!audioRef.current) return;

        Object.values(audioRef.current).forEach((audio) => {
            audio.volume = muted ? 0 : volume;
        });
    }, [muted, volume]);

    // Pixiを初期化し、この画面が有効な場合だけCanvasを取り付ける。
    useEffect(() => {
        let cancelled = false;
        const host = hostRef.current;
        if (!host || items.length === 0) return;

        const colors = items.slice(0, 8).map((item, index) => (
            riderColors[item.id] ?? DEFAULT_RIDER_COLORS[index % DEFAULT_RIDER_COLORS.length]
        ));

        createRaceScene(Math.min(items.length, 8), colors)
            .then((scene) => {
                if (cancelled || !host.isConnected) {
                    scene.destroy();
                    return;
                }

                sceneRef.current = scene;
                host.replaceChildren(scene.canvas);
                scene.render(items.slice(0, 8).map(() => 0), 2);
                setLoaded(true);
            })
            .catch((error: unknown) => {
                console.error("レース画面を初期化できませんでした", error);
            });

        return () => {
            cancelled = true;
            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = null;
            }
            sceneRef.current?.destroy();
            sceneRef.current = null;
        };
    }, [items, riderColors]);

    // ファンファーレの後、レース開始音と走行音を再生する。
    const onStart = () => {
        const entrants = items.slice(0, 8);
        const sounds = audioRef.current;

        if (
            running || 
            starting || 
            entrants.length === 0 || 
            !sceneRef.current || 
            !sounds
        ) return;

        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
            frameRef.current = null;
        }

        // ファンファーレを再生する前に、映像をスタート地点へ戻す。
        sceneRef.current.render(entrants.map(() => 0), 2);

        const result = shuffle(entrants);
        const rankById = new Map(result.map((item, index) => [item.id, index]));
        const finishTimes = entrants.map((item) => {
            const rank = rankById.get(item.id) ?? 0;
            const rankProgress = rank / Math.max(entrants.length - 1, 1);

            return (
                RACE_DURATION_MIN_MS +
                rankProgress * (RACE_DURATION_MAX_MS - RACE_DURATION_MIN_MS)
            );
        });
        const strategies = entrants.map((item) => {
            return raceStrategyById[item.id] ??
                raceStrategies[randomInt(raceStrategies.length)];
        });

        // 古い保存データに作戦がない場合も、今回選ばれた値を保存する。
        setRaceStrategyById((previous) => ({
            ...previous,
            ...Object.fromEntries(
                entrants.map((item, index) => [
                    item.id,
                    previous[item.id] ?? strategies[index],
                ]),
            ),
        }));

        setOrder(result);
        setFinished(false);
        setShowWinner(false);
        setStarting(true);
        setElapsed(0);

        Object.values(sounds).forEach((audio) => {
            audio.pause();
            audio.currentTime = 0;
        });
        sounds.start.ontimeupdate = null;
        sounds.start.onended = null;

        const beginRace = () => {
            skipFanfareRef.current = null;
            setStarting(false);
            setRunning(true);
            runningRef.current = true;

            let runningSoundStarted = false;
            const startRunningSound = () => {
                if (runningSoundStarted || !runningRef.current) return;

                runningSoundStarted = true;
                sounds.running.currentTime = 0;
                void sounds.running.play().catch(() => undefined);
            };

            // レーススタート音の残り1秒で走行音を重ねて再生する。
            sounds.start.ontimeupdate = () => {
                const remainingSeconds =
                    sounds.start.duration - sounds.start.currentTime;
                if (
                    Number.isFinite(remainingSeconds) &&
                    remainingSeconds <= START_SOUND_OVERLAP_MS / 1_000
                ) {
                    startRunningSound();
                }
            };
            sounds.start.onended = startRunningSound;
            void sounds.start.play().catch(() => undefined);

            const raceStart = performance.now();
            const tick = (now: number) => {
                const time = Math.min(
                    now - raceStart,
                    RACE_DURATION_MAX_MS,
                );
                setElapsed(time);

                const progress = finishTimes.map((finishTime, index) => (
                    getPaceProgress(time, finishTime, strategies[index])
                ));
                sceneRef.current?.render(progress, Math.floor(time / 75));

                if (time < RACE_DURATION_MAX_MS) {
                    frameRef.current = requestAnimationFrame(tick);
                    return;
                }

                frameRef.current = null;
                runningRef.current = false;
                sounds.running.pause();
                setRunning(false);
                setFinished(true);
                setShowWinner(true);
            };

            frameRef.current = requestAnimationFrame(tick);
        };

        skipFanfareRef.current = () => {
            sounds.fanfare.onended = null;
            sounds.fanfare.pause();
            sounds.fanfare.currentTime = 0;
            beginRace();
        };
        sounds.fanfare.onended = beginRace;
        void sounds.fanfare.play().catch(beginRace);
    };

    const entrants = order.length > 0 ? order : items.slice(0, 8);
    const visibleItems = finished ? order : items.slice(0, 8);

    return (
        <section className="race-page">
            <header className="race-heading">
                <div className="race-heading-info">
                    <h2>ALEA記念</h2>
                    <p>芝 2,500m / 抽選レース</p>
                </div>

                <div className="race-controls">
                    <VolumeControl
                        volume={volume}
                        muted={muted}
                        onVolumeChange={setVolume}
                        onToggleMute={() => setMuted((value) => !value)}
                    />

                    <button
                        className="race-start"
                        type="button"
                        onClick={starting ? () => skipFanfareRef.current?.() : onStart}
                        disabled={running || items.length === 0 || !loaded}
                    >
                        {starting
                            ? "スキップ"
                            : running
                                ? "レース中…"
                                : finished
                                    ? "再抽選してスタート"
                                    : "▶ レース開始"}
                    </button>
                </div>
            </header>

            <div className="race-status" aria-live="polite">
                {items.length === 0
                    ? "設定画面で出走項目を登録してください。"
                    : running
                        ? `${elapsed >= 8000 ? "最終直線" : "レース中"}　${(elapsed / 1000).toFixed(1)}秒`
                        : finished
                            ? `🏆 1着　${entrants[0]?.name}`
                            : `${Math.min(items.length, 8)}頭　スタート待機中`}
            </div>

            <div className="race-screen" ref={hostRef} />

            <h3>{finished ? "確定着順" : "出走表"}</h3>
            <ol className="race-entries">
                {visibleItems.map((item, index) => (
                    <li key={item.id}>
                        {finished && <span className="race-place">{index + 1}着</span>}
                        <span className="race-entry-name">{item.name}</span>
                        {finished && index === 0 && <strong aria-label="優勝">🏆</strong>}
                    </li>
                ))}
            </ol>

            {items.length > 8 && (
                <p className="race-note">先頭8項目が出走します。</p>
            )}

            {showWinner && order[0] && (
                <RaceWinner
                    name={order[0].name}
                    volume={volume}
                    muted={muted}
                    close={() => setShowWinner(false)}
                />
            )}
        </section>
    );
}
