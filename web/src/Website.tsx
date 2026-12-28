import { FormEvent, useEffect, useState } from "react";
import { JourneySection } from "./JourneySection";

const COURSES = [
  {
    id: "four-wheeler",
    category: "LMV · Four Wheeler",
    title: "Car Driving Training",
    desc: "Structured practical lessons in dual-control vehicles covering city traffic, hill starts, reverse parking and highway confidence.",
    img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "two-wheeler",
    category: "MCWG / MCWOG",
    title: "Two Wheeler",
    desc: "Balanced scooter and motorcycle training with urban road judgement and dedicated test-track preparation.",
    img: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "heavy-vehicle",
    category: "HMV",
    title: "Heavy Vehicle",
    desc: "Commercial vehicle handling focused on precision manoeuvring, road discipline and licensing readiness.",
    img: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "refresher",
    category: "Confidence Boost",
    title: "Refresher Training",
    desc: "Calm, tailored sessions for licensed drivers returning to busy city roads, tight parking and daily commutes.",
    img: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80",
  },
];

const PILLARS = [
  {
    num: "01",
    title: "Licence Assistance",
    desc: "Clear guidance through learner's licence paperwork, slot booking and permanent licence test preparation.",
  },
  {
    num: "02",
    title: "Experienced Instructors",
    desc: "Patient, certified trainers focused on calm coaching and dependable defensive driving habits.",
  },
  {
    num: "03",
    title: "Well-Maintained Fleet",
    desc: "Regularly serviced dual-control vehicles kept clean and ready for safe, comfortable daily practice.",
  },
  {
    num: "04",
    title: "Flexible Batches",
    desc: "Morning, evening and weekend schedules built around work, college and family routines.",
  },
];

