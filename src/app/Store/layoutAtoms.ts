import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { createSafeJSONStorage } from "./safeStorage";

const MIN = 10;
const MAX = 30;
const DEFAULT = 20;

// サイドバー幅
const storedSbRatioAtom = atomWithStorage<number>(
    "sidebarRatio",
    DEFAULT,
    createSafeJSONStorage((val) =>
        typeof val === "number" && Number.isFinite(val) ? val : DEFAULT,
    ),
);

export const sbRatioAtom = atom(
    (get) => {
        const ratio = get(storedSbRatioAtom);

        return Number.isFinite(ratio)
            ? Math.min(MAX, Math.max(MIN, ratio))
            : DEFAULT;
    },
    (_get, set, width: number) => {
        set(storedSbRatioAtom, Math.min(MAX, Math.max(MIN, width)));
    }
);

// サイドバー収納状態
export const sbCollapsedAtom = atomWithStorage<boolean>(
    "isSidebarCollapsed",
    false,
    createSafeJSONStorage((val) => typeof val === "boolean" ? val : false),
);

// サイドバー幅を初期値に戻す
export const resetSbRatioAtom = atom(
    null,
    (_get, set) => {
        set(sbRatioAtom, DEFAULT);
    }
);

// サイドバー開閉
export const toggleSbAtom = atom(
    null,
    (get, set) => {
        set(sbCollapsedAtom, !get(sbCollapsedAtom));
    }
);

// サイドバー幅を更新
export const setSbRatioAtom = atom(
    null,
    (_get, set, x: number, left: number, width: number) => {
        if (width === 0) return;
        const ratio = ((x - left) / width) * 100;
        set(sbRatioAtom, ratio);
    }
);
