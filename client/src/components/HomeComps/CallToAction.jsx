import Sketch from "../Sketch"
import { Scribble } from "../Doodles"

const CallToAction = ({ onStart }) => {
  return (
    <section className="py-2xl">
      <Sketch dashed stroke="var(--color-accent)" className="stack-sm items-center gap-lg px-lg py-2xl text-center rounded">
        <h2 className="text-5xl md:text-7xl">
          Got an idea?{" "}
          <span className="relative inline-block">
            Draw it now.
            <Scribble />
          </span>
        </h2>

        <Sketch as="button" onClick={onStart} fill="var(--color-chalk)" className="px-2xl py-sm text-3xl text-ink hover:text-brand-dark">
          Open board
        </Sketch>
      </Sketch>
    </section>
  )
}

export default CallToAction
