import React, { useEffect } from 'react'
import ToolButton from './ToolButton'
import { useViewport } from '../../context/ViewportContext'
// import { FaPlus, FaMinus } from "react-icons/fa6";

import { Plus,Minus } from "@sketchyicons/react";
const ZoomControl = () => {

    const { viewport, zoomIN, zoomOUT, resetViewScale } = useViewport()

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!(e.ctrlKey || e.metaKey)) return

            if (e.key === "+" || e.key === "=") {
                e.preventDefault()
                zoomIN()
            } else if (e.key === "-" || e.key === "_") {
                e.preventDefault()
                zoomOUT()
            } else if (e.key === "0") {
                e.preventDefault()
                resetViewScale()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [])

    return (

        <div className="surface panel row-sm borderPanel">
        {/* <div className="fixed bottom-sm right-sm surface panel row-sm  borderPanel z-10 "> */}
            <ToolButton label={<Minus/>} onClick={zoomOUT} />

            <button onClick={resetViewScale} className="text-sm text-white/80 px-xs w-8 flex justify-center items-center font-hand font-extrabold">
                {Math.round(viewport.scale * 100)}%
            </button>

            <ToolButton label={<Plus/>} onClick={zoomIN} />
        </div>
    )
}

export default ZoomControl