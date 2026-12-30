import { useEffect, useState } from "react";
import { useAtom, useAtomValue } from "jotai";
import {
    itemsAtom,
    raceColorsAtom,
    raceStrategiesAtom,
    raceStrategies,
    type Item,
    type RaceStrategy,
} from "../Store/SettingAtoms";
import type { SettingProps } from "../Store/settingTypes";
import { randomInt } from "../Util/randomlogic";
import { getColorTextColor } from "../Util/color";
import DefaultSetting from "./DefaultSetting";

const racePalette = [
    "#ffffff",
    "#202039",
    "#f63833",
    "#2468ee",
    "#ffdc20",
    "#04af65",
    "#ff8721",
    "#ff73bf",
];

export default function RaceSetting(props: SettingProps) {
    const items = useAtomValue(itemsAtom).race;
    const [raceColors, setRaceColors] = useAtom(raceColorsAtom);
    const [raceStrategyById, setRaceStrategyById] = useAtom(raceStrategiesAtom);
    const [colorId, setColorId] = useState<string | null>(null);

    // 未設定の出走項目には、初回だけランダムな作戦を割り当てる。
    useEffect(() => {
        setRaceStrategyById((previous) => {
            let next = previous;

            for (const item of items) {
                if (next[item.id]) continue;
                if (next === previous) next = { ...previous };
                next[item.id] = raceStrategies[randomInt(raceStrategies.length)];
            }

            return next;
        });
    }, [items, setRaceStrategyById]);

    const setColor = (id: string, color: string) => {
        setRaceColors((previous) => ({ ...previous, [id]: color }));
    };

    const getColor = (id: string, index: number) => (
        raceColors[id] ?? racePalette[index % racePalette.length]
    );

    const renderItemControls = (item: Item, index: number) => {
        const color = getColor(item.id, index);

        return (
            <>
                <div className="roulette-color-control">
                    <button
                        type="button"
                        className="roulette-color-code"
                        style={{
                            backgroundColor: color,
                            color: getColorTextColor(color),
                        }}
                        aria-label={`騎手色 ${color} を変更`}
                        onClick={() =>
                            setColorId(colorId === item.id ? null : item.id)
                        }
                    >
                        {color.toUpperCase()}
                    </button>
                    {colorId === item.id && (
                        <div className="roulette-color-popover">
                            <label>
                                色を選択
                                <input
                                    type="color"
                                    value={color}
                                    onChange={(event) =>
                                        setColor(item.id, event.target.value)
                                    }
                                />
                            </label>
                            <input
                                aria-label="騎手色コード"
                                value={color.toUpperCase()}
                                maxLength={7}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    if (/^#[0-9a-f]{6}$/i.test(value)) {
                                        setColor(item.id, value);
                                    }
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setColorId(null)}
                            >
                                閉じる
                            </button>
                        </div>
                    )}
                </div>
                <div
                    className="race-strategy-control"
                    role="group"
                    aria-label={`${item.name}の作戦`}
                >
                    {raceStrategies.map((strategy: RaceStrategy) => (
                        <button
                            key={strategy}
                            type="button"
                            className={
                                raceStrategyById[item.id] === strategy
                                    ? "active"
                                    : ""
                            }
                            aria-pressed={raceStrategyById[item.id] === strategy}
                            onClick={() =>
                                setRaceStrategyById((previous) => ({
                                    ...previous,
                                    [item.id]: strategy,
                                }))
                            }
                        >
                            {strategy}
                        </button>
                    ))}
                </div>
            </>
        );
    };

    return <DefaultSetting {...props} renderItemControls={renderItemControls} />;
}
