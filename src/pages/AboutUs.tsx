import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { ArrowDown, Hexagon } from "lucide-react";
import Navbar from "../components/navbar";
import Footer from "../components/footer";

// Assets
import heroBg from "../assets/about/about-hero-bg.mp4";
import rootsTailor from "../assets/about/Mask group (1).png";
import rootsShop from "../assets/grovershop.jpg";
import founderImg from "../assets/about/Group 480957174.png";
import journeyBg from "../assets/woman-doing.png";
import scatter1 from "../assets/about/Mask group (3).png";
import scatter2 from "../assets/about/Mask group (4).png";
import scatter3 from "../assets/about/Mask group (5).png";
import scatter4 from "../assets/about/Mask group (6).png";
import buttonCenter from "../assets/button.png";
import BookingSection from "../components/BookingSection";
import { useParallax } from "../components/useParallax";
import { usePageMeta } from "../lib/usePageMeta";
import { fetchFounders } from "../services/api";
import type { PublicFounder } from "../services/api";

const message = `"Grover was founded on a simple belief good clothing truly changes how you feel. we remain committed to creating pieces that fit well, feel right, and stand the test of time."`;

const fallbackSlides: PublicFounder[] = [
  { id: -1, title: "Founder's Message",  message, name: "Paavni Grover", role: "Co-Founder, Grover Bespoke", image_url: null, sort_order: 0 },
  { id: -2, title: "Chairman's Message", message, name: "Paavni Grover", role: "Chairman, Grover Bespoke", image_url: null, sort_order: 1 },
  { id: -3, title: "CEO's Message",      message, name: "Paavni Grover", role: "CEO, Grover Bespoke", image_url: null, sort_order: 2 },
];

