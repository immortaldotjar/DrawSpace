import { FiMail as Mail, FiGithub as Github,FiInstagram as Insta  } from "react-icons/fi"


import { FaXTwitter as X} from "react-icons/fa6";
import Section from "../Section"

import bug from "../../assets/bug.webp"

const contacts = [
  { label: "Email", icon: <Mail />, href: "mailto:arjun.pra1611@gmail.com" },
  { label: "GitHub", icon: <Github />, href: "https://github.com/immortaldotjar" },
  { label: "X.com", icon: <X />, href: "https://x.com/immortaldotjar" },
  { label: "Instagram", icon: <Insta />, href: "https://instagram.com/immortal_.jar" },
]

const Contact = () => {
  return (
    <Section id="contact" title="Contact">
      <p className="w-full font-hand text-2xl text-center ">
        Found a bug or have an idea? Get in touch.
      </p>

      <div className="flex gap-2 justify-center items-center">



        <div className="flex flex-col gap-5 p-10 justify-center">
          {contacts.map((contact) => (
            <a
              key={contact.label}
              href={contact.href}
              target="_blank"
              rel="noreferrer"
              className=" h-fit border border-white/5 rounded-[8px] px-5 py-2 row-sm bg-white/10 text-white hover:text-yellow-200"
            >
              {contact.icon}
              {contact.label}
            </a>
          ))}
        </div>

        <img src={bug} alt="bugorfeature" className="h-60 rounded-[8px]" />
      </div>

    </Section>
  )
}

export default Contact