import { Fragment } from 'react';
import { profile } from '../data';
import EmailButton from './EmailButton';
import Reveal from './Reveal';

const rows: [string, import('react').ReactNode][] = [
  ['Email', profile.email],
  ['LinkedIn', <a href={profile.linkedin} target="_blank" rel="noopener" className="underline decoration-rose-soft underline-offset-4 hover:text-rose">{profile.linkedinHandle}</a>],
  ['Based in', profile.location],
  ['Education', profile.education],
  ['Languages', profile.languages],
];

export default function Contact() {
  return (
    <section id="contact" className="bg-petal px-[max(5vw,16px)] py-[clamp(48px,7vw,104px)]">
      <div className="mx-auto grid max-w-[1240px] items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <h2 className="font-serif text-[clamp(40px,6vw,72px)] leading-[1.05]">Have a system that needs building?</h2>
          <p className="mb-7 mt-3 max-w-[62ch] text-[17px] text-mute">I'm happy to talk about full stack roles, secure platforms and AI integrations, on site in Damascus or remote.</p>
          <EmailButton />
        </Reveal>
        <Reveal delay={0.15}>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-5 gap-y-3">
            {rows.map(([k, v]) => (<Fragment key={k}><dt className="text-mute">{k}</dt><dd className="m-0 font-semibold [overflow-wrap:anywhere]">{v}</dd></Fragment>))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
