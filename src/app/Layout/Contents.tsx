import { createElement } from "react";
import { Route, Routes } from "react-router-dom";
import { lotteryTypes } from "../Store/lotteryConfig";
import Roulette from "../Pages/Roulette";
import Bingo from "../Pages/Bingo";
import CapsuleToy from "../Pages/CapsuleToy";
import Race from "../Pages/Race";
import Lottery from "../Pages/Lottery";
import Help from "../Pages/Help";
import Setting from "../Pages/Setting";

const pages = {
    roulette: Roulette,
    bingo: Bingo,
    capsuletoy: CapsuleToy,
    race: Race,
    lottery: Lottery,
};

export default function Contents() {
    return (
        <div className="container">
            <Routes>
                <Route path="/" element={<Help />} />
                {lotteryTypes.map(({ id }) => (
                    <Route
                        key={id}
                        path={`/${id}`}
                        element={createElement(pages[id])}
                    />
                ))}
                <Route path="/help" element={<Help />} />
                <Route path="/setting" element={<Setting />} />
            </Routes>
        </div>
    );
}
