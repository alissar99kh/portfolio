import Reveal from './Reveal';

export default function SectionHead({ title, lead, center = false, dark = false }: { title: string; lead: string; center?: boolean; dark?: boolean }) {
  return (
    <Reveal className={`mb-8 md:mb-12 ${center ? 'text-center' : ''}`}>
      <h2 className={`font-serif text-[clamp(34px,5vw,52px)] leading-[1.05] ${dark ? 'text-white' : ''}`}>{title}</h2>
      <p className={`mt-3 max-w-[62ch] text-[17px] ${center ? 'mx-auto' : ''} ${dark ? 'text-[#d8bfd2]' : 'text-mute'}`}>{lead}</p>
    </Reveal>
  );
}
