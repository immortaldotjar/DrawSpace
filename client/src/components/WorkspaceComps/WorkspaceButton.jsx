import { PiSidebarSimple } from "react-icons/pi"

const WorkspaceButton = ({ onClick }) => {
    return (
        <button onClick={onClick} className="fixed top-md left-xl -translate-x-1/2 btn-icon btn-icon-idle surface shadow-panel z-20">
            <PiSidebarSimple />
        </button>
    )
}

export default WorkspaceButton