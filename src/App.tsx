import { MotionConfig } from 'framer-motion';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import Nav from './components/Nav';
import Hero from './components/Hero';
import SkillGraph from './components/SkillGraph';
import CodeSection from './components/CodeSection';
import CareerTree from './components/CareerTree';
import Contact from './components/Contact';

export default function App() {
  useSmoothScroll();
  return (
    <MotionConfig reducedMotion="user">
      <Nav />
      <main>
        <Hero />
        <SkillGraph />
        <CodeSection />
        <CareerTree />
        <Contact />
      </main>
      <footer className="py-6 text-center text-sm text-mute">© {new Date().getFullYear()} Alissar Alkhous · Built with React, TypeScript and Tailwind, node by node.</footer>
    </MotionConfig>
  );
}
