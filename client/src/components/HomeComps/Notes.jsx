import StickIt  from "cozy-stickit"

import { PiPencilSimpleLine, PiCloudCheck, PiDevices, PiWifiSlash } from "react-icons/pi"

const notes = [
  { title: "Draw", icon: <PiPencilSimpleLine />, text: "Sketch shapes and text on an infinite canvas." },
  { title: "Save", icon: <PiCloudCheck />, text: "Sign in and your boards sync to the cloud." },
  { title: "Anywhere", icon: <PiDevices />, text: "Open your boards on any device." },
  { title: "Offline", icon: <PiWifiSlash />, text: "No internet? Keep drawing, it syncs later." },
]

const Notes = () => {
  return (
    <div className="flex flex-wrap justify-center gap-xl py-2xl">
      {notes.map((note) => (
        <StickIt key={note.title} title={note.title} icon={note.icon} fontFamily="Handrawn" >
          {note.text}
        </StickIt>
      ))}


    </div>
  )
}

export default Notes