const BATCHES = [
  { name: "Morning", days: "Monday – Friday", time: "6:30 AM – 9:30 AM" },
  { name: "Evening", days: "Monday – Friday", time: "4:00 PM – 6:30 PM" },
  { name: "Weekend", days: "Saturday – Sunday", time: "7:00 AM – 12:00 PM" },
];

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function Website() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleEnquiry = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    e.currentTarget.reset();
  };

  const [featuredCourse, ...otherCourses] = COURSES;

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#191A20]">
      {/* Clean Ivory Header */}
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b bg-[#F8F6F2]/95 backdrop-blur-sm transition-colors duration-200 ${
          scrolled ? "border-[#EDE7E0]" : "border-transparent"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex items-center">
            <img src="/logo.png" alt="Goodluck Driving School" className="h-10 w-auto object-contain" />
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#191A20] lg:flex">
            {[
              ["Home", "#home"],
              ["Courses", "#courses"],
              ["Journey", "#steps"],
              ["Schedule", "#schedule"],
              ["About", "#about"],
              ["Contact", "#contact"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="border-b border-transparent py-1 transition hover:border-[#D7192D] hover:text-[#D7192D]"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              href="/login"
              className="inline-flex items-center gap-2 border border-[#191A20]/20 px-4 py-2 text-sm font-medium text-[#191A20] transition hover:border-[#D7192D] hover:text-[#D7192D]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="10" r="3" />
                <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
              </svg>
              Login
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 bg-[#D7192D] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#b51425]"
            >
              Enroll Now
              <Icon d="M5 12h14M12 5l7 7-7 7" />
            </a>
          </div>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="p-2 text-[#191A20] lg:hidden"
          >
            <Icon d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="border-t border-[#EDE7E0] bg-[#F8F6F2] px-4 pb-6 pt-3 lg:hidden">
            <div className="flex flex-col divide-y divide-[#EDE7E0] text-sm font-medium text-[#191A20]">
              {[
                ["Home", "#home"],
                ["Courses", "#courses"],
                ["Journey", "#steps"],
                ["Schedule", "#schedule"],
                ["About", "#about"],
                ["Contact", "#contact"],
              ].map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)} className="py-3">
                  {label}
                </a>
              ))}
            </div>
            <div className="mt-4 flex gap-3">
              <a
                href="/login"
                className="inline-flex flex-1 items-center justify-center border border-[#191A20]/25 py-2.5 text-sm font-medium text-[#191A20]"
              >
                Login
              </a>
              <a
                href="#contact"
                onClick={() => setMenuOpen(false)}
                className="inline-flex flex-1 items-center justify-center bg-[#D7192D] py-2.5 text-sm font-semibold text-white"
              >
                Enroll Now
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Editorial Hero Section */}
      <section id="home" className="border-b border-[#EDE7E0] bg-[#F8F6F2] pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D7192D]">
                Goodluck Driving School · Kerala
              </p>
              <h1 className="font-display mt-4 text-5xl font-bold leading-[1.02] tracking-tight text-[#191A20] sm:text-6xl lg:text-7xl">
                Learn to drive with<br />
                <span className="text-[#D7192D]">quiet confidence.</span>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-[#77736F] sm:text-base">
                Structured practical training, patient certified instructors and complete licence guidance across Edavanna, Mampad, Nilambur, Manjeri and Mankada.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#courses"
                  className="inline-flex items-center gap-2 bg-[#D7192D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b51425]"
                >
                  Explore Courses
                  <Icon d="M5 12h14M12 5l7 7-7 7" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center border border-[#191A20]/25 px-6 py-3 text-sm font-medium text-[#191A20] transition hover:border-[#191A20]"
                >
                  Book Enquiry
                </a>
              </div>
            </div>
          </div>

          {/* Showcase Strip featuring the exact red sedan */}
          <div className="relative mt-14 overflow-hidden border border-[#EDE7E0] bg-gradient-to-b from-[#EDE7E0]/45 to-[#EDE7E0]/85 px-6 pt-10 pb-8 sm:mt-16 sm:px-14 sm:pt-14 sm:pb-10">
            <div className="relative mx-auto max-w-4xl">
              <div className="absolute -bottom-1 left-[10%] right-[10%] h-4 rounded-full bg-black/20 blur-xl" />
              <img
                src="/sedan.png"
                alt="Goodluck Driving School modern red training sedan"
                className="relative mx-auto w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Goodluck – Editorial Index */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D7192D]">Why Goodluck</p>
            <h2 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Built for real Kerala roads.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#77736F]">
              We focus on calm, repeatable road habits—not rushed shortcuts—so learners stay confident long after their driving test.
            </p>
          </div>
          <div className="grid gap-x-10 gap-y-8 border-t border-[#EDE7E0] pt-8 sm:grid-cols-2 lg:col-span-8 lg:border-t-0 lg:pt-0">
            {PILLARS.map((p) => (
              <div key={p.num} className="border-t border-[#EDE7E0] pt-5">
                <span className="font-display text-xs font-semibold tracking-widest text-[#D7192D]">{p.num}</span>
                <h3 className="font-display mt-2 text-lg font-bold text-[#191A20]">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#77736F]">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Courses – Asymmetric Editorial Layout */}
      <section id="courses" className="border-y border-[#EDE7E0] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EDE7E0] pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D7192D]">Our Courses</p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Programmes for every learner
              </h2>
            </div>
            <a href="#contact" className="text-sm font-semibold text-[#191A20] underline decoration-[#D7192D] underline-offset-4 hover:text-[#D7192D]">
              Enquire for batch fees
            </a>
          </div>

          {/* Featured Lead Course */}
          <div className="mt-10 grid items-center gap-8 border-b border-[#EDE7E0] pb-12 lg:grid-cols-12">
            <div className="overflow-hidden border border-[#EDE7E0] lg:col-span-7">
              <img
                src={featuredCourse.img}
                alt={featuredCourse.title}
                className="aspect-[16/10] w-full object-cover transition duration-500 hover:scale-[1.03]"
              />
            </div>
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D7192D]">
                {featuredCourse.category}
              </p>
              <h3 className="font-display mt-2 text-3xl font-bold text-[#191A20]">{featuredCourse.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#77736F] sm:text-base">{featuredCourse.desc}</p>
              <a
                href="#contact"
                className="mt-6 inline-flex items-center gap-2 border border-[#191A20] px-5 py-2.5 text-sm font-semibold text-[#191A20] transition hover:bg-[#191A20] hover:text-white"
              >
                Enrol in this course
                <Icon d="M5 12h14M12 5l7 7-7 7" />
              </a>
            </div>
          </div>

          {/* Secondary Editorial Course List */}
          <div className="divide-y divide-[#EDE7E0]">
            {otherCourses.map((c) => (
              <div key={c.id} className="grid items-center gap-6 py-8 md:grid-cols-12">
                <div className="overflow-hidden border border-[#EDE7E0] md:col-span-3">
                  <img src={c.img} alt={c.title} className="aspect-[4/3] w-full object-cover transition duration-500 hover:scale-[1.04]" />
                </div>
                <div className="md:col-span-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D7192D]">{c.category}</p>
                  <h3 className="font-display mt-1 text-xl font-bold text-[#191A20]">{c.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-[#77736F] md:col-span-4">{c.desc}</p>
                <div className="md:col-span-2 md:text-right">
                  <a href="#contact" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#191A20] transition hover:text-[#D7192D]">
                    Enrol <Icon d="M5 12h14M12 5l7 7-7 7" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Journey Section (Original Background + Exact Sedan) */}
      <JourneySection />

      {/* Training Schedule – Minimal Timetable */}
      <section id="schedule" className="border-y border-[#EDE7E0] bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="overflow-hidden border border-[#EDE7E0] lg:col-span-6">
            <img
              src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80"
              alt="Modern driving lesson vehicle interior"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D7192D]">Training Schedule</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Batches that fit your week</h2>
            <div className="mt-8 divide-y divide-[#EDE7E0] border-y border-[#EDE7E0]">
              {BATCHES.map((b) => (
                <div key={b.name} className="flex flex-wrap items-center justify-between gap-2 py-5">
                  <div>
                    <p className="font-display text-lg font-bold text-[#191A20]">{b.name}</p>
                    <p className="text-sm text-[#77736F]">{b.days}</p>
                  </div>
                  <span className="text-sm font-semibold text-[#D7192D]">{b.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Us – Editorial Split */}
      <section id="about" className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D7192D]">About Us</p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Focused on safe, responsible driving.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#77736F] sm:text-base">
            Goodluck Driving School serves learners across Edavanna, Mampad, Nilambur, Manjeri and Mankada with patient instruction, structured practical lessons and well-maintained dual-control vehicles.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#77736F] sm:text-base">
            Whether you are learning on a two-wheeler, car or heavy vehicle, our team supports you clearly from admission through your official driving test.
          </p>
        </div>
        <div className="overflow-hidden border border-[#EDE7E0] lg:col-span-7">
          <img
            src="/zone-01.jpg"
            alt="Goodluck Driving School entrance building in Kerala"
            className="aspect-[16/10] w-full object-cover"
          />
        </div>
      </section>

      {/* Contact & Admission */}
      <section id="contact" className="border-t border-[#EDE7E0] bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D7192D]">Contact &amp; Admission</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Enquire about a course
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#77736F]">
              Share your details and preferred batch timing. Our team will reach out with course options and documentation guidance.
            </p>
            <div className="mt-6 space-y-2 text-sm text-[#191A20]">
              <p>Near Seethihaji Bridge, Edavanna</p>
              <p>
                <a href="tel:+917994665538" className="font-semibold hover:text-[#D7192D]">+91 79946 65538</a>
              </p>
              <p>
                <a href="mailto:goodluckedv@gmail.com" className="hover:text-[#D7192D]">goodluckedv@gmail.com</a>
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://wa.me/917994665538"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#191A20] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D7192D]"
              >
                WhatsApp Us
              </a>
              <a
                href="/login"
                className="inline-flex items-center gap-2 border border-[#191A20]/25 px-5 py-2.5 text-sm font-medium text-[#191A20] transition hover:border-[#D7192D] hover:text-[#D7192D]"
              >
                Staff Login
              </a>
            </div>
          </div>

          <form onSubmit={handleEnquiry} className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <input
              className="border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D]"
              placeholder="Full Name"
              required
            />
            <input
              className="border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D]"
              placeholder="Phone Number"
              type="tel"
              required
            />
            <input
              className="border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D]"
              placeholder="Email Address"
              type="email"
            />
            <select
              className="border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D]"
              defaultValue="Car Driving Training – LMV · Four Wheeler"
            >
              {COURSES.map((c) => (
                <option key={c.id}>{c.title} – {c.category}</option>
              ))}
            </select>
            <select
              className="border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D] sm:col-span-2"
              defaultValue="Morning"
            >
              {BATCHES.map((b) => (
                <option key={b.name}>{b.name} ({b.time})</option>
              ))}
            </select>
            <textarea
              className="border border-[#EDE7E0] bg-[#F8F6F2] px-4 py-3 text-sm outline-none focus:border-[#D7192D] sm:col-span-2"
              rows={3}
              placeholder="Message (optional)"
            />
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button
                type="submit"
                className="bg-[#D7192D] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#b51425]"
              >
                Submit Enquiry
              </button>
              {submitted && (
                <span className="text-sm font-medium text-emerald-700">
                  Thank you. Your enquiry has been noted.
                </span>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Charcoal 4-Column Footer */}
      <footer className="bg-[#191A20] text-[#F8F6F2]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-14 sm:gap-10 sm:px-6 lg:grid-cols-4 lg:px-8 lg:py-16">
          <div className="col-span-2 lg:col-span-1">
            <img src="/logo.png" alt="Goodluck Driving School" className="h-11 w-auto object-contain" />
            <p className="mt-4 text-xs leading-relaxed text-white/65">
              Structured driving lessons, experienced instructors and complete licence guidance for safe, confident drivers.
            </p>
            <p className="mt-3 text-xs font-semibold text-[#D7192D]">Drive with Confidence.</p>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {[
                ["Home", "#home"],
                ["Courses", "#courses"],
                ["Journey", "#steps"],
                ["Schedule", "#schedule"],
                ["About Us", "#about"],
                ["Contact", "#contact"],
              ].map(([l, h]) => (
                <li key={l}>
                  <a href={h} className="transition hover:text-[#D7192D]">{l}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Our Courses</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {COURSES.map((c) => (
                <li key={c.id}>
                  <a href="#courses" className="transition hover:text-[#D7192D]">{c.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Contact</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>Near Seethihaji Bridge, Edavanna</li>
              <li>
                <a href="tel:+917994665538" className="transition hover:text-[#D7192D]">+91 79946 65538</a>
              </li>
              <li>
                <a href="https://wa.me/917994665538" target="_blank" rel="noreferrer" className="transition hover:text-[#D7192D]">
                  WhatsApp Enquiry
                </a>
              </li>
              <li>
                <a href="mailto:goodluckedv@gmail.com" className="transition hover:text-[#D7192D]">goodluckedv@gmail.com</a>
              </li>
              <li className="pt-1 text-xs leading-relaxed text-white/65">
                <span className="font-semibold text-white/85">Branches:</span> Edavanna | Mampad | Nilambur | Manjeri | Mankada
              </li>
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
    </div>
  );
}
