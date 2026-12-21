import { motion } from "motion/react"
import { useDraw } from "../../context/DrawContext"
import { COLORS, DEFAULT_STYLE, STYLE_KEYS, STYLE_OPTIONS } from "../CanvasComps/styleOptions"

const DRAW_TOOLS = ["pencil", "line", "rectangle", "ellipse", "sticky", "eraser"]

const StylePanel = ({ elements, editing }) => {
    const { tool, style, selectedIds, applyStyle } = useDraw()

    const selected = elements.filter((ele) => selectedIds.includes(ele.id))

    const kinds = editing
        ? ["text"]
        : selected.length
            ? [...new Set(selected.map((ele) => ele.type))]
            : DRAW_TOOLS.includes(tool)
                ? [tool]
                : []

    if (!kinds.length) return null

    const read = (key) => {
        const holder = editing ?? selected.find((ele) => ele[key] !== undefined) ?? style
        return holder[key] ?? DEFAULT_STYLE[key]
    }

    const sections = STYLE_OPTIONS.filter((option) => {
        if (!kinds.some((kind) => STYLE_KEYS[kind].includes(option.key))) return false
        if (option.key === "fillColor") return read("fillStyle") !== "none"
        return true
    })

    return (
        <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            onMouseDown={(e) => e.preventDefault()}
            className="fixed right-xs top-1/2 -translate-y-1/2 w-50 max-h-[90dvh] overflow-y-auto scroll surface panel borderPanel z-10 flex flex-col gap-sm p-4"
        >
            
            {sections.map((section) => (
                <div key={section.key}>
                    <p className=" text-white text-xs mb-3 ">{section.label}</p>

                    <div className="flex flex-wrap items-center gap-2">
                        {section.kind === "color"
                            ? (section.colors ?? COLORS).map((c) => (
                                <button
                                    key={c}
                                    onClick={() => applyStyle({ [section.key]: c })}
                                    style={{ backgroundColor: c }}
                                    className={`tool-dot ${read(section.key) === c ? "ringBtn" : ""}`}
                                />
                            ))
                            : section.options.map((option) => (
                                <button
                                    key={String(option.value)}
                                    onClick={() => applyStyle({ [section.key]: option.value })}
                                    className={`style-btn ${read(section.key) === option.value ? "text-white bg-white/10" : "btn-icon-idle"}`}
                                >
                                    {option.label}
                                </button>
                            ))}
                    </div>
                </div>
            ))}
        </motion.div>
    )
}

export default StylePanel