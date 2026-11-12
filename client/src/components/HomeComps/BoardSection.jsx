import Section from "../Section"
import Button from "../Button"

import ds1 from "../../assets/withoutAuthDrawSpace.png"
import ds2 from "../../assets/withAuthDrawSpace.png"

const BoardSection = ({ onStart }) => {
  return (
    <Section id="board" title="Board">

      <div className="grid md:grid-cols-2 grid-col-1">
        <div className="p-5">
          <p className="w-full font-hand text-md text-neutral-300 font-bold">
            Every great idea begins somewhere. Capture yours on an endless canvas that never runs out of room. No sign-up, no barriers, just you and your imagination.
          </p>
          <Button onClick={onStart}>Open board</Button>
        </div>
        <div className="h-80 w-full px-10 py-5">
          <div className="relative transition-all h-full w-full">
            <img src={ds2} alt="Board" className="absolute hover:scale-110  w-full  -bottom-5 rounded-[10px] transition-all hover:z-20  border border-white/20 shadow-[0px_0px_20px]  shadow-black/50" />
            <img src={ds1} alt="Board" className="absolute hover:scale-110 -top-5 -left-5 rounded-[10px] transition-all  border border-white/20 shadow-[0px_0px_20px] shadow-black/50" />
          </div>
        </div>
      </div>

    </Section>
  )
}

export default BoardSection