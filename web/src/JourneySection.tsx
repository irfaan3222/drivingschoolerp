import { useEffect, useRef } from "react";

const JOURNEY_CSS = `
.gj{font-family:inherit;line-height:1.5;text-align:left}
.gj h2,.gj h3,.gj p{padding:0;text-wrap:balance}
.gj{--gj-red:#D7192D;--gj-ink:#191A20;--gj-bg:#F8F6F2;--gj-mute:#6b6d75;background:var(--gj-bg);color:var(--gj-ink);scroll-margin-top:-90px}
.gj *{box-sizing:border-box}
.gj-pin{padding:72px max(20px,env(safe-area-inset-right,0px)) 72px max(20px,env(safe-area-inset-left,0px))}
.gj-head{max-width:640px;margin:0 auto 28px;text-align:center}
.gj .gj-eyebrow{margin:0 0 8px;color:var(--gj-red);font-size:.75rem;font-weight:700;letter-spacing:.22em}
.gj .gj-title{margin:0;font-size:clamp(1.8rem,3.4vw,2.6rem);font-weight:800;line-height:1.12}
.gj .gj-lead{margin:10px 0 0;color:var(--gj-mute);font-size:.98rem;line-height:1.55}
.gj-stage{position:relative;width:100%;max-width:1240px;margin:0 auto}
.gj-scene{aspect-ratio:16/9;border-radius:18px;overflow:hidden;background:#d5eaf5;box-shadow:0 18px 50px rgba(40,30,20,.12)}
.gj-scene svg{display:block;width:100%;height:100%;font-family:inherit}
.gj-info{display:none}
.gj-track{position:relative;max-width:1000px;margin:28px auto 0}
.gj-line,.gj-fill{position:absolute;left:12.5%;right:12.5%;top:21px;height:2px;background:#e2ddd5}
.gj-fill{left:0;right:0;top:0;background:var(--gj-red);transform-origin:left;transform:scaleX(0)}
.gj .gj-steps{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;list-style:none;margin:0;padding:0}
.gj .gj-step{margin:0;padding:0;border:0;text-align:center;min-width:0}
.gj .gj-step::before,.gj .gj-step::after{content:none}
.gj-btn{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;background:none;border:0;padding:0;font:inherit;color:var(--gj-mute);cursor:pointer}
.gj-ico{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--gj-bg);border:1.5px solid #ddd8d0;transition:background .3s,color .3s,border-color .3s,transform .3s}
.gj svg.gj-i{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.gj-label{font-size:.74rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;line-height:1.35}
.gj-label small{display:block;font-size:.7rem;opacity:.75}
.gj-step.is-on .gj-btn,.gj-step.is-done .gj-btn{color:var(--gj-red)}
.gj-step.is-done .gj-ico{border-color:var(--gj-red)}
.gj-step.is-on .gj-ico{background:var(--gj-red);border-color:var(--gj-red);color:#fff;transform:scale(1.12)}
.gj-btn:focus-visible{outline:2px solid var(--gj-red);outline-offset:4px}
.gj{height:320vh}
.gj .gj-pin{position:sticky;top:0;height:100vh;height:100svh;display:flex;flex-direction:column;justify-content:center;padding-block:16px;overflow:hidden}
.gj .gj-head{margin-bottom:18px;flex:none}
.gj-stage{flex:none;max-width:min(1240px,calc((100vh - 310px) * 1.7778))}
.gj-track{width:100%;flex:none}
.gj-info{display:grid;position:absolute;left:2.5%;top:3.5%;width:min(460px,52%);background:rgba(255,255,255,.94);border-radius:12px;padding:14px 18px;box-shadow:0 8px 24px rgba(25,26,32,.1);backdrop-filter:blur(4px)}
.gj-panel{grid-area:1/1;opacity:0;visibility:hidden;transform:translateY(14px);transition:opacity .45s,transform .45s,visibility .45s}
.gj-panel.is-on{opacity:1;visibility:visible;transform:none}
.gj .gj-num{margin:0 0 3px;color:var(--gj-red);font-size:.66rem;font-weight:700;letter-spacing:.15em}
.gj .gj-h{margin:0 0 4px;font-size:1.05rem;font-weight:800;line-height:1.2}
.gj .gj-text{margin:0;color:var(--gj-mute);font-size:.82rem;line-height:1.45}
@media (max-width:999px){
  .gj-scene{border-radius:12px}
  .gj-stage{max-width:min(640px,calc((100vh - 380px) * 1.7778));min-width:min(100%,280px)}
  .gj-info{position:static;width:auto;margin-top:14px;text-align:center}
  .gj-label{font-size:.64rem;letter-spacing:.04em}
}
@media (max-height:560px){
  .gj .gj-lead{display:none}
  .gj .gj-head{margin-bottom:8px}
  .gj-stage{max-width:min(640px,calc((100vh - 170px) * 1.7778))}
  .gj-ico{width:30px;height:30px}
  .gj-line{top:14px}
  .gj-label{display:none}
  .gj-track{margin-top:12px}
  .gj-info{position:absolute;margin:0;left:2%;top:4%;width:36%;padding:8px 10px;text-align:left}
  .gj .gj-h{font-size:.85rem}
  .gj .gj-num{font-size:.55rem}
  .gj .gj-text{display:none}
}
@media (prefers-reduced-motion:reduce){.gj *{transition:none!important}}
`;

