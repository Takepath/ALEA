import { useEffect, useRef } from "react";
import fireworksUrl from "../../assets/music/花火大会.mp3";
import "../Pages/Race.css";

type Props = {
    name: string;
    volume: number;
    muted: boolean;
    close: () => void;
};

const fireworks = [
    { start: 0, x: 0.2, y: 0.28, color: "#ffcf68" },
    { start: 0.5, x: 0.75, y: 0.23, color: "#ff5c6d" },
    { start: 1, x: 0.48, y: 0.4, color: "#70e8db" },
    { start: 1.5, x: 0.85, y: 0.48, color: "#f7a2ff" },
    { start: 2.1, x: 0.18, y: 0.18, color: "#ffcf68" },
    { start: 2.7, x: 0.66, y: 0.29, color: "#ff5c6d" },
    { start: 3.3, x: 0.38, y: 0.54, color: "#70e8db" },
    { start: 3.9, x: 0.78, y: 0.17, color: "#f7a2ff" },
];

export default function RaceWinner({ name, volume, muted, close }: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const soundRef = useRef<HTMLAudioElement | null>(null);

    // 花火の音量をレース画面の音量設定に合わせる。
    useEffect(() => {
        if (soundRef.current) {
            soundRef.current.volume = muted ? 0 : volume;
        }
    }, [muted, volume]);

    useEffect(() => {
        const dialog = dialogRef.current;
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!dialog || !canvas || !context) return;

        dialog.showModal();

        const sound = new Audio(fireworksUrl);
        sound.volume = 1;
        soundRef.current = sound;
        void sound.play().catch(() => undefined);

        // 花火の音声は3秒後に停止する。
        const soundTimeout = window.setTimeout(() => {
            sound.pause();
            sound.currentTime = 0;
        }, 3000);

        const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const startTime = performance.now();
        let frame = 0;

        const draw = (now: number) => {
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            const pixelWidth = Math.round(width * pixelRatio);
            const pixelHeight = Math.round(height * pixelRatio);

            if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
                canvas.width = pixelWidth;
                canvas.height = pixelHeight;
            }

            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            context.clearRect(0, 0, width, height);
            context.globalCompositeOperation = "lighter";

            const elapsed = reducedMotion ? 1.3 : (now - startTime) / 1000;
            for (const burst of fireworks) {
                const age = elapsed - burst.start;
                if (age < 0 || age > 2) continue;

                const x = burst.x * width;
                const y = burst.y * height;
                const radius = Math.min(width, height) * 0.2 * (0.45 + Math.min(age, 0.6));
                const glow = context.createRadialGradient(x, y, 0, x, y, radius);
                glow.addColorStop(0, "#fff9d5");
                glow.addColorStop(0.16, `${burst.color}aa`);
                glow.addColorStop(1, `${burst.color}00`);
                context.fillStyle = glow;
                context.fillRect(x - radius, y - radius, radius * 2, radius * 2);

                for (let i = 0; i < 90; i++) {
                    const angle = i * 2.399;
                    const distance = radius * Math.min(age / 0.45, 1.6) * (i % 3 === 0 ? 0.65 : 1);
                    context.globalAlpha = Math.max(0, 1 - age / 2);
                    context.fillStyle = i % 2 ? burst.color : "#fff2bd";
                    context.beginPath();
                    context.arc(
                        x + Math.cos(angle) * distance,
                        y + Math.sin(angle) * distance + age * age * 18,
                        2.1,
                        0,
                        Math.PI * 2,
                    );
                    context.fill();
                }
            }

            context.globalAlpha = 1;
            context.globalCompositeOperation = "source-over";
            if (!reducedMotion && elapsed < 6) {
                frame = requestAnimationFrame(draw);
            }
        };

        frame = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(soundTimeout);
            sound.pause();
            sound.currentTime = 0;
            soundRef.current = null;
            if (dialog.open) dialog.close();
        };
    }, []);

    return (
        <dialog className="race-winner" ref={dialogRef} onCancel={close}>
            <canvas ref={canvasRef} aria-hidden="true" />
            <div className="race-winner-card">
                <p>★  優  勝  ★</p>
                <h2>{name}</h2>
                <button type="button" onClick={close}>
                    着順を見る
                </button>
            </div>
        </dialog>
    );
}
