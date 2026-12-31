import { useEffect, useRef } from "react"
import rough from "roughjs"

const Sketch = ({
  as: Tag = "div",
  children,
  className = "",
  stroke = "var(--color-chalk)",
  fill,
  strokeWidth = 2,
  roughness = 1.6,
  dashed = false,
  ...rest
}) => {
  const box = useRef(null)
  const svg = useRef(null)

  useEffect(() => {
    const draw = () => {
      const w = box.current.offsetWidth
      const h = box.current.offsetHeight
      svg.current.replaceChildren()
      svg.current.setAttribute("viewBox", `0 0 ${w} ${h}`)
      svg.current.appendChild(
        rough.svg(svg.current).rectangle(3, 3, w - 6, h - 6, {
          stroke,
          strokeWidth,
          roughness,
          fill,
          fillStyle: "solid",
          strokeLineDash: dashed ? [12, 9] : undefined,
          seed: 5,
          
        })
      )
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [stroke, fill, strokeWidth, roughness, dashed])

  return (
    <Tag ref={box} className={`relative isolate ${className}`} {...rest}>
      <svg ref={svg} className="absolute inset-0 -z-10 size-full pointer-events-none" />
      {children}
    </Tag>
  )
}

export default Sketch
