export const OMIKUJI_W = 600;
export const OMIKUJI_H = 430;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const easeOut = (value: number) => 1 - (1 - value) ** 3;

const polygon = (
    ctx: CanvasRenderingContext2D,
    points: Array<[number, number]>,
    fill: string,
    stroke = "#76503a",
) => {
    ctx.beginPath();
    points.forEach(([x, y], index) => index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.stroke();
};

const drawBox = (ctx: CanvasRenderingContext2D, progress: number) => {
    const flipProgress = easeOut(clamp01(progress / 0.62));
    const angle = flipProgress * Math.PI * 2;
    const flipScale = Math.cos(angle);
    const shake = progress < 0.58
        ? Math.sin(progress * Math.PI * 34) * (1 - progress / 0.58) * 6
        : 0;

    ctx.save();
    ctx.translate(300 + shake, 260);
    ctx.scale(1, Math.max(0.1, Math.abs(flipScale)) * (flipScale < 0 ? -1 : 1));
    ctx.translate(-300, -260);

    // 六角柱の左右の側面
    polygon(ctx, [[160, 151], [205, 165], [205, 365], [160, 344]], "#b69060");
    polygon(ctx, [[395, 165], [440, 151], [440, 344], [395, 365]], "#a98253");

    // 正面
    polygon(ctx, [[205, 165], [395, 165], [395, 365], [205, 365]], "#dfbd82");

    // 木目
    ctx.strokeStyle = "rgba(129, 89, 48, 0.18)";
    ctx.lineWidth = 3;
    for (const x of [222, 378]) {
        ctx.beginPath();
        ctx.moveTo(x, 176);
        ctx.lineTo(x, 354);
        ctx.stroke();
    }

    // 六角柱の上下の縁
    polygon(ctx, [[160, 151], [205, 165], [395, 165], [440, 151], [432, 166], [395, 179], [205, 179], [168, 166]], "#c9473e", "#8d4035");
    polygon(ctx, [[205, 351], [395, 351], [432, 337], [440, 344], [395, 365], [205, 365], [160, 344], [168, 337]], "#c9473e", "#8d4035");

    // 六角形の上面
    polygon(ctx, [[160, 151], [205, 91], [395, 91], [440, 151], [395, 169], [205, 169]], "#f0d59c");
    ctx.beginPath();
    ctx.ellipse(300, 132, 17, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#563d32";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(300, 130, 10, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#241e1a";
    ctx.fill();

    ctx.fillStyle = "#57352b";
    ctx.font = "bold 27px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("おみくじ", 300, 267);
    ctx.restore();
};

const drawStick = (ctx: CanvasRenderingContext2D, progress: number) => {
    const amount = easeOut(clamp01((progress - 0.61) / 0.31));
    if (amount <= 0) return;

    const holeX = 300;
    const holeY = 130;
    const tipY = holeY - 88 * amount;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, OMIKUJI_W, holeY + 2);
    ctx.clip();
    ctx.lineCap = "round";
    ctx.lineWidth = 17;
    ctx.strokeStyle = "#76503a";
    ctx.beginPath();
    ctx.moveTo(holeX, holeY + 4);
    ctx.lineTo(holeX + 7, tipY);
    ctx.stroke();
    ctx.lineWidth = 11;
    ctx.strokeStyle = "#e6c488";
    ctx.beginPath();
    ctx.moveTo(holeX, holeY + 2);
    ctx.lineTo(holeX + 7, tipY + 2);
    ctx.stroke();
    ctx.restore();
};

const drawResult = (ctx: CanvasRenderingContext2D, result: string) => {
    const x = 216;
    const y = 184;
    const width = 168;
    const height = 162;

    ctx.save();
    ctx.fillStyle = "#fffdf6";
    ctx.fillRect(x, y, width, height);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#c9473e";
    ctx.strokeRect(x + 3, y + 3, width - 6, height - 6);
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 11, y + 11, width - 22, height - 22);
    ctx.fillStyle = "#c9473e";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("結果", 300, y + 27);
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 48);
    ctx.lineTo(x + width - 20, y + 48);
    ctx.lineWidth = 3;
    ctx.stroke();

    let fontSize = 32;
    const maxWidth = width - 32;
    const maxHeight = height - 68;
    let lines: string[] = [];
    while (fontSize >= 14) {
        ctx.font = `bold ${fontSize}px sans-serif`;
        lines = [];
        let line = "";
        for (const char of Array.from(result)) {
            if (char === "\n") {
                lines.push(line);
                line = "";
            } else if (line && ctx.measureText(line + char).width > maxWidth) {
                lines.push(line);
                line = char;
            } else {
                line += char;
            }
        }
        if (line || lines.length === 0) lines.push(line);
        if (lines.length * fontSize * 1.25 <= maxHeight) break;
        fontSize -= 2;
    }
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = "#c9473e";
    const lineHeight = fontSize * 1.25;
    const firstY = y + 56 + (maxHeight - lines.length * lineHeight) / 2 + lineHeight / 2;
    lines.forEach((line, index) => ctx.fillText(line, 300, firstY + index * lineHeight, maxWidth));
    ctx.restore();
};

export const drawOmikuji = (
    ctx: CanvasRenderingContext2D,
    progress: number,
    result: string | null
) => {
    ctx.clearRect(0, 0, OMIKUJI_W, OMIKUJI_H);
    drawBox(ctx, progress);
    drawStick(ctx, progress);
    if (progress >= 1 && result !== null) drawResult(ctx, result);
};
