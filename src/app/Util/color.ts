export const getColorTextColor = (color: string): "black" | "white" => {
    const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);
    if (!match) return "white";

    const rgbTotal = match
        .slice(1)
        .reduce((total, channel) => total + Number.parseInt(channel, 16), 0);

    return rgbTotal >= 460 ? "black" : "white";
};
