import "./MenuButton.css"
import menu from "../../assets/imgs/menu.png"

export default function MenuButton(){
    return (
        <img className="menu-btn" src={menu} alt="メニュー" />
    );
}