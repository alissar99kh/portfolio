import { animate, AnimatePresence, motion, useInView } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { hubLinks, hubs, type Hub } from '../data';
import SectionHead from './SectionHead';

type N = { key: string; kind: 'core' | 'hub' | 'leaf'; label: string; hub?: Hub; x: number; y: number; w: number; h: number; ph: number; parent?: number; delay: number };
type E = { a: number; b: number; cross?: boolean; pulse?: 'rose' | 'teal'; speed: number; off: number };

const photo = `${import.meta.env.BASE_URL}alissar.webp`;

// Lays the graph out for a given width: photo in the middle, six hubs on an ellipse, leaves fanned outward and pushed apart.
function layout(W: number) {
  const wide = W >= 900;
  const H = wide ? 640 : Math.max(560, Math.min(700, W * 1.7));
  const cx = W / 2, cy = H / 2;
  const nodes: N[] = [], edges: E[] = [];
  const core = wide ? 96 : 78;
  nodes.push({ key: 'core', kind: 'core', label: 'Alissar', x: cx, y: cy, w: core, h: core, ph: 0, delay: 0 });
  const rx = wide ? Math.min(W / 2 - 210, 380) : W / 2 - 70, ry = wide ? H * 0.31 : H * 0.38;
  hubs.forEach((h, i) => {
    const a = ((wide ? i * 60 : i * 60 - 90) * Math.PI) / 180;
    const hw = wide ? 204 : 132;
    const hi = nodes.push({ key: h.id, kind: 'hub', label: h.title, hub: h, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, w: hw, h: wide ? 78 : 44, ph: i * 1.3, delay: 0.1 + i * 0.08 }) - 1;
    edges.push({ a: 0, b: hi, pulse: i % 2 ? 'teal' : 'rose', speed: 1900, off: Math.random() });
    if (!wide) return;
    h.leaves.forEach((t, j) => {
      const la = a + (j - (h.leaves.length - 1) / 2) * 0.55;
      const lw = t.length * 7.9 + 28, lh = 30;
      const li = nodes.push({ key: `${h.id}-${j}`, kind: 'leaf', label: t, hub: h, x: nodes[hi].x + Math.cos(la) * 175, y: nodes[hi].y + Math.sin(la) * 128, w: lw, h: lh, ph: i + j * 0.9, parent: hi, delay: 0.45 + i * 0.06 + j * 0.03 }) - 1;
      edges.push({ a: hi, b: li, pulse: Math.random() < 0.4 ? 'rose' : undefined, speed: 2600, off: Math.random() });
    });
  });
  // push overlapping leaves apart; keep a wide gap around hubs so leaves never slide into them
  const leaves = nodes.filter(n => n.kind === 'leaf'), solid = nodes.filter(n => n.kind !== 'leaf');
  const gx = (b: N) => (b.kind === 'leaf' ? 10 : 26), gy = (b: N) => (b.kind === 'leaf' ? 8 : 22);
  for (let k = 0; k < 200; k++) {
    let moved = false;
    for (const a of leaves) {
      for (const b of [...leaves, ...solid]) {
        if (a === b) continue;
        const dx = a.x - b.x || 1, dy = a.y - b.y || 1;
        const ox = (a.w + b.w) / 2 + gx(b) - Math.abs(dx), oy = (a.h + b.h) / 2 + gy(b) - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        const fixed = b.kind !== 'leaf', f = fixed ? 1 : 0.5;
        if (oy < ox) { a.y += Math.sign(dy) * oy * f; if (!fixed) b.y -= Math.sign(dy) * oy * f; }
        else { a.x += Math.sign(dx) * ox * f; if (!fixed) b.x -= Math.sign(dx) * ox * f; }
        moved = true;
      }
      a.x = Math.max(a.w / 2 + 4, Math.min(W - a.w / 2 - 4, a.x));
      a.y = Math.max(a.h / 2 + 4, Math.min(H - a.h / 2 - 4, a.y));
    }
    if (!moved) break;
  }
  hubLinks.forEach(([p, q]) => edges.unshift({ a: nodes.findIndex(n => n.key === p), b: nodes.findIndex(n => n.key === q), cross: true, speed: 0, off: 0 }));
  return { W, H, nodes, edges, wide };
}

