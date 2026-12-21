import StickIt from "cozy-stickit"
import { TEXT_FONT } from "./text"

const INK = "#232329"

const StickyLayer = ({ elements, viewport, editingId, onCommit }) => (
    <>
        {elements.filter((ele) => ele.type === "sticky").map((ele) => {
            const width = Math.abs(ele.x2 - ele.x1)
            const height = Math.abs(ele.y2 - ele.y1)

            return (
                <div
                    key={ele.id}
                    className="sticky-item"
                    style={{
                        left: Math.min(ele.x1, ele.x2) * viewport.scale + viewport.x,
                        top: Math.min(ele.y1, ele.y2) * viewport.scale + viewport.y,
                        width,
                        height,
                        transform: `scale(${viewport.scale})`,
                    }}
                >
                    <div className="size-full" style={{ transform: `rotate(${ele.angle ?? 0}rad)` }}>
                        <StickIt
                            width={width}
                            height={height}
                            tilt={0}
                            seed={ele.id % 1000}
                            color={ele.noteColor}
                            textColor={INK}
                            stroke={INK}
                            fontFamily={TEXT_FONT}
                            tapeStyle="none"
                            fold={20}
                            radius={8}
                            padding="1rem"
                            themed={false}
                            shadow={false}
                        >
                            {editingId === ele.id ? (
                                <textarea
                                    autoFocus
                                    defaultValue={ele.text}
                                    spellCheck={false}
                                    className="sticky-field"
                                    style={{ fontSize: ele.fontSize, fontFamily: TEXT_FONT }}
                                    onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
                                    onBlur={(e) => onCommit(ele.id, e.target.value)}
                                    onKeyDown={(e) => e.key === "Escape" && e.target.blur()}
                                />
                            ) : (
                                <div className="sticky-text" style={{ fontSize: ele.fontSize }}>{ele.text}</div>
                            )}
                        </StickIt>
                    </div>
                </div>
            )
        })}
    </>
)

export default StickyLayer
