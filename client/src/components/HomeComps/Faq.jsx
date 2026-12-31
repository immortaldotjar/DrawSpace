import Section from "../Section"

const questions = [
  { q: "Do I need an account?", a: "No. Open a board and start drawing. An account is only needed to keep a workspace of several boards and to share or join live boards." },
  { q: "Where are my boards stored?", a: "Guest boards live on your device. Boards in your account are saved there too and synced in the background." },
  { q: "How do I draw with other people?", a: "Sign in, open your workspace and press share on a board to get an invite link. Anyone who signs in through that link joins the board. You can stop sharing at any time." },
  { q: "Is DrawSpace free?", a: "Yes, and it is open source." },
]

const Faq = () => {
  return (
    <Section id="faq" kicker="06" title="Questions">
      <div className="flex flex-col">
        {questions.map((item) => (
          <details key={item.q} className="group border-b border-dashed border-chalk/30 py-md transition-all ease-in-out">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-md text-3xl hover:text-accent">
              {item.q}
              <span className="text-4xl text-accent transition-transform group-open:rotate-45 ease-in-out">+</span>
            </summary>
            <p className="max-w-3xl pt-sm text-xl text-chalk/80">{item.a}</p>
          </details>
          
        ))}
      </div>
    </Section>
  )
}

export default Faq
