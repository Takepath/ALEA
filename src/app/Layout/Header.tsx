//import HelpButton from "../Component/HelpButton";
import SettingButton from "../Component/SettingButton";
import icon from "../../assets/imgs/header-icon.png"
import { NavLink } from "react-router-dom";

export default function Header() {
    return (
        <header className="inner d-flex justify-content-around">
            <img src={icon} alt="アイコン" width="48px" />
            <h1>
                <NavLink className="title" to="/">
                    ALEA
                </NavLink>
            </h1>
            <div>
                <div className="d-flex justify-content-between">
                    <SettingButton />
                    {/* <HelpButton /> */}
                </div>
            </div>
        </header>
    );
}
