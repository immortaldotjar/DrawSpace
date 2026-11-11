import { links } from "./NavBar"


const Footer = () => {
  return (
    <footer className="flex flex-col md:flex-row items-center justify-between gap-sm border-t border-white/10 py-lg font-hand text-neutral-400">
      <p>DrawSpace © {new Date().getFullYear()}</p>

      <ul className="row-md">
        {links.map((link) => (
          <li key={link.id}>
            <a href={`#${link.id}`} className="hover:text-yellow-200">{link.label}</a>
          </li>
        ))}
      </ul>

      <p>Built with MongoDB, Express, React and Node</p>
    </footer>
  )
}

export default Footer