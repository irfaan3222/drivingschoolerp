import { FormEvent, useEffect, useRef, useState } from "react";

const COURSES = [
  {
    id: "two-wheeler",
    category: "MCWG / MCWOG",
    title: "Two Wheeler",
    desc: "Structured scooter & motorcycle training covering balance, traffic sense and RTO test tracks.",
    img: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "four-wheeler",
    category: "LMV",
    title: "Four Wheeler",
    desc: "Hands-on car driving in dual-control modern vehicles with highway, parking and city practice.",
    img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "heavy-vehicle",
    category: "HMV",
    title: "Heavy Vehicle",
    desc: "Professional heavy motor vehicle training focused on safety, manoeuvring and commercial licensing.",
    img: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "refresher",
    category: "Confidence Boost",
    title: "Refresher Training",
    desc: "Tailored sessions for licensed drivers who want to regain confidence in city traffic and parking.",
    img: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80",
  },
];

const FEATURES = [
  {
    title: "Licence Training",
    desc: "Complete guidance from LLR application to your permanent driving licence test.",
    icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Expert Instructors",
    desc: "Certified, patient and experienced trainers focused on calm, safe driving habits.",
    icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  },
  {
    title: "Safe & Modern Vehicles",
    desc: "Well-maintained dual-control fleet inspected regularly for a secure learning experience.",
    icon: "M5 17H3v-5l2-5h14l2 5v5h-2m-12 0a2 2 0 104 0m4 0a2 2 0 104 0m-8 0h4",
  },
  {
    title: "Flexible Batches",
    desc: "Morning, evening and weekend batches designed to fit smoothly around your week.",
    icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  },
];

