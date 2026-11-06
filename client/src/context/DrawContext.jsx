import { createContext, useContext, useRef, useState } from "react";
import { DEFAULT_STYLE } from "../components/CanvasComps/styleOptions";

const DrawContext = createContext();

const DrawProvider = ({ children }) => {
  const [tool, setTool] = useState("selection");
  const [style, setStyle] = useState(DEFAULT_STYLE);
  const [selectedIds, setSelectedIds] = useState([]);

  const applyRef = useRef(null);

  const applyStyle = (patch) => {
    setStyle((prev) => ({ ...prev, ...patch }));
    applyRef.current?.(patch);
  };

  const setColor = (color) => applyStyle({ color });

  return (
    <DrawContext.Provider
      value={{
        tool, setTool,
        style, applyStyle, applyRef,
        color: style.color, setColor,
        selectedIds, setSelectedIds,



      }}
    >
      {children}
    </DrawContext.Provider>



  )
}


export { DrawProvider }
export const useDraw = () => useContext(DrawContext);