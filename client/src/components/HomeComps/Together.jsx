import Section from "../Section"
import Note from "../Note"

const cards = [
  { title: "Live rooms", text: "Share a board and everyone draws on it at the same time. You see who is in the room and what they change.", tilt: -1 },
  { title: "Works offline", text: "Boards are saved on your device, so you can keep drawing with no internet. Changes sync in the background once you are back online.", tilt: 1 },
  { title: "Install it", text: "DrawSpace is a PWA. Add it to your home screen or desktop and it opens like an app.", tilt: -1 },
]

const Together = () => {
  return (
    <Section id="together" kicker="04" title="Draw together, anywhere">
      <div className="grid gap-xl md:grid-cols-3">
        {cards.map((card) => (
          <Note
            key={card.title}
            title={card.title}
            tilt={card.tilt}
            color="var(--color-ink)"
            textColor="var(--color-chalk)"
            stroke="var(--color-chalk)"
            border="dashed"
            tapeStyle="none"
            shadow={false}
            fold={0}
            radius={10}
            padding="1.5rem"
          >
            <p>{card.text}</p>
          </Note>
        ))}
      </div>
    </Section>
  )
}

export default Together
