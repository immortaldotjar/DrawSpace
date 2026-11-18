import Section from "../Section"
import Notes from "./Notes"

const About = () => {
  return (
    <Section id="about" title="About">
      <p className="w-full font-hand text-2xl text-center font-bold px-10">
        DrawSpace is an open-source platform where creativity, transparency, and collaboration come together to create better tools for everyone.
      </p>
      <Notes />
    </Section>
  )
}

export default About