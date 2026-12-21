import { links } from "./NavBar"

const Footer = () => {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-sm border-t border-dashed border-chalk/30 px-md py-xl font-hand text-xl text-chalk/60 md:flex-row md:px-xl">
      <p>DrawSpace - a personal workspace for your creative ideas</p>

      <ul className="row-md">
        {links.map((link) => (
          <li key={link.id}>
            <a href={`#${link.id}`} className="hover:text-accent">{link.label}</a>
          </li>
        ))}
      </ul>
    </footer>
  )
}

export default Footer
