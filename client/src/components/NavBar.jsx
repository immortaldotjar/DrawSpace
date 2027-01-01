import { TbWriting as Draw } from "react-icons/tb"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router"
import UserMenu from "./AuthComps/UserMenu"
import Sketch from "./Sketch"

import icon from "../assets/favicon.svg"

const links = [
  { label: "Home", id: "home" },
  { label: "Board", id: "board" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
]

const Navbar = ({ onStart, onNavigate }) => {
  const { user } = useAuth()
  const nav = useNavigate()

  return (
    <header className="sticky top-0 z-30 border-b border-dashed border-chalk/30 bg-ink/95">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-sm px-md font-hand text-chalk md:gap-md md:px-xl">
        <button onClick={() => onNavigate("home")} className="row-sm shrink-0 text-2xl md:text-3xl">
          <img src={icon} alt="drawspace icon" height={80} width={80}/>
          DrawSpace
        </button>

        <ul className="hidden md:flex row-md gap-xl text-xl">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                onClick={(event) => {
                  event.preventDefault()
                  onNavigate(link.id)
                }}
                className="underline-offset-8 hover:text-accent hover:underline hover:decoration-wavy"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="row-md">
          {user ? (
            <UserMenu user={user} className="relative z-20 h-10" bg="rounded-[8px] ring ring-white/10" />
          ) : (
            <button onClick={() => nav("/signup")} className="hidden text-xl text-accent hover:underline hover:decoration-wavy md:block">
              Sign up
            </button>
          )}

          <Sketch as="button" onClick={onStart} className="px-md py-xs text-lg hover:text-accent md:px-lg md:text-xl">
            <span className="hidden sm:inline">Open board</span>
            <span className="sm:hidden">Draw</span>
          </Sketch>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
export { links }
