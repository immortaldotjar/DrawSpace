import React from "react";
import { PiCursorClick as Select } from "react-icons/pi";

import { HiPencil as Pencil } from "react-icons/hi2";
import { TbRectangle as Rectangle } from "react-icons/tb";
import { FaRegCircle as Circle } from "react-icons/fa"
import { LuEraser as Eraser } from "react-icons/lu";

import { BsDashLg as Line } from "react-icons/bs";
import { useDraw } from "../../context/DrawContext.jsx";
import ToolButton from "./ToolButton.jsx";

import { TfiBrushAlt as Reset } from "react-icons/tfi";

import ColorPicker from "./ColorPicker.jsx"

import { COLORS as colors } from "../CanvasComps/styleOptions.jsx";

const tools = [
    { name: "selection", title: "Selection", label: <Select /> },
    { name: "pencil", title: "Pencil", label: <Pencil /> },
    { name: "line", title: "Line", label: <Line /> },
    { name: "rectangle", title: "Rectangle", label: <Rectangle /> },
    { name: "ellipse", title: "Ellipse", label: <Circle /> },
    { name: "eraser", title: "Eraser", label: <Eraser /> },
]



const Toolbar = ({ onClear, offset = false }) => {
    const { tool, setTool, color, setColor, setSelectedIds } = useDraw();

    const handleToolSelect = (name) => {
        setSelectedIds([])
        setTool(name)
    }

    const handleClear = () => {
        setSelectedIds([])
        onClear()
    }


    return (
        <div className={`fixed left-xs bottom-xs surface panel flex flex-col items-center justify-evenly gap-xs overflow-y-auto borderPanel z-10 scroll  ${offset ? "top-(--rail-top)" : "top-xs"}`}>
            {tools.map((t) => (
                <ToolButton key={t.name} label={t.label} title={t.title} active={tool === t.name} onClick={() => handleToolSelect(t.name)} />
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