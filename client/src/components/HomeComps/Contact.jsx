import { FiMail as Mail, FiGithub as Github, FiInstagram as Insta } from "react-icons/fi"
import { FaXTwitter as X } from "react-icons/fa6"
import Section from "../Section"
import Note from "../Note"

import bug from "../../assets/bug.webp"

const contacts = [
  { label: "Email", icon: <Mail />, href: "mailto:arjun.pra1611@gmail.com" },
  { label: "GitHub", icon: <Github />, href: "https://github.com/immortaldotjar" },
  { label: "X.com", icon: <X />, href: "https://x.com/immortaldotjar" },
  { label: "Instagram", icon: <Insta />, href: "https://instagram.com/immortal_.jar" },
]

const Contact = () => {
  return (
    <Section id="contact" kicker="07" title="Contact">
      <div className="grid items-center gap-2xl md:grid-cols-2">
        <div className="stack-sm gap-lg">
          <p className="text-4xl">Found a bug or have an idea? Get in touch.</p>

          <ul className="flex flex-col">
            {contacts.map((contact) => (
              <li key={contact.label}>
                <a
                  href={contact.href}
                  target="_blank"
                  rel="noreferrer"
                  className="row-md border-b border-dashed border-chalk/30 py-sm text-2xl hover:pl-md hover:text-accent transition-all"
                >
                  {contact.icon}
                  {contact.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Note color="var(--color-chalk)" tilt={-2} image={bug} imageAlt="bug or feature" imageHeight="auto" radius={10} fold={0} padding="1rem" tapeStyle="none" borderStyle="stitched"/>
      </div>
    </Section>
  )
}

export default Contact
