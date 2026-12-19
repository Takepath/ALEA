import { Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { lotteryTypes } from "../Store/lotteryConfig";
import Help from "../Pages/Help";
import Contact from "../Pages/Contact";
import Setting from "../Pages/Setting";

export default function Contents() {
    return (
        <div className="container">
            <Suspense fallback={<div>読み込み中...</div>}>
                <Routes>
                    <Route path="/" element={<Help />} />

                    {/* 抽選方式のルーティング */}
                    {lotteryTypes.map(
                        ({ id, component: Page }) => (
                            <Route
                                key={id}
                                path={`/${id}`}
                                element={<Page />}
                            />
                        )
                    )}

                    {/* 共通ページ */}
                    <Route path="/help" element={<Help />} />
                    <Route path="/setting" element={<Setting />} />
                    <Route path="/contact" element={<Contact />} />
                </Routes>
            </Suspense>
        </div>
    );
}
