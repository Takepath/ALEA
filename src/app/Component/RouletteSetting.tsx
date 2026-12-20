import DefaultSetting, { type UndoData } from "./DefaultSetting";
import type { LotteryType } from "../Store/SettingAtoms";

type Props = {
    activeTab: LotteryType;
    prevTab: LotteryType | null;
    undoData: UndoData | null;
    setUndoData: (data: UndoData | null) => void;
};

export default function RouletteSetting(props: Props) {
    return <DefaultSetting {...props} />;
}
