
type Point = {
    x: number;
    y: number;
};

type DrawData = {
    angle: number;
    phase: number;
    label: string | null;
};

export const BINGO_W = 640;
export const BINGO_H = 390;

const TAU = Math.PI * 2;
const SIDES = 8;
// 回転箱の半径
const FRONT_R = 105;
const BACK_R = 90;

// 奥側の縮小率
const DEPTH_SCALE = BACK_R / FRONT_R;

// 回転箱の中心座標
const front: Point = { x: 365, y: 165 };
const back: Point = { x: 245, y: 140 };

// 排出口の初期角度
const HOLE_ANGLE = Math.PI - 0.25;

// 受け皿の球の停止位置
const tray: Point = { x: 155, y: 306 };

// 多角形
const polygon = (
    ctx: CanvasRenderingContext2D,
    points: Point[],
    fill: string,
    stroke?: string,
    width = 1
) => {
    ctx.beginPath();

    points.forEach(({ x, y }, i) => {
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();
    }
};

// 円
const circle = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    fill: string,
    stroke?: string
) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();

    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
};

// 八角形の頂点を生成
const vertices = (
    center: Point,
    angle: number,
    radius: number
): Point[] => {
    return Array.from({ length: SIDES }, (_, i) => {
        const rad =
            angle +
            HOLE_ANGLE -
            Math.PI / SIDES +
            (i * TAU) / SIDES;

        return {
            x: center.x + Math.cos(rad) * radius,
            y: center.y + Math.sin(rad) * radius,
        };
    });
};

// 土台
const drawBase = (ctx: CanvasRenderingContext2D) => {
    polygon(
        ctx,
        [
            { x: 55, y: 315 },
            { x: 510, y: 205 },
            { x: 560, y: 240 },
            { x: 135, y: 350 },
        ],
        "#d5a14f",
        "#98652c",
        2
    );

    polygon(
        ctx,
        [
            { x: 135, y: 350 },
            { x: 560, y: 240 },
            { x: 560, y: 255 },
            { x: 135, y: 365 },
        ],
        "#a06a29"
    );

    polygon(
        ctx,
        [
            { x: 55, y: 315 },
            { x: 135, y: 350 },
            { x: 135, y: 365 },
            { x: 55, y: 330 },
        ],
        "#b58035"
    );
};

// 受け皿
const drawTray = (ctx: CanvasRenderingContext2D) => {
    polygon(
        ctx,
        [
            { x: 75, y: 312 },
            { x: 175, y: 287 },
            { x: 245, y: 317 },
            { x: 145, y: 342 },
        ],
        "#e1e9ec",
        "#a4b5bf",
        3
    );

    polygon(
        ctx,
        [
            { x: 95, y: 312 },
            { x: 175, y: 292 },
            { x: 225, y: 314 },
            { x: 145, y: 334 },
        ],
        "#a8bbc4"
    );
};

// 支柱
const drawStand = (
    ctx: CanvasRenderingContext2D,
    center: Point,
    scale = 1,
    showRight = true
) => {
    ctx.save();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#59636c";
    ctx.lineWidth = 15 * scale;

    ctx.beginPath();

    // 左脚
    ctx.moveTo(
        center.x - 40 * scale,
        center.y + 155 * scale
    );

    ctx.lineTo(center.x, center.y);

    // 右脚
    if (showRight) {
        ctx.lineTo(
            center.x + 45 * scale,
            center.y + 155 * scale
        );
    }
    ctx.stroke();
    ctx.restore();
};

