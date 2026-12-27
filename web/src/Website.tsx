import { FormEvent, useEffect, useRef, useState } from "react";

const COURSES = [
  {
    id: "two-wheeler",
    category: "MCWG / MCWOG",
    title: "Two Wheeler",
    desc: "Structured scooter and motorcycle training covering balance, urban traffic judgement and test track practice.",
    img: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "four-wheeler",
    category: "LMV",
    title: "Four Wheeler",
    desc: "Practical car driving lessons in dual-control vehicles covering city roads, parking and highway confidence.",
    img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "heavy-vehicle",
    category: "HMV",
    title: "Heavy Vehicle",
    desc: "Commercial and heavy motor vehicle training focused on precision manoeuvring, road safety and licensing.",
    img: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "refresher",
    category: "Confidence Boost",
    title: "Refresher Training",
    desc: "Tailored one-on-one sessions for licensed drivers who want to feel assured in busy traffic and tight parking.",
    img: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80",
  },
];

const FEATURES = [
  {
    title: "Licence Assistance",
    desc: "Clear guidance through learner's licence paperwork, slot booking and permanent licence test preparation.",
    icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Experienced Instructors",
    desc: "Patient, certified trainers dedicated to calm coaching and dependable defensive driving habits.",
    icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  },
  {
    title: "Well-Maintained Vehicles",
    desc: "Clean, regularly serviced dual-control fleet kept ready for safe, comfortable everyday practice.",
    icon: "M5 17H3v-5l2-5h14l2 5v5h-2m-12 0a2 2 0 104 0m4 0a2 2 0 104 0m-8 0h4",
  },
  {
    title: "Flexible Timings",
    desc: "Morning, evening and weekend batches designed to fit cleanly around work, college or family routines.",
    icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  },
];

