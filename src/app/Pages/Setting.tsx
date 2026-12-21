import { useState } from "react";
import { useAtom } from "jotai";
import { themeAtom, type LotteryType } from "../Store/SettingAtoms";
import { commonItemSetting, lotteryTypes } from "../Store/lotteryConfig";
import type { UndoData } from "../Store/settingTypes";

import "./Setting.css";

export default function Setting() {
    const [theme, setTheme] = useAtom(themeAtom);

    // タブ管理
    const [activeTab, setActiveTab] = useState<LotteryType>(
        lotteryTypes[0].id,
    );
    const [prevTab, setPrevTab] = useState<LotteryType | null>(null);
    // コピー取り消し用
    const [undoData, setUndoData] = useState<UndoData | null>(null);
    // 専用設定の取得
    const activeConfig = lotteryTypes.find(({ id }) => id === activeTab);
    const CustomSetting = activeConfig && "setting" in activeConfig
        ? activeConfig.setting
        : commonItemSetting;
    // タブ切り替え
    const onTab = (id: LotteryType) => {
        if (id === activeTab) return;

        setPrevTab(activeTab);
        setActiveTab(id);
    };

    return (
        <div className="setting">
            <h2>設定</h2>
            {/* テーマ設定 */}
            <section className="setting-section">
                <h3>表示設定</h3>

                <div className="setting-theme">
                    <button
                        type="button"
                        aria-pressed={theme === "light"}
                        className={
                            theme === "light" ? "active" : ""
                        }
                        onClick={() => setTheme("light")}
                    >
                        ライトモード
                    </button>

                    <button
                        type="button"
                        aria-pressed={theme === "dark"}
                        className={
                            theme === "dark" ? "active" : ""
                        }
                        onClick={() => setTheme("dark")}
                    >
                        ダークモード
                    </button>
                </div>
            </section>

            {/* 抽選内容の設定 */}
            <section className="setting-section">
                <h3>抽選内容の設定</h3>
                {/* 抽選方式タブ */}
                <div
                    className="setting-tabs"
                    role="group"
                    aria-label="抽選方式"
                >
                    {lotteryTypes.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={activeTab === id}
                            className={
                                `setting-tab ${activeTab === id
                                    ? "active"
                                    : ""
                                }`
                            }
                            onClick={() => onTab(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* 設定コンポーネント切り替え */}
                <div className="setting-content">
                    <CustomSetting
                        key={activeTab}
                        activeTab={activeTab}
                        prevTab={prevTab}
                        undoData={undoData}
                        setUndoData={setUndoData}
                    />
                </div>
            </section>
        </div>
    );
}
