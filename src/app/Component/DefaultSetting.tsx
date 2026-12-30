import { useState } from "react";
import { useAtom } from "jotai";
import {
    itemsAtom,
    rouletteColorsAtom,
    type Item,
    type LotteryType,
} from "../Store/SettingAtoms";
import {
    lotteryTypes,
    MAX_COMMON_ITEMS,
    MAX_ITEM_NAME_LENGTH,
} from "../Store/lotteryConfig";
import type { SettingProps } from "../Store/settingTypes";
import { getColorTextColor } from "../Util/color";

export default function DefaultSetting({
    activeTab,
    prevTab,
    undoData,
    setUndoData,
    renderItemControls,
}: SettingProps) {
    const [data, setData] = useAtom(itemsAtom);
    const [rouletteColors, setRouletteColors] = useAtom(rouletteColorsAtom);
    const [draft, setDraft] = useState("");
    const [editId, setEditId] = useState<string | null>(null);
    const [colorId, setColorId] = useState<string | null>(null);
    const items = data[activeTab];
    const prevLabel = lotteryTypes.find(({ id }) => id === prevTab)?.label;

    // 項目数に応じて初期色を均等に割り当てる。
    const toHex = (index: number) => {
        const hue = (index * 360) / Math.max(items.length, 1);
        const chroma = 0.7 * (1 - Math.abs(2 * 0.55 - 1));
        const x = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
        const m = 0.55 - chroma / 2;
        const rgb =
            hue < 60
                ? [chroma, x, 0]
                : hue < 120
                    ? [x, chroma, 0]
                    : hue < 180
                        ? [0, chroma, x]
                        : hue < 240
                            ? [0, x, chroma]
                            : hue < 300
                                ? [x, 0, chroma]
                                : [chroma, 0, x];

        return `#${rgb
            .map((value) =>
                Math.round((value + m) * 255)
                    .toString(16)
                    .padStart(2, "0"),
            )
            .join("")}`;
    };

    const setColor = (id: string, color: string) => {
        setRouletteColors((old) => ({ ...old, [id]: color }));
    };

    const getColor = (id: string, index: number) => {
        return rouletteColors[id] ?? toHex(index);
    };

    // コピー可能か判定
    const usesCommonItems = (id: LotteryType) =>
        lotteryTypes.find((type) => type.id === id)?.usesCommonItems ?? true;

    const canCopy =
        prevTab !== null &&
        prevTab !== activeTab &&
        usesCommonItems(prevTab) &&
        usesCommonItems(activeTab) &&
        data[prevTab].length <= MAX_COMMON_ITEMS;

    // 入力状態の初期化
    const clearDraft = () => {
        setDraft("");
        setEditId(null);
    };

    // 追加・編集
    const onSave = () => {
        const name = draft.trim();

        if (!name) return;
        const existingItem = items.find((item) => item.id === editId);
        const unchangedLegacyName = existingItem?.name === name;
        if (name.length > MAX_ITEM_NAME_LENGTH && !unchangedLegacyName) return;
        if (!editId && items.length >= MAX_COMMON_ITEMS) return;

        const itemId = editId ?? (() => {
            let id = crypto.randomUUID();
            while (items.some((value) => value.id === id)) {
                id = crypto.randomUUID();
            }
            return id;
        })();

        const item: Item = {
            id: itemId,
            name,
        };

        setData((old) => ({
            ...old,

            [activeTab]: editId
                ? old[activeTab].map((val) =>
                    val.id === editId ? item : val
                )
                : [...old[activeTab], item],
        }));

        clearDraft();
    };

    // 編集開始
    const onEdit = (item: Item) => {
        setEditId(item.id);
        setDraft(item.name);
    };

    // 削除
    const onDelete = (id: string) => {
        if (!window.confirm("この項目を削除しますか？")) {
            return;
        }

        setData((old) => ({
            ...old,

            [activeTab]: old[activeTab].filter(
                (item) => item.id !== id
            ),
        }));

        if (editId === id) {
            clearDraft();
        }
    };

    // 直前の共通設定をコピー
    const onCopy = () => {
        if (
            !canCopy ||
            prevTab === null ||
            data[prevTab].length > MAX_COMMON_ITEMS
        ) return;

        if (
            !window.confirm(
                `${prevLabel}の抽選項目で上書きしますか？`
            )
        ) {
            return;
        }

        // 上書き前のデータを保持
        setUndoData({
            target: activeTab,
            items: items.map((item) => ({ ...item })),
        });

        setData((old) => ({
            ...old,

            [activeTab]: old[prevTab].map(
                (item) => ({ ...item })
            ),
        }));

        clearDraft();
    };

    // コピー取り消し
    const onUndo = () => {
        if (!undoData) return;

        if (
            !window.confirm(
                "コピー前の抽選項目に戻しますか？"
            )
        ) {
            return;
        }

        setData((old) => ({
            ...old,

            [undoData.target]: undoData.items.map(
                (item) => ({ ...item })
            ),
        }));

        setUndoData(null);
        clearDraft();
    };

    return (
        <section className="default-setting">
            {/* コピー操作 */}
            <div className="setting-copy-controls">
                <button
                    type="button"
                    onClick={onCopy}
                    disabled={!canCopy}
                >
                    {canCopy
                        ? `${prevLabel}からコピー`
                        : "直前の設定からコピー"}
                </button>

                <button
                    type="button"
                    onClick={onUndo}
                    disabled={!undoData}
                >
                    コピーの取り消し
                </button>
            </div>

            {/* 項目追加・編集 */}
            <form
                className="setting-form"
                onSubmit={(e) => {
                    e.preventDefault();
                    onSave();
                }}
            >
                <input
                    type="text"
                    maxLength={MAX_ITEM_NAME_LENGTH}
                    value={draft}
                    placeholder="抽選項目を入力"
                    aria-label="抽選項目"
                    onChange={(e) =>
                        setDraft(e.target.value)
                    }
                />

                <button
                    type="submit"
                    disabled={
                        !draft.trim() ||
                        (!editId && items.length >= MAX_COMMON_ITEMS) ||
                        (draft.trim().length > MAX_ITEM_NAME_LENGTH &&
                            items.find((item) => item.id === editId)?.name !== draft.trim())
                    }
                >
                    {editId ? "変更" : "追加"}
                </button>

                {editId && (
                    <button
                        type="button"
                        onClick={clearDraft}
                    >
                        キャンセル
                    </button>
                )}
            </form>

            {/* 登録済み項目 */}
            <p>登録項目数：{items.length}個</p>
            {items.length >= MAX_COMMON_ITEMS && !editId && (
                <p role="status">共通項目は{MAX_COMMON_ITEMS}件まで登録できます。</p>
            )}

            <ul className="setting-list">
                {items.map((item, index) => (
                    <li
                        key={item.id}
                        className="setting-item"
                    >
                        <span>{item.name}</span>

                        <div className="setting-item-controls">
                            {activeTab === "roulette" && (
                                <div className="roulette-color-control">
                                    <button
                                        type="button"
                                        className="roulette-color-code"
                                        style={{
                                            backgroundColor: getColor(item.id, index),
                                            color: getColorTextColor(getColor(item.id, index)),
                                        }}
                                        aria-label={`ルーレット色 ${getColor(item.id, index)} を変更`}
                                        onClick={() =>
                                            setColorId(
                                                colorId === item.id ? null : item.id,
                                            )
                                        }
                                    >
                                        {getColor(item.id, index).toUpperCase()}
                                    </button>
                                    {colorId === item.id && (
                                        <div className="roulette-color-popover">
                                            <label>
                                                色を選択
                                                <input
                                                    type="color"
                                                    value={getColor(item.id, index)}
                                                    onChange={(event) =>
                                                        setColor(
                                                            item.id,
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            </label>
                                            <input
                                                aria-label="カラーコード"
                                                value={getColor(item.id, index).toUpperCase()}
                                                maxLength={7}
                                                onChange={(event) => {
                                                    const value = event.target.value;
                                                    if (/^#[0-9a-f]{6}$/i.test(value)) {
                                                        setColor(item.id, value);
                                                    }
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setColorId(null)}
                                            >
                                                閉じる
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                            {renderItemControls?.(item, index)}
                            <button
                                type="button"
                                onClick={() => onEdit(item)}
                            >
                                編集
                            </button>

                            <button
                                type="button"
                                onClick={() => onDelete(item.id)}
                            >
                                削除
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            {items.length === 0 && (
                <p>抽選項目が登録されていません。</p>
            )}
        </section>
    );
}