const STAGES = [
  { tab: "Enrol", title: "Start Your Journey", sign: ["START YOUR", "JOURNEY"], colour: "#D7192D", text: "Choose your preferred driving course and complete your admission with our team." },
  { tab: "Train", title: "Learn with Experts", sign: ["LEARN WITH", "EXPERTS"], colour: "#1f7fc4", text: "Build confidence through structured practical lessons with experienced instructors." },
  { tab: "Test", title: "Get Test Ready", sign: ["GET TEST", "READY"], colour: "#191A20", text: "Prepare for your official driving test with guided practice and expert support." },
  { tab: "Get licensed", title: "Drive with Confidence", sign: ["DRIVE WITH", "CONFIDENCE"], colour: "#D7192D", text: "Complete your training journey and take the next step towards independent driving." },
];

const P = 1400;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function buildSceneSvg() {
  const cloud = (x: number, y: number, s: number) =>
    `<path transform="translate(${x} ${y}) scale(${s})" fill="#fff" d="M0 60a40 40 0 0 1 45-38 58 58 0 0 1 105-5 42 42 0 0 1 60 43z"/>`;
  const buildings = range(34).map((i) => {
    const h = 130 + ((i * 83) % 190);
    const x = i * 112;
    const w = 86 + ((i * 37) % 30);
    return (
      `<path fill="${i % 3 ? "#cfd3d9" : "#dcdfe3"}" d="M${x} 650V${650 - h}h${w}V650z"/>` +
      range(Math.floor(h / 34) - 1)
        .map((r) => `<path stroke="#f4f2ee" stroke-width="8" stroke-dasharray="14 12" d="M${x + 14} ${680 - h + r * 34}h${w - 26}"/>`)
        .join("")
    );
  }).join("");
  const tree = (x: number, s: number) =>
    `<g transform="translate(${x} 655) scale(${s})"><path d="M0 0q-14-90 8-180" fill="none" stroke="#8a6a4a" stroke-width="13"/><g fill="#3f8a55"><path d="M8-180q-70-35-105 25q55-35 105-25M8-180q70-45 112 12q-55-30-112-12M8-180q-40-70-100-45q60 0 100 45M8-180q35-75 98-55q-60 8-98 55"/></g></g>`;
  const house = (x: number, c: string) =>
    `<g transform="translate(${x} 655)"><path fill="${c}" d="M0 0v-105h190V0z"/><path fill="#a9483c" d="M-18-105 95-175l113 70z"/><path fill="#fff" d="M25-75h38v38H25zM128-75h38v38h-38z"/><path fill="#6b4634" d="M78 0v-62h34V0z"/></g>`;
  const cone = (x: number) =>
    `<g transform="translate(${x} 668)"><path fill="#f2762e" d="M-20 0-6-62H6L20 0z"/><path fill="#fff" d="M-13-28h26l-3-13h-20z"/><path fill="#c85a1c" d="M-28 0h56v9h-56z"/></g>`;
  const hSign = (x: number) =>
    `<g transform="translate(${x} 660)"><path stroke="#5d6068" stroke-width="8" d="M0 0v-120"/><circle cy="-145" r="36" fill="#fff" stroke="#D7192D" stroke-width="10"/><text y="-131" text-anchor="middle" font-size="40" font-weight="800" fill="#191A20">H</text></g>`;
  const props =
    `<g transform="translate(0 0)">${tree(120, 1)}${house(230, "#f0d9a8")}<g transform="translate(520 655)"><path fill="#fff" d="M0 0v-150h270V0z"/><path fill="#D7192D" d="M-10-150h290v-46H-10z"/><text x="135" y="-164" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">GOODLUCK</text><path fill="#bcd9ea" d="M24-112h92v112H24zM150-112h96v70h-96z"/></g>${tree(1420, 0.85)}</g>` +
    `<g transform="translate(${P} 0)">${tree(160, 0.9)}${[330, 520, 710, 1340].map(cone).join("")}${house(940, "#cfe3d3")}</g>` +
    `<g transform="translate(${P * 2} 0)">${hSign(220)}${[390, 470, 550, 630, 710].map(cone).join("")}${hSign(860)}${tree(1310, 1)}</g>` +
    `<g transform="translate(${P * 3} 0)">${tree(100, 1.1)}${tree(250, 0.8)}${house(470, "#f3c9b8")}${tree(820, 1)}${tree(1480, 0.9)}${tree(1640, 1.15)}</g>`;
  const billboards = STAGES.map((st, i) =>
    `<g transform="translate(${1150 + i * P} 0)"><path stroke="#565961" stroke-width="22" d="M0 420v240"/><rect x="-250" y="120" width="500" height="300" rx="14" fill="#2c2e35"/><rect x="-236" y="134" width="472" height="272" rx="6" fill="${st.colour}"/><g fill="#fff" text-anchor="middle" font-weight="800"><text y="190" font-size="32" letter-spacing="7" opacity=".85">STEP 0${i + 1}</text><text y="272" font-size="60">${st.sign[0]}</text><text y="342" font-size="60">${st.sign[1]}</text></g><path stroke="#fff" stroke-width="6" d="M-40 375h80"/></g>`
  ).join("");
  const wheel = (x: number) =>
    `<g transform="translate(${x} 742)"><circle r="54" fill="#191A20"/><g class="gj-wheel"><circle r="33" fill="#d9dce1"/>` +
    range(5).map((i) => `<path transform="rotate(${i * 72})" stroke="#70747d" stroke-width="9" d="M0-6v-25"/>`).join("") +
    `<circle r="9" fill="#44474f"/></g></g>`;
  const car = `<g class="gj-car"><ellipse cx="720" cy="795" rx="270" ry="14" fill="#000" opacity=".28"/>
    <path fill="#D7192D" d="M470 742c-14-2-22-16-20-38l8-42c3-16 16-26 34-30l88-14c38-42 78-70 148-72 70-2 108 14 160 76l66 14c28 7 42 22 44 48l2 34c0 14-10 24-26 24z"/>
    <path fill="#9fc6da" d="M602 617c30-32 62-50 112-52v60l-126 3zM730 565c52 0 86 16 126 66l-126-4z"/>
    <path fill="none" stroke="#a80f20" stroke-width="3" d="M722 628v106M600 640v92M868 640c8 30 8 62-2 92"/>
    <path fill="#fff" d="M955 663l38 10q6 12 4 22l-36-8z"/><path fill="#7d0b17" d="M460 660h24l-4 34h-25z"/>
    <path fill="#a80f20" d="M852 627h28q8 14-4 20h-22z"/>
    <rect x="680" y="528" width="64" height="34" rx="6" fill="#fff" stroke="#191A20" stroke-width="3"/><text x="712" y="555" text-anchor="middle" font-size="28" font-weight="800" fill="#D7192D">L</text>
    <text x="724" y="690" text-anchor="middle" font-size="31" font-weight="800" fill="#fff" letter-spacing="2">GOODLUCK</text>
    ${wheel(565)}${wheel(885)}</g>`;
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A red Goodluck training car drives past billboards for the four steps to a licence">
    <rect width="1600" height="900" fill="#d5eaf5"/><circle cx="1390" cy="120" r="58" fill="#ffe3a3"/>
    <g class="gj-layer" data-speed=".08">${range(8).map((i) => cloud(80 + i * 430, 70 + (i % 3) * 55, 0.8 + (i % 2) * 0.4)).join("")}</g>
    <g class="gj-layer" data-speed=".16"><path fill="#a9c7b4" d="M0 650V520q260-150 520-20t560-40 560 20 500-40V650z"/></g>
    <g class="gj-layer" data-speed=".3">${buildings}</g>
    <path fill="#b9cf9a" d="M0 640h1600v60H0z"/>
    <g class="gj-layer" data-speed="1">${props}${billboards}</g>
    <path fill="#d8d3c8" d="M0 668h1600v22H0z"/><path fill="#565961" d="M0 690h1600v170H0z"/><path fill="#c9c3b6" d="M0 860h1600v40H0z"/>
    <path fill="none" stroke="#fff" stroke-width="4" d="M0 708h1600M0 842h1600"/>
    <path class="gj-dash" stroke="#fff" stroke-width="8" stroke-dasharray="70 70" d="M0 818h1600"/>
    ${car}</svg>`;
}

export function JourneySection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const r = rootRef.current;
    if (!r) return;
    const q = (sel: string) => r.querySelector(sel) as HTMLElement;
    const scene = q(".gj-scene");
    scene.innerHTML = buildSceneSvg();
    const layers = Array.from(scene.querySelectorAll<SVGGElement>(".gj-layer"));
    const wheels = Array.from(scene.querySelectorAll<SVGGElement>(".gj-wheel"));
    const dash = scene.querySelector<SVGPathElement>(".gj-dash")!;
    const fill = q(".gj-fill");
    const panels = Array.from(r.querySelectorAll<HTMLElement>(".gj-panel"));
    const steps = Array.from(r.querySelectorAll<HTMLElement>(".gj-step"));
    const reduce = window.matchMedia("(prefers-reduced-motion:reduce)");
    let raf = 0, active = -1, cur = 0, target = 0, last = 0;

    const render = (val: number) => {
      const dist = val * P;
      layers.forEach((el) => el.setAttribute("transform", `translate(${-dist * Number(el.dataset.speed)} 0)`));
      wheels.forEach((el) => el.setAttribute("transform", `rotate(${(dist * 1.7) % 360})`));
      dash.style.strokeDashoffset = String(dist % 140);
      fill.style.transform = `scaleX(${val / 3})`;
    };
    const setActive = (idx: number) => {
      if (idx === active) return;
      active = idx;
      panels.forEach((el, i) => el.classList.toggle("is-on", i === idx));
      steps.forEach((el, i) => {
        el.classList.toggle("is-on", i === idx);
        el.classList.toggle("is-done", i < idx);
        if (i === idx) el.setAttribute("aria-current", "step");
        else el.removeAttribute("aria-current");
      });
    };
    const getStep = () => {
      const rect = r.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      return Math.min(3, Math.floor(pct * 4));
    };
    const tick = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      cur += (target - cur) * (1 - Math.exp(-dt / 220));
      if (reduce.matches || Math.abs(target - cur) < 0.001) cur = target;
      render(cur);
      raf = cur !== target ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    const onScroll = () => {
      target = getStep();
      setActive(target);
      if (!raf && cur !== target) raf = requestAnimationFrame(tick);
    };
    const onClick = (e: Event) => {
      const stepEl = (e.target as HTMLElement).closest(".gj-step") as HTMLElement | null;
      if (!stepEl) return;
      const idx = steps.indexOf(stepEl);
      if (idx < 0) return;
      const top = window.scrollY + r.getBoundingClientRect().top;
      window.scrollTo({ top: top + ((idx + 0.5) / 4) * (r.offsetHeight - window.innerHeight), behavior: "smooth" });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    r.addEventListener("click", onClick);
    cur = target = getStep();
    setActive(target);
    render(cur);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      r.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <>
      <style>{JOURNEY_CSS}</style>
      <section className="gj" id="steps" ref={rootRef} aria-labelledby="gj-title">
        <div className="gj-pin">
          <div className="gj-head">
            <p className="gj-eyebrow">HOW IT WORKS</p>
            <h2 className="gj-title" id="gj-title">From Enrolment to Licence</h2>
            <p className="gj-lead">Every confident driver starts with a journey. We guide you through every step, from your first admission to getting behind the wheel independently.</p>
          </div>
          <div className="gj-stage">
            <div className="gj-scene" />
            <div className="gj-info" aria-live="polite">
              {STAGES.map((st, i) => (
                <div className="gj-panel" key={st.tab}>
                  <p className="gj-num">STAGE 0{i + 1} · {st.tab.toUpperCase()}</p>
                  <h3 className="gj-h">{st.title}</h3>
                  <p className="gj-text">{st.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="gj-track">
            <div className="gj-line"><div className="gj-fill" /></div>
            <ol className="gj-steps">
              <li className="gj-step"><button type="button" className="gj-btn"><span className="gj-ico"><svg className="gj-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4" /><path d="M2 21c0-4 3-7 7-7s7 3 7 7M19 8v6M16 11h6" /></svg></span><span className="gj-label"><small>01</small>Enrol</span></button></li>
              <li className="gj-step"><button type="button" className="gj-btn"><span className="gj-ico"><svg className="gj-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2" /><path d="M3.5 10.5 10 12M20.5 10.5 14 12M12 14v7" /></svg></span><span className="gj-label"><small>02</small>Train</span></button></li>
              <li className="gj-step"><button type="button" className="gj-btn"><span className="gj-ico"><svg className="gj-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H5v17h14V4h-4M9 3h6v3H9zM8 13l3 3 5-6" /></svg></span><span className="gj-label"><small>03</small>Test</span></button></li>
              <li className="gj-step"><button type="button" className="gj-btn"><span className="gj-ico"><svg className="gj-i" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 2.5 4 .5.5 4L22 12l-2.5 3-.5 4-4 .5L12 22l-3-2.5-4-.5-.5-4L2 12l2.5-3 .5-4 4-.5zM8 12l3 3 5-6" /></svg></span><span className="gj-label"><small>04</small>Get licensed</span></button></li>
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
