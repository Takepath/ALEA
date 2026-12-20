import { useEffect, useRef, useState } from "react";
import { useAtomValue } from "jotai";
import { itemsAtom, rouletteColorsAtom } from "../Store/SettingAtoms";
import { pickRandom } from "../Util/randomlogic";
import "./Roulette.css";

// Canvas用の文字省略
const trimText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number
): string => {
    if (ctx.measureText(text).width <= maxWidth) return text;

    let result = text;

    while (result.length > 0) {
        result = result.slice(0, -1);

        if (ctx.measureText(result + "…").width <= maxWidth) {
            return result + "…";
        }
    }

    return "…";
};

export default function Roulette() {
    const items = useAtomValue(itemsAtom).roulette;
    const colors = useAtomValue(rouletteColorsAtom);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawRef = useRef<(() => void) | null>(null);
    const animRef = useRef<number | null>(null);
    const rotationRef = useRef(0);

    const [rotation, setRotation] = useState(0);
    const [isSpinning, setIsSpinning] = useState(false);
    const [result, setResult] = useState<string | null>(null);

    // Canvas描画処理の登録
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let active = true;

        const draw = () => {
            if (!active) return;

            const size = canvas.clientWidth;
            if (size <= 0) return;

            const dpr = window.devicePixelRatio || 1;
            const pixelSize = Math.round(size * dpr);

            // サイズが変わった場合のみCanvasを再設定
            if (
                canvas.width !== pixelSize ||
                canvas.height !== pixelSize
            ) {
                canvas.width = pixelSize;
                canvas.height = pixelSize;
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, size, size);

            const cx = size / 2;
            const cy = size / 2;
            const radius = size / 2 - 20;

            // 項目がない場合
            if (items.length === 0) {
                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                ctx.fillStyle = "#cccccc";
                ctx.fill();

                ctx.fillStyle = "#555555";
                ctx.font = "16px sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("項目を登録してください", cx, cy);

                return;
            }

            const arc = (Math.PI * 2) / items.length;
            const rotation = rotationRef.current;

            // CSSからフォントを取得
            const fontFamily = getComputedStyle(canvas).fontFamily;
            const fontSize = Math.max(9, Math.min(18, 220 / items.length));

            items.forEach((item, i) => {
                const start = -Math.PI / 2 + rotation + i * arc;
                const end = start + arc;
                const mid = (start + end) / 2;

                // 扇形
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.arc(cx, cy, radius, start, end);
                ctx.closePath();

                ctx.fillStyle = colors[item.id] ?? `hsl(${(i * 360) / items.length}, 70%, 55%)`;
                ctx.fill();

                if (items.length > 1) {
                    ctx.strokeStyle = "#ffffff";
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }

                // 項目名
                const textRadius = radius * 0.58;
                const textX = cx + Math.cos(mid) * textRadius;
                const textY = cy + Math.sin(mid) * textRadius;

                const halfChord = Math.sqrt(
                    Math.max(0, radius * radius - (textY - cy) ** 2)
                );
                const maxWidth = items.length === 1
                    ? Math.max(24, halfChord * 2 - 24)
                    : Math.max(24, 2 * textRadius * Math.sin(arc / 2) * 0.8);

                ctx.save();

                ctx.font = `bold ${fontSize}px ${fontFamily}`;
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#ffffff";
                ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
                ctx.shadowBlur = 3;

                const label = trimText(ctx, item.name, maxWidth);

                // 文字は回転させず水平に表示
                ctx.fillText(label, textX, textY);

                ctx.restore();
            });

            // 中央円
            ctx.beginPath();
            ctx.arc(cx, cy, 12, 0, Math.PI * 2);
            ctx.fillStyle = "#ffffff";
            ctx.fill();

            ctx.strokeStyle = "#333333";
            ctx.lineWidth = 2;
            ctx.stroke();

            // 固定ポインター
            ctx.beginPath();
            ctx.moveTo(cx - 12, 4);
            ctx.lineTo(cx + 12, 4);
            ctx.lineTo(cx, 28);
            ctx.closePath();

            ctx.fillStyle = "#e53935";
            ctx.fill();

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.stroke();
        };

        drawRef.current = draw;

        const observer = new ResizeObserver(draw);
        observer.observe(canvas);

        // Webフォントの読み込み完了後にも再描画
        document.fonts.ready.then(() => {
            if (active) draw();
        });

        draw();

        return () => {
            active = false;
            observer.disconnect();
            drawRef.current = null;
        };
    }, [items, colors]);

    // 回転状態が変化したら再描画
    useEffect(() => {
        drawRef.current?.();
    }, [rotation]);

    // アニメーション終了時の後処理
    useEffect(() => {
        return () => {
            if (animRef.current !== null) {
                cancelAnimationFrame(animRef.current);
            }
        };
    }, []);

    // 抽選開始
    const onSpin = () => {
        if (isSpinning || items.length === 0) return;

        // Fisher-Yatesで当選項目を決定
        const selected = pickRandom(items);
        if (!selected) return;

        const index = items.findIndex((item) => item.id === selected.id);
        const arc = (Math.PI * 2) / items.length;

        // 当選項目の中央を上部ポインターに合わせる
        const target = -(index + 0.5) * arc;
        const current = rotationRef.current;
        const diff =
            ((target - current) % (Math.PI * 2) + Math.PI * 2) %
            (Math.PI * 2);
        const totalRotation = current + Math.PI * 2 * 6 + diff;
        const duration = 5000;
        const startTime = performance.now();

        setIsSpinning(true);
        setResult(null);

        const animate = (now: number) => {
            const elapsed = Math.min(
                (now - startTime) / duration,
                1
            );

            // Ease Out Cubic
            const ease = 1 - Math.pow(1 - elapsed, 3);
            const nextRotation =
                current + (totalRotation - current) * ease;

            rotationRef.current = nextRotation;
            setRotation(nextRotation);

            if (elapsed < 1) {
                animRef.current = requestAnimationFrame(animate);
            } else {
                rotationRef.current = totalRotation;
                setRotation(totalRotation);
                setResult(selected.name);
                setIsSpinning(false);
                animRef.current = null;
            }
        };

        animRef.current = requestAnimationFrame(animate);
    };

    return (
        <div className="roulette">
            <div className="roulette-layout">

                {/* ルーレット本体 */}
                <div className="roulette-board">
                    <canvas
                        ref={canvasRef}
                        className="roulette-canvas"
                        aria-label="ルーレット"
                    />
                </div>

                {/* 情報表示 */}
                <div className="roulette-info">
                    <h2>ルーレット</h2>

                    <p className="roulette-count">
                        登録項目数：{items.length}個
                    </p>

                    <div className="roulette-result" aria-live="polite">
                        <h3>抽選結果</h3>

                        {result !== null ? (<p>{result}</p>) : (
                            <p className="roulette-no-result">
                                {isSpinning
                                    ? "抽選中..."
                                    : "まだ抽選されていません"}
                            </p>
                        )}
                    </div>
                </div>

                {/* 抽選ボタン */}
                <div className="roulette-controls">
                    <button
                        type="button"
                        className="roulette-spin-btn"
                        onClick={onSpin}
                        disabled={isSpinning || items.length === 0}
                    >
                        {isSpinning ? "抽選中..." : "ルーレットを回す"}
                    </button>
                </div>
            </div>

            {items.length === 0 && (
                <p className="roulette-empty">
                    設定画面から抽選項目を登録してください。
                </p>
            )}
        </div>
    );
}
