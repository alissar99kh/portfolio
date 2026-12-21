import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { profile, program, programIssues, programSteps } from '../data';
import SectionHead from './SectionHead';

const KW = /^(import|from|const|let|for|of|await|new|as|async)$/;
const FN = /^(on|once|emit|log|think)$/;

// Tiny syntax highlighter: comments, strings, keywords, calls, numbers.
function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\/\/[^\n]*)|('(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b([A-Za-z_]\w*)\b|(\d+)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const [t, c, s, w, n] = m;
    const cls = c ? 'tk-c' : s ? 'tk-s' : n ? 'tk-n' : w && KW.test(w) ? 'tk-k' : w && FN.test(w) ? 'tk-f' : w && /^(alissar|console)$/.test(w) ? 'tk-v' : '';
    out.push(cls ? <span key={k++} className={cls}>{t}</span> : t);
    last = m.index + t.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

type Out = { id: number; kind: 'issue' | 'ok' | 'boom' | 'next' | 'gap'; text: string };

// Which source line is "running" at each moment (0-based).
const L = { emitter: 3, issues: 15, loop: 20, emit: 21, on: 6, logIssue: 7, forStep: 8, think: 9, logStep: 10, solved: 12, once: 22, boom: 23, next: 25 };

export default function CodeSection() {
  const lines = program.split('\n');
  const box = useRef<HTMLDivElement>(null);
  const termRef = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.3 });
  const [line, setLine] = useState(-1);
  const [out, setOut] = useState<Out[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => { termRef.current?.scrollTo({ top: termRef.current.scrollHeight, behavior: 'smooth' }); }, [out]);

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let id = 0;
    const all: Out[] = [];
    programIssues.forEach(i => { all.push({ id: id++, kind: 'issue', text: `▸ ${i}` }); programSteps.forEach(s => all.push({ id: id++, kind: 'ok', text: `  ✓ ${s}` })); all.push({ id: id++, kind: 'boom', text: 'boom. fixed.' }, { id: id++, kind: 'gap', text: '' }); });
    all.push({ id: id++, kind: 'next', text: `Next problem? → ${profile.email}` });
    if (reduce || !inView) { if (reduce) setOut(all); return; }

    // replays the program on a loop while the section is on screen
    let alive = true;
    const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
    const say = (o: Omit<Out, 'id'>) => alive && setOut(p => [...p, { ...o, id: id++ }]);
    const go = (n: number) => alive && setLine(n);
    (async () => {
      while (alive) {
        setOut([]); go(-1); await wait(700);
        go(L.emitter); await wait(350); go(L.issues); await wait(450);
        for (const i of programIssues) {
          if (!alive) return;
          go(L.loop); await wait(260); go(L.emit); await wait(260);
          go(L.on); await wait(220); go(L.logIssue); say({ kind: 'issue', text: `▸ ${i}` }); await wait(380);
          for (const s of programSteps) { go(L.forStep); await wait(160); go(L.think); await wait(300); go(L.logStep); say({ kind: 'ok', text: `  ✓ ${s}` }); await wait(200); }
          go(L.solved); await wait(260); go(L.once); await wait(220);
          go(L.boom); say({ kind: 'boom', text: 'boom. fixed.' }); say({ kind: 'gap', text: '' }); await wait(650);
        }
        go(L.next); say({ kind: 'next', text: `Next problem? → ${profile.email}` });
        await wait(4200);
      }
    })();
    return () => { alive = false; };
  }, [inView]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(program); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* ignore */ }
  };

  const bar = (label: ReactNode, right: ReactNode) => (
    <div className="flex items-center gap-2 border-b border-[#4a2a52] px-3.5 py-2 font-mono text-[13px] text-[#d8bfd2]">
      <i className="h-[11px] w-[11px] rounded-full bg-rose-bright" /><i className="h-[11px] w-[11px] rounded-full bg-gold" /><i className="h-[11px] w-[11px] rounded-full bg-mint" />
      <span className="ml-2">{label}</span><span className="ml-auto">{right}</span>
    </div>
  );

  return (
    <section id="code" className="flex min-h-svh items-center bg-plum px-[max(5vw,16px)] py-[clamp(28px,5vh,56px)] text-[#f6e6ef]">
      <div ref={box} className="mx-auto w-full max-w-[1240px]">
        <SectionHead dark title="How I handle a problem" lead="Real Node.js: save it as alissar.mjs and run it on Node 18 or newer. Here it runs on a loop, line by line." />
        <div className="grid gap-[18px] lg:grid-cols-[1.3fr_1fr]">
          <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .8 }}
            className="flex flex-col overflow-hidden rounded-[18px] border border-[#4a2a52] bg-plum-deep shadow-[0_30px_60px_-30px_#000]">
            {bar('alissar.mjs', <button type="button" onClick={copy} className="min-h-[34px] rounded-full border border-[#5a3863] bg-[#3a1f42] px-3.5 font-sans font-semibold text-[#f6e6ef] hover:bg-[#4a2a52]">{copied ? 'Copied' : 'Copy'}</button>)}
            <pre className="m-0 overflow-x-hidden py-3.5 font-mono text-[13.5px] leading-[1.62]">
              {lines.map((l, i) => <span key={i} className={`code-line ${line === i ? 'on' : ''}`}><i>{i + 1}</i>{l ? highlight(l) : ' '}</span>)}
            </pre>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .8, delay: .1 }}
            className="flex flex-col overflow-hidden rounded-[18px] border border-[#4a2a52] bg-plum-deep shadow-[0_30px_60px_-30px_#000]">
            {bar('$ node alissar.mjs', <em className="flex items-center gap-2 not-italic text-mint"><b className="ping h-2 w-2 rounded-full bg-mint" />running</em>)}
            {/* the output scrolls inside a box taken out of the layout, so new lines never resize the cards */}
            <div className="relative min-h-[300px] flex-1">
            <div ref={termRef} role="log" aria-label="Program output" className="absolute inset-0 overflow-y-auto whitespace-pre-wrap px-[18px] py-3.5 font-mono text-[13.5px] leading-[1.62]">
              <AnimatePresence initial={false}>
                {out.map(o => (
                  <motion.div key={o.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .25 }} className="min-h-[1.62em]">
                    {o.kind === 'issue' && <span className="font-semibold text-[#ff8fb4]">{o.text}</span>}
                    {o.kind === 'ok' && <span className="text-mint">{o.text}</span>}
                    {o.kind === 'boom' && <motion.span initial={{ scale: .5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }} className="inline-block rounded-md bg-gold px-2 font-semibold text-plum-deep">{o.text}</motion.span>}
                    {o.kind === 'next' && <motion.span initial={{ scale: .6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }} className="inline-block rounded-lg bg-rose px-2.5 py-0.5 font-semibold text-white">{o.text}</motion.span>}
                  </motion.div>
                ))}
              </AnimatePresence>
              {out.at(-1)?.kind === 'next' && <div><span className="text-[#9b7ea3]">$ </span><span className="cursor" /></div>}
            </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
