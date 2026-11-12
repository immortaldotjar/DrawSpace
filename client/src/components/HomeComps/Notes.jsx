import StickIt  from "cozy-stickit"

import { PencilSparkles ,Zap } from "@sketchyicons/react";

import {
  PiPencilSimpleLine,
  PiLightning,
  PiWifiSlash,
  PiCloudCheck,
  PiSquaresFour,
  PiPalette,
  PiShieldCheck,
  PiMagnifyingGlassPlus,
} from "react-icons/pi"

const notes = [
  { title: "Sketchy", icon: <PencilSparkles />, text: "Shapes get a real hand-drawn look, powered by RoughJS." },
  { title: "Instant", icon: <Zap />, text: "No sign-up needed. Open the board and start drawing." },
  { title: "Offline", icon: <PiWifiSlash />, text: "Works without internet. Changes sync when you're back online." },
  { title: "Sync", icon: <PiCloudCheck />, text: "Sign in and your boards are saved to the cloud automatically." },
  { title: "Boards", icon: <PiSquaresFour />, text: "Create, rename and delete as many boards as you like." },
  { title: "Styles", icon: <PiPalette />, text: "Colors, stroke widths, dashed lines, fills and font sizes." },
  { title: "Secure", icon: <PiShieldCheck />, text: "Passwords are hashed and sign-in attempts are rate limited." },
  { title: "Infinite", icon: <PiMagnifyingGlassPlus />, text: "Pan and zoom freely." },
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