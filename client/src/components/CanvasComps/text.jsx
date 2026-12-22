const measureCtx = document.createElement("canvas").getContext("2d")

const FONT_FAMILIES = {
    hand: "Handrawn",
    nunito: '"Nunito Variable"',
    mono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
}
const DEFAULT_FONT = "hand"
const getFontFamily = (key) => FONT_FAMILIES[key] ?? FONT_FAMILIES[DEFAULT_FONT]
const TEXT_SIZE = 20
const TEXT_LINE_HEIGHT = 1.25
const SHAPE_TEXT_TYPES = ["rectangle", "ellipse"]
const SHAPE_TEXT_PAD = 8
const ELLIPSE_TEXT_RATIO = Math.SQRT1_2

const getTextSize = (ele) => {
    measureCtx.font = `${ele.fontSize}px ${getFontFamily(ele.font)}`
    const lines = ele.text.split("\n")

    const width = Math.max(...lines.map((line) => {
        return measureCtx.measureText(line).width
    }))

    const height = lines.length * ele.fontSize * TEXT_LINE_HEIGHT

    return { width, height }

}


Object.values(FONT_FAMILIES).forEach((family) => document.fonts.load(`${TEXT_SIZE}px ${family}`))

export { FONT_FAMILIES, DEFAULT_FONT, getFontFamily, TEXT_SIZE, TEXT_LINE_HEIGHT, SHAPE_TEXT_TYPES, SHAPE_TEXT_PAD, ELLIPSE_TEXT_RATIO, getTextSize }