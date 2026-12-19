import { lazy } from "react";

// 抽選方式の共通定義
export const lotteryTypes = [
    {
        id: "roulette",
        label: "ルーレット",
        component: lazy(() => import("../Pages/Roulette")),
    },
    {
        id: "bingo",
        label: "ビンゴ",
        component: lazy(() => import("../Pages/Bingo")),
        setting: lazy(() => import("../Component/BingoSetting")),
    },
    {
        id: "capsuletoy",
        label: "ガチャ",
        component: lazy(() => import("../Pages/CapsuleToy")),
    },
    {
        id: "race",
        label: "レース",
        component: lazy(() => import("../Pages/Race")),
    },
    {
        id: "lottery",
        label: "おみくじ",
        component: lazy(() => import("../Pages/Lottery")),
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

// 初期データ
export const initItems = lotteryTypes.reduce(
    (acc, { id }) => {
        acc[id] = [];
        return acc;
    },
    {} as LotteryItems
);

// 専用設定の取得
export const getSetting = (id: LotteryType) => {
    const config = lotteryTypes.find((item) => item.id === id);

    return config && "setting" in config
        ? config.setting
        : null;
};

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