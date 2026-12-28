import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import type { ReactNode } from 'react';
import './AnimatedDrivingHero.css';

type Props = {
  carSrc?: string;
  joinHref?: string;
  trainingHref?: string;
};
type Size = { w: number; h: number };
type P = MotionValue<number>;

const EASE_IN_OUT = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Road geometry in stage pixels. Narrow screens get a simpler curve below the text. */
function roadPath({ w, h }: Size): string {
  const pt = (x: number, y: number) => `${(x * w).toFixed(1)} ${(y * h).toFixed(1)}`;
  if (w < 800) return `M${pt(-0.12, 0.99)} C${pt(0.3, 1.0)} ${pt(0.22, 0.79)} ${pt(0.55, 0.8)} S${pt(0.95, 0.77)} ${pt(1.18, 0.66)}`;
  return `M${pt(-0.05, 0.95)} C${pt(0.2, 0.9)} ${pt(0.55, 1.0)} ${pt(0.71, 0.84)} C${pt(0.86, 0.68)} ${pt(0.6, 0.63)} ${pt(0.66, 0.46)} C${pt(0.73, 0.27)} ${pt(0.95, 0.36)} ${pt(0.87, 0.14)} C${pt(0.82, 0.01)} ${pt(0.79, -0.04)} ${pt(0.83, -0.18)}`;
}
const roadWidth = ({ w }: Size) => Math.max(58, Math.min(120, w * 0.078));
/** How far along the path the car is, for a given scroll progress. */
const carAt = (p: number, narrow: boolean) => 0.08 + EASE_IN_OUT(clamp((p - 0.06) / 0.86)) * (narrow ? 0.48 : 0.5);

function AnimatedRoad({ d, width, progress }: { d: string; width: number; progress: P }) {
  const draw = useTransform(progress, [0, 0.3], [0.16, 1]);
  const grow = useTransform(progress, [0.08, 0.22], [3, width]);
  const edge = useTransform(grow, v => v + 10);
  return (
    <g fill="none" strokeLinecap="round">
      <motion.path d={d} stroke="#191A20" strokeOpacity={0.09} style={{ pathLength: draw, strokeWidth: edge }} transform="translate(8 12)" />
      <motion.path d={d} stroke="#D7192D" style={{ pathLength: draw, strokeWidth: grow }} />
    </g>
  );
}

function RoadMarkings({ d, width, progress }: { d: string; width: number; progress: P }) {
  const draw = useTransform(progress, [0.12, 0.42], [0, 1]);
  const opacity = useTransform(progress, [0.12, 0.16], [0, 1]);
  return (
    <motion.g style={{ opacity }}>
      <mask id="adh-reveal" maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%">
        <motion.path d={d} fill="none" stroke="#fff" strokeWidth={width} style={{ pathLength: draw }} />
      </mask>
      <path d={d} fill="none" stroke="#F8F6F2" strokeWidth={Math.max(4, width * 0.055)} strokeDasharray={`${width * 0.3} ${width * 0.26}`} mask="url(#adh-reveal)" />
    </motion.g>
  );
}

function LandscapeElements({ size, progress }: { size: Size; progress: P }) {
  const opacity = useTransform(progress, [0.42, 0.56], [0, 1]);
  const y = useTransform(progress, [0.42, 1], [46, 0]);
  const { w, h } = size;
  const s = Math.max(0.55, Math.min(1.1, w / 1400));
  const narrow = w < 800;
  return (
    <motion.g style={{ opacity, y }}>
      {!narrow && <path d={`M${w * 0.5} ${h * 0.12}q${w * 0.09} ${-h * 0.1} ${w * 0.18} 0t${w * 0.17} 0t${w * 0.17} 0`} fill="none" stroke="#c9c3b6" strokeWidth={2} />}
      {!narrow && (
        <g transform={`translate(${w * 0.8} ${h * 0.6}) scale(${s})`}>
          <ellipse cx={16} cy={52} rx={24} ry={6} fill="#191A20" opacity={0.1} />
          <path d="M0 0v52" stroke="#6b6d75" strokeWidth={5} />
          <rect x={-22} y={-42} width={44} height={44} rx={6} fill="#fff" stroke="#D7192D" strokeWidth={5} />
          <text y={-10} textAnchor="middle" fontSize={27} fontWeight={700} fill="#D7192D">L</text>
        </g>
      )}
    </motion.g>
  );
}

/** Position and heading both come from the road's own geometry. */
function DrivingCar({ d, size, progress, src }: { d: string; size: Size; progress: P; src: string }) {
  const path = useRef<SVGPathElement>(null);
  const car = useRef<SVGGElement>(null);
  const width = roadWidth(size) * 0.78;
  const height = width * (430 / 197);
  const place = (p: number) => {
    const el = path.current;
    if (!el || !car.current) return;
    const length = el.getTotalLength();
    const at = carAt(p, size.w < 800) * length;
    const point = el.getPointAtLength(at);
    const a = el.getPointAtLength(Math.max(0, at - 8));
    const b = el.getPointAtLength(Math.min(length, at + 8));
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
    car.current.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
  };
  useLayoutEffect(() => place(progress.get()));
  useMotionValueEvent(progress, 'change', place);
  const opacity = useTransform(progress, [0.04, 0.1], [0, 1]);
  return (
    <>
      <path ref={path} d={d} fill="none" />
      <motion.g style={{ opacity }}>
        <g ref={car}>
          <rect x={-width * 0.62} y={-height * 0.46} width={width} height={height * 0.96} rx={width * 0.4} fill="#191A20" opacity={0.3} filter="url(#adh-soft)" />
          <image href={src} x={-width / 2} y={-height / 2} width={width} height={height} />
        </g>
      </motion.g>
    </>
  );
}

