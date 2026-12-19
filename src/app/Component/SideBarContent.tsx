import { NavLink } from "react-router-dom";
import { lotteryTypes } from "../Store/lotteryConfig";
import "./SideBarContent.css";

export default function SideBarContent() {
    return (
        <div className="side-bar-content">
            <h1 className="side-bar-title">コンテンツ</h1>

            <ul>
                {lotteryTypes.map(({ id, label }) => (
                    <li key={id}>
                        <NavLink to={`/${id}`}>
                            {label}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </div>
    );
}