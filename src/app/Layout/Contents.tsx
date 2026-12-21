import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { lotteryTypes } from "../Store/lotteryConfig";

const Help = lazy(() => import("../Pages/Help"));
const Setting = lazy(() => import("../Pages/Setting"));

export default function Contents() {
    return (
        <div className="container">
            <Suspense fallback={<div role="status">読み込み中...</div>}>
                <Routes>
                    <Route path="/" element={<Help />} />
                    {lotteryTypes.map(({ id, component: Page }) => (
                        <Route
                            key={id}
                            path={`/${id}`}
                            element={<Page />}
                        />
                    ))}
                    <Route path="/help" element={<Help />} />
                    <Route path="/setting" element={<Setting />} />
                </Routes>
            </Suspense>
        </div>
    );
}
