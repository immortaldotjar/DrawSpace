import Section from "../Section"
import Notes from "./Notes"

const About = () => {
  return (
    <Section id="about" kicker="05" title="About">
      <p className=" text-3xl text-chalk/90 md:text-4xl text-center mb-10">
        DrawSpace is an open-source platform where creativity, transparency, and collaboration come together to create better tools for everyone.
      </p>
      {/* <p className="text-2xl text-accent">what people use it for</p> */}
      <Notes />
    </Section>
  )
}

export default About
