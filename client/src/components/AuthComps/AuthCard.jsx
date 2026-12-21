import Note from "../Note"

const AuthCard = ({ title, onSubmit, error, children }) => (
  <Note
    as="form"
    title={title}
    onSubmit={onSubmit}
    color="var(--color-note-blue)"
    tilt={1}
    radius={18}
    fold={0}
    padding="2rem"
    tapeStyle="zigzag"
    className="mx-auto max-w-prose"
  >
    {children}
    {error && <p className="text-red-700!">{error}</p>}
  </Note>
)

export default AuthCard