function Line({ children, progress, at, accent }: { children: ReactNode; progress: P; at: number; accent?: boolean }) {
  const y = useTransform(progress, [at, at + 0.07], ['105%', '0%']);
  return (
    <span className="adh-mask">
      <motion.span style={{ y }} className={accent ? 'adh-red' : undefined}>{children}</motion.span>
    </span>
  );
}

function HeroTypography({ progress }: { progress: P }) {
  const first = useTransform(progress, [0.4, 0.45], [1, 0]);
  const second = useTransform(progress, [0.44, 0.45, 0.7, 0.75], [0, 1, 1, 0]);
  return (
    <div className="adh-copy" aria-hidden="true">
      <motion.p className="adh-big" style={{ opacity: first }}>
        <Line progress={progress} at={0.14}>LEARN</Line>
        <Line progress={progress} at={0.17}>TO</Line>
        <Line progress={progress} at={0.2}>DRIVE<em>.</em></Line>
      </motion.p>
      <motion.p className="adh-big" style={{ opacity: second }}>
        <Line progress={progress} at={0.45}>DRIVE WITH</Line>
        <Line progress={progress} at={0.5} accent>CONFIDENCE.</Line>
      </motion.p>
    </div>
  );
}

function FinalMessage({ progress, joinHref, trainingHref }: { progress: P; joinHref: string; trainingHref?: string }) {
  const final = useTransform(progress, [0.76, 0.86], [0, 1]);
  const lift = useTransform(progress, [0.76, 0.86], [22, 0]);
  const visibility = useTransform(final, v => (v > 0.05 ? 'visible' : 'hidden'));
  const [soon, setSoon] = useState(false);
  return (
    <>
      <motion.div className="adh-final" style={{ opacity: final, y: lift, visibility }}>
        <h2>GOODLUCK<br /><span className="adh-red">DRIVING SCHOOL</span></h2>
        <p className="adh-desc">Professional driving lessons, experienced instructors and flexible training designed to get you confidently on the road.</p>
        <div className="adh-actions">
          <a className="adh-btn" href={joinHref}>Join a Course →</a>
          {trainingHref
            ? <a className="adh-btn adh-ghost" href={trainingHref}>Watch Our Training</a>
            : <button type="button" className="adh-btn adh-ghost" onClick={() => setSoon(true)}>Watch Our Training</button>}
        </div>
        {soon && <p className="adh-soon" role="status">Training video coming soon.</p>}
      </motion.div>
    </>
  );
}

function ScrollHint({ progress }: { progress: P }) {
  const opacity = useTransform(progress, [0, 0.08], [1, 0]);
  const visibility = useTransform(opacity, v => (v > 0.02 ? 'visible' : 'hidden'));
  return (
    <motion.div className="adh-scroll-hint" style={{ opacity, visibility }} aria-hidden="true">
      <span className="adh-scroll-mouse"><span className="adh-scroll-dot" /></span>
      <span className="adh-scroll-text">Scroll to drive</span>
      <svg className="adh-scroll-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </motion.div>
  );
}

export default function AnimatedDrivingHero({ carSrc = '/assets/car-top.png', joinHref = '#enroll', trainingHref }: Props) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ w: 1440, h: 800 });
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.0005 });
  const still = useMotionValue(1);
  const progress = reduced ? still : smooth;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const d = roadPath(size);
  const width = roadWidth(size);
  // camera: starts close on the car and eases back to the full composition
  const zoom = useTransform(progress, [0, 0.55], [1.16, 1]);

  return (
    <section ref={root} className={`adh${reduced ? ' adh-reduced' : ''}`} aria-label="Learn to drive. Drive with confidence.">
      <div ref={stage} className="adh-stage">
        <motion.svg className="adh-scene" viewBox={`0 0 ${size.w} ${size.h}`} style={{ scale: zoom, originX: 0.66, originY: 0.82 }} aria-hidden="true">
          <defs><filter id="adh-soft" x="-60%" y="-40%" width="220%" height="180%"><feGaussianBlur stdDeviation="7" /></filter></defs>
          <LandscapeElements size={size} progress={progress} />
          <AnimatedRoad d={d} width={width} progress={progress} />
          <RoadMarkings d={d} width={width} progress={progress} />
          <DrivingCar d={d} size={size} progress={progress} src={carSrc} />
        </motion.svg>
        <HeroTypography progress={progress} />
        <FinalMessage progress={progress} joinHref={joinHref} trainingHref={trainingHref} />
        <ScrollHint progress={progress} />
      </div>
    </section>
  );
}
