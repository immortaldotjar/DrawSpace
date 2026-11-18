import StickIt  from "cozy-stickit"

import { NotebookPen,School,GraduationCap ,CodeXml ,Presentation,LayoutTemplate,Lightbulb,GitBranch} from "@sketchyicons/react";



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
    <div className="flex flex-wrap justify-center gap-xl py-2xl ">
      {notes.map((note) => (
        <StickIt key={note.title} title={note.title} icon={note.icon} fontFamily="Handrawn" className={"hover:-rotate-6 transition-all select-none flex justify-center items-center"} >
          {note.text}
        </StickIt>
      ))}


    </div>
  )
}

export default Notes