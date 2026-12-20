import {
    atomWithStorage,
    createJSONStorage,
} from "jotai/utils";

import {
    lotteryTypes,
    initItems,
    BINGO_DEFAULT,
    isBingoMax,
    type Item,
    type LotteryItems,
} from "./lotteryConfig";

export type {
    LotteryType,
    LotteryItems,
    Item,
} from "./lotteryConfig";

// テーマ
export type Theme = "light" | "dark";

// 抽選項目の型チェック
const isItem = (val: unknown): val is Item => {
    if (typeof val !== "object" || val === null) return false;

    return (
        "id" in val &&
        typeof val.id === "string" &&
        "name" in val &&
        typeof val.name === "string"
    );
};

// 保存データの補完・検証
const normalizeItems = (val: unknown): LotteryItems => {
    const data: LotteryItems = { ...initItems };
    if (typeof val !== "object" || val === null) return data;
    const saved = val as Record<string, unknown>;

    for (const { id } of lotteryTypes) {
        const items = saved[id];

        data[id] = Array.isArray(items)
            ? items.filter(isItem)
            : [];
    }

    return data;
};

// 共通設定用Storage
const storage = createJSONStorage<LotteryItems>(() => localStorage);

const itemsStorage: typeof storage = {
    ...storage,
    getItem: (key, init) => {
        return normalizeItems(
            storage.getItem(key, init)
        );
    },

    subscribe: (key, callback, init) => {
        return storage.subscribe?.(
            key,
            (val) => callback(normalizeItems(val)),
            init
        ) ?? (() => { });
    },
};

// 共通抽選項目
export const itemsAtom = atomWithStorage<LotteryItems>(
    "lotteryItemsByType",
    initItems,
    itemsStorage,
    { getOnInit: true }
);

// テーマ
export const themeAtom = atomWithStorage<Theme>(
    "theme",
    "light",
    undefined,
    { getOnInit: true }
);

export const rouletteColorsAtom = atomWithStorage<Record<string, string>>(
    "rouletteColors",
    {},
    undefined,
    { getOnInit: true }
);

export const raceColorsAtom = atomWithStorage<Record<string, string>>(
    "raceColors",
    {},
    undefined,
    { getOnInit: true }
);

export const raceStrategies = ["逃げ", "先行", "差し", "追い込み"] as const;
export type RaceStrategy = typeof raceStrategies[number];

export const raceStrategiesAtom = atomWithStorage<Record<string, RaceStrategy>>(
    "raceStrategies",
    {},
    undefined,
    { getOnInit: true },
);

// ビンゴ設定値の補完・検証
const normalizeBingo = (val: unknown): number => {
    return isBingoMax(val)
        ? val
        : BINGO_DEFAULT;
};

// ビンゴ専用Storage
const bingoStorage = createJSONStorage<number>(
    () => localStorage
);

const bingoMaxStorage: typeof bingoStorage = {
    ...bingoStorage,

    getItem: (key, init) => {
        return normalizeBingo(
            bingoStorage.getItem(key, init)
        );
    },

    subscribe: (key, callback, init) => {
        return bingoStorage.subscribe?.(
            key,
            (val) => callback(normalizeBingo(val)),
            init
        ) ?? (() => { });
    },
};

// ビンゴの抽選番号上限
export const bingoMaxAtom = atomWithStorage<number>(
    "bingoMax",
    BINGO_DEFAULT,
    bingoMaxStorage,
    { getOnInit: true }
);
