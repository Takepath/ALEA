import { useEffect, useRef, useState } from "react";
import { useAtomValue } from "jotai";
import DefaultSetting, { type UndoData } from "./DefaultSetting";
import { itemsAtom, type LotteryType } from "../Store/SettingAtoms";
import {
    CAPSULE_FRAMES,
    getCapsuleImages,
    saveCapsuleImage,
    type CapsuleFrame,
} from "../Util/capsuleStorage";
import frameN from "../../assets/imgs/gotcha_n.png";
import frameR from "../../assets/imgs/gotcha_r.png";
import frameSr from "../../assets/imgs/gotcha_sr.png";
import frameUr from "../../assets/imgs/gotcha_ur.png";
import "./CapsuleToySetting.css";

type Props = {
    activeTab: LotteryType;
    prevTab: LotteryType | null;
    undoData: UndoData | null;
    setUndoData: (data: UndoData | null) => void;
};

type DraftImage = {
    src: string;
    frame: CapsuleFrame;
    zoom: number;
    offsetX: number;
    offsetY: number;
};

type DragState = {
    itemId: string;
    pointerId: number;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    scale: number;
};

const FRAME_IMAGES: Record<CapsuleFrame, string> = {
    n: frameN,
    r: frameR,
    sr: frameSr,
    ur: frameUr,
};

const FRAME_LABELS: Record<CapsuleFrame, string> = {
    n: "N",
    r: "R",
    sr: "SR",
    ur: "UR",
};

const FRAME_WIDTH = 1029;
const FRAME_HEIGHT = 1528;

