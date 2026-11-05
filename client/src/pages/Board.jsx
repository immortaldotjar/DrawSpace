import { useState } from "react"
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
import UserMenu from "../components/AuthComps/UserMenu"
import AuthButtons from "../components/AuthComps/AuthButtons"

const Board = () => {
  const { user, token, logout } = useAuth()

  const [panelOpen, setPanelOpen] = useState(false)

  const {
    elements, setElements, workspaces, activeId,
    selectWorkspace, createWorkspace, renameWorkspace, deleteWorkspace, syncPending,

  } = useWorkspaces(user, token)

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

    setPanelOpen(false)
    logout()
  }

  return (
    <DrawProvider>
      <ViewportProvider>
        <div className="relative w-screen h-screen overflow-hidden">

          {user ? (
            <>
              <WorkspaceButton onClick={() => setPanelOpen((panelOpen) => !panelOpen)} />


              <Panel
                open={panelOpen}
                workspaces={workspaces}
                activeId={activeId}
                userName={user.name}
                onSelect={handleSelect}
                onCreate={handleCreate}
                onRename={renameWorkspace}
                onDelete={deleteWorkspace}
                onSignout={handleSignout}
              />

              <UserMenu user={user} onSignout={handleSignout}/>
            </>
          ) : (

            <AuthButtons />
          )}

          {!panelOpen && <Toolbar onClear={handleClear} offset={!!user} />}

          <Canvas elements={elements} setElements={setElements} />

          <ZoomControl />
        </div>
      </ViewportProvider>
    </DrawProvider>
  )
}

export default Board