import { useState } from "react"

const ToolButton = ({ label, title, active, onClick, shortcut, disabled }) => {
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
                disabled={disabled}
                onMouseEnter={showTip}
                onMouseLeave={() => setTip(null)}
                className={`tool-btn relative disabled:opacity-30 disabled:pointer-events-none ${active ? "btn-icon-active" : "btn-icon-idle"}`}
            >
                {label}
                {shortcut && <span className="tool-key">{shortcut}</span>}
            </button>

            {title && tip && (
                <span
                    style={{ left: tip.x, top: tip.y }}
                    className={`fixed px-sm py-1 rounded-sm bg-dark/20 text-xs text-white whitespace-nowrap borderPanel pointer-events-none z-30 ${title === "Undo (Ctrl+Z)" || title === "Redo (Ctrl+Shift+Z)"
                            ? "-mt-16 -translate-x-1/2"
                            : "ml-4 -translate-y-1/2"
                        }`}
                >
                    {title}
                </span>
            )}
        </>
    )
}

export default ToolButton