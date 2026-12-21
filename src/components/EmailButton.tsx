import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { profile } from '../data';

// "Email me" opens the mail app; the address stays visible with a one-click copy, for people without a mail app.
export default function EmailButton({ dark = false }: { dark?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked: the address is still visible */ }
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={`mailto:${profile.email}`} className="inline-flex min-h-11 items-center rounded-full bg-rose px-5 font-bold text-white transition hover:-translate-y-0.5 hover:brightness-110">Email me</a>
      <div className={`relative flex min-h-11 items-center gap-2 rounded-full border py-1 pl-4 pr-1 text-[15px] ${dark ? 'border-white/30 text-white' : 'border-ink/20 text-ink'}`}>
        <span className="select-all">{profile.email}</span>
        <button type="button" onClick={copy} className={`min-h-9 rounded-full px-3 text-sm font-semibold transition ${dark ? 'bg-white/15 hover:bg-white/25' : 'bg-petal hover:bg-rose-soft'}`} aria-label="Copy email address">
          {copied ? 'Copied' : 'Copy'}
        </button>
        <AnimatePresence>
          {copied && (
            <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              className="absolute -top-10 right-0 rounded-lg bg-teal px-3 py-1 text-sm font-semibold text-white shadow-lg" role="status">
              Email copied
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
