import { atom } from "jotai";
import { bingoMaxAtom, type Item } from "./SettingAtoms";
import { shuffle } from "../Util/randomlogic";

type BingoData = {
    pool: Item[];
    history: Item[];
};

// ビンゴの抽選項目を自動生成
export const bingoItemsAtom = atom((get) => {
    const max = get(bingoMaxAtom);

    return Array.from(
        { length: max },
        (_, i): Item => ({
            id: String(i + 1),
            name: String(i + 1),
        })
    );
});

// 抽選状態
export const bingoAtom = atom<BingoData | null>(null);

// 抽選初期化
export const initBingoAtom = atom(
    null,
    (get, set) => {
        set(bingoAtom, {
            pool: shuffle(get(bingoItemsAtom)),
            history: [],
        });
    }
);

// 抽選
export const drawBingoAtom = atom(
    null,
    (get, set): Item | null => {
        let data = get(bingoAtom);

        // 初回抽選時に初期化
        if (!data) {
            data = {
                pool: shuffle(get(bingoItemsAtom)),
                history: [],
            };
        }

        if (data.pool.length === 0) return null;
        const [selected, ...pool] = data.pool;
        set(bingoAtom, {
            pool,
            history: [...data.history, selected],
        });

        return selected;
    }
);

// リセット
export const resetBingoAtom = atom(
    null,
    (_get, set) => { set(bingoAtom, null) }
);
