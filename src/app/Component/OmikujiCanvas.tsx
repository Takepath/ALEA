import { useEffect, useRef } from "react";
import { drawOmikuji, OMIKUJI_H, OMIKUJI_W } from "../Util/omikujiDraw";

type Props = {
    isDrawing: boolean;
    result: string | null;
    onEnd: () => void;
};

const DRAW_MS = 2600;

export default function OmikujiCanvas({ isDrawing, result, onEnd }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawRef = useRef<(() => void) | null>(null);
    const progressRef = useRef(isDrawing ? 0 : 1);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        let active = true;
        const draw = () => {
            if (!active) return;
            const rect = canvas.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const width = Math.round(rect.width * dpr);
            const height = Math.round(rect.height * dpr);
            if (canvas.width !== width) canvas.width = width;
            if (canvas.height !== height) canvas.height = height;

            ctx.setTransform(width / OMIKUJI_W, 0, 0, height / OMIKUJI_H, 0, 0);
            drawOmikuji(ctx, progressRef.current, result);
        };

        drawRef.current = draw;
        const observer = new ResizeObserver(draw);
        observer.observe(canvas);
        draw();

        return () => {
            active = false;
            observer.disconnect();
            drawRef.current = null;
        };
    }, [result]);

    useEffect(() => {
        if (!isDrawing) {
            progressRef.current = 1;
            drawRef.current?.();
            return;
        }

        let frame = 0;
        const start = performance.now();
        progressRef.current = 0;

        const animate = (now: number) => {
            const progress = Math.min((now - start) / DRAW_MS, 1);
            progressRef.current = progress;
            drawRef.current?.();

            if (progress < 1) {
                frame = requestAnimationFrame(animate);
            } else {
                onEnd();
            }
        };

        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, [isDrawing, onEnd]);

    return <canvas ref={canvasRef} className="omikuji-canvas" aria-label="おみくじの箱と抽選結果" />;
}