const STEPS = [
  { num: "01", title: "Enrol", desc: "Choose your course and register for a batch that suits you.", icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" },
  { num: "02", title: "Train", desc: "Build real-road skill with structured practical sessions.", icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" },
  { num: "03", title: "Test", desc: "Prepare thoroughly for the official RTO driving test.", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" },
  { num: "04", title: "Get Licensed", desc: "Step onto the road safely with your driving licence.", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
];

const BATCHES = [
  { name: "Morning", days: "Monday – Friday", time: "6:30 AM – 9:30 AM" },
  { name: "Evening", days: "Monday – Friday", time: "4:00 PM – 6:30 PM" },
  { name: "Weekend", days: "Saturday – Sunday", time: "7:00 AM – 12:00 PM" },
];

const Icon = ({ d, className = "h-5 w-5" }: { d: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    if (card) el.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
  };

  const handleEnquiry = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    e.currentTarget.reset();
  };

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#191A20]">
      {/* Sticky Header */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "border-b border-[#EDE7E0] bg-white/95 backdrop-blur" : "bg-transparent"}`}>
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Goodluck Driving School" className="h-9 w-9 rounded bg-white object-contain p-0.5 shadow-sm" />
            <span className={`font-display text-base font-bold tracking-tight sm:text-lg ${scrolled ? "text-[#191A20]" : "text-white"}`}>
              Goodluck <span className="text-[#D7192D]">Driving School</span>
            </span>
          </a>

          <nav className={`hidden items-center gap-7 text-sm font-medium lg:flex ${scrolled ? "text-[#191A20]" : "text-white/90"}`}>
            <a href="#home" className="border-b-2 border-transparent py-1 transition hover:border-[#D7192D] hover:text-[#D7192D]">Home</a>
            <div className="group relative">
              <a href="#courses" className="flex items-center gap-1 border-b-2 border-transparent py-1 transition hover:border-[#D7192D] hover:text-[#D7192D]">
                Courses
                <Icon d="M6 9l6 6 6-6" className="h-3.5 w-3.5" />
              </a>
              <div className="invisible absolute left-0 top-full w-48 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100">
                <div className="rounded-lg border border-[#EDE7E0] bg-white p-1.5 text-[#191A20] shadow-lg">
                  {COURSES.map((c) => (
                    <a key={c.id} href="#courses" className="block rounded px-3 py-2 text-sm hover:bg-[#F8F6F2] hover:text-[#D7192D]">{c.title}</a>
                  ))}
                </div>
              </div>
            </div>
            <a href="#steps" className="border-b-2 border-transparent py-1 transition hover:border-[#D7192D] hover:text-[#D7192D]">Training &amp; Services</a>
            <a href="#schedule" className="border-b-2 border-transparent py-1 transition hover:border-[#D7192D] hover:text-[#D7192D]">Schedule</a>
            <a href="#about" className="border-b-2 border-transparent py-1 transition hover:border-[#D7192D] hover:text-[#D7192D]">About Us</a>
            <a href="#contact" className="border-b-2 border-transparent py-1 transition hover:border-[#D7192D] hover:text-[#D7192D]">Contact</a>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a href="/login"
              className={`inline-flex items-center gap-2 rounded-full border border-[#D7192D] px-4 py-2 text-sm font-semibold text-[#D7192D] transition hover:bg-[#D7192D] hover:text-white ${scrolled ? "bg-white" : "bg-white/95"}`}>
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" /><circle cx="12" cy="10" r="3" /><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
              </svg>
              Login
            </a>
            <a href="#contact" className="inline-flex items-center gap-1.5 rounded-full bg-[#D7192D] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#b81425]">
              Enroll Now
              <Icon d="M5 12h14M12 5l7 7-7 7" className="h-4 w-4" />
            </a>
          </div>

          <button onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu"
            className={`rounded-md p-2 lg:hidden ${scrolled ? "text-[#191A20]" : "text-white"}`}>
            <Icon d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="border-t border-[#EDE7E0] bg-white px-4 pb-5 pt-3 shadow-md lg:hidden">
            <div className="flex flex-col gap-1 text-sm font-medium text-[#191A20]">
              {[["Home", "#home"], ["Courses", "#courses"], ["Training & Services", "#steps"], ["Schedule", "#schedule"], ["About Us", "#about"], ["Contact", "#contact"]].map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded px-3 py-2.5 hover:bg-[#F8F6F2]">{label}</a>
              ))}
              <div className="mt-3 flex gap-2 border-t border-[#EDE7E0] pt-3">
                <a href="/login" className="inline-flex flex-1 items-center justify-center rounded-full border border-[#D7192D] px-4 py-2.5 text-sm font-semibold text-[#D7192D]">Login</a>
                <a href="#contact" onClick={() => setMenuOpen(false)} className="inline-flex flex-1 items-center justify-center rounded-full bg-[#D7192D] px-4 py-2.5 text-sm font-semibold text-white">Enroll Now</a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section – Minimal & Impactful */}
      <section id="home" className="relative flex min-h-[86vh] items-center overflow-hidden bg-[#191A20] pt-20">
        <img
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=85"
          alt="Red car on a mountain road at sunset"
          className="hero-zoom absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#191A20]/90 via-[#191A20]/60 to-[#191A20]/20" />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/75">Goodluck Driving School</p>
            <h1 className="font-display mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl">
              Learn to Drive.<br />
              <span className="text-[#D7192D]">Drive with Confidence.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">
              Professional driving lessons, experienced instructors and flexible training designed to get you confidently on the road.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#courses" className="inline-flex items-center gap-2 rounded-full bg-[#D7192D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b81425]">
                Join a Course
                <Icon d="M5 12h14M12 5l7 7-7 7" className="h-4 w-4" />
              </a>
              <a href="#about" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                <Icon d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" className="h-5 w-5" />
                Watch Our Training
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D7192D]">Why Choose Us</p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Thoughtful Training for Real Roads</h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-lg border border-[#EDE7E0] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#F8F6F2] text-[#D7192D]">
                <Icon d={f.icon} />
              </span>
              <h3 className="font-display mt-5 text-base font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#77736F]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Courses */}
      <section id="courses" className="border-y border-[#EDE7E0] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D7192D]">Our Courses</p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Programmes for Every Learner</h2>
            </div>
            <div className="flex gap-2">
              <button onClick={() => scrollToCourse(slide - 1)} aria-label="Previous course"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EDE7E0] text-[#191A20] transition hover:border-[#D7192D] hover:text-[#D7192D]">
                <Icon d="M15 19l-7-7 7-7" className="h-4 w-4" />
              </button>
              <button onClick={() => scrollToCourse(slide + 1)} aria-label="Next course"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EDE7E0] text-[#191A20] transition hover:border-[#D7192D] hover:text-[#D7192D]">
                <Icon d="M9 5l7 7-7 7" className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div ref={trackRef} className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible">
            {COURSES.map((c) => (
              <div key={c.id} className="group min-w-[270px] snap-start overflow-hidden rounded-lg border border-[#EDE7E0] bg-[#F8F6F2] transition hover:border-[#D7192D]/50 lg:min-w-0">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={c.img} alt={c.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D7192D]">{c.category}</span>
                  <h3 className="font-display mt-1 text-lg font-bold">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#77736F]">{c.desc}</p>
                  <a href="#contact" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#191A20] transition group-hover:text-[#D7192D]">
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
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D7192D]">How It Works</p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">From Enrolment to Licence</h2>
        </div>

        <div className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="hidden lg:absolute lg:left-6 lg:right-6 lg:top-5 lg:block lg:h-px lg:bg-[#EDE7E0]" />
          {STEPS.map((s) => (
            <div key={s.num} className="relative">
              <div className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7192D] bg-[#F8F6F2] text-[#D7192D]">
                <Icon d={s.icon} className="h-4 w-4" />
              </div>
              <p className="mt-4 text-xs font-semibold tracking-widest text-[#D7192D]">{s.num}</p>
              <h3 className="font-display mt-1 text-lg font-bold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#77736F]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Training Schedule */}
      <section id="schedule" className="border-y border-[#EDE7E0] bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="overflow-hidden rounded-lg border border-[#EDE7E0]">
            <img
              src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80"
              alt="Modern driving lesson vehicle"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D7192D]">Training Schedule</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Batches That Fit Your Week</h2>
            <div className="mt-8 divide-y divide-[#EDE7E0] border-y border-[#EDE7E0]">
              {BATCHES.map((b) => (
                <div key={b.name} className="flex flex-wrap items-center justify-between gap-2 py-4">
                  <div>
                    <p className="font-display font-bold">{b.name}</p>
                    <p className="text-sm text-[#77736F]">{b.days}</p>
                  </div>
                  <span className="text-sm font-semibold text-[#D7192D]">{b.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D7192D]">About Us</p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Focused on Safe, Confident Driving</h2>
          <p className="mt-4 leading-relaxed text-[#77736F]">
            Goodluck Driving School combines patient instruction, structured practical lessons and well-maintained dual-control vehicles so every learner builds lasting road confidence.
          </p>
          <p className="mt-3 leading-relaxed text-[#77736F]">
            From first-time two-wheeler and car learners to heavy vehicle licensing and refresher courses, our team guides you clearly through every step from enrolment to the driving test.
          </p>
        </div>
        <div className="overflow-hidden rounded-lg border border-[#EDE7E0]">
          <img
            src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1000&q=80"
            alt="Student driving lesson on open road"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
      </section>

      {/* Contact & Admission */}
      <section id="contact" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-[#EDE7E0] bg-white p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D7192D]">Contact &amp; Admission</p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Enquire About a Course</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#77736F]">
                Share your details and preferred batch timing. Our team will get back to you with course options and documentation guidance.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="https://wa.me/" target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#191A20] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D7192D]">
                  WhatsApp Us
                </a>
                <a href="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D7192D] px-5 py-2.5 text-sm font-semibold text-[#D7192D] transition hover:bg-[#D7192D] hover:text-white">
                  Portal Login
                </a>
              </div>
            </div>

            <form onSubmit={handleEnquiry} className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <input className="rounded-md border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D]" placeholder="Full Name" required />
              <input className="rounded-md border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D]" placeholder="Phone Number" type="tel" required />
              <input className="rounded-md border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D]" placeholder="Email Address" type="email" />
              <select className="rounded-md border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D]" defaultValue="Four Wheeler – LMV">
                {COURSES.map((c) => <option key={c.id}>{c.title} – {c.category}</option>)}
              </select>
              <select className="rounded-md border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D] sm:col-span-2" defaultValue="Morning">
                {BATCHES.map((b) => <option key={b.name}>{b.name} ({b.time})</option>)}
              </select>
              <textarea className="rounded-md border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D] sm:col-span-2" rows={3} placeholder="Message (optional)" />
              <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                <button type="submit" className="rounded-full bg-[#D7192D] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#b81425]">
                  Submit Enquiry
                </button>
                {submitted && <span className="text-sm font-medium text-emerald-700">Thank you. Your enquiry has been noted.</span>}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Final CTA Band */}
      <section className="border-t border-[#EDE7E0] bg-[#EDE7E0]/60 py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Ready to Start Your Driving Journey?</h2>
            <p className="mt-1.5 text-sm text-[#77736F]">Join Goodluck Driving School and take your first step towards confident driving.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="#contact" className="rounded-full bg-[#D7192D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b81425]">Enrol Now</a>
            <a href="#contact" className="rounded-full border border-[#191A20] px-6 py-3 text-sm font-semibold text-[#191A20] transition hover:bg-[#191A20] hover:text-white">Contact Us</a>
          </div>
        </div>
      </section>

      {/* Premium 5-Column Footer */}
      <footer className="bg-[#191A20] text-[#F8F6F2]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="Goodluck Driving School" className="h-9 w-9 rounded bg-white object-contain p-0.5" />
              <span className="font-display text-base font-bold">Goodluck</span>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-white/65">
              Structured driving lessons, experienced instructors and complete licence guidance for safe, confident drivers.
            </p>
            <p className="mt-3 text-xs font-semibold text-[#D7192D]">Drive with Confidence.</p>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {[["Home", "#home"], ["About Us", "#about"], ["Our Courses", "#courses"], ["Training & Services", "#steps"], ["Schedule", "#schedule"], ["Contact Us", "#contact"]].map(([l, h]) => (
                <li key={l}><a href={h} className="transition hover:text-[#D7192D]">{l}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Our Courses</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {COURSES.map((c) => (
                <li key={c.id}><a href="#courses" className="transition hover:text-[#D7192D]">{c.title}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Contact</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>Phone: Add school phone</li>
              <li><a href="https://wa.me/" target="_blank" rel="noreferrer" className="transition hover:text-[#D7192D]">WhatsApp Enquiry</a></li>
              <li>Email: Add school email</li>
              <li>Hours: Mon – Sun, 6:30 AM – 6:30 PM</li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Student Zone</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li><a href="/login" className="transition hover:text-[#D7192D]">Student / Staff Login</a></li>
              <li><a href="#schedule" className="transition hover:text-[#D7192D]">Book a Class</a></li>
              <li><a href="#contact" className="transition hover:text-[#D7192D]">Enrol Now</a></li>
              <li><a href="#steps" className="transition hover:text-[#D7192D]">FAQs &amp; Steps</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-white/50 sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} Goodluck Driving School. All rights reserved.</p>
            <div className="flex gap-5">
              <a href="#contact" className="hover:text-white">Privacy Policy</a>
              <a href="#contact" className="hover:text-white">Terms &amp; Conditions</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Back to top button */}
      {scrolled && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top"
          className="fixed bottom-5 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-[#191A20] text-white shadow-lg transition hover:bg-[#D7192D]">
          <Icon d="M5 15l7-7 7 7" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
