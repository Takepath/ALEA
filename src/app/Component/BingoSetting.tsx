import { useState } from "react";
import { useAtom } from "jotai";
import { bingoMaxAtom } from "../Store/SettingAtoms";
import type { SettingProps } from "../Store/settingTypes";
import {
    BINGO_MIN,
    BINGO_MAX,
    BINGO_DEFAULT,
    isBingoMax,
} from "../Store/lotteryConfig";
import "./BingoSetting.css";

export default function BingoSetting(_props: SettingProps) {
    const [max, setMax] = useAtom(bingoMaxAtom);
    const [draft, setDraft] = useState<string | null>(null);
    const val = draft ?? String(max);
    const num = Number(val);

    // 入力値の検証
    const isValid =
        /^\d+$/.test(val) &&
        isBingoMax(num);

    // 数値以外の入力を制限
    const onChange = (val: string) => {
        if (!/^\d{0,3}$/.test(val)) return;

        setDraft(val);
    };

    // 保存
    const onSave = () => {
        if (!isValid) return;

        setMax(num);
        setDraft(null);
    };

    // 初期値に戻す
    const onReset = () => {
        setDraft(String(BINGO_DEFAULT));
    };

    return (
        <section className="bingo-setting">
            <h4>ビンゴ設定</h4>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    onSave();
                }}
            >
                <label htmlFor="bingo-max">
                    抽選番号の上限
                </label>

                <div className="bingo-setting-input">
                    <input
                        id="bingo-max"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={3}
                        value={val}
                        aria-invalid={!isValid}
                        aria-describedby="bingo-range"
                        onChange={(e) =>
                            onChange(e.target.value)
                        }
                    />

                    <span>個</span>
                </div>

                <p id="bingo-range" className="bingo-setting-desc">
                    {BINGO_MIN}～{BINGO_MAX}の整数を
                    入力してください。
                </p>

                {isValid ? (
                    <div className="bingo-setting-range">
                        抽選範囲：1 ～ {num}
                    </div>
                ) : (
                    <p className="bingo-setting-error">
                        有効な数値を入力してください。
                    </p>
                )}

                <div className="bingo-setting-controls">
                    <button
                        type="submit"
                        disabled={!isValid || num === max}
                    >
                        保存
                    </button>

                    <button
                        type="button"
                        onClick={onReset}
                    >
                        初期値に戻す
                    </button>
                </div>

                <p className="bingo-setting-desc">
                    現在の設定値：{max}
                </p>

                <p className="bingo-setting-desc">
                    設定変更は次回の抽選初期化時に反映されます。
                </p>
            </form>
        </section>
    );
}
