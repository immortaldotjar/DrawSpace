import { useEffect, useRef, useState } from "react"
import { HexColorPicker } from "react-colorful"

// import { IoMdColorPalette as Color } from "react-icons/io";

import { Palette as Color } from "@sketchyicons/react";

const ColorPicker = ({ color, onChange, active }) => {
    const [pos, setPos] = useState(null)
    const buttonRef = useRef(null)
    const popupRef = useRef(null)

    const toggle = () => {
        if (pos) {
            setPos(null)
            return
        }


        const rect = buttonRef.current.getBoundingClientRect()

        setPos({ x: rect.right, y: rect.top })
    }

    useEffect(() => {
        if (!pos) return

        const handleOutside = (e) => {
            if (popupRef.current?.contains(e.target) || buttonRef.current?.contains(e.target)) return
            setPos(null)
        }

        window.addEventListener("mousedown", handleOutside)
        return () => window.removeEventListener("mousedown", handleOutside)

    }, [pos])

    return (
        <>
            <button
                ref={buttonRef}
                title="Pick a color"
                onClick={toggle}
                className={`tool-dot flex justify-center items-center hover:ring-2 hover:ring-offset-2 hover:ring-offset-dark hover:ring-white/50 transition-all ${active ? "ringBtn" : ""}`}
            >
                <Color color={color} />
            </button>

            {pos && (
                <div
                    ref={popupRef}
                    style={{ left: pos.x + 20, top: `min(${pos.y}px, calc(100dvh - 16rem))` }}
                    className="fixed ml-xs surface panel borderPanel z-30"
                >
                    <HexColorPicker color={color} onChange={onChange} />
                </div>
            )}
        </>
    )
}

export default ColorPicker