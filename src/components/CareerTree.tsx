import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { career } from '../data';
import SectionHead from './SectionHead';

type Branch = { d: string; ox: number; oy: number; ex: number; ey: number; leaves: { x: number; y: number; a: number; light: boolean }[]; tag: string; now: boolean; pw: number };
type Geo = { W: number; H: number; narrow: boolean; trunk: string; roots: string[]; ground: { cx: number; cy: number; rx: number; ry: number }; crown: { leaves: { x: number; y: number; a: number; light: boolean }[]; buds: { x: number; y: number; r: number; deep: boolean }[] }; branches: Branch[] };

const LEAF = 'M0 0C7 -9 19 -10 28 0C19 10 7 9 0 0Z';

// Measures the cards and draws a tree around them: a tapered trunk with real roots, a crown, and a curved branch to each card.
function measure(tree: HTMLDivElement): Geo {
  const W = tree.clientWidth, H = tree.clientHeight, narrow = W < 728;
  const cx = narrow ? 30 : W / 2, top = 18, bot = H - 70;
  const sx = (y: number) => cx + (narrow ? Math.sin(y / 90) * 3 : Math.sin(y / 160) * 9);
  const wd = (y: number) => (narrow ? 3 : 5) + ((y - top) / (bot - top)) * (narrow ? 4 : 11) + Math.max(0, (y - bot + 70) / 70) ** 2 * (narrow ? 6 : 14);
  const L: string[] = [], R: string[] = [];
  for (let y = top; y <= bot; y += 8) { L.push(`${(sx(y) - wd(y)).toFixed(1)},${y}`); R.unshift(`${(sx(y) + wd(y)).toFixed(1)},${y}`); }
  const trunk = `M${L.join(' L')} L${R.join(' L')} Z`;

  const bx = sx(bot), w0 = wd(bot);
  // on phones the trunk sits 30px from the edge, so the roots are a smaller, symmetric flare that fits on both sides
  const rootSet: (readonly [number, number, number])[] = narrow
    ? [[1, 30, 7], [-1, 28, 7], [1, 20, 13], [-1, 19, 12]]
    : [[1, 130, 8], [-1, 120, 10], [1, 70, 20], [-1, 64, 18]];
  const roots = rootSet.map(([d, len, drop]) =>
    `M${bx + d * w0 * 0.1} ${bot - (narrow ? 18 : 30)} Q${bx + d * len * 0.35} ${bot - 2} ${bx + d * len} ${bot + drop} Q${bx + d * len * 0.3} ${bot + drop * 0.75} ${bx + d * w0 * 0.9} ${bot + 4} Z`);

  const crown = { leaves: [] as Geo['crown']['leaves'], buds: [] as Geo['crown']['buds'] };
  const n = narrow ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.38, r = narrow ? 18 : 30;
    crown.leaves.push({ x: sx(top) + Math.cos(a) * 4, y: top + 4, a: (a * 180) / Math.PI, light: i % 2 === 1 });
    if (i % 2 === 0) crown.buds.push({ x: sx(top) + Math.cos(a) * r, y: top + Math.sin(a) * r * 0.8, r: narrow ? 4 : 6, deep: i % 4 === 0 });
  }

  const branches = [...tree.querySelectorAll<HTMLElement>('[data-card]')].map((c, i) => {
    const s = career[i], right = narrow || c.dataset.side === 'r';
    const ey = c.offsetTop + 34, ex = right ? c.offsetLeft : c.offsetLeft + c.offsetWidth;
    const oy = ey - (narrow ? 12 : 34), ox = sx(oy), dir = right ? 1 : -1;
    const pw = s.tag.length > 3 ? 50 : 42, s0 = ox + (dir * pw) / 2, dx = ex - s0;
    const P = (t: number): [number, number] => { const u = 1 - t; return [u * u * u * s0 + 3 * u * u * t * (s0 + dx * 0.45) + 3 * u * t * t * (s0 + dx * 0.55) + t * t * t * ex, u * u * u * oy + 3 * u * u * t * oy + 3 * u * t * t * ey + t * t * t * ey]; };
    const leaves = narrow ? [] : [0.3, 0.55, 0.8].map((t, j) => { const [x, y] = P(t); return { x, y, a: (right ? 0 : 180) + (j % 2 ? 1 : -1) * 50 * dir, light: (i + j) % 2 === 1 }; });
    return { d: `M${s0} ${oy} C${s0 + dx * 0.45} ${oy}, ${s0 + dx * 0.55} ${ey}, ${ex} ${ey}`, ox, oy, ex, ey, leaves, tag: s.tag, now: !!s.now, pw };
  });
  return { W, H, narrow, trunk, roots, ground: narrow ? { cx: bx, cy: bot + 9, rx: 30, ry: 5 } : { cx: bx, cy: bot + 14, rx: 170, ry: 14 }, crown, branches };
}

