import type { ReactNode } from "react";
import type { Item, LotteryType } from "./lotteryConfig";

export type UndoData = {
    target: LotteryType;
    items: Item[];
};

export type SettingProps = {
    activeTab: LotteryType;
    prevTab: LotteryType | null;
    undoData: UndoData | null;
    setUndoData: (data: UndoData | null) => void;
    renderItemControls?: (item: Item, index: number) => ReactNode;
};
