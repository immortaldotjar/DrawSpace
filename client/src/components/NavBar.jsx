import { TbWriting as Draw } from "react-icons/tb";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router";

import UserMenu from "./AuthComps/UserMenu";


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
    <nav className="row-sm justify-between h-10 sticky top-md z-30 bg-transparent">

      <div className="bg-neutral-900 pill h-full ring-white/10 ring" />

      <div className="bg-neutral-900 pill w-full flex justify-center items-center h-full ring-white/10 ring">

      
        <ul className="hidden md:flex row-md text-md text-white font-hand font-bold">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                onClick={(event) => {
                  event.preventDefault()
                  onNavigate(link.id)
                }}
                className="cursor-pointer hover:text-yellow-200"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <button onClick={onStart} className="btn-dark text-2xl h-full px-2 w-fit shrink-0 rounded-[8px] font-extrabold hover:text-yellow-200  ring ring-white/10 hover:ring-white/20 ">
        <Draw />
      </button>

      {user ? (
        <UserMenu user={user} className="relative h-full z-20 " bg="bg-neutral-900 rounded-[8px] ring-white/10 ring"/>
      ) : (
        <button
          onClick={() => nav("/signup")}
          className="btn-dark text-sm h-full w-40 shrink-0 rounded-[8px] font-hand font-extrabold hover:text-yellow-200 ring ring-white/10 hover:ring-white/20 "
        >
          Get Started
        </button>
      )}


    </nav>
  );
};

export default Navbar;
export { links }