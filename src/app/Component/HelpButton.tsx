import "./HelpButton.css"
import help from "../../assets/imgs/help.png"
import { NavLink } from "react-router-dom";

export default function SettingButton() {
    return (
        <NavLink to="/help">
            <div className="help-btn">
                <img src={help} alt="使い方" />
                使い方
            </div>
        </NavLink>
    );
}