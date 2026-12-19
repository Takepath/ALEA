
import { useEffect, useRef } from "react";
import {
    drawBingo,
    BINGO_W,
    BINGO_H,
} from "../Util/bingoDraw";
import "./BingoCanvas.css";

type Props = {
    label: string | null;
    onEnd: () => void;
};

const TAU = Math.PI * 2;

// 回転時間
const SPIN_MS = 4000;

// 排出時間
const EJECT_MS = 800;

// 回転数
const TURNS = 5;

export default function BingoCanvas({
    label,
    onEnd,
}: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animRef = useRef<number | null>(null);

    const angleRef = useRef(0);
    const phaseRef = useRef(0);
    const labelRef = useRef<string | null>(null);

    const drawRef = useRef<(() => void) | null>(null);

    // Canvas初期化
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const draw = () => {
            drawBingo(ctx, {
                angle: angleRef.current,
                phase: phaseRef.current,
                label: labelRef.current,
            });
        };

        const resize = () => {
            const rect = canvas.getBoundingClientRect();

            if (rect.width <= 0 || rect.height <= 0) {
                return;
            }

            const dpr = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            const w = Math.round(rect.width * dpr);
            const h = Math.round(rect.height * dpr);

            if (canvas.width !== w) {
                canvas.width = w;
            }

            if (canvas.height !== h) {
                canvas.height = h;
            }

            ctx.setTransform(
                w / BINGO_W,
                0,
                0,
                h / BINGO_H,
                0,
                0
            );

            draw();
        };

        drawRef.current = draw;

        const observer = new ResizeObserver(resize);

        observer.observe(canvas);
        resize();

        return () => {
            observer.disconnect();
            drawRef.current = null;
        };
    }, []);

    // 抽選アニメーション
    useEffect(() => {
        if (label === null) {
            angleRef.current = 0;
            phaseRef.current = 0;
            labelRef.current = null;

            drawRef.current?.();
            return;
        }

        labelRef.current = label;
        angleRef.current = 0;
        phaseRef.current = 0;

        const start = performance.now();

        const animate = (now: number) => {
            const elapsed = now - start;

            if (elapsed < SPIN_MS) {
                const t = elapsed / SPIN_MS;

                // 加速・減速
                const ease =
                    t < 0.5
                        ? 2 * t * t
                        : 1 - Math.pow(-2 * t + 2, 2) / 2;

                angleRef.current = TAU * TURNS * ease;
                phaseRef.current = 0;
            } else {
                // 排出口を初期位置で停止
                angleRef.current = 0;

                phaseRef.current = Math.min(
                    (elapsed - SPIN_MS) / EJECT_MS,
                    1
                );
            }

            drawRef.current?.();

            if (elapsed < SPIN_MS + EJECT_MS) {
                animRef.current =
                    requestAnimationFrame(animate);
            } else {
                animRef.current = null;
                onEnd();
            }
        };

        animRef.current = requestAnimationFrame(animate);

        return () => {
            if (animRef.current !== null) {
                cancelAnimationFrame(animRef.current);
                animRef.current = null;
            }
        };
    }, [label, onEnd]);

    return (
        <canvas
            ref={canvasRef}
            className="bingo-canvas"
            aria-label="ビンゴ抽選器"
        />
    );
}
