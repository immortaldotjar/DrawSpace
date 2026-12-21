import Section from "../Section"

const steps = [
  { title: "Open a board", text: "One click and you are on an endless canvas. No account needed." },
  { title: "Draw", text: "Pick a tool or press its shortcut key, then style it however you like." },
  { title: "Share", text: "Sign in, share a board and friends draw on it with you, live." },
]

const HowItWorks = () => {
  return (
    <Section id="how" kicker="03" title="How it works">
      <ol className="grid gap-2xl md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="stack-sm gap-xs">
            <span className="text-8xl leading-none text-accent">{index + 1}</span>
            <h3 className="text-3xl">{step.title}</h3>
            <p className="text-xl text-chalk/80">{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export default HowItWorks
