import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, useMotionValueEvent } from "framer-motion";

const looks = {
  tilt: { rotateX: [18, 0], scale: [0.92, 1], y: [80, 0] },
  left: { x: [-90, 0], rotateY: [8, 0] },
  right: { x: [90, 0], rotateY: [-8, 0] },
  zoom: { scale: [0.82, 1], y: [40, 0] },
} as const;

/** Ties a section's entrance to the scroll position. */
export function Scene({ id, look, children }: { id: string; look: keyof typeof looks; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const v = looks[look] as Partial<Record<"x" | "y" | "scale" | "rotateX" | "rotateY", readonly number[]>>;
  const x = useTransform(p, [0, 1], [...(v.x ?? [0, 0])]);
  const y = useTransform(p, [0, 1], [...(v.y ?? [0, 0])]);
  const scale = useTransform(p, [0, 1], [...(v.scale ?? [1, 1])]);
  const rotateX = useTransform(p, [0, 1], [...(v.rotateX ?? [0, 0])]);
  const rotateY = useTransform(p, [0, 1], [...(v.rotateY ?? [0, 0])]);
  const opacity = useTransform(p, [0, 0.6], [0.15, 1]);

  return (
    <div ref={ref} id={id} className="overflow-x-clip">
      <motion.div style={still ? undefined : { x, y, scale, rotateX, rotateY, opacity, transformPerspective: 1200 }}>
        <motion.div
          aria-hidden="true"
          style={{ scaleX: p }}
          className="mx-auto h-px max-w-5xl bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent"
        />
        {children}
      </motion.div>
    </div>
  );
}

const glyphs = "01<>/{}[]=+*#_";

/** Heading text that "compiles" from code symbols when it scrolls into view. */
export function Decode({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const still = useReducedMotion();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (!inView || still) return;
    let n = 0;
    const t = setInterval(() => {
      n += 0.6;
      setShown(text.split("").map((c, i) => (i < n || c === " " ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join(""));
      if (n >= text.length) clearInterval(t);
    }, 28);
    return () => { clearInterval(t); setShown(text); };
  }, [inView, still, text]);

  return <span ref={ref} aria-label={text}>{shown}</span>;
}

const log = [
  "$ git clone your-idea",
  "> discovery: users and goals mapped",
  "> design: data models and API contracts",
  "$ npm run build",
  "> code review passed",
  "> tests passed",
  "$ git push origin main",
  "> deployed. monitoring on.",
];

/** A terminal that stays pinned while scrolling types out a project's life. */
export function Terminal() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [count, setCount] = useState(1);
  useMotionValueEvent(scrollYProgress, "change", (p) => setCount(Math.max(1, Math.ceil(p * 1.15 * log.length))));
  const lines = still ? log : log.slice(0, count);

  return (
    <section ref={ref} className={still ? "py-24" : "h-[240vh]"}>
      <div className="sticky top-0 flex h-screen items-center px-6">
        <div className="glass mx-auto w-full max-w-3xl overflow-hidden rounded-2xl">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
            {["bg-red-400", "bg-yellow-400", "bg-green-400"].map((c) => <i key={c} className={`h-3 w-3 rounded-full ${c}`} />)}
            <span className="ml-2 text-xs text-white/40">synapex: from idea to production</span>
          </div>
          <div className="min-h-[19rem] p-6 font-mono text-sm md:text-base">
            {lines.map((l) => (
              <motion.p key={l} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className={`py-1 ${l.startsWith("$") ? "text-cyan-300" : "text-white/70"}`}>
                {l}
              </motion.p>
            ))}
            <span className="inline-block h-4 w-2 animate-pulse bg-white/80" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Commit-history rail: shows where you are and jumps between sections. */
export function CommitRail({ ids }: { ids: string[] }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);

  return (
    <nav aria-label="Page sections" className="fixed left-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col border-l border-white/15 xl:flex">
      {ids.map((id) => (
        <a key={id} href={`#${id}`} className="group -ml-[5px] flex items-center gap-2 py-1.5">
          <span className={`h-2.5 w-2.5 rounded-full border transition-all ${active === id ? "scale-125 border-cyan-300 bg-cyan-300" : "border-white/40 bg-black"}`} />
          <span className="font-mono text-[11px] text-white/70 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{id}</span>
        </a>
      ))}
    </nav>
  );
}
