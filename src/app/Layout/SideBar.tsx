import SideBarToggleButton from "../Component/SideBarToggleButton";
import SideBarContent from "../Component/SideBarContent";
import { sbCollapsedAtom } from "../Store/layoutAtoms";
import { useAtomValue } from "jotai";

export default function SideBar() {
    const flg = useAtomValue(sbCollapsedAtom);

    return (
        <div className={`side-bar ${flg ? "collapsed" : ""}`}>
            <SideBarToggleButton />
            {!flg && <SideBarContent />}
        </div>
    );
}