export default function CapsuleToySetting(props: Props) {
    const items = useAtomValue(itemsAtom).capsuletoy;
    const canvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});
    const objectUrls = useRef(new Set<string>());
    const dragRef = useRef<DragState | null>(null);
    const [drafts, setDrafts] = useState<Record<string, DraftImage>>({});
    const [savedImages, setSavedImages] = useState<Record<string, string>>({});
    const [savedFrames, setSavedFrames] = useState<Record<string, CapsuleFrame>>({});
    const [savingId, setSavingId] = useState<string | null>(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        let active = true;

        getCapsuleImages()
            .then((records) => {
                if (!active) return;

                const urls: Record<string, string> = {};
                const frames: Record<string, CapsuleFrame> = {};
                for (const record of records) {
                    const url = URL.createObjectURL(record.image);
                    objectUrls.current.add(url);
                    urls[record.itemId] = url;
                    frames[record.itemId] = record.frame;
                }
                setSavedImages(urls);
                setSavedFrames(frames);
            })
            .catch((error: unknown) => {
                console.error("ガチャ画像を読み込めませんでした", error);
                if (active) setMessage("保存済み画像を読み込めませんでした。");
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const currentUrls = objectUrls.current;
        return () => {
            currentUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, []);

    // 画像はフレームと同じ大きさで描き、フレーム自体は常に固定する。
    useEffect(() => {
        const deactivateDraws: Array<() => void> = [];

        for (const [itemId, draft] of Object.entries(drafts)) {
            const canvas = canvasRefs.current[itemId];
            const context = canvas?.getContext("2d");
            if (!canvas || !context) continue;

            canvas.width = FRAME_WIDTH;
            canvas.height = FRAME_HEIGHT;

            const image = new Image();
            const drawState = { active: true };
            deactivateDraws.push(() => {
                drawState.active = false;
            });
            image.src = draft.src;

            image.decode()
                .then(async () => {
                    if (!drawState.active) return;

                    const fitScale = Math.min(
                        FRAME_WIDTH / image.naturalWidth,
                        FRAME_HEIGHT / image.naturalHeight,
                    );
                    const width = image.naturalWidth * fitScale * draft.zoom;
                    const height = image.naturalHeight * fitScale * draft.zoom;

                    context.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
                    context.drawImage(
                        image,
                        (FRAME_WIDTH - width) / 2 + draft.offsetX,
                        (FRAME_HEIGHT - height) / 2 + draft.offsetY,
                        width,
                        height,
                    );

                    const frame = new Image();
                    frame.src = FRAME_IMAGES[draft.frame];
                    await frame.decode();
                    if (drawState.active) {
                        context.drawImage(frame, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
                    }
                })
                .catch(() => {
                    if (drawState.active) {
                        setMessage("画像をプレビューできませんでした。");
                    }
                });
        }

        // 設定を変更した後に、古い画像読み込み結果が描画されるのを防ぐ。
        return () => deactivateDraws.forEach((deactivate) => deactivate());
    }, [drafts]);

    const onUpload = (itemId: string, file?: File) => {
        if (!file) return;

        const src = URL.createObjectURL(file);
        objectUrls.current.add(src);
        setDrafts((previous) => ({
            ...previous,
            [itemId]: {
                src,
                frame: previous[itemId]?.frame ?? savedFrames[itemId] ?? "n",
                zoom: previous[itemId]?.zoom ?? 1,
                offsetX: previous[itemId]?.offsetX ?? 0,
                offsetY: previous[itemId]?.offsetY ?? 0,
            },
        }));
        setMessage("");
    };

    const updateDraft = (itemId: string, patch: Partial<DraftImage>) => {
        setDrafts((previous) => ({
            ...previous,
            [itemId]: { ...previous[itemId], ...patch },
        }));
    };

    const onSave = async (itemId: string) => {
        const draft = drafts[itemId];
        const canvas = canvasRefs.current[itemId];
        if (!draft || !canvas) return;

        setSavingId(itemId);
        setMessage("");

        try {
            const image = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob((blob) => {
                    if (blob) resolve(blob);
                    else reject(new Error("合成画像を作成できませんでした。"));
                }, "image/png");
            });

            await saveCapsuleImage(itemId, draft.frame, image);
            const savedUrl = URL.createObjectURL(image);
            objectUrls.current.add(savedUrl);
            setSavedImages((previous) => ({ ...previous, [itemId]: savedUrl }));
            setSavedFrames((previous) => ({ ...previous, [itemId]: draft.frame }));
            setDrafts((previous) => {
                const next = { ...previous };
                delete next[itemId];
                return next;
            });
            setMessage("合成画像を保存しました。");
        } catch (error) {
            console.error("ガチャ画像を保存できませんでした", error);
            setMessage("画像を保存できませんでした。もう一度お試しください。");
        } finally {
            setSavingId(null);
        }
    };

    return (
        <div className="capsule-setting">
            <DefaultSetting {...props} />

            <section className="capsule-image-settings">
                <h3>ガチャ画像の設定</h3>
                <p>抽選項目ごとに画像とフレームを設定し、合成画像を保存します。</p>

                {items.length === 0 ? (
                    <p>先に抽選項目を登録してください。</p>
                ) : (
                    <div className="capsule-image-list">
                        {items.map((item) => {
                            const draft = drafts[item.id];

                            return (
                                <article className="capsule-image-item" key={item.id}>
                                    <h4>{item.name}</h4>

                                    <div className="capsule-preview">
                                        {draft ? (
                                            <canvas
                                                ref={(canvas) => {
                                                    canvasRefs.current[item.id] = canvas;
                                                }}
                                                aria-label={`${item.name}の合成プレビュー`}
                                                onPointerDown={(event) => {
                                                    const bounds = event.currentTarget.getBoundingClientRect();
                                                    dragRef.current = {
                                                        itemId: item.id,
                                                        pointerId: event.pointerId,
                                                        startX: event.clientX,
                                                        startY: event.clientY,
                                                        offsetX: draft.offsetX,
                                                        offsetY: draft.offsetY,
                                                        scale: bounds.width / FRAME_WIDTH,
                                                    };
                                                    event.currentTarget.setPointerCapture(event.pointerId);
                                                }}
                                                onPointerMove={(event) => {
                                                    const drag = dragRef.current;
                                                    if (
                                                        !drag ||
                                                        drag.itemId !== item.id ||
                                                        drag.pointerId !== event.pointerId
                                                    ) {
                                                        return;
                                                    }

                                                    updateDraft(item.id, {
                                                        offsetX: drag.offsetX +
                                                            (event.clientX - drag.startX) / drag.scale,
                                                        offsetY: drag.offsetY +
                                                            (event.clientY - drag.startY) / drag.scale,
                                                    });
                                                }}
                                                onPointerUp={() => {
                                                    dragRef.current = null;
                                                }}
                                                onPointerCancel={() => {
                                                    dragRef.current = null;
                                                }}
                                            />
                                        ) : savedImages[item.id] ? (
                                            <img
                                                src={savedImages[item.id]}
                                                alt={`${item.name}の保存済みガチャ画像`}
                                            />
                                        ) : (
                                            <div className="capsule-preview-empty">
                                                画像未設定
                                            </div>
                                        )}
                                    </div>

                                    <label className="capsule-upload-label">
                                        画像を選択
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(event) => {
                                                onUpload(item.id, event.target.files?.[0]);
                                                event.target.value = "";
                                            }}
                                        />
                                    </label>

                                    {draft && (
                                        <div className="capsule-image-controls">
                                            <label>
                                                フレーム
                                                <select
                                                    value={draft.frame}
                                                    onChange={(event) =>
                                                        updateDraft(item.id, {
                                                            frame: event.target.value as CapsuleFrame,
                                                        })
                                                    }
                                                >
                                                    {CAPSULE_FRAMES.map((frame) => (
                                                        <option key={frame} value={frame}>
                                                            {FRAME_LABELS[frame]}
                                                        </option>
                                                    ))}
                                                </select>
                                            </label>

                                            <label>
                                                画像サイズ {Math.round(draft.zoom * 100)}%
                                                <input
                                                    type="range"
                                                    min="0.5"
                                                    max="2.5"
                                                    step="0.05"
                                                    value={draft.zoom}
                                                    onChange={(event) =>
                                                        updateDraft(item.id, {
                                                            zoom: Number(event.target.value),
                                                        })
                                                    }
                                                />
                                            </label>

                                            <button
                                                type="button"
                                                className="capsule-image-reset"
                                                onClick={() =>
                                                    updateDraft(item.id, {
                                                        offsetX: 0,
                                                        offsetY: 0,
                                                    })
                                                }
                                            >
                                                位置を中央に戻す
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => void onSave(item.id)}
                                                disabled={savingId === item.id}
                                            >
                                                {savingId === item.id
                                                    ? "保存中..."
                                                    : "合成画像を保存"}
                                            </button>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}

                {message && <p className="capsule-image-message" role="status">{message}</p>}
            </section>
        </div>
    );
}
