import { NotebookPen, School, GraduationCap, CodeXml, Presentation, LayoutTemplate, Lightbulb, GitBranch } from "@sketchyicons/react"
import Note from "../Note"
import looks from "./looks"

const notes = [
  { title: "Notes", icon: <NotebookPen />, text: "Keep quick visual notes that still work with no internet." },
  { title: "Teaching", icon: <School />, text: "Explain a concept live, then share the board with the class." },
  { title: "Studying", icon: <GraduationCap />, text: "Solve problems and revise together with friends, from any device." },
  { title: "Diagrams", icon: <CodeXml />, text: "Sketch system designs, database schemas and API flows." },
  { title: "Meetings", icon: <Presentation />, text: "Map out agendas and decisions while everyone joins in." },
  { title: "Wireframes", icon: <LayoutTemplate />, text: "Rough out app screens and layouts before any design work." },
  { title: "BrainFuzz", icon: <Lightbulb />, text: "Dump ideas fast on an endless canvas and sort them later." },
  { title: "Flowcharts", icon: <GitBranch />, text: "Draw processes, mind maps and plans with a hand-drawn look." },
]

const Notes = () => {
  return (
    <div className="grid gap-xl sm:grid-cols-2 lg:grid-cols-4">
      {notes.map((note, index) => (
        <Note
          key={note.title}
          {...looks[index]}
          icon={note.icon}
          title={note.title}
          className={`transition-transform hover:z-10 hover:scale-105 ${index % 2 ? "md:mt-lg" : ""}`}
        >
          <p>{note.text}</p>
        </Note>
      ))}
    </div>
  )
}

export default Notes
