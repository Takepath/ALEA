import { NavLink } from "react-router-dom";

export default function Footer(){
    return(
        <footer className="d-flex justify-content-end">
            <div className="me-5">
                ALEA v{__APP_VERSION__}
            </div>
            <NavLink to="/help" className="me-3">
                よくある質問
            </NavLink>
            <a href="mailto:alea.prj@gmail.com" className="me-3">
                お問い合わせ
            </a>
        </footer>
    );
}
