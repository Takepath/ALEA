import { useCallback, useState } from "react";
import { useAtomValue } from "jotai";
import OmikujiCanvas from "../Component/OmikujiCanvas";
import { itemsAtom } from "../Store/SettingAtoms";
import { pickRandom } from "../Util/randomlogic";
import "./Lottery.css";

export default function Lottery() {
    const items = useAtomValue(itemsAtom).lottery;
    const [result, setResult] = useState<string | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawId, setDrawId] = useState(0);

    const onDraw = () => {
        if (isDrawing || items.length === 0) return;

        const selected = pickRandom(items);
        if (!selected) return;

        setResult(null);
        setIsDrawing(true);
        setDrawId((id) => id + 1);
        setResult(selected.name);
    };

    const onEnd = useCallback(() => setIsDrawing(false), []);

    return (
        <section className="omikuji" aria-labelledby="omikuji-title">
            <header className="omikuji-heading">
                <h2 id="omikuji-title">おみくじ</h2>
            </header>

            <div className="omikuji-scene">
                <OmikujiCanvas
                    key={drawId}
                    isDrawing={isDrawing}
                    result={result}
                    onEnd={onEnd}
                />
            </div>

            <div className="omikuji-controls">
                <p className="omikuji-count">登録項目数：{items.length}個</p>
                <button
                    type="button"
                    className="omikuji-draw-button"
                    onClick={onDraw}
                    disabled={isDrawing || items.length === 0}
                >
                    {isDrawing ? "くじを引いています…" : result !== null ? "もう一度引く" : "くじを引く"}
                </button>
                {items.length === 0 && (
                    <p className="omikuji-empty">設定画面でおみくじの抽選項目を登録してください。</p>
                )}
            </div>
        </section>
    );
}
