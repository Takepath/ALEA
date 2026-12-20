export const CAPSULE_FRAMES = ["n", "r", "sr", "ur"] as const;
export type CapsuleFrame = typeof CAPSULE_FRAMES[number];

export type SavedCapsuleImage = {
    itemId: string;
    frame: CapsuleFrame;
    image: Blob;
    updatedAt: number;
};

const DATABASE_NAME = "alea-capsule-toy";
const DATABASE_VERSION = 1;
const STORE_NAME = "composited-images";

const openDatabase = () => new Promise<IDBDatabase>((resolve, reject) => {
    if (!("indexedDB" in window)) {
        reject(new Error("このブラウザーではIndexedDBを利用できません。"));
        return;
    }

    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
            database.createObjectStore(STORE_NAME, { keyPath: "itemId" });
        }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("画像データベースを開けませんでした。"));
});

export const getCapsuleImages = async () => {
    const database = await openDatabase();

    try {
        return await new Promise<SavedCapsuleImage[]>((resolve, reject) => {
            const transaction = database.transaction(STORE_NAME, "readonly");
            const request = transaction.objectStore(STORE_NAME).getAll();

            request.onsuccess = () => resolve(request.result as SavedCapsuleImage[]);
            request.onerror = () => reject(request.error);
        });
    } finally {
        database.close();
    }
};

export const getCapsuleImage = async (itemId: string) => {
    const database = await openDatabase();

    try {
        return await new Promise<SavedCapsuleImage | undefined>((resolve, reject) => {
            const transaction = database.transaction(STORE_NAME, "readonly");
            const request = transaction.objectStore(STORE_NAME).get(itemId);

            request.onsuccess = () => resolve(request.result as SavedCapsuleImage | undefined);
            request.onerror = () => reject(request.error);
        });
    } finally {
        database.close();
    }
};

export const saveCapsuleImage = async (
    itemId: string,
    frame: CapsuleFrame,
    image: Blob,
) => {
    const database = await openDatabase();

    try {
        await new Promise<void>((resolve, reject) => {
            const transaction = database.transaction(STORE_NAME, "readwrite");
            transaction.objectStore(STORE_NAME).put({
                itemId,
                frame,
                image,
                updatedAt: Date.now(),
            } satisfies SavedCapsuleImage);

            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });
    } finally {
        database.close();
    }
};
