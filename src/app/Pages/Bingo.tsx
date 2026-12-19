import { useCallback, useState } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import BingoCanvas from "../Component/BingoCanvas";
import {
    bingoAtom,
    bingoItemsAtom,
    drawBingoAtom,
    resetBingoAtom,
} from "../Store/BingoAtoms";
import type { Item } from "../Store/SettingAtoms";
import "./Bingo.css";

export default function Bingo() {
    const items = useAtomValue(bingoItemsAtom);
    const data = useAtomValue(bingoAtom);

    const draw = useSetAtom(drawBingoAtom);
    const reset = useSetAtom(resetBingoAtom);

    const [selected, setSelected] = useState<Item | null>(null);
    const [isSpinning, setIsSpinning] = useState(false);

    // Canvasの再生成用
    const [drawId, setDrawId] = useState(0);

    const history = data?.history ?? [];
    const remaining = data?.pool.length ?? items.length;

    const shownHistory = isSpinning
        ? history.slice(0, -1)
        : history;

    const result = shownHistory[shownHistory.length - 1] ?? null;

    const total = remaining + history.length;

    // 抽選開始
    const onDraw = () => {
        if (isSpinning || remaining === 0) return;

        const item = draw();

        if (!item) return;

        setSelected(item);
        setIsSpinning(true);
        setDrawId((old) => old + 1);
    };

    // 演出終了
    const onEnd = useCallback(() => {
        setIsSpinning(false);
    }, []);

    // リセット
    const onReset = () => {
        if (isSpinning) return;

        if (
            history.length > 0 &&
            !window.confirm("抽選履歴をリセットしますか？")
        ) {
            return;
        }

        reset();
        setSelected(null);
        setDrawId((old) => old + 1);
    };

    return (
        <div className="bingo">
            <div className="bingo-layout">

                {/* タイトル */}
                <div className="bingo-heading">
                    <h2>ビンゴ</h2>

                    <p>登録項目数：{total}個</p>

                    <p>
                        残り項目数：
                        {remaining + (isSpinning ? 1 : 0)}個
                    </p>
                </div>

                {/* 抽選器 */}
                <div className="bingo-board">
                    <BingoCanvas
                        key={drawId}
                        label={selected?.name ?? null}
                        onEnd={onEnd}
                    />
                </div>

                {/* 操作ボタン */}
                <div className="bingo-controls">
                    <button
                        type="button"
                        className="bingo-draw-btn"
                        onClick={onDraw}
                        disabled={
                            isSpinning || remaining === 0
                        }
                    >
                        {isSpinning
                            ? "抽選中..."
                            : "抽選器を回す"}
                    </button>

                    <button
                        type="button"
                        className="bingo-reset-btn"
                        onClick={onReset}
                        disabled={
                            isSpinning || history.length === 0
                        }
                    >
                        リセット
                    </button>
                </div>

                {/* 抽選結果 */}
                <div className="bingo-result" aria-live="polite">
                    <h3>抽選結果</h3>

                    <p className="bingo-result-name">
                        {isSpinning
                            ? "抽選中..."
                            : result?.name ?? "未抽選"}
                    </p>

                    {!isSpinning &&
                        total > 0 &&
                        remaining === 0 && (
                            <p>すべての抽選が終了しました。</p>
                        )}
                </div>

                {/* 抽選履歴 */}
                <section className="bingo-history">
                    <h3>
                        抽選履歴（{shownHistory.length}個）
                    </h3>

                    {shownHistory.length === 0 ? (
                        <p>まだ抽選されていません。</p>
                    ) : (
                        <ul className="bingo-history-list">
                            {shownHistory.map((item) => (
                                <li key={item.id}>
                                    {item.name}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            {total === 0 && (
                <p className="bingo-empty">
                    設定画面から抽選項目を登録してください。
                </p>
            )}
        </div>
    );
}
