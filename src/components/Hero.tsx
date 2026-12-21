import { animate, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { profile, stats } from '../data';

const photo = `${import.meta.env.BASE_URL}alissar.webp`;
const ease = [0.22, 1, 0.36, 1] as const;

function CountUp({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.6, ease: 'easeOut', onUpdate: x => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

// Waits for the web fonts (at most 1.2 s) so the hero never paints in a fallback font and then jumps.
function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let done = false;
    const go = () => { if (!done) { done = true; setReady(true); } };
    Promise.all([document.fonts.load('400 1em "Instrument Serif"'), document.fonts.load('600 1em Manrope')]).then(go, go);
    const t = setTimeout(go, 1200);
    return () => clearTimeout(t);
  }, []);
  return ready;
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const ready = useFontsReady();
  const on = <T,>(v: T) => (ready ? v : undefined);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // gentle parallax: the portrait drifts slower than the page as you scroll away
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <header id="top" ref={ref} className="px-[max(1.5vw,10px)] pt-3">
      <div className="stage-bg stage-dots relative mx-auto grid min-h-[min(88vh,780px)] max-w-[1440px] grid-cols-1 overflow-hidden rounded-[30px] p-[clamp(28px,4vw,56px)] text-[#fbe9f0] min-[861px]:grid-cols-2 min-[861px]:grid-rows-[1fr_auto]">
        <motion.img
          src={photo} alt="Portrait of Alissar Alkhous"
          style={{ y: photoY }}
          initial={{ opacity: 0, y: 60, scale: 0.96 }}
          animate={on({ opacity: 1, y: 0, scale: 1 })}
          transition={{ duration: 1.2, ease, delay: 0.15 }}
          className="order-2 mx-auto mt-5 block w-[min(100%,420px)] max-w-none min-[861px]:absolute min-[861px]:bottom-0 min-[861px]:left-[70%] min-[861px]:mt-0 min-[861px]:h-[94%] min-[861px]:w-auto min-[861px]:-translate-x-1/2"
        />

        <motion.div style={{ y: textY }} className="relative z-[2] order-1 max-w-[560px] self-center">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={on({ opacity: 1, y: 0 })} transition={{ duration: .7, ease }} className="text-lg font-bold text-rose-bright">
            Hello, I'm {profile.name}
          </motion.p>
          <h1 className={`mb-6 mt-3 ${ready ? '' : 'hidden'}` + " font-serif text-[clamp(48px,6.4vw,92px)] leading-[1.02] text-white"}>
            {profile.title.split(' ').map((w, i) => (
              <motion.span key={i} className="mr-[.25em] inline-block" initial={{ opacity: 0, y: 40 }} animate={on({ opacity: 1, y: 0 })} transition={{ duration: .8, ease, delay: .1 + i * .08 }}>{w}</motion.span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={on({ opacity: 1, y: 0 })} transition={{ duration: .7, ease, delay: .5 }} className="flex flex-wrap gap-3">
            <a href={`mailto:${profile.email}`} className="inline-flex min-h-11 items-center rounded-full bg-rose px-5 font-bold text-white transition hover:-translate-y-0.5 hover:brightness-110">Email me</a>
            <a href={profile.linkedin} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-white/60 px-5 font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10">LinkedIn</a>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={on({ opacity: 1, y: 0 })} transition={{ duration: .7, ease, delay: .65 }}
            className="mt-7 max-w-[380px] rounded-[20px] border border-white/15 bg-white/[.07] p-4 backdrop-blur-md">
            <p className="mb-2.5 text-sm text-[#e6cfe0]">Experienced in</p>
            <div className="flex flex-wrap gap-1.5">
              {profile.experienced.map((s, i) => (
                <motion.span key={s} initial={{ opacity: 0, scale: .6 }} animate={on({ opacity: 1, scale: 1 })} transition={{ delay: .8 + i * .06, type: 'spring', stiffness: 300, damping: 18 }}
                  className={`rounded-full px-2.5 py-1 font-mono text-[13px] font-semibold ${i === 0 ? 'bg-rose-bright text-plum' : 'bg-white/10 text-white'}`}>{s}</motion.span>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <div className="relative z-[2] order-4 col-span-full mt-6 grid grid-cols-1 items-end gap-6 min-[861px]:mt-0 min-[861px]:grid-cols-[1fr_1.3fr]">
          <motion.p initial={{ opacity: 0 }} animate={on({ opacity: 1 })} transition={{ delay: .9, duration: .8 }} className="max-w-[34ch] text-[15px] text-[#e6cfe0]">{profile.intro}</motion.p>
          <div className="grid grid-cols-3 gap-3 rounded-2xl bg-plum/85 p-3.5 min-[861px]:gap-5 min-[861px]:bg-transparent min-[861px]:p-0">
            {stats.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={on({ opacity: 1, y: 0 })} transition={{ delay: 1 + i * .12, duration: .7, ease }}
                className="border-b-[1.5px] border-white/25 pb-2.5 [text-shadow:0_2px_12px_rgb(20_8_24/.8)]">
                <strong className="block font-serif text-[clamp(36px,4vw,52px)] font-normal leading-none text-white"><CountUp to={s.value} suffix={s.suffix} /></strong>
                <span className="text-[13px] text-[#e6cfe0] sm:text-sm">{s.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] hidden h-[9%] bg-gradient-to-b from-transparent to-plum/85 min-[861px]:block" />
      </div>
    </header>
  );
}
