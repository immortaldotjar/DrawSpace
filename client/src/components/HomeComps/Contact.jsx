import { FiMail as Mail, FiGithub as Github } from "react-icons/fi"
import Section from "../Section"

const contacts = [
  { label: "Email", icon: <Mail />, href: "mailto:your-email@example.com" },
  { label: "GitHub", icon: <Github />, href: "https://github.com/your-username" },
]

const Contact = () => {
  return (
    <Section id="contact" title="Contact">
      <p className="w-full font-hand text-md text-neutral-300">
        Found a bug or have an idea? Get in touch.
      </p>

      <div className="flex flex-wrap justify-center gap-md">
        {contacts.map((contact) => (
          <a
            key={contact.label}
            href={contact.href}
            target="_blank"
            rel="noreferrer"
            className="pill row-sm bg-white/10 text-white hover:text-yellow-200"
          >
            {contact.icon}
            {contact.label}
          </a>
        ))}
      </div>
    </Section>
  )
}

export default Contact