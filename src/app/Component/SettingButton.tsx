import "./SettingButton.css"
import settings from "../../assets/imgs/settings.png"
import { NavLink } from "react-router-dom";

export default function SettingButton(){
    return (
        <NavLink to="/setting">
            <img className="setting-btn" src={settings} alt="設定" />
        </NavLink>
    );
}