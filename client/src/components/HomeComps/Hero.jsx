import { motion } from "motion/react";

import HeroBG from "../../assets/herobg.webp";
import Vid from "../../assets/drawspace-vid.webm";

const Hero = ({ onStart, onNavigate }) => {
  return (
    <section className="relative h-[80vh] w-full overflow-hidden rounded-md border border-white/30 bg-slate-950 md:h-[80vh] font-hand">
      <video
        className="absolute inset-0 h-full w-full md:object-cover "
        autoPlay
        loop
        muted
        playsInline
        poster={HeroBG}
      >
        <source src={Vid} type="video/webm" className="rounded-2xl border-2 border-amber-50" />
      </video>

      <div className="absolute inset-0" />

      <div className="relative z-10 flex h-full items-center justify-center p-8 text-center text-white md:justify-start md:p-16 md:text-left ">
        <div className="max-w-full">

          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute z-10 top-0 bg-dark/60 right-0 backdrop-blur-xs md:rounded-md p-4 md:p-8 md:m-2 rounded-b-0 border border-white/5"
          >
            <div className="max-w-full ">
              <p className="text-center mb-3 text-sm font-black uppercase tracking-[10px]">
                Create, sketch, share
              </p>

              <h1 className="text-4xl font-black tracking-tight md:text-4xl">
                Your ideas, brought to life.
              </h1>

            </div>
          </motion.div>


          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute w-full md:w-fit left-0 bottom-0 md:left-0 md:bottom-0 z-10 bg-dark/60 backdrop-blur-xs md:rounded-md p-4 md:p-8 md:m-2 border border-white/5 font-black"
          >
            <div className="gap-5 flex justify-center flex-col items-center text-center ">
              <p className=" w-full text-white md:text-xl text-center font-black flex flex-wrap">
                Turn your concepts into polished visuals with a smooth, collaborative canvas built for creators.
              </p>

              <div className="flex w-full items-center justify-center gap-4 ">
                <button
                  type="button"
                  onClick={onStart}
                  className="rounded-full bg-white px-6 py-3 text-md font-semibold text-slate-900 transition hover:bg-slate-200"
                >
                  Start Drawing
                </button>
                <a
                  href="#about"
                  onClick={(event) => {
                    event.preventDefault()
                    onNavigate("about")
                  }}
                  className="rounded-full border border-white/50 bg-white/5 px-6 py-3 text-md font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
                >
                  Explore Features
                </a>
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero