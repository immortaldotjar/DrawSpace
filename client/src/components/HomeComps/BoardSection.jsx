import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import Section from "../Section"
import Sketch from "../Sketch"
import Note from "../Note"
import { Arrow } from "../Doodles"

import withoutAuth from "../../assets/withoutAuthDrawSpace.png"
import withAuth from "../../assets/withAuthDrawSpace.png"

const views = [
  { label: "Guest", src: withoutAuth, alt: "DrawSpace board without signing in", note: "Open it and draw. Nothing to sign up for." },
  { label: "Signed in", src: withAuth, alt: "DrawSpace board for a signed-in user", note: "Make an account to keep a workspace of many boards." },
]

const BoardSection = ({ onStart }) => {
  const [active, setActive] = useState(0)
  const view = views[active]

  return (
    <Section id="board" kicker="01" title="Your boards">
      <div className="grid items-center gap-2xl md:grid-cols-[1fr_2fr]">
        <div className="stack-sm gap-lg">
          <p className="text-2xl text-chalk/80 ">
            Every great idea begins somewhere. Capture yours on an endless canvas that never runs out of room. No sign-up, no barriers, just you and your imagination.
          </p>

          <div className="row-sm">
            {views.map((item, index) => (
              <Sketch
                key={item.label}
                as="button"
                onClick={() => setActive(index)}
                dashed={active !== index}
                fill={active === index ? "var(--color-accent)" : undefined}
                stroke={active === index ? "var(--color-accent)" : "var(--color-chalk)"}
                className={`px-lg py-xs text-xl ${active === index ? "text-ink" : "hover:text-accent"}`}
              >
                {item.label}
              </Sketch>
            ))}
          </div>

          <p className="min-h-14 text-xl text-accent">{view.note}</p>

          <Sketch as="button" onClick={onStart} fill="var(--color-chalk)" className="w-fit px-xl py-sm text-2xl text-ink hover:text-brand-dark">
            Open board
          </Sketch>
        </div>

        <div className="relative">
          <Arrow className="absolute -top-15 -left-6 hidden w-20 text-accent md:block rotate-40" />

          <Note color="var(--color-chalk)" className="p-2" tilt={0} radius={6} fold={0} padding="0.5rem" tapeStyle="none">
            <AnimatePresence mode="wait">
              <motion.img
                key={view.src}
                src={view.src}
                alt={view.alt}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full"
              />
            </AnimatePresence>
          </Note>
        </div>
      </div>
    </Section>
  )
}

export default BoardSection
