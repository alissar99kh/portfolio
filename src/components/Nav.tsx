import { motion, useScroll, useSpring } from 'framer-motion';

const links = [['#stack', 'Stack'], ['#code', 'Code'], ['#journey', 'Journey']];

export default function Nav() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <nav className="sticky top-0 z-30 border-b border-line bg-blush/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-5 px-[max(5vw,16px)]">
        <a href="#top" className="mr-auto whitespace-nowrap font-serif text-[26px] no-underline">Alissar <i className="text-rose">A.</i></a>
        {links.map(([href, label]) => (
          <a key={href} href={href} className="hidden py-2.5 text-[15px] font-semibold hover:text-rose sm:inline">{label}</a>
        ))}
        <a href="#contact" className="inline-flex min-h-11 items-center rounded-full bg-rose px-5 font-bold text-white hover:brightness-110">Contact</a>
      </div>
      <motion.div className="h-[3px] origin-left bg-gradient-to-r from-rose to-teal" style={{ scaleX: progress }} />
    </nav>
  );
}
