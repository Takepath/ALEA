import { useAtomValue, useSetAtom } from "jotai";
import close from "../../assets/imgs/panel_close.png";
import open from "../../assets/imgs/panel_open.png";
import { sbCollapsedAtom, toggleSbAtom, } from "../Store/layoutAtoms.ts";
import "./SideBarToggleButton.css";

export default function SideBarToggleButton() {
    // サイドバーの収納状態を取得
    const flg = useAtomValue(sbCollapsedAtom);
    // サイドバーの状態を切り替える関数を取得
    const toggleSidebar = useSetAtom(toggleSbAtom);

    return (
        <button
            type="button"
            className="bar-toggle"
            onClick={toggleSidebar}
            aria-label={flg ? "サイドバーを開く" : "サイドバーを閉じる"}
            title={flg ? "サイドバーを開く" : "サイドバーを閉じる"}
        >
            <img src={flg ? open : close} alt="" />
        </button>
    );
}
