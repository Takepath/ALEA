import { atomWithStorage } from "jotai/utils";
import { createSafeJSONStorage } from "./safeStorage";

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
        val.id.length > 0 &&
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
        const ids = new Set<string>();
        data[id] = [];

        if (!Array.isArray(items)) continue;

        for (const item of items) {
            if (!isItem(item)) continue;

            let normalizedItem = item;
            if (ids.has(item.id)) {
                let suffix = 1;
                let uniqueId = `${item.id}~${suffix}`;
                while (ids.has(uniqueId)) {
                    suffix += 1;
                    uniqueId = `${item.id}~${suffix}`;
                }
                normalizedItem = { ...item, id: uniqueId };
            }

            ids.add(normalizedItem.id);
            data[id].push(normalizedItem);
        }
    }

    return data;
};

// 共通設定用Storage
const itemsStorage = createSafeJSONStorage<LotteryItems>(
    (val) => normalizeItems(val),
);

// 共通抽選項目
export const itemsAtom = atomWithStorage<LotteryItems>(
    "lotteryItemsByType",
    initItems,
    itemsStorage,
    { getOnInit: true }
);

const normalizeStringRecord = (val: unknown): Record<string, string> => {
    if (typeof val !== "object" || val === null || Array.isArray(val)) return {};
    return Object.fromEntries(
        Object.entries(val).filter((entry): entry is [string, string] =>
            typeof entry[1] === "string",
        ),
    );
};

// テーマ
export const themeAtom = atomWithStorage<Theme>(
    "theme",
    "light",
    createSafeJSONStorage<Theme>((val, initialValue) =>
        val === "light" || val === "dark" ? val : initialValue,
    ),
    { getOnInit: true }
);

export const rouletteColorsAtom = atomWithStorage<Record<string, string>>(
    "rouletteColors",
    {},
    createSafeJSONStorage((val) => normalizeStringRecord(val)),
    { getOnInit: true }
);

export const raceColorsAtom = atomWithStorage<Record<string, string>>(
    "raceColors",
    {},
    createSafeJSONStorage((val) => normalizeStringRecord(val)),
    { getOnInit: true }
);

export const raceStrategies = ["逃げ", "先行", "差し", "追い込み"] as const;
export type RaceStrategy = typeof raceStrategies[number];

export const raceStrategiesAtom = atomWithStorage<Record<string, RaceStrategy>>(
    "raceStrategies",
    {},
    createSafeJSONStorage((val) => {
        const record = normalizeStringRecord(val);
        return Object.fromEntries(
            Object.entries(record).filter((entry): entry is [string, RaceStrategy] =>
                raceStrategies.some((strategy) => strategy === entry[1]),
            ),
        );
    }),
    { getOnInit: true },
);

// ビンゴ設定値の補完・検証
const normalizeBingo = (val: unknown): number => {
    return isBingoMax(val)
        ? val
        : BINGO_DEFAULT;
};

// ビンゴ専用Storage
// ビンゴの抽選番号上限
export const bingoMaxAtom = atomWithStorage<number>(
    "bingoMax",
    BINGO_DEFAULT,
    createSafeJSONStorage<number>((val) => normalizeBingo(val)),
    { getOnInit: true }
);
