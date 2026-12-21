import { createJSONStorage } from "jotai/utils";

type Normalize<Value> = (value: unknown, initialValue: Value) => Value;

export const createSafeJSONStorage = <Value>(
    normalize: Normalize<Value>,
) => {
    const storage = createJSONStorage<Value>(() => localStorage);

    return {
        ...storage,
        getItem: (key: string, initialValue: Value) => {
            try {
                return normalize(storage.getItem(key, initialValue), initialValue);
            } catch {
                return initialValue;
            }
        },
        setItem: (key: string, value: Value) => {
            try {
                storage.setItem(key, normalize(value, value));
            } catch (error) {
                console.warn("ALEA settings could not be saved to LocalStorage.", error);
            }
        },
        removeItem: (key: string) => {
            try {
                storage.removeItem(key);
            } catch (error) {
                console.warn("ALEA settings could not be removed from LocalStorage.", error);
            }
        },
        subscribe: (key: string, callback: (value: Value) => void, initialValue: Value) => {
            try {
                return storage.subscribe?.(
                    key,
                    (value) => callback(normalize(value, initialValue)),
                    initialValue,
                ) ?? (() => {});
            } catch {
                return () => {};
            }
        },
    };
};
