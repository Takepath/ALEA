import { Application, Sprite, Texture } from "pixi.js";
import horseUrl from "../../assets/imgs/race-horses.png";

const DEFAULT_COLORS = [
    "#ffffff",
    "#202039",
    "#f63833",
    "#2468ee",
    "#ffdc20",
    "#04af65",
    "#ff8721",
    "#ff73bf",
];

const RIDER_TEXT_COLORS = [
    "#15172a",
    "#ffffff",
    "#ffffff",
    "#ffffff",
    "#15172a",
    "#ffffff",
    "#15172a",
    "#15172a",
];

const textureFromCanvas = (canvas: HTMLCanvasElement) => {
    const texture = Texture.from(canvas);
    texture.source.scaleMode = "nearest";
    return texture;
};

// 2枚のコース画像をつなぎ、カメラが走者を追えるようにする。
const createCourseTexture = (count: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 160 + count * 68;
    const context = canvas.getContext("2d")!;

    const sky = context.createLinearGradient(0, 0, 0, 104);
    sky.addColorStop(0, "#70c9f0");
    sky.addColorStop(1, "#d5f2ee");
    context.fillStyle = sky;
    context.fillRect(0, 0, canvas.width, 104);

    // 参考画面に合わせてスタンドと観客席を描画する。
    context.fillStyle = "#244863";
    context.fillRect(110, 42, 980, 48);
    context.fillStyle = "#e4f0dc";
    context.fillRect(100, 37, 1000, 5);
    context.fillStyle = "#174161";
    context.fillRect(104, 33, 992, 4);

    const seatColors = ["#ffca55", "#fafaf1", "#f67563", "#99d5df", "#456786"];
    for (let row = 0; row < 5; row++) {
        for (let seat = 0; seat < 220; seat++) {
            context.fillStyle = seatColors[(seat * 7 + row * row) % seatColors.length];
            context.fillRect(116 + (seat * 31) % 965, 48 + row * 8, 5, 5);
        }
    }

    // スタンドと芝コースの間に木々と柵を描画する。
    for (let x = 0; x < 1200; x += 12) {
        const y = 89 + Math.round(5 * Math.sin((x * Math.PI) / 75));
        context.fillStyle = "#288268";
        context.fillRect(x, y, 13, 20);
        context.fillStyle = "#54ad64";
        context.fillRect(x + 2, y - 3, 8, 9);
    }
    context.fillStyle = "#fcfae0";
    context.fillRect(0, 106, 1200, 4);
    context.fillStyle = "#244863";
    context.fillRect(0, 110, 1200, 3);

    // 出走者ごとのレーンに芝の模様と区切り線を描画する。
    for (let lane = 0; lane < count; lane++) {
        const y = 102 + lane * 68;
        context.fillStyle = lane % 2 ? "#5fba55" : "#70c65b";
        context.fillRect(0, y, 1200, 68);

        for (let band = 0; band < 10; band++) {
            context.fillStyle = "#ffffff12";
            context.fillRect(band * 120, y, 60, 68);
            context.fillStyle = "#ddf69588";
            context.fillRect(band * 120, y + 8, 16, 2);
        }

        context.strokeStyle = "#efffdc";
        context.setLineDash([15, 14]);
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(1200, y);
        context.stroke();
    }

    return textureFromCanvas(canvas);
};

// 騎手の設定色と番号を8種類のスプライト画像へ反映する。
const createRiderFrames = (
    image: HTMLImageElement,
    lane: number,
    riderColor: string,
) => {
    const hex = riderColor.slice(1);
    const rgb = [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16));
    const ink = RIDER_TEXT_COLORS[lane % RIDER_TEXT_COLORS.length];

    return Array.from({ length: 8 }, (_, frame) => {
        const canvas = document.createElement("canvas");
        canvas.width = 384;
        canvas.height = 312;
        const context = canvas.getContext("2d", { willReadFrequently: true })!;

        context.drawImage(
            image,
            (frame % 4) * 384,
            Math.floor(frame / 4) * 512 + 104,
            384,
            312,
            0,
            0,
            384,
            312,
        );

        const imageData = context.getImageData(0, 0, 384, 312);
        const pixels = imageData.data;
        for (let index = 0; index < pixels.length; index += 4) {
            if (pixels[index + 3] < 125) {
                pixels[index + 3] = 0;
                continue;
            }

            // ユニフォームの色を設定された騎手カラーに置き換える。
            if (
                pixels[index] > pixels[index + 1] * 1.45 &&
                pixels[index + 2] > pixels[index + 1] * 1.22 &&
                pixels[index] > 55
            ) {
                const shade = Math.min(1, pixels[index] / 210);
                for (let channel = 0; channel < 3; channel++) {
                    pixels[index + channel] = rgb[channel] * shade;
                }
            }
        }

        context.putImageData(imageData, 0, 0);
        context.fillStyle = riderColor;
        context.fillRect(141, 142, 67, 55);
        context.fillStyle = ink;
        context.font = "900 54px Arial";
        context.textAlign = "center";
        context.fillText(String(lane + 1), 174, 189);
        return textureFromCanvas(canvas);
    });
};

