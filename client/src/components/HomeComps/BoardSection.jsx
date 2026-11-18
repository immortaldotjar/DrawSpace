import Section from "../Section"
import Button from "../Button"
import { Carousel } from "react-responsive-carousel"
import "react-responsive-carousel/lib/styles/carousel.min.css"

import ds1 from "../../assets/withoutAuthDrawSpace.png"
import ds2 from "../../assets/withAuthDrawSpace.png"

const BoardSection = ({ onStart }) => {
  const slides = [
    { src: ds2, alt: "DrawSpace board for a signed-in user" },
    { src: ds1, alt: "DrawSpace board without signing in" },
  ]

  return (
    <Section id="board" title="Your Boards">
      <div className="grid grid-cols-1 items-center md:grid-cols-2">
        <div className="p-5 flex justify-center items-center flex-col gap-5">
          <p className="w-full font-hand text-2xl text-neutral-300 font-bold">
            Every great idea begins somewhere. Capture yours on an endless canvas that never runs out of room. No sign-up, no barriers, just you and your imagination.
          </p>
          <Button onClick={onStart} className="px-5 py-4 md:text-[20px] font-hand font-black">Open board</Button>
        </div>

        <div className="w-full px-5 py-5" aria-label="Board previews">
          <Carousel
            
            className="board-carousel rounded-[8px] border border-white/5 shadow-[0px_0px_20px] shadow-black/50 p-2"
            infiniteLoop ={true}
            autoPlay
            
            interval = {5000}
            arrowKeys ={false}
            showIndicators={false}
            showStatus={false}
            showThumbs={false}
            
            swipeable
            useKeyboardArrows
          >
            {slides.map((slide) => (
              <div key={slide.alt} className="flex justify-center items-center rounded-[8px]">
                <img
                  src={slide.src}
                  alt={slide.alt}
                  className="rounded-[8px]"
                />
              </div>
            ))}
          </Carousel>
        </div>
      </div>
    </Section>
  )
}

export default BoardSection