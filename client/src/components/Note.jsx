import StickIt from "cozy-stickit"

const Note = (props) => (
  <StickIt width="100%" stroke="var(--color-ink)" textColor="var(--color-ink)" {...props} />
)

export default Note