export default function SkillGraph() {
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const [sel, setSel] = useState('ai');
  const inView = useInView(wrap, { once: true, amount: 0.3 });
  const g = useMemo(() => (W ? layout(W) : null), [W]);
  const nodeEls = useRef<(HTMLElement | null)[]>([]);
  const lineEls = useRef<(SVGLineElement | null)[]>([]);
  const dotEls = useRef<(SVGCircleElement | null)[]>([]);
  const grow = useRef(0);

  useEffect(() => {
    const el = wrap.current!;
    let last = 0;
    const ro = new ResizeObserver(() => { const w = el.clientWidth; if (Math.abs(w - last) > 8) { last = w; setW(w); } });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // nodes burst out of the centre the first time the graph scrolls into view
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, 1, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: v => { grow.current = v; } });
    return () => c.stop();
  }, [inView]);

  useEffect(() => {
    if (!g) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) grow.current = 1;
    const pos: [number, number][] = g.nodes.map(n => [n.x, n.y]);
    // real rendered heights, so boxes that wrap to two lines stay centred on their point
    const hs = g.nodes.map((n, i) => nodeEls.current[i]?.offsetHeight || n.h);
    let raf = 0;
    const frame = (t: number) => {
      const cx = g.nodes[0].x, cy = g.nodes[0].y;
      g.nodes.forEach((n, i) => {
        const p = Math.max(0, Math.min(1, (grow.current - n.delay) / (1 - n.delay)));
        const host = n.parent !== undefined ? g.nodes[n.parent] : n;
        const bx = reduce ? 0 : Math.sin(t / 1700 + host.ph) * 5, by = reduce ? 0 : Math.cos(t / 1900 + host.ph * 1.7) * 6;
        const ox = n.parent !== undefined && !reduce ? Math.sin(t / 1300 + n.ph) * 2.5 : 0, oy = n.parent !== undefined && !reduce ? Math.cos(t / 1500 + n.ph) * 2.5 : 0;
        const x = cx + (n.x + bx + ox - cx) * p, y = cy + (n.y + by + oy - cy) * p;
        pos[i] = [x, y];
        const el = nodeEls.current[i];
        if (el) { el.style.transform = `translate(${x - n.w / 2}px,${y - hs[i] / 2}px) scale(${0.4 + 0.6 * p})`; el.style.opacity = String(i === 0 ? 1 : p); }
      });
      g.edges.forEach((e, i) => {
        const l = lineEls.current[i]; if (!l) return;
        const [x1, y1] = pos[e.a], [x2, y2] = pos[e.b];
        l.setAttribute('x1', String(x1)); l.setAttribute('y1', String(y1)); l.setAttribute('x2', String(x2)); l.setAttribute('y2', String(y2));
        const d = dotEls.current[i];
        if (d) {
          const k = reduce ? 0.5 : (t / e.speed + e.off) % 1;
          d.setAttribute('cx', String(x1 + (x2 - x1) * k)); d.setAttribute('cy', String(y1 + (y2 - y1) * k));
          d.style.opacity = String(reduce ? 1 : Math.sin(k * Math.PI) * grow.current);
        }
      });
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [g]);

  const active = hubs.find(h => h.id === sel)!;

  return (
    <section id="stack" className="px-[max(5vw,16px)] py-[clamp(48px,7vw,104px)]">
      <div className="mx-auto max-w-[1240px]">
        <SectionHead title="How my stack connects" lead="Every project I build is a graph of small services talking to each other. Pick a node to see where I used it." />
      </div>
      <div ref={wrap} className="relative mx-auto max-w-[1240px]" style={{ height: g?.H ?? 640 }} role="group" aria-label="Skills graph">
        {g && (
          <>
            <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              {g.edges.map((e, i) => <line key={`l${i}`} ref={el => { lineEls.current[i] = el; }} className={`graph-edge ${e.cross ? 'cross' : ''}`} />)}
              {g.edges.map((e, i) => e.pulse ? <circle key={`d${i}`} ref={el => { dotEls.current[i] = el; }} r={e.a === 0 ? 4.5 : 3} className={`graph-pulse ${e.pulse === 'teal' ? 'alt' : ''}`} /> : null)}
            </svg>
            {g.nodes.map((n, i) => {
              const ref = (el: HTMLElement | null) => { nodeEls.current[i] = el; };
              const base = 'absolute left-0 top-0 will-change-transform cursor-pointer';
              if (n.kind === 'core') return (
                <div key={n.key} ref={ref} style={{ width: n.w, height: n.h }} className={`${base} overflow-hidden rounded-full border-4 border-white bg-gradient-to-b from-rose-soft to-rose shadow-[0_0_0_10px_rgb(201_60_110/.2)]`}>
                  <img src={photo} alt="Alissar" className="h-full w-full object-cover object-top scale-125 translate-y-[8%]" />
                </div>
              );
              if (n.kind === 'hub') return (
                <button key={n.key} ref={ref} type="button" onClick={() => setSel(n.hub!.id)} aria-pressed={sel === n.hub!.id}
                  style={{ width: n.w, minHeight: n.h, ['--c' as string]: n.hub!.color }}
                  className={`${base} rounded-[18px] border-2 bg-white px-3.5 pb-3 pt-2.5 text-left shadow-[0_14px_30px_-18px_rgb(80_20_60/.5)] transition-colors ${sel === n.hub!.id ? 'border-[var(--c)]' : 'border-line hover:border-rose-soft'}`}>
                  <b className="flex items-center gap-2 text-base"><span className="h-2.5 w-2.5 rounded-full bg-[var(--c)]" />{n.label}</b>
                  {g.wide && <small className="mt-1 block text-[13px] leading-[1.4] text-mute">{n.hub!.example}</small>}
                </button>
              );
              return (
                <button key={n.key} ref={ref} type="button" onClick={() => setSel(n.hub!.id)} style={{ width: n.w, height: n.h }}
                  className={`${base} whitespace-nowrap rounded-full border-[1.5px] border-line bg-blush font-mono text-[13px] font-medium hover:border-rose-soft`}>
                  {n.label}
                </button>
              );
            })}
          </>
        )}
      </div>

      <motion.div layout className="mx-auto mt-7 grid max-w-[1240px] gap-[clamp(16px,3vw,40px)] rounded-[22px] border bg-white p-[clamp(20px,3vw,32px)] md:grid-cols-[1fr_1.4fr]" style={{ borderColor: active.color }} aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div key={active.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: .3 }}>
            <h3 className="font-serif text-[34px] leading-none">{active.title}</h3>
            <div className="mt-3.5 flex flex-wrap gap-2">{active.leaves.map(l => <span key={l} className="rounded-full bg-petal px-3 py-1 font-mono text-[13px]">{l}</span>)}</div>
          </motion.div>
        </AnimatePresence>
        <AnimatePresence mode="wait">
          <motion.ul key={active.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .3, delay: .05 }} className="m-0 grid list-disc gap-2.5 pl-5 marker:text-rose">
            {active.uses.map(u => <li key={u}>{u}</li>)}
          </motion.ul>
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
