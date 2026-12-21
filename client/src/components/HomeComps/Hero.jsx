import { motion } from "motion/react"
import Sketch from "../Sketch"
import Note from "../Note"
import { Scribble, Arrow } from "../Doodles"

import HeroBG from "../../assets/herobg.webp"
import Vid from "../../assets/drawspace-vid.webm"

const Hero = ({ onStart, onNavigate }) => {
  return (
    <section id="home" className="scroll-mt-20 grid items-center gap-xl py-xl md:grid-cols-2 md:gap-2xl md:py-2xl">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="stack-sm gap-lg"
      >

        <h1 className="text-5xl leading-[0.95] sm:text-6xl lg:text-7xl xl:text-8xl">
          <span className="block">Your ideas,</span>

          <span className="relative block w-fit">
            brought to life.

          </span>
        </h1>

        <p className="max-w-prose text-2xl text-chalk/80">
          Turn your concepts into polished visuals with a smooth, collaborative canvas built for creators.
        </p>

        <div className="row-md flex-wrap pt-sm">
          <Sketch as="button" onClick={onStart} fill="var(--color-chalk)" className="px-xl py-sm text-2xl text-ink hover:text-brand-dark">
            Start drawing
          </Sketch>

          <Sketch as="button" onClick={() => onNavigate("features")} dashed className="px-xl py-sm text-2xl hover:text-accent">
            Explore features
          </Sketch>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, rotate: 6 }}
        animate={{ opacity: 1, rotate: 2 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
        className="relative flex justify-center items-center flex-col"
      >
        <Note color="var(--color-chalk)"  tilt={0} radius={15} fold={10} padding="15px" tapeStyle="none"  border="stitched" strokeWidth={3}>
          <video className="aspect-video w-full object-cover rounded" autoPlay loop muted playsInline poster={HeroBG}>
            <source src={Vid} type="video/webm" />
          </video>
        </Note>

        <div className="row-sm mt-sm justify-center text-xl text-accent">
          The Real canvas, drawn in DrawSpace
        </div>
        <Arrow className="w-20 scale-x-200 -rotate-180" />
      </motion.div>
    </section>
  )
}

export default Hero