export default function AboutUs() {
  const [activeAccordion, setActiveAccordion] = useState<number | null>(0);
  const [currentSlide, setCurrentSlide]       = useState(0);
  const [founders, setFounders]               = useState<PublicFounder[]>([]);
  usePageMeta(
    "About Us | Grover Bespoke",
    "Grover was founded on a simple belief - good clothing truly changes how you feel. Learn about our story, our founder and our bespoke tailoring approach."
  );

  const slides: PublicFounder[] = founders.length > 0 ? founders : fallbackSlides;

  const rootsTailorContainerRef = useRef<HTMLDivElement>(null);
  const rootsTailorRef = useRef<HTMLDivElement>(null);
  const rootsShopContainerRef = useRef<HTMLDivElement>(null);
  const rootsShopRef = useRef<HTMLDivElement>(null);

  const journeyContainerRef = useRef<HTMLElement>(null);
  const journeyBgRef = useRef<HTMLDivElement>(null);

  const scatter1ContainerRef = useRef<HTMLDivElement>(null);
  const scatter1Ref = useRef<HTMLDivElement>(null);
  const scatter2ContainerRef = useRef<HTMLDivElement>(null);
  const scatter2Ref = useRef<HTMLDivElement>(null);
  const scatter3ContainerRef = useRef<HTMLDivElement>(null);
  const scatter3Ref = useRef<HTMLDivElement>(null);
  const scatter4ContainerRef = useRef<HTMLDivElement>(null);
  const scatter4Ref = useRef<HTMLDivElement>(null);

  useParallax(rootsTailorContainerRef, [{ ref: rootsTailorRef }]);
  useParallax(rootsShopContainerRef, [{ ref: rootsShopRef }]);
  useParallax(journeyContainerRef, [{ ref: journeyBgRef }]);

  useEffect(() => {
    fetchFounders()
      .then((data) => setFounders(data))
      .catch(() => setFounders([]));
  }, []);

  useEffect(() => {
    setCurrentSlide(0);
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((p) => (p === slides.length - 1 ? 0 : p + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [slides.length]);
  useParallax(scatter1ContainerRef, [{ ref: scatter1Ref }]);
  useParallax(scatter2ContainerRef, [{ ref: scatter2Ref }]);
  useParallax(scatter3ContainerRef, [{ ref: scatter3Ref }]);
  useParallax(scatter4ContainerRef, [{ ref: scatter4Ref }]);


  // ─── SECTION 5: Scroll-driven animation ─────────────────────────────────
  // Button shrinks from 2.2x to 1x as section enters the viewport.
  // Text and ring fade in near the end of the scroll.
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"]
  });

  const buttonScale = useTransform(scrollYProgress, [0, 1], [2.2, 1]);
  const contentOpacity = useTransform(scrollYProgress, [0.8, 1], [0, 1]);
  const contentY = useTransform(scrollYProgress, [0.8, 1], [20, 0]);
  // ─────────────────────────────────────────────────────────────────────────

  const accordions = [
    { title: "Attention to detail", content: "We meticulously ensure every stitch, cut, and finish is perfect, delivering garments that meet the highest standards of craftsmanship." },
    { title: "Premium materials",   content: "Sourcing only the finest fabrics from around the world to ensure your clothing not only looks luxurious but feels exceptional." },
    { title: "Bespoke tailoring",   content: "Personalized fitting and styling tailored exactly to your body and preferences for a truly unique wardrobe." },
    { title: "Excellence in craft", content: "Decades of experience woven into every garment, continuing our legacy of sartorial excellence since 1962." },
  ];

  return (
    <div className="app-shell">

      {/* ─── 1. HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative flex h-screen w-full flex-col overflow-hidden">
        <video
          src={heroBg}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-black/40" />
        <Navbar variant="light" />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 text-center text-white">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="hero-title max-w-[900px] tracking-[-0.02em]"
          >
            A Legacy Built on <br />
            <span className="italic font-[300]">Craft and Care</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.5 }}
            className="body-copy mt-5 max-w-[600px] text-white"
          >
            Suits made with care, precision, and years of experience, designed to fit you perfectly and feel like your own.
          </motion.p>
        </div>
      </section>

      {/* ─── 2. ROOTS ────────────────────────────────────────────────────────── */}
      <section className="section-block bg-white px-6">
        <div className="container-page grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">

          {/* ── Mobile Pic Row: both pics square, side-by-side on top (order-1) ── */}
          <div className="order-1 grid md:hidden grid-cols-2 gap-3">
            <div className="relative w-full aspect-square overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[115%]">
                <img src={rootsTailor} alt="Tailoring" loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="relative w-full aspect-square overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[115%]">
                <img src={rootsShop} alt="Grover Shop" loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          {/* Text Column — single grid item (order-2 on mobile), flex column so text lines have no grid gap */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="order-2 md:order-none flex flex-col md:pr-10"
          >
            {/* Desktop-only: tailoring pic above text (hidden on mobile) */}
            <div ref={rootsTailorContainerRef} className="hidden md:block relative h-[413px] w-[344px] overflow-hidden mb-8 md:mb-12">
              <div ref={rootsTailorRef} className="absolute top-0 left-0 w-full h-[115%]">
                <img src={rootsTailor} alt="Tailoring" loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </div>
            </div>
            <p className="section-kicker mb-3 md:mb-6">Where It All Began</p>
            <h2 className="heading-h2 mb-4 md:mb-8">
              From tailoring roots <br /><span className="italic">to trusted name.</span>
            </h2>
            <p className="body-copy-sm mb-3 md:mb-6 max-w-[520px]">
              Grover started in 1962 with a simple idea, to create well fitted clothing that people could feel confident in. Over the years, what began as a small tailoring setup has grown into a trusted name for generations.
            </p>
            <p className="body-copy-sm mb-4 md:mb-6 max-w-[520px]">
              From fathers to sons, and now a new generation of clients, we have continued to carry forward the same values, attention to detail, consistency, and a personal approach to every garment.
            </p>
          </motion.div>

          {/* Shop Pic Column — desktop keeps tall original (hidden on mobile, already in mobile pic row) */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="hidden md:block"
          >
            <div ref={rootsShopContainerRef} className="relative h-[720px] w-full overflow-hidden">
              <div ref={rootsShopRef} className="absolute top-0 left-0 w-full h-[115%]">
                <img src={rootsShop} alt="Grover Shop" loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── 3. FOUNDER SLIDER ───────────────────────────────────────────────── */}
      <section className="section-block bg-paper-warm px-6">
        <div className="container-page grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-10 md:gap-20 items-center">
          <div>
            <img src={slides[currentSlide].image_url || founderImg} alt={slides[currentSlide].name} loading="lazy" decoding="async" className="h-[620px] w-full object-cover" />
          </div>
          <div className="md:pl-10 relative">
                <p className="section-kicker mb-3 md:mb-6">Our Commitment</p>
                <h2 className="heading-h2 mb-4 md:mb-8">{slides[currentSlide].title}</h2>
                <p className="body-copy mb-6 md:mb-12 max-w-[500px] text-lg text-ink">{slides[currentSlide].message}</p>
                <div className="flex items-center gap-4 mb-5 md:mb-10">
                  <div className="h-12 w-12 rounded-full bg-black shrink-0" />
                  <div>
                    <p className="font-sans text-sm font-bold leading-tight text-black">{slides[currentSlide].name}</p>
                    <p className="font-sans text-sm text-ink-soft">{slides[currentSlide].role}</p>
                  </div>
                </div>
            <div className="flex items-center gap-2 mt-4">
              {slides.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    idx === currentSlide ? "bg-black" : "bg-black/20"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. OUR APPROACH ─────────────────────────────────────────────────── */}
      <section className="section-block bg-charcoal text-white px-6">
        <div className="container-page grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex flex-col"
          >
            <p className="section-kicker mb-3 md:mb-6 text-white/60">WHAT WE BELIEVE</p>
            <h2 className="heading-h2 mb-4 md:mb-8">Our Approach</h2>
            <p className="body-copy-sm max-w-[450px] text-white/60">
              We believe good clothing is not just about how it looks, but how it feels. It should fit naturally, move comfortably, and reflect your personality without trying too hard. Every outfit we create is shaped around the individual, not the other way around. That's what makes it truly personal.
            </p>
            <div className="mt-8 md:mt-16 flex items-center justify-start text-white/40">
              <div className="relative inline-flex items-center justify-center">
                <Hexagon size={88} strokeWidth={0.5} />
                <ArrowDown size={24} strokeWidth={1.5} className="absolute" />
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col gap-6"
          >
            {accordions.map((item, idx) => (
              <div key={idx} className="border-b border-white/20 pb-6">
                <button
                  onClick={() => setActiveAccordion(activeAccordion === idx ? null : idx)}
                  className="w-full flex justify-between items-center text-left"
                >
                  <h3 className="heading-h3 flex items-start text-white font-light">
                    <span className="text-xs text-white/60 pt-2 mr-4" style={{ fontFamily: "EditorsNote" }}>({idx + 1})</span>
                    {item.title}
                  </h3>
                  <span className="text-2xl font-light">{activeAccordion === idx ? "−" : "+"}</span>
                </button>
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: activeAccordion === idx ? "auto" : 0,
                    opacity: activeAccordion === idx ? 1 : 0,
                    marginTop: activeAccordion === idx ? 16 : 0,
                  }}
                  className="overflow-hidden"
                >
                  <p className="body-copy text-white/60 max-w-[90%]">{item.content}</p>
                </motion.div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── 5. BUTTON REVEAL ────────────────────────────────────────────────── */}
      {/*
        APPROACH: Pure IntersectionObserver — no scroll container, no hijacked
        wheel events, no useScroll/useTransform complexity.

        When 40% of this section is visible:
          • inView  = true  → button starts shrinking (2.2× → 1×, 600ms)
          • revealed = true → ring + heading + paragraph fade in (400ms later)

        When section leaves viewport:
          • both flags reset → animation replays on next scroll-in
      */}
      <section
        ref={sectionRef}
        className="relative h-auto w-full overflow-hidden bg-white pt-20 pb-12 md:h-screen md:py-0"
      >
        {/* ── Outer container: centres everything using standard flex column ── */}
        <div className="relative flex flex-col items-center justify-center md:absolute md:inset-0">

          {/* HEADING and PARAGRAPH — normal document flow above the button */}
          <motion.div
            style={{ opacity: contentOpacity, y: contentY }}
            className="flex flex-col items-center text-center px-6 mb-2 md:mb-12 pointer-events-none"
          >
            <p className="section-kicker mb-2">Design For You</p>
            <h2 className="heading-h2 mb-3">
              Everything you need, <span className="italic">in one place</span>
            </h2>
            <p className="body-copy-sm max-w-[600px] mx-auto">
              Discover thoughtfully curated fabrics and expert guidance, helping you choose materials that balance comfort, style, durability, and elegance for every occasion.
            </p>
          </motion.div>

          {/* BUTTON + RING CONTAINER */}
          <div className="relative flex items-center justify-center w-[300px] h-[300px]">
            
            {/* RING — fades in after button finishes shrinking */}
            <motion.div
              style={{ opacity: contentOpacity }}
              className="absolute inset-0 pointer-events-none"
            >
              {/* Thin border ring */}
              <div className="absolute inset-0 rounded-full border border-black/25" />
              
              {/* Rotating circular text (using Tailwind arbitrary animate to guarantee keyframes exist) */}
              <div className="absolute inset-0 animate-[spin_22s_linear_infinite]">
                <svg viewBox="0 0 300 300" className="w-full h-full">
                  <defs>
                    <path
                      id="outerRingPath2"
                      d="M 150,150 m -128,0 a 128,128 0 1,1 256,0 a 128,128 0 1,1 -256,0"
                    />
                  </defs>
                  <text
                    fontSize="12.5"
                    letterSpacing="3"
                    fill="#111"
                    fontWeight="600"
                    fontFamily="Open Sans, sans-serif"
                  >
                    <textPath href="#outerRingPath2" startOffset="0%">
                      COMFORT MEETS ELEGANCE ✦ TAILORED STYLE GUIDANCE ✦ EXPERT'S CRAFTSMANSHIP PROMISE ✦ PREMIUM FABRIC SELECTIONS
                    </textPath>
                  </text>
                </svg>
              </div>
            </motion.div>

            {/* BUTTON — shrinks as the user scrolls until the section is centered */}
            <motion.div
              style={{ scale: buttonScale }}
              className="relative z-10 flex items-center justify-center w-[260px] h-[260px] shrink-0"
            >
              <div className="relative w-[220px] h-[220px] bg-[#111] rounded-full flex items-center justify-center shadow-2xl overflow-hidden">
                <img
                  src={buttonCenter}
                  alt="Button Fabric"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover opacity-50"
                />
                <div className="grid grid-cols-2 gap-5 relative z-10">
                  <div className="w-9 h-9 rounded-full bg-white/90" />
                  <div className="w-9 h-9 rounded-full bg-white/90" />
                  <div className="w-9 h-9 rounded-full bg-white/90" />
                  <div className="w-9 h-9 rounded-full bg-white/90" />
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ─── 6. CONTINUING THE JOURNEY ───────────────────────────────────────── */}
      <section ref={journeyContainerRef} className="relative w-full h-[520px] md:h-[700px] flex items-center z-20 overflow-hidden">
        <div ref={journeyBgRef} className="absolute top-0 left-0 w-full h-[135%]">
          <img src={journeyBg} alt="Sewing Machine" loading="lazy" decoding="async" className="w-full h-full object-cover object-center" />
        </div>
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 w-full">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="section-kicker mb-2 md:mb-4 text-white"
          >
            Today and Beyond
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="heading-h2 mb-3 md:mb-6 text-white"
          >
            Continuing <span className="italic">the Journey</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="body-copy-sm max-w-[500px] text-white"
          >
            While we stay rooted in our values, we continue to evolve with time. We understand changing styles, modern preferences, and the need for comfort along with elegance. Our focus remains simple, to offer clothing that feels right for today and stays relevant for years to come.
          </motion.p>
          <div className="mt-6 md:mt-10 flex items-center justify-start text-white/40">
            <div className="relative inline-flex items-center justify-center">
              <Hexagon size={88} strokeWidth={0.5} />
              <ArrowDown size={24} strokeWidth={1.5} className="absolute" />
            </div>
          </div>
        </div>
      </section>

      {/* ─── 7. SCATTERED LETTERS ────────────────────────────────────────────── */}
      <section className="section-block bg-paper-warm overflow-hidden relative min-h-[420px] md:min-h-[1100px] px-6">
        <div className="mx-auto max-w-4xl text-center relative z-20 mb-4 md:mb-32">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="section-kicker mb-3 md:mb-6 text-center"
          >
            For Every Occasions
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 200,
              fontStyle: "italic",
              fontSize: "clamp(1.75rem, 3.2vw, 2.75rem)",
              lineHeight: 1.2,
            }}
          >
            "Over the years, we've been part of life's important moments, from first jobs to weddings, always ensuring you feel confident in what you wear."
          </motion.h2>
        </div>

        <div className="relative max-w-6xl mx-auto h-[220px] sm:h-[550px] md:h-[750px] mt-2 md:mt-10 flex flex-row items-center justify-center gap-1 sm:block">
          <div className="absolute inset-0 font-display text-[#a2abb3]/90 select-none z-20">
            {[
              { char: "G", cls: "absolute top-[24%] left-[19%] sm:top-[16%] sm:left-[16%] text-[20px] sm:text-[88px] md:text-[130px] leading-none" },
              { char: "r", cls: "absolute bottom-[24%] left-[26%] sm:bottom-[12%] sm:left-[21%] text-[20px] sm:text-[88px] md:text-[130px] leading-none" },
              { char: "o", cls: "absolute top-[24%] left-[46%] sm:top-[33%] sm:left-[45%] text-[20px] sm:text-[88px] md:text-[130px] leading-none" },
              { char: "v", cls: "absolute bottom-[24%] left-[51%] sm:top-[2%] sm:left-[50%] text-[20px] sm:text-[88px] md:text-[130px] leading-none" },
              { char: "e", cls: "absolute top-[24%] right-[25%] sm:bottom-[28%] sm:right-[22%] text-[20px] sm:text-[88px] md:text-[130px] leading-none" },
              { char: "r", cls: "absolute bottom-[24%] right-[8%] sm:top-[34%] sm:right-[0%] text-[20px] sm:text-[88px] md:text-[130px] leading-none" },
            ].map(({ char, cls }, i) => (
              <span
                key={char + i}
                className={cls}
              >
                {char}
              </span>
            ))}
          </div>

          <motion.div
            ref={scatter1ContainerRef}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative flex-1 max-w-[90px] h-[105px] sm:max-w-none sm:absolute sm:top-[22%] sm:left-[2%] sm:w-[150px] sm:h-[210px] md:w-[200px] md:h-[280px] shadow-xl z-10 overflow-hidden"
          >
            <div ref={scatter1Ref} className="absolute inset-0 w-full h-[115%]">
              <img src={scatter1} alt="Craft" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
          </motion.div>

          <motion.div
            ref={scatter2ContainerRef}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative flex-1 max-w-[90px] h-[105px] sm:max-w-none sm:absolute sm:top-[38%] sm:left-[24%] sm:w-[200px] sm:h-[260px] md:w-[280px] md:h-[360px] shadow-xl z-10 overflow-hidden"
          >
            <div ref={scatter2Ref} className="absolute inset-0 w-full h-[115%]">
              <img src={scatter2} alt="Style" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
          </motion.div>

          <motion.div
            ref={scatter3ContainerRef}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="relative flex-1 max-w-[90px] h-[105px] sm:max-w-none sm:absolute sm:top-[8%] sm:right-[22%] sm:w-[220px] sm:h-[350px] md:w-[300px] md:h-[480px] shadow-xl z-10 overflow-hidden"
          >
            <div ref={scatter3Ref} className="absolute inset-0 w-full h-[115%]">
              <img src={scatter3} alt="Menswear" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
          </motion.div>

          <motion.div
            ref={scatter4ContainerRef}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="relative flex-1 max-w-[90px] h-[105px] sm:max-w-none sm:absolute sm:top-[40%] sm:right-[2%] sm:w-[150px] sm:h-[180px] md:w-[200px] md:h-[240px] shadow-xl z-10 overflow-hidden"
          >
            <div ref={scatter4Ref} className="absolute inset-0 w-full h-[115%]">
              <img src={scatter4} alt="Detail" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── 8. BOOKING CTA ──────────────────────────────────────────────────── */}
      <BookingSection />

      <Footer />
    </div>
  );
}