const createFinishTape = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 92;
    canvas.height = 603;
    const context = canvas.getContext("2d")!;

    context.fillStyle = "#15263a";
    context.fillRect(34, 0, 24, 603);
    for (let y = 42; y < 603; y += 10) {
        context.fillStyle = "#ffffff";
        context.fillRect(36, y, 20, 10);
        context.fillStyle = y % 20 ? "#19263b" : "#ffffff";
        context.fillRect(36 + (y % 20) - 2, y, 10, 10);
    }

    context.fillStyle = "#15263a";
    context.fillRect(0, 5, 92, 37);
    context.fillStyle = "#ffd343";
    context.fillRect(3, 8, 86, 31);
    context.fillStyle = "#172137";
    context.font = "bold 22px monospace";
    context.fillText("GOAL", 20, 31);
    return textureFromCanvas(canvas);
};

export async function createRaceScene(count: number, riderColors: string[]) {
    const image = new Image();
    image.src = horseUrl;
    await image.decode();

    const app = new Application();
    const height = 160 + count * 68;
    await app.init({
        width: 1000,
        height,
        background: 0x65bb54,
        antialias: false,
        preference: "webgl",
    });
    app.canvas.className = "race-canvas";

    const courseTexture = createCourseTexture(count);
    const courseTiles = [new Sprite(courseTexture), new Sprite(courseTexture)];
    courseTiles.forEach((tile) => app.stage.addChild(tile));

    const finishTapeTexture = createFinishTape();
    const finishTape = new Sprite(finishTapeTexture);
    finishTape.y = 78;
    app.stage.addChild(finishTape);

    const racers = Array.from({ length: count }, (_, lane) => {
        const riderColor = riderColors[lane] ?? DEFAULT_COLORS[lane % DEFAULT_COLORS.length];
        const textures = createRiderFrames(image, lane, riderColor);
        const sprite = new Sprite(textures[0]);
        sprite.scale.set(0.25);
        sprite.anchor.set(0.95, 0.95);
        app.stage.addChild(sprite);
        return { sprite, textures };
    });

    return {
        canvas: app.canvas,

        // 先頭の馬を画面内に保ちながらコースとゴールテープを動かす。
        render(progress: number[], frame: number) {
            const width = Math.max(
                490,
                app.canvas.parentElement?.clientWidth ?? app.renderer.width,
            );
            if (app.renderer.width !== width) {
                app.renderer.resize(width, height);
            }

            const distance = width * 2.65;
            const positions = progress.map((value) => value * distance);
            const lead = positions.reduce((max, value) => Math.max(max, value), 0);
            const camera = Math.min(
                distance + 110 - width * 0.78,
                Math.max(0, lead - width * 0.49),
            );
            const scroll = Math.round(camera) % 1200;

            courseTiles[0].x = -scroll;
            courseTiles[1].x = 1200 - scroll;
            finishTape.x = Math.round(distance + 110 - camera) - 46;

            racers.forEach(({ sprite, textures }, lane) => {
                sprite.x = Math.round(110 + positions[lane] - camera);
                sprite.y = 145 + lane * 68;
                sprite.texture = textures[frame % textures.length];
            });
        },

        destroy() {
            racers.forEach(({ textures }) => {
                textures.forEach((texture) => texture.destroy(true));
            });
            courseTexture.destroy(true);
            finishTapeTexture.destroy(true);
            app.canvas.parentElement?.removeChild(app.canvas);
            app.destroy(true, { children: true });
        },
    };
}
