import { useState } from "react"
import { useNavigate } from "react-router"
import toast from "react-hot-toast"
import Toolbar from "../components/ToolComps/ToolBar"
import Canvas from "../components/CanvasComps/Canvas"
import { DrawProvider } from "../context/DrawContext"
import ZoomControl from "../components/ToolComps/ZoomControl"
import { ViewportProvider } from "../context/ViewportContext"
import { useAuth } from "../context/AuthContext"
import { useWorkspaces } from "../hooks/useWorkspace"
import WorkspaceButton from "../components/WorkspaceComps/WorkspaceButton"
import Panel from "../components/WorkspaceComps/Panel"
import SyncStatus from "../components/WorkspaceComps/SyncStatus"

const Board = () => {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const [panelOpen, setPanelOpen] = useState(false)
  const { elements, setElements, workspaces, activeId, selectWorkspace, createWorkspace, renameWorkspace, deleteWorkspace, syncPending } = useWorkspaces(user, token)

  const handleClear = () => setElements([])

  const handleSelect = async (id) => {
    if (await selectWorkspace(id)) setPanelOpen(false)
  }

  const handleCreate = () => {
    createWorkspace()
    setPanelOpen(false)
  }

  const handleSignout = async () => {
    if (!(await syncPending())) {
      toast.error(
        navigator.onLine
          ? "Some changes haven't synced yet. Try again in a moment."
          : "You're offline. Reconnect so your changes can sync before signing out."
      )
      return
    }

    logout()
    navigate("/signin")
  }

  return (
    <DrawProvider>
      <ViewportProvider>
        <div className="relative w-screen h-screen overflow-hidden">
          {user && (
            <>
              <WorkspaceButton onClick={() => setPanelOpen((prev) => !prev)} />
              <Panel
                open={panelOpen}
                workspaces={workspaces}
                activeId={activeId}
                userName={user.name}
                onSelect={handleSelect}
                onCreate={handleCreate}
                
                onSignout={handleSignout}


                onRename={renameWorkspace}
                onDelete={deleteWorkspace}
              />
              <SyncStatus />
            </>
          )}
          {!panelOpen && <Toolbar onClear={handleClear} />}
          <Canvas elements={elements} setElements={setElements} />
          <ZoomControl />
        </div>
      </ViewportProvider>
    </DrawProvider>
  )
}

export default Board