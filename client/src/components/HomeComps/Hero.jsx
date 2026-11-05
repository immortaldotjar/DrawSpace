import { motion } from "motion/react";

import HeroBG from "../../assets/herobg.webp"


const Hero = ({ onStart }) => {
  return (
    <>
      <div className={`border border-white/30 rounded-md h-[20vh] md:h-[80vh] w-full bg-center bg-no-repeat bg-cover `} style={{backgroundImage : `url(${HeroBG})`}}>

      </div>
    </>
  );
};

export default Hero