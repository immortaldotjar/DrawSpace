import Section from "../Section"
import Button from "../Button"

const BoardSection = ({ onStart }) => {
  return (
    <Section id="board" title="Board">
      <p className="w-full font-hand text-md text-neutral-300">
        An infinite canvas for your ideas. Start drawing right away, no account needed. Sign in later to keep more boards and open them on any device.
      </p>
      <Button onClick={onStart}>Open board</Button>
    </Section>
  )
}

export default BoardSection