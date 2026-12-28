import { useEffect, useRef, useState } from "react";

const STAGES = [
  {
    tab: "Enrol",
    title: "Start Your Journey",
    text: "Visit the Goodluck Driving School entrance, complete admission and pick your batch.",
    bg: "/zone-01.jpg",
  },
  {
    tab: "Train",
    title: "Learn with Experts",
    text: "Practice on calm Kerala countryside roads lined with palms and gentle curves.",
    bg: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=80",
  },
  {
    tab: "Test",
    title: "Get Test Ready",
    text: "Master cones, H-tracks and parking zones before your official RTO driving test.",
    bg: "https://images.unsplash.com/photo-1519817914152-22d216bb9170?auto=format&fit=crop&w=1600&q=80",
  },
  {
    tab: "Get Licensed",
    title: "Drive with Confidence",
    text: "Cruise out onto open golden-hour roads as a confident, licensed driver.",
    bg: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80",
  },
];

export function Journey25D() {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      setProgress(p);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const stage = Math.min(3, Math.floor(progress * 4));

  const jumpTo = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({
      top: top + ((idx + 0.5) / 4) * (el.offsetHeight - window.innerHeight),
      behavior: "smooth",
    });
  };

  return (
    <section id="steps" ref={sectionRef} className="relative h-[320vh] bg-[#F8F6F2]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto mb-4 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D7192D]">How It Works</p>
          <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#191A20] sm:text-4xl">
            From Enrolment to Licence
          </h2>
        </div>

        {/* 2.5D Photorealistic Stage */}
        <div className="relative mx-auto aspect-[16/9] w-full max-w-5xl overflow-hidden rounded-2xl border border-[#EDE7E0] bg-[#191A20] shadow-xl">
          {/* Crossfading background scenes with subtle horizontal parallax */}
          {STAGES.map((st, i) => (
            <img
              key={st.tab}
              src={st.bg}
              alt={st.title}
              style={{
                opacity: i === stage ? 1 : 0,
                transform: `translateX(${(stage - i) * 3 - progress * 4}%) scale(1.08)`,
              }}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out"
            />
          ))}

          {/* Subtle asphalt vignette near bottom */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 to-transparent" />

          {/* Exact transparent red sedan render, flipped right-facing on the road */}
          <div
            className="pointer-events-none absolute bottom-[6%] w-[48%] max-w-[460px] transition-transform duration-300 ease-out sm:bottom-[7%] sm:w-[44%]"
            style={{
              left: `${6 + progress * 40}%`,
            }}
          >
            {/* Soft contact shadow */}
            <div className="absolute -bottom-1.5 left-[8%] right-[8%] h-3 rounded-full bg-black/55 blur-md" />
            <img
              src="/sedan.png"
              alt="Goodluck Driving School red sedan"
              className="relative w-full -scale-x-100 drop-shadow-2xl"
            />
          </div>

          {/* Compact info card in top-left sky area */}
          <div className="pointer-events-none absolute left-3 top-3 max-w-[260px] rounded-xl bg-white/92 p-3 shadow-md backdrop-blur sm:left-5 sm:top-5 sm:max-w-sm sm:p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D7192D] sm:text-[11px]">
              Stage 0{stage + 1} · {STAGES[stage].tab}
            </p>
            <h3 className="font-display mt-0.5 text-sm font-bold text-[#191A20] sm:text-lg">
              {STAGES[stage].title}
            </h3>
            <p className="mt-1 hidden text-xs leading-relaxed text-[#6b6d75] sm:block">
              {STAGES[stage].text}
            </p>
          </div>
        </div>

        {/* Clickable 4-Step Progress Tracker */}
        <div className="relative mx-auto mt-5 w-full max-w-3xl">
          <div className="absolute left-[12.5%] right-[12.5%] top-[17px] h-0.5 bg-[#e2ddd5]">
            <div
              className="h-full origin-left bg-[#D7192D] transition-transform duration-200"
              style={{ transform: `scaleX(${stage / 3})` }}
            />
          </div>
          <div className="relative grid grid-cols-4 gap-2">
            {STAGES.map((st, i) => {
              const active = i === stage;
              const done = i < stage;
              return (
                <button
                  key={st.tab}
                  type="button"
                  onClick={() => jumpTo(i)}
                  className="flex flex-col items-center gap-1.5 text-center"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold transition ${
                      active
                        ? "scale-110 border-[#D7192D] bg-[#D7192D] text-white"
                        : done
                        ? "border-[#D7192D] bg-white text-[#D7192D]"
                        : "border-[#ddd8d0] bg-white text-[#6b6d75]"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider sm:text-xs ${
                      active || done ? "text-[#D7192D]" : "text-[#6b6d75]"
                    }`}
                  >
                    {st.tab}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
