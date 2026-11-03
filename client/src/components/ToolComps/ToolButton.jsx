import { useState } from "react"

const ToolButton = ({ label, title, active, onClick }) => {
    const [tip, setTip] = useState(null)

    const showTip = (e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        setTip({ x: rect.right, y: rect.top + rect.height / 2 })
    }

    const handleClick = () => {
        setTip(null)
        onClick()
    }

    return (
        <>
            <button
                onClick={handleClick}
                onMouseEnter={showTip}
                onMouseLeave={() => setTip(null)}
                className={`tool-btn ${active ? "btn-icon-active" : "btn-icon-idle"}`}
            >
                {label}
            </button>

            {title && tip && (
                <span
                    style={{ left: tip.x, top: tip.y }}
                    className="fixed ml-4 -translate-y-1/2 px-sm py-1 rounded-sm bg-dark/20 text-xs text-white whitespace-nowrap shadow-panel pointer-events-none z-30"
                >
                    {title}
                </span>
            )}
        </>
    )
}

export default ToolButton