// 回転箱と排出口
const drawDrum = (
    ctx: CanvasRenderingContext2D,
    angle: number
): Point => {
    const fv = vertices(front, angle, FRONT_R);
    const bv = vertices(back, angle, BACK_R);

    // 排出口の位置
    const hole: Point = {
        x: 0,
        y: 0,
    };

    const colors = [
        "#bc873c",
        "#e2b564",
        "#c58d40",
        "#e6bb70",
    ];

    // 奥側の面
    polygon(ctx, bv, "#a87534", "#88602c", 2);

    // 側面
    for (let i = 0; i < SIDES; i++) {
        const j = (i + 1) % SIDES;

        // 側面の中心方向
        const nx =
            (fv[i].x + fv[j].x) / 2 - front.x;

        const ny =
            (fv[i].y + fv[j].y) / 2 - front.y;

        // 遠近感を含めた側面の表示判定
        const visible =
            nx * (back.x - front.x) +
            ny * (back.y - front.y) >
            FRONT_R *
            (FRONT_R - BACK_R) *
            Math.cos(Math.PI / SIDES) ** 2;

        if (!visible) continue;

        polygon(
            ctx,
            [bv[i], bv[j], fv[j], fv[i]],
            colors[i % colors.length],
            "#98652c",
            2
        );

        // 排出口は特定の側面に固定
        if (i === 0) {
            hole.x =
                (bv[i].x + bv[j].x +
                    fv[i].x + fv[j].x) / 4;

            hole.y =
                (bv[i].y + bv[j].y +
                    fv[i].y + fv[j].y) / 4;

            ctx.save();
            ctx.translate(hole.x, hole.y);

            // 側面に合わせた簡易遠近表現
            ctx.scale(0.85, 1);

            circle(ctx, 0, 0, 14, "#71665a");
            circle(ctx, 0, 0, 8, "#292725");

            ctx.restore();
        }
    }

    // 手前側の面
    ctx.save();

    polygon(
        ctx,
        fv,
        "#e2b66c",
        "#966b33",
        6
    );

    // 八角形の内部に木目を描画
    ctx.clip();
    ctx.translate(front.x, front.y);
    ctx.rotate(angle);

    for (let x = -150; x < 150; x += 42) {
        ctx.fillStyle = "#c48e44";
        ctx.fillRect(x, -150, 7, 300);

        ctx.fillStyle = "#efc780";
        ctx.fillRect(x + 8, -150, 10, 300);
    }

    ctx.restore();

    // 外周
    ctx.beginPath();

    fv.forEach(({ x, y }, i) => {
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.closePath();
    ctx.strokeStyle = "#966b33";
    ctx.lineWidth = 5;
    ctx.stroke();

    return hole;
};

// ハンドル
const drawHandle = (
    ctx: CanvasRenderingContext2D,
    angle: number
) => {
    const rad = angle - Math.PI / 4;
    const x = front.x + Math.cos(rad) * 75;
    const y = front.y + Math.sin(rad) * 75;
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#9baeb8";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(front.x, front.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    circle(ctx, front.x, front.y, 12, "#889ba5");
    ctx.strokeStyle = "#79442b";
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 35, y - 5);
    ctx.stroke();
    ctx.restore();
};

// 抽選球
const drawBall = (
    ctx: CanvasRenderingContext2D,
    hole: Point,
    phase: number,
    label: string
) => {
    const t = Math.min(phase, 1);

    // 球の移動座標
    const x = hole.x + (tray.x - hole.x) * t;
    const y =
        hole.y +
        (tray.y - hole.y) * t * t -
        12 * Math.sin(Math.PI * t);

    const radius = 19;

    // 球の立体感
    const grad = ctx.createRadialGradient(
        x - 6,
        y - 7,
        2,
        x,
        y,
        radius
    );

    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.4, "#ffe68a");
    grad.addColorStop(1, "#d99b18");

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = "#b78218";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 球に表示する文字
    const chars = Array.from(label);
    const text =
        chars.length > 3
            ? chars.slice(0, 2).join("") + "…"
            : label;

    ctx.fillStyle = "#47321c";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(text, x, y, 30);
};

// 全体描画
export const drawBingo = (
    ctx: CanvasRenderingContext2D,
    { angle, phase, label }: DrawData
) => {
    ctx.clearRect(0, 0, BINGO_W, BINGO_H);

    drawBase(ctx);

    // 奥側の支柱（右脚を非表示）
    drawStand(ctx, back, DEPTH_SCALE, false);

    // 回転箱
    const hole = drawDrum(ctx, angle);

    // 手前側の支柱（両脚を表示）
    drawStand(ctx, front);

    drawHandle(ctx, angle);
    drawTray(ctx);

    if (phase > 0 && label !== null) {
        drawBall(ctx, hole, phase, label);
    }
};