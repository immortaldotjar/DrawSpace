import { PencilSparkles as Pencil, Eraser, Circle, Square as Rectangle, Slash as Line, MousePointerClick as Select,StickyNote as SNote,Palette ,BrushCleaning as Clear} from "@sketchyicons/react"
import Section from "../Section"
import Note from "../Note"
import looks from "./looks"

const tools = [
  { name: "Select", key: "S", icon: <Select /> },
  { name: "Line", key: "L", icon: <Line /> },
  { name: "Rectangle", key: "R", icon: <Rectangle /> },
  { name: "Ellipse", key: "O", icon: <Circle /> },
  { name: "Pencil", key: "P", icon: <Pencil /> },
  { name: "Eraser", key: "E", icon: <Eraser /> },
  { name: "Sticky Notes", key: "N", icon: <SNote /> },
  { name: "Palette", key: "]", icon: <Palette /> },
  { name: "Clear All", key: "Ctrl+Delete", icon: <Clear /> },
  
]

const styles = [
  "Three stroke widths",
  "Solid, dashed or dotted lines",
  "Sloppiness from clean to messy",
  "Hachure, cross-hatch or solid fills",
  "Text in four sizes",
  "Undo, redo and zoom",
]

const Features = () => {
  return (
    <Section id="features" kicker="02" title="Tools you already know">
      <div className="grid items-center gap-2xl md:grid-cols-2">
        <div className="grid grid-cols-2 gap-lg sm:grid-cols-3">
          {tools.map((tool, index) => (
            <Note key={tool.name} {...looks[index]} icon={tool.icon} title={tool.name} align="center" fold={0} radius={10} padding="1rem">
              <p>press {tool.key}</p>
            </Note>
          ))}
        </div>

        <div className="stack-sm gap-lg">
          <p className="text-3xl">Then make it look the way you want.</p>

          <ul className="list-disc flex flex-col gap-sm text-2xl text-chalk/80">
            {styles.map((style) => (
              <li key={style} className="row-sm">
                {style}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}

export default Features
