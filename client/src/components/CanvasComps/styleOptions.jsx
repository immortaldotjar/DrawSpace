import { TEXT_SIZE, DEFAULT_FONT, FONT_FAMILIES } from "./text"

import { TbLineDashed as Dashed, TbLineDotted as Dotted } from "react-icons/tb";

import { BsDash as Stroke } from "react-icons/bs";

import { CgShapeZigzag as Rough } from "react-icons/cg";

import { PiWaveSineBold as Messy } from "react-icons/pi";

import { MdOutlineCheckBoxOutlineBlank as Blank } from "react-icons/md";

import { IoMdSquare as Filled } from "react-icons/io";

import { TbTexture as Hachure } from "react-icons/tb";

import { IoMdGrid as CrossHatch } from "react-icons/io";

import { FaPencil as DefText} from "react-icons/fa6";

import { IoCode as CodeText} from "react-icons/io5";

import { FaFont as NormalText} from "react-icons/fa";

const COLORS = ["#ffffff", "#e03131", "#2f9e34", "#1971c2", "#f08c00"]
const NOTE_COLORS = ["#fff3b0", "#ffd9e2", "#cdeedb", "#d2e4fb", "#e2d8fa", "#ffd9bf"]

const DEFAULT_STYLE = {
    color: COLORS[0],
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 1.2,

    fillStyle: "none",
    fillColor: COLORS[3],
    fontSize: TEXT_SIZE,
    font: DEFAULT_FONT,
    noteColor: NOTE_COLORS[0],

    eraserSize: 16,

}

const STROKE_KEYS = ["color", "strokeWidth", "strokeStyle"]
const SHAPE_KEYS = [...STROKE_KEYS, "roughness", "fillStyle", "fillColor", "font", "fontSize"]

const STYLE_KEYS = {
    pencil: STROKE_KEYS,
    line: [...STROKE_KEYS, "roughness"],
    rectangle: SHAPE_KEYS,
    ellipse: SHAPE_KEYS,
    text: ["color", "font", "fontSize"],
    sticky: ["noteColor", "font", "fontSize"],

    eraser: ["eraserSize"],
}

const pickStyle = (type, source) =>
    Object.fromEntries(
        STYLE_KEYS[type]
            .filter((key) => source[key] !== undefined)
            .map((key) => [key, source[key]])
    )

// const widthLabel = (value) => <span className="w-5 bg-current" style={{ height: value }} />

const STYLE_OPTIONS = [
    { key: "color", label: "Color", kind: "color" },
    {
        key: "strokeWidth",
        label: "Stroke width",
        options: [
            { value: 1, label: <Stroke strokeWidth={0} size={20} /> },
            { value: 2, label: <Stroke strokeWidth={1} size={20} /> },
            { value: 4, label: <Stroke strokeWidth={2} size={20} /> },

        ],
    },
    {
        key: "strokeStyle",
        label: "Stroke style",
        options: [
            { value: "solid", label: <Stroke size={20} /> },
            { value: "dashed", label: <Dashed size={20} /> },
            { value: "dotted", label: <Dotted size={20} /> },
        ],
    },
    {
        key: "roughness",
        label: "Sloppiness",
        options: [
            { value: 0, label: <Stroke /> },
            { value: 1.2, label: <Rough /> },
            { value: 2.4, label: <Messy /> },
        ],
    },
    {
        key: "fillStyle",
        label: "Fill",
        options: [
            { value: "none", label: <Blank /> },
            { value: "hachure", label: <Hachure /> },
            { value: "cross-hatch", label: <CrossHatch /> },
            { value: "solid", label: <Filled /> },
        ],
    },
    { key: "fillColor", label: "Fill color", kind: "color" },
    { key: "noteColor", label: "Note color", kind: "color", colors: NOTE_COLORS },
    {
        key: "font",
        label: "Font",
        options: [
            { value: "hand", label: <span style={{ fontFamily: FONT_FAMILIES.hand }}><DefText/></span> },
            { value: "nunito", label: <span style={{ fontFamily: FONT_FAMILIES.nunito }}><NormalText/></span> },
            { value: "mono", label: <span style={{ fontFamily: FONT_FAMILIES.mono }}><CodeText/></span> },
        ],
    },
    {
        key: "fontSize",
        label: "Font size",
        options: [
            { value: 16, label: "S" },
            { value: 20, label: "M" },
            { value: 28, label: "L" },
            { value: 36, label: "XL" },
        ],
    },


    {
        key: "eraserSize",
        label: "Eraser size",
        options: [
            { value: 8, label: "S" },
            { value: 16, label: "M" },
            { value: 28, label: "L" },
        ],
    },
]

export { COLORS, NOTE_COLORS, DEFAULT_STYLE, STYLE_KEYS, STYLE_OPTIONS, pickStyle }