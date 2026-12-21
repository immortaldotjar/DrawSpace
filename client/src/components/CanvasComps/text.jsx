const measureCtx = document.createElement("canvas").getContext("2d")

const TEXT_FONT = "Handrawn"  
const TEXT_SIZE = 20
const TEXT_LINE_HEIGHT = 1.25
const SHAPE_TEXT_TYPES = ["rectangle", "ellipse"]
const SHAPE_TEXT_PAD = 8
const ELLIPSE_TEXT_RATIO = Math.SQRT1_2

const getTextSize = (ele) => {
    measureCtx.font = `${ele.fontSize}px ${TEXT_FONT}`
    const lines = ele.text.split("\n")

    const width = Math.max(...lines.map((line) => {
        return measureCtx.measureText(line).width
    }))

    const height = lines.length * ele.fontSize * TEXT_LINE_HEIGHT

    return { width, height }

}



export { TEXT_FONT, TEXT_SIZE, TEXT_LINE_HEIGHT, SHAPE_TEXT_TYPES, SHAPE_TEXT_PAD, ELLIPSE_TEXT_RATIO, getTextSize }