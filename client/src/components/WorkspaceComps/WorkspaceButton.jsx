import { FaBars } from "react-icons/fa"

const WorkspaceButton = ({ onClick }) => {
    return (
        <div className="fixed top-1.5 left-xs">
            <button onClick={onClick} className="work-btn text-white borderPanel z-20 hover:bg-white/10">
                <FaBars />
            </button>
        </div>
    )
}

export default WorkspaceButton