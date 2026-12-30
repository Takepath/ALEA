import { lazy } from "react";

export const commonItemSetting = lazy(() => import("../Component/DefaultSetting"));

// 抽選方式のページと設定をまとめて管理する。
export const lotteryTypes = [
    {
        id: "roulette",
        label: "ルーレット",
        component: lazy(() => import("../Pages/Roulette")),
        setting: commonItemSetting,
        usesCommonItems: true,
    },
    {
        id: "bingo",
        label: "ビンゴ",
        component: lazy(() => import("../Pages/Bingo")),
        setting: lazy(() => import("../Component/BingoSetting")),
        usesCommonItems: false,
    },
    {
        id: "capsuletoy",
        label: "ガチャ",
        component: lazy(() => import("../Pages/CapsuleToy")),
        setting: lazy(() => import("../Component/CapsuleToySetting")),
        usesCommonItems: true,
    },
    {
        id: "race",
        label: "レース",
        component: lazy(() => import("../Pages/Race")),
        setting: lazy(() => import("../Component/RaceSetting")),
        usesCommonItems: true,
    },
    {
        id: "lottery",
        label: "おみくじ",
        component: lazy(() => import("../Pages/Lottery")),
        usesCommonItems: true,
    },
] as const;

// 抽選方式の型
export type LotteryType = typeof lotteryTypes[number]["id"];

// 抽選項目の型
export type Item = {
    id: string;
    name: string;
};

// 抽選データの型
export type LotteryItems = Record<LotteryType, Item[]>;

export const MAX_COMMON_ITEMS = 500;
export const MAX_ITEM_NAME_LENGTH = 100;

// 初期データ
export const initItems = lotteryTypes.reduce(
    (acc, { id }) => {
        acc[id] = [];
        return acc;
    },
    {} as LotteryItems
);

// ビンゴ設定
export const BINGO_MIN = 1;
export const BINGO_MAX = 500;
export const BINGO_DEFAULT = 50;

// ビンゴ設定値の検証
export const isBingoMax = (val: unknown): val is number => {
    return (
        typeof val === "number" &&
        Number.isInteger(val) &&
        val >= BINGO_MIN &&
        val <= BINGO_MAX
    );
};
