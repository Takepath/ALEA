
/**
 * 暗号学的乱数による整数生成
 * 0以上max未満の整数を返す
 */
export const randomInt = (max: number): number => {
    if (!Number.isSafeInteger(max) || max <= 0 || max > 0x100000000) {
        throw new RangeError("maxは1以上の有効な整数を指定してください。");
    }

    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const buf = new Uint32Array(1);

    let num: number;

    do {
        crypto.getRandomValues(buf);
        num = buf[0];
    } while (num >= limit);

    return num % max;
};

/**
 * Fisher-Yatesシャッフル
 */
export const shuffle = <T,>(items: readonly T[]): T[] => {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
};

/**
 * 固定プール型抽選
 * 候補を減らさず、ランダムに1つ選択する
 */
export const pickRandom = <T,>(items: readonly T[]): T | null => {
    if (items.length === 0) return null;

    return items[randomInt(items.length)];
};

/**
 * 減少プール型抽選
 * 当選項目と残りの候補を返す
 */
export const drawWithoutReplacement = <T,>(
    items: readonly T[]
): { selected: T | null; remaining: T[] } => {
    if (items.length === 0) {
        return {
            selected: null,
            remaining: [],
        };
    }

    const index = randomInt(items.length);

    return {
        selected: items[index],
        remaining: items.filter((_, i) => i !== index),
    };
};
