import { NavLink } from "react-router-dom";

export default function Footer(){
    return(
        <footer className="d-flex justify-content-end">
            <NavLink to="/help" className="me-3">
                よくある質問
            </NavLink>
            <NavLink to="/contact" className="me-3">
                お問い合わせ
            </NavLink>
        </footer>
    );
}