const STEPS = [
  { num: "01", title: "Enrol", desc: "Register for your preferred course and batch.", icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" },
  { num: "02", title: "Train", desc: "Get practical training with expert instructors.", icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" },
  { num: "03", title: "Test", desc: "Be prepared for the official RTO driving test.", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" },
  { num: "04", title: "Get Licensed", desc: "Receive your driving licence with confidence.", icon: "M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" },
];

const BATCHES = [
  { name: "Morning Batch", days: "Monday – Friday", time: "6:30 AM – 9:30 AM" },
  { name: "Evening Batch", days: "Monday – Friday", time: "4:00 PM – 6:30 PM" },
  { name: "Weekend Batch", days: "Saturday – Sunday", time: "7:00 AM – 12:00 PM" },
];

const Icon = ({ d, className = "h-5 w-5" }: { d: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function Website() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToCourse = (idx: number) => {
    const clamped = Math.max(0, Math.min(COURSES.length - 1, idx));
    setSlide(clamped);
    const el = trackRef.current;
    if (!el) return;
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) el.scrollTo({ left: card.offsetLeft - 8, behavior: "smooth" });
  };

  const handleEnquiry = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    e.currentTarget.reset();
  };

  return (
    <div className="min-h-screen bg-[#FAF7F5] text-[#15151C]">
      {/* Sticky Navbar */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/95 shadow-sm backdrop-blur" : "bg-transparent"}`}>
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="Goodluck Driving School" className="h-10 w-10 rounded-lg bg-white object-contain p-0.5 shadow-sm" />
            <span className={`font-display text-base font-extrabold tracking-tight sm:text-lg ${scrolled ? "text-[#15151C]" : "text-white"}`}>
              Goodluck <span className="text-[#E51B2B]">Driving School</span>
            </span>
          </a>

          <nav className={`hidden items-center gap-7 text-sm font-medium lg:flex ${scrolled ? "text-[#15151C]" : "text-white/90"}`}>
            <a href="#home" className="transition hover:text-[#E51B2B]">Home</a>
            <div className="group relative">
              <a href="#courses" className="flex items-center gap-1 transition hover:text-[#E51B2B]">
                Courses
                <Icon d="M6 9l6 6 6-6" className="h-3.5 w-3.5" />
              </a>
              <div className="invisible absolute left-0 top-full w-52 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100">
                <div className="rounded-xl border border-black/5 bg-white p-2 text-[#15151C] shadow-xl">
                  {COURSES.map((c) => (
                    <a key={c.id} href="#courses" className="block rounded-lg px-3 py-2 text-sm hover:bg-[#F7E9E9] hover:text-[#E51B2B]">{c.title}</a>
                  ))}
                </div>
              </div>
            </div>
            <a href="#steps" className="transition hover:text-[#E51B2B]">Training &amp; Services</a>
            <a href="#schedule" className="transition hover:text-[#E51B2B]">Schedule</a>
            <a href="#about" className="transition hover:text-[#E51B2B]">About Us</a>
            <a href="#contact" className="transition hover:text-[#E51B2B]">Contact</a>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a href="/login"
              className={`inline-flex items-center gap-2 rounded-full border border-[#E51B2B] px-4 py-2 text-sm font-semibold text-[#E51B2B] transition hover:bg-[#E51B2B] hover:text-white ${scrolled ? "bg-white" : "bg-white/95"}`}>
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" /><circle cx="12" cy="10" r="3" /><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
              </svg>
              Login
            </a>
            <a href="#contact" className="inline-flex items-center gap-1.5 rounded-full bg-[#E51B2B] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c81423]">
              Enroll Now
              <Icon d="M5 12h14M12 5l7 7-7 7" className="h-4 w-4" />
            </a>
          </div>

          <button onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu"
            className={`rounded-lg p-2 lg:hidden ${scrolled ? "text-[#15151C]" : "text-white"}`}>
            <Icon d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="border-t border-black/5 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
            <div className="flex flex-col gap-2 text-sm font-medium text-[#15151C]">
              {[["Home", "#home"], ["Courses", "#courses"], ["Training & Services", "#steps"], ["Schedule", "#schedule"], ["About Us", "#about"], ["Contact", "#contact"]].map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-[#F7E9E9]">{label}</a>
              ))}
              <div className="mt-2 flex gap-2 border-t border-black/5 pt-3">
                <a href="/login" className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#E51B2B] px-4 py-2.5 text-sm font-semibold text-[#E51B2B]">
                  Login
                </a>
                <a href="#contact" onClick={() => setMenuOpen(false)} className="inline-flex flex-1 items-center justify-center rounded-full bg-[#E51B2B] px-4 py-2.5 text-sm font-semibold text-white">
                  Enroll Now
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#15151C] pt-20">
        <img
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=85"
          alt="Red sports car on a mountain road at sunset"
          className="hero-zoom absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#15151C]/95 via-[#15151C]/70 to-[#15151C]/25" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full border border-[#E51B2B]/50 bg-[#E51B2B]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#ff6b77]">
              Driving School
            </span>
            <h1 className="font-display mt-5 text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Drive with <span className="text-[#E51B2B]">Confidence</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Professional driving training for a safer, smarter and more confident you. Structured courses from LLR to permanent licence.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#courses" className="inline-flex items-center gap-2 rounded-full bg-[#E51B2B] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#E51B2B]/25 transition hover:bg-[#c81423]">
                Join a Course
                <Icon d="M5 12h14M12 5l7 7-7 7" className="h-4 w-4" />
              </a>
              <a href="#about" className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
                <Icon d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" className="h-5 w-5" />
                Watch Our Training
              </a>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-4 text-sm text-white/80">
              <div className="flex -space-x-2">
                {["#E51B2B", "#3b82f6", "#10b981", "#f59e0b"].map((bg, i) => (
                  <span key={i} style={{ background: bg }} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#15151C] text-xs font-bold text-white">
                    {["A", "R", "S", "K"][i]}
                  </span>
                ))}
              </div>
              <div>
                <p className="font-semibold text-white">5,000+ Happy Learners</p>
                <p className="text-xs text-white/70">4.9 / 5 average learner rating</p>
              </div>
            </div>
          </div>

          {/* Floating Glass Panel */}
          <div className="lg:col-span-5">
            <div className="float-panel rounded-2xl border border-white/15 bg-white/10 p-6 text-white shadow-2xl backdrop-blur-md">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff6b77]">Why learners choose us</p>
              <div className="space-y-4">
                {[
                  ["Flexible Batches", "Morning, evening & weekend slots"],
                  ["Certified Instructors", "Experienced, calm & friendly trainers"],
                  ["Modern Vehicles", "Well-maintained dual-control fleet"],
                  ["Licence Support", "End-to-end help from LLR to DL"],
                ].map(([t, s]) => (
                  <div key={t} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E51B2B]/25 text-[#ff6b77]">
                      <Icon d="M5 13l4 4L19 7" className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{t}</p>
                      <p className="text-xs text-white/70">{s}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Goodluck */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E51B2B]">Why Choose Goodluck</p>
          <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">More Than Just Driving Lessons</h2>
          <p className="mt-3 text-[#77747A]">
            At Goodluck Driving School, we offer structured training, expert instructors and complete support to help you get your driving licence with confidence.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => {
            const first = i === 0;
            return (
              <div key={f.title}
                className={`rounded-2xl p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${first ? "bg-[#E51B2B] text-white" : "border border-black/5 bg-white text-[#15151C]"}`}>
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${first ? "bg-white/20 text-white" : "bg-[#F7E9E9] text-[#E51B2B]"}`}>
                  <Icon d={f.icon} />
                </span>
                <h3 className="font-display mt-5 text-lg font-bold">{f.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${first ? "text-white/85" : "text-[#77747A]"}`}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Our Courses (Dark Charcoal Carousel) */}
      <section id="courses" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#15151C] px-6 py-14 text-white sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E51B2B]">Our Courses</p>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Choose the Right Driving Course for You</h2>
              <p className="mt-2 text-sm text-white/70">Practical, government-compliant training programmes for every learner.</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => scrollToCourse(slide - 1)} aria-label="Previous course"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-[#E51B2B] hover:bg-[#E51B2B]">
                <Icon d="M15 19l-7-7 7-7" className="h-4 w-4" />
              </button>
              <button onClick={() => scrollToCourse(slide + 1)} aria-label="Next course"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-[#E51B2B] hover:bg-[#E51B2B]">
                <Icon d="M9 5l7 7-7 7" className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div ref={trackRef} className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible">
            {COURSES.map((c) => (
              <div key={c.id} className="group min-w-[270px] snap-start overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-[#E51B2B]/60 lg:min-w-0">
                <div className="h-44 overflow-hidden">
                  <img src={c.img} alt={c.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff6b77]">{c.category}</span>
                  <h3 className="font-display mt-1 text-lg font-bold">{c.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">{c.desc}</p>
                  <a href="#contact" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white transition group-hover:text-[#ff6b77]">
                    Enrol now <Icon d="M5 12h14M12 5l7 7-7 7" className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="steps" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E51B2B]">How It Works</p>
          <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Your Driving Licence in 4 Simple Steps</h2>
        </div>

        <div className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="hidden lg:absolute lg:left-16 lg:right-16 lg:top-8 lg:block lg:h-0.5 lg:bg-[#E51B2B]/20" />
          {STEPS.map((s) => (
            <div key={s.num} className="relative flex flex-col items-center text-center">
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-[#E51B2B] text-white shadow-lg shadow-[#E51B2B]/25">
                <Icon d={s.icon} className="h-7 w-7" />
              </div>
              <span className="mt-4 text-xs font-bold tracking-widest text-[#E51B2B]">STEP {s.num}</span>
              <h3 className="font-display mt-1 text-lg font-bold">{s.title}</h3>
              <p className="mt-1.5 max-w-[220px] text-sm text-[#77747A]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1000&q=80"
            alt="Student learning to drive"
            className="h-[380px] w-full object-cover"
          />
          <div className="absolute bottom-4 left-4 rounded-xl bg-[#E51B2B] px-4 py-2 text-xs font-bold text-white shadow">
            Trusted Since Day One
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E51B2B]">About Us</p>
          <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">A Trusted Driving School for Safe Roads</h2>
          <p className="mt-4 leading-relaxed text-[#77747A]">
            With years of experience in driver education, Goodluck Driving School has helped thousands of learners become confident, responsible drivers through structured lessons and patient guidance.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-black/10 pt-6">
            {[["5,000+", "Happy Learners"], ["10+", "Years Experience"], ["3", "Training Centres"]].map(([v, l]) => (
              <div key={l}>
                <p className="font-display text-2xl font-extrabold text-[#E51B2B]">{v}</p>
                <p className="text-xs text-[#77747A]">{l}</p>
              </div>
            ))}
          </div>
          <a href="#contact" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#15151C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#E51B2B]">
            Know More <Icon d="M5 12h14M12 5l7 7-7 7" className="h-4 w-4" />
          </a>
        </div>
      </section>

      {/* Training Schedule */}
      <section id="schedule" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80"
              alt="Modern training car interior"
              className="h-[340px] w-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E51B2B]">Training Schedule</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Batches that Fit Your Week</h2>
            <div className="mt-6 space-y-4">
              {BATCHES.map((b) => (
                <div key={b.name} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
                  <div>
                    <h3 className="font-display font-bold">{b.name}</h3>
                    <p className="text-xs text-[#77747A]">{b.days}</p>
                  </div>
                  <span className="rounded-full bg-[#F7E9E9] px-4 py-1.5 text-sm font-semibold text-[#E51B2B]">{b.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Admission */}
      <section id="contact" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E51B2B]">Contact &amp; Admission</p>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Start Your Driving Journey Today.</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#77747A]">
                Share your details and our team will help you choose the right course, batch timing and licence documentation.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="https://wa.me/" target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95">
                  WhatsApp Us
                </a>
                <a href="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E51B2B] px-5 py-2.5 text-sm font-semibold text-[#E51B2B] transition hover:bg-[#E51B2B] hover:text-white">
                  Staff / ERP Login
                </a>
              </div>
            </div>

            <form onSubmit={handleEnquiry} className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <input className="rounded-xl border border-black/10 bg-[#FAF7F5] px-4 py-3 text-sm outline-none focus:border-[#E51B2B]" placeholder="Full Name" required />
              <input className="rounded-xl border border-black/10 bg-[#FAF7F5] px-4 py-3 text-sm outline-none focus:border-[#E51B2B]" placeholder="Phone Number" type="tel" required />
              <input className="rounded-xl border border-black/10 bg-[#FAF7F5] px-4 py-3 text-sm outline-none focus:border-[#E51B2B]" placeholder="Email Address" type="email" />
              <select className="rounded-xl border border-black/10 bg-[#FAF7F5] px-4 py-3 text-sm outline-none focus:border-[#E51B2B]" defaultValue="Four Wheeler – LMV">
                {COURSES.map((c) => <option key={c.id}>{c.title} – {c.category}</option>)}
              </select>
              <select className="rounded-xl border border-black/10 bg-[#FAF7F5] px-4 py-3 text-sm outline-none focus:border-[#E51B2B] sm:col-span-2" defaultValue="Morning Batch">
                {BATCHES.map((b) => <option key={b.name}>{b.name} ({b.time})</option>)}
              </select>
              <textarea className="rounded-xl border border-black/10 bg-[#FAF7F5] px-4 py-3 text-sm outline-none focus:border-[#E51B2B] sm:col-span-2" rows={3} placeholder="Message (optional)" />
              <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                <button type="submit" className="rounded-full bg-[#E51B2B] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c81423]">
                  Submit Enquiry
                </button>
                {submitted && <span className="text-sm font-medium text-emerald-700">Thank you! We received your enquiry.</span>}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/5 bg-[#15151C] py-8 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Goodluck Driving School. All rights reserved.
      </footer>
    </div>
  );
}
