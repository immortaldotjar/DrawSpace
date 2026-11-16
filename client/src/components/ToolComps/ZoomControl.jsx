import React, { useEffect } from 'react'
import ToolButton from './ToolButton'
import { useViewport } from '../../context/ViewportContext'
import { FaPlus, FaMinus } from "react-icons/fa6";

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
            <ToolButton label={<FaMinus/>} onClick={zoomOUT} />

            <button onClick={resetViewScale} className="text-xs text-white/60 px-xs w-8 flex justify-center items-center">
                {Math.round(viewport.scale * 100)}%
            </button>

            <ToolButton label={<FaPlus/>} onClick={zoomIN} />
        </div>
    )
}

export default ZoomControl