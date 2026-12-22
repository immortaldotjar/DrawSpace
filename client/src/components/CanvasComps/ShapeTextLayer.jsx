import { useState } from "react"
import { SHAPE_TEXT_TYPES, SHAPE_TEXT_PAD, ELLIPSE_TEXT_RATIO, getFontFamily, TEXT_LINE_HEIGHT } from "./text"

const ShapeField = ({ initial, onCommit }) => {
    const [value, setValue] = useState(initial)

    return (
        <>
            <div className="shape-text-mirror">{`${value}\n`}</div>
            <textarea
                autoFocus
                value={value}
                spellCheck={false}
                className="shape-text-field"
                onChange={(e) => setValue(e.target.value)}
                onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
                onBlur={(e) => onCommit(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && e.target.blur()}
            />
        </>
    )
}

const ShapeTextLayer = ({ elements, viewport, editingId, onCommit }) => (
    <>
        {elements
            .filter((ele) => SHAPE_TEXT_TYPES.includes(ele.type) && (ele.text || ele.id === editingId))
            .map((ele) => {
                const width = Math.abs(ele.x2 - ele.x1)
                const height = Math.abs(ele.y2 - ele.y1)
                const ratio = ele.type === "ellipse" ? ELLIPSE_TEXT_RATIO : 1
                const innerWidth = Math.max(0, width * ratio - SHAPE_TEXT_PAD * 2)
                const innerHeight = Math.max(0, height * ratio - SHAPE_TEXT_PAD * 2)

                return (
                    <div
                        key={ele.id}
                        className="shape-text"
                        style={{
                            left: Math.min(ele.x1, ele.x2) * viewport.scale + viewport.x,
                            top: Math.min(ele.y1, ele.y2) * viewport.scale + viewport.y,
                            width,
                            height,
                            transform: `scale(${viewport.scale})`,
                        }}
                    >
                        <div className="size-full" style={{ transform: `rotate(${ele.angle ?? 0}rad)` }}>
                            <div
                                className="shape-text-box"
                                style={{
                                    left: (width - innerWidth) / 2,
                                    top: (height - innerHeight) / 2,
                                    width: innerWidth,
                                    height: innerHeight,
                                    color: ele.color,
                                    fontFamily: getFontFamily(ele.font),
                                    fontSize: ele.fontSize,
                                    lineHeight: TEXT_LINE_HEIGHT,
                                }}
                            >
                                {editingId === ele.id ? (
                                    <ShapeField initial={ele.text ?? ""} onCommit={(text) => onCommit(ele.id, text)} />
                                ) : (
                                    <div className="shape-text-label">{ele.text}</div>
                                )}
                            </div>
                        </div>
                    </div>
                )
            })}
    </>
)

export default ShapeTextLayer
