import { pickStyle } from "./styleOptions";



const createId = () => Date.now() * 1000 + Math.floor(Math.random() * 1000)

const STICKY_SIZE = { width: 200, height: 180 }

const createElement = (id, type, x1, y1, x2, y2, style) => {
  if (type === "sticky") {
    return {
      id,
      type,
      x1: x1 - STICKY_SIZE.width / 2,
      y1: y1 - STICKY_SIZE.height / 2,
      x2: x1 + STICKY_SIZE.width / 2,
      y2: y1 + STICKY_SIZE.height / 2,
      text: "",
      ...pickStyle(type, style),
    };
  }

  if (type === "pencil") {
    return { id, type, points: [{ x: x1, y: y1 }], ...pickStyle(type, style) };
  }
  return { id, type, x1, y1, x2, y2, ...pickStyle(type, style) };
}

const moveElement = (ele, newMinX, newMinY) => {

  if (ele.type === "text") {
    return {
      ...ele,
      x: newMinX,
      y: newMinY
    }
  }

  if (ele.type === "pencil") {
    const xs = ele.points.map((p) => p.x);
    const ys = ele.points.map((p) => p.y);
    const offsetX = newMinX - Math.min(...xs);
    const offsetY = newMinY - Math.min(...ys);

    return {
      ...ele,
      points: ele.points.map((p) => ({ x: p.x + offsetX, y: p.y + offsetY })),
    };
  }

  const minX = Math.min(ele.x1, ele.x2);
  const minY = Math.min(ele.y1, ele.y2);
  const offsetX = newMinX - minX;
  const offsetY = newMinY - minY;

  return { ...ele, x1: ele.x1 + offsetX, y1: ele.y1 + offsetY, x2: ele.x2 + offsetX, y2: ele.y2 + offsetY };
}

const createTextElement = (id, x, y, text, style) => {
  return { id, type: "text", x, y, text, ...pickStyle("text", style) }
}

const isElementEmpty = (ele) => {
  if (ele.type === "pencil") return ele.points.length < 2

  if (ele.type === "text") return ele.text.trim() === ""

  return ele.x1 === ele.x2 && ele.y1 === ele.y2
}

export { createId, createElement, moveElement, createTextElement, isElementEmpty };