import { useEffect } from "react";
// import { PiCursorClick as Select } from "react-icons/pi";


// import { HiPencil as Pencil } from "react-icons/hi2";
// import { TbRectangle as Rectangle } from "react-icons/tb";
// import { FaRegCircle as Circle } from "react-icons/fa"
// import { LuEraser as Eraser } from "react-icons/lu";

// import { BsDashLg as Line } from "react-icons/bs";
import { useDraw } from "../../context/DrawContext.jsx";
import ToolButton from "./ToolButton.jsx";

// import { TfiBrushAlt as Reset } from "react-icons/tfi";

import ColorPicker from "./ColorPicker.jsx"

import { isTyping } from "./keys.jsx";

import { COLORS as colors } from "../CanvasComps/styleOptions.jsx";



import { 
    PencilSparkles as Pencil ,
    Eraser,
    Circle,
    Square as Rectangle,
    Slash as Line,

    BrushCleaning as Reset,

    MousePointerClick as Select,
    StickyNote as Sticky

} from "@sketchyicons/react";
const tools = [
    { name: "selection", title: "Selection", key: "s", label: <Select /> },
    { name: "line", title: "Line", key: "l", label: <Line /> },
    { name: "rectangle", title: "Rectangle", key: "r", label: <Rectangle /> },
    { name: "ellipse", title: "Ellipse", key: "o", label: <Circle /> },
    { name: "pencil", title: "Pencil", key: "p", label: <Pencil /> },
    { name: "sticky", title: "Sticky note", key: "n", label: <Sticky /> },
    { name: "eraser", title: "Eraser", key: "e", label: <Eraser /> },
]

const Toolbar = ({ onClear, offset = false }) => {
    const { tool, setTool, color, setColor, setSelectedIds } = useDraw();

    const handleToolSelect = (name) => {
        setSelectedIds([])
        setTool(name)
    }

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isTyping(e) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return

            const match = tools.find((t) => t.key === e.key.toLowerCase())
            if (!match) return

            setSelectedIds([])
            setTool(match.name)
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [setTool, setSelectedIds])

    const handleClear = () => {
        setSelectedIds([])
        onClear()
    }

    return (
        <div className={`fixed left-xs bottom-xs surface panel flex flex-col items-center justify-evenly gap-xs overflow-y-auto borderPanel z-10 scroll  ${offset ? "top-(--rail-top)" : "top-xs"}`}>
            {tools.map((t) => (
                <ToolButton key={t.name} label={t.label} title={t.title} shortcut={t.key} active={tool === t.name} onClick={() => handleToolSelect(t.name)} />
            ))}

            <div className="tool-divider" />

            {colors.map((c) => (
                <button
                    key={c}
                    onClick={() => setColor(c)}
                    style={{ backgroundColor: c }}
                    className={`tool-dot hover:ring-2 hover:ring-offset-2 hover:ring-offset-dark hover:ring-white/50 transition-all ${color === c ? "ringBtn" : ""}`}
                />
            ))}

            <ColorPicker color={color} onChange={setColor} active={!colors.includes(color)} />

            <div className="tool-divider" />

            <ToolButton label={<Reset />} title="Clear board" onClick={handleClear} />
        </div>
    );
};

export default Toolbar