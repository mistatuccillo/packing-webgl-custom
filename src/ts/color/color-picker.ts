import { Color } from "./color";

abstract class ColorPicker {
    public static highContrastMode: boolean = false;
    public static darkMode: boolean = false;
    public static usePalette: boolean = true;

    private static readonly MIN_COLOR_QUANTITY: number = 1;
    private static readonly MAX_COLOR_QUANTITY: number = 256;
    private static palette: Color[] = [];
    private static currentColorQuantity: number = 0;

    /**
     * Creates a reproducible palette with evenly distributed hues.
     * The amount of colors is always clamped to [1, 256].
     */
    public static setColorQuantity(quantity: number): void {
        const safeQuantity = Math.max(
            ColorPicker.MIN_COLOR_QUANTITY,
            Math.min(ColorPicker.MAX_COLOR_QUANTITY, Math.round(quantity)),
        );

        if (safeQuantity === ColorPicker.currentColorQuantity) {
            return;
        }

        ColorPicker.currentColorQuantity = safeQuantity;
        ColorPicker.palette = [];

        for (let i = 0; i < safeQuantity; i++) {
            const hue = (360 * i) / safeQuantity;
            ColorPicker.palette.push(ColorPicker.hslToRgb(hue, 0.7, 0.5));
        }
    }

    public static getDisplayColor(itemColor: Color, itemNestingLevel: number): Color {
        if (ColorPicker.highContrastMode) {
            return (itemNestingLevel % 2 === +ColorPicker.darkMode) ? Color.WHITE : Color.BLACK;
        }
        return itemColor;
    }

    /**
     * Selects a palette color different from the parent color whenever possible.
     * A one-color palette intentionally returns its only color; this avoids an
     * infinite loop when there is no alternative color to choose.
     */
    public static getDifferentColorFromPalette(colorToAvoid: Color): Color {
        if (ColorPicker.palette.length === 0) {
            ColorPicker.setColorQuantity(12);
        }

        const candidates = ColorPicker.palette.filter((color: Color) => color !== colorToAvoid);
        const selectionPool = candidates.length > 0 ? candidates : ColorPicker.palette;
        const colorId = Math.floor(selectionPool.length * Math.random());
        return selectionPool[colorId];
    }

    private static hslToRgb(hue: number, saturation: number, lightness: number): Color {
        const normalizedHue = ((hue % 360) + 360) % 360 / 360;
        const q = lightness < 0.5
            ? lightness * (1 + saturation)
            : lightness + saturation - lightness * saturation;
        const p = 2 * lightness - q;

        const hueToChannel = (t: number): number => {
            let channelHue = t;
            if (channelHue < 0) { channelHue += 1; }
            if (channelHue > 1) { channelHue -= 1; }
            if (channelHue < 1 / 6) { return p + (q - p) * 6 * channelHue; }
            if (channelHue < 1 / 2) { return q; }
            if (channelHue < 2 / 3) { return p + (q - p) * (2 / 3 - channelHue) * 6; }
            return p;
        };

        const r = Math.round(255 * hueToChannel(normalizedHue + 1 / 3));
        const g = Math.round(255 * hueToChannel(normalizedHue));
        const b = Math.round(255 * hueToChannel(normalizedHue - 1 / 3));
        return new Color(r, g, b);
    }
}

export { ColorPicker };