export default function CareerTree() {
  const tree = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [shown, setShown] = useState<boolean[]>(() => career.map(() => false));
  const show = useCallback((i: number) => setShown(s => (s[i] ? s : s.map((v, j) => v || j === i))), []);

  // the trunk grows downward with the scroll, from the crown to the roots
  const { scrollYProgress } = useScroll({ target: tree, offset: ['start 80%', 'end 95%'] });
  const grow = useSpring(scrollYProgress, { stiffness: 90, damping: 25 });
  const clipH = useTransform(grow, v => Math.max(0.02, v) * (geo?.H ?? 0));

  useLayoutEffect(() => {
    const el = tree.current!;
    const draw = () => setGeo(measure(el));
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    document.fonts?.ready.then(draw);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) setShown(career.map(() => true)); }, []);

  return (
    <section id="journey" className="px-[max(5vw,16px)] py-[clamp(48px,7vw,104px)]">
      <div className="mx-auto max-w-[1240px]"><SectionHead center title="My path, branch by branch" lead="Roots at university, newest growth at the top." /></div>
      <div ref={tree} className="relative mx-auto grid max-w-[1120px] grid-cols-[84px_minmax(0,1fr)] pb-[70px] pt-14 md:grid-cols-[minmax(0,1fr)_220px_minmax(0,1fr)] md:pb-[110px] md:pt-[70px]">
        {geo && (
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="bark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3b6c7" /><stop offset="1" stopColor="#c93c6e" /></linearGradient>
              <clipPath id="growclip"><motion.rect x="0" y="0" width={geo.W} style={{ height: clipH }} /></clipPath>
            </defs>
            <g clipPath="url(#growclip)">
              <ellipse className="ground" cx={geo.ground.cx} cy={geo.ground.cy} rx={geo.ground.rx} ry={geo.ground.ry} />
              {geo.roots.map((d, i) => <path key={i} className="root" d={d} />)}
              <path className="trunk" d={geo.trunk} />
            </g>
            {geo.crown.leaves.map((l, i) => (
              <g key={`c${i}`} transform={`translate(${l.x} ${l.y}) rotate(${l.a})`}>
                <motion.path className={`leaf ${l.light ? 'light' : ''}`} d={LEAF} style={{ animationDelay: `${-i * 0.4}s` }} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.05, type: 'spring', stiffness: 200, damping: 12 }} />
              </g>
            ))}
            {geo.crown.buds.map((b, i) => <motion.circle key={`b${i}`} className={`bud ${b.deep ? 'deep' : ''}`} cx={b.x} cy={b.y} initial={{ r: 0 }} whileInView={{ r: b.r }} viewport={{ once: true }} transition={{ delay: 0.5 + i * 0.08, type: 'spring' }} />)}
            {geo.branches.map((b, i) => (
              <g key={`br${i}`}>
                <motion.path className="twig" d={b.d} initial={{ pathLength: 0 }} animate={{ pathLength: shown[i] ? 1 : 0 }} transition={{ duration: 0.8, ease: 'easeOut' }} />
                {b.leaves.map((l, j) => (
                  <g key={j} transform={`translate(${l.x} ${l.y}) rotate(${l.a})`}>
                    <motion.path className={`leaf ${l.light ? 'light' : ''}`} d={LEAF} style={{ animationDelay: `${-(i + j) * 0.5}s` }} initial={{ scale: 0 }} animate={{ scale: shown[i] ? 1 : 0 }} transition={{ delay: 0.45 + j * 0.12, type: 'spring', stiffness: 220, damping: 12 }} />
                  </g>
                ))}
                <motion.circle className="bud deep" cx={b.ex} cy={b.ey} initial={{ r: 0 }} animate={{ r: shown[i] ? 5 : 0 }} transition={{ delay: 0.7 }} />
                <motion.g className={`pill ${b.now ? 'now' : ''}`} style={{ transformOrigin: `${b.ox}px ${b.oy}px` }} initial={{ scale: 0 }} animate={{ scale: shown[i] ? 1 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}>
                  <rect x={b.ox - b.pw / 2} y={b.oy - 13} width={b.pw} height={26} rx={13} />
                  <text x={b.ox} y={b.oy}>{b.tag}</text>
                </motion.g>
              </g>
            ))}
          </svg>
        )}
        {career.map((s, i) => {
          const side = i % 2 ? 'l' : 'r';
          return (
            <motion.article key={i} data-card data-side={side}
              style={{ gridRow: `${i + 1} / span 2` }}
              className={`relative col-start-2 mb-7 self-start max-md:!row-auto ${side === 'l' ? 'md:col-start-1' : 'md:col-start-3'}`}
              initial={{ opacity: 0, x: side === 'l' ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              onViewportEnter={() => show(i)}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}>
              <div className={`rounded-[22px] border p-5 shadow-[0_20px_44px_-32px_rgb(80_20_60/.7)] transition hover:-translate-y-1 hover:shadow-[0_26px_50px_-28px_rgb(80_20_60/.7)] ${s.now ? 'border-transparent bg-rose text-white' : 'border-line bg-white'}`}>
                <div className={`font-mono text-[13px] font-semibold ${s.now ? 'text-[#ffe1ea]' : 'text-rose'}`}>{s.when}</div>
                <h3 className="mt-1.5 text-[19px] font-bold leading-tight">{s.title}</h3>
                <div className={`mt-0.5 text-[15px] ${s.now ? 'text-[#ffe1ea]' : 'text-mute'}`}>{s.where}</div>
                <ul className={`mt-3 grid list-disc gap-1.5 pl-[18px] text-[15px] ${s.now ? 'marker:text-white' : 'marker:text-teal'}`}>{s.points.map(p => <li key={p}>{p}</li>)}</ul>
                {s.tags.length > 0 && <div className="mt-3.5 flex flex-wrap gap-1.5">{s.tags.map(t => <span key={t} className="rounded-full bg-petal px-2.5 py-1 font-mono text-[13px] text-ink">{t}</span>)}</div>}
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
