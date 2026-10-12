import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/navbar'
import HeroVideo from '../assets/collection.mp4'
import modelblue from "../assets/collections/model-blue.png"
import modelBrown from "../assets/collections/model-brown.png"
import { Hexagon, ArrowDown } from 'lucide-react';
import Categories from '../components/Categories'
import FitAndComfortSection from '../components/FitandComfort'
import Footer from '../components/footer'
import BookingSection from '../components/BookingSection'
import ScrollNowBtn from '../components/ScrollNowBtn'
import { fetchCategories, genderSlugToDb, type Category } from '../services/api'
import { usePageMeta } from '../lib/usePageMeta'

const Collection = () => {
  const { gender: genderSlug } = useParams<{ gender: string }>()
  const dbGender = genderSlugToDb(genderSlug || "")
  const gender = dbGender || ""
  const genderLabel = genderSlug === "men" ? "Men" : genderSlug === "women" ? "Women" : ""
  usePageMeta(
    genderLabel ? `${genderLabel} Collections | Grover Bespoke` : "Collections | Grover Bespoke",
    `Explore ${genderLabel || "our"} collections of bespoke tailored clothing and formal wear crafted for ${genderLabel?.toLowerCase() || "you"}.`
  )
  const invalidGender = genderSlug && !dbGender
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchCategories()
      .then((all) => {
        if (cancelled) return
        const filtered = all.filter((c) => c.gender === gender)
        setCategories(filtered)
      })
      .catch((err) => {
        if (cancelled) return
        console.error('Failed to load categories:', err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [gender])

  if (invalidGender) {
    return (
      <div className="relative overflow-hidden">
        <section className="relative h-screen w-full overflow-hidden">
          <div className="absolute inset-0 bg-black/35"></div>
          <Navbar variant="light" />
          <div className="relative z-10 flex h-screen flex-col items-center justify-center px-4 text-center text-white">
            <h1 className="text-4xl md:text-8xl" style={{ fontFamily: "EditorsNote", fontWeight: 200 }}>
              Page <span className="italic">Not Found</span>
            </h1>
            <p className="mt-4 text-lg text-white/70" style={{ fontFamily: "Open Sans" }}>
              Invalid gender specified.
            </p>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">

      {/* HERO SECTION */}
      <section className="relative h-screen w-full overflow-hidden">

        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={HeroVideo} type="video/mp4" />
        </video>

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/35"></div>

        {/* Navbar */}
        <Navbar variant="light" />

        {/* Hero Content */}
        <div className="relative z-10 flex h-screen flex-col items-center justify-center px-4 text-center text-white">

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="
              -mt-[50px]

              max-w-[1200px]

              text-[40px]
              md:text-[98px]

              leading-[1]

              tracking-[-0.02em]

              text-center

              text-white
            "
            style={{
              fontFamily: "EditorsNote",
              fontWeight: 200,
              WebkitFontSmoothing: "antialiased",
              MozOsxFontSmoothing: "grayscale",
            }}
          >
            Designed for the <span
              className="home-hero-italic"
              style={{ fontStyle: "italic" }}
            >
              Modern {genderLabel === "Women" ? "Woman" : "Man"}
            </span>

          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.5 }}
            className="
              mt-[20px]

              max-w-[520px]

              text-center

              text-[17px]

              leading-[25px]

              tracking-[-0.01em]

              text-white
            "
            style={{
              fontFamily: "Open Sans",
              fontWeight: 500,
              WebkitFontSmoothing: "antialiased",
              MozOsxFontSmoothing: "grayscale",
            }}
          >
           Well-crafted outfits that fit right, feel comfortable, and work across every part of your day.
          </motion.p>

          {/* Buttons */}
         <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.8 }}
            className="
              mt-[52px]

              flex

              items-center
              justify-center

              gap-[10px]
            "
          >

          </motion.div>

        </div>
{/* filler */}
      </section>
{/* filler */}
  <div className="bg-gradient-to-b from-[#F0F1F6] to-[#EBECF1] min-h-screen flex flex-col lg:flex-row items-center justify-center gap-8 px-4 py-8 overflow-hidden">

  {/* Mobile Pic Row: both models side-by-side, equal size (hidden on lg) */}
  <div className="flex w-full items-center justify-center gap-4 lg:hidden">
    <div className="min-w-0 w-1/2 flex justify-center">
      <img
        src={modelblue}
        alt="Model in blue suit"
        loading="lazy"
        decoding="async"
        className="w-full max-h-[300px] object-contain"
      />
    </div>
    <div className="min-w-0 w-1/2 flex justify-center">
      <img
        src={modelBrown}
        alt="Model in brown suit"
        loading="lazy"
        decoding="async"
        className="w-full max-h-[300px] object-contain"
      />
    </div>
  </div>

  {/* Left Model (desktop only) */}
  {/* The flex-1 wrapper is restored here so it shares space equally with the right model */}
  <div className="hidden flex-1 lg:flex justify-center lg:justify-end min-w-0 w-full">
    <img
      src={modelblue}
      alt="Model in blue suit"
      loading="lazy"
      decoding="async"
      className="w-full max-h-[600px] object-contain"
    />
  </div>

  {/* Title and Info */}
  <div className="text-center shrink-0 w-full max-w-[500px] lg:min-w-[500px] lg:max-w-[555px]">
    <h1
      style={{
        fontFamily: "EditorsNote",
        fontWeight: 200,
      }}
      className="text-4xl lg:text-6xl mb-6"
    >
      Style That <span className="italic">Works for You</span>
    </h1>

    <p className="text-gray-500 leading-relaxed">
      Every man has his own way of dressing. Some prefer classic styles, while others like to keep things more relaxed and modern. Our collection is designed to support both.
      <br />
      At Grover, we focus on creating outfits that are easy to wear, comfortable throughout the day, and tailored to suit your personality.
    </p>
    <button className="relative flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors mx-auto mt-6">
  {/* The outer hexagon shape */}
  <Hexagon size={80} strokeWidth={0.5} />

  {/* The inner arrow, positioned absolutely in the center */}
  <ArrowDown size={20} strokeWidth={1.5} className="absolute text-gray-900" />
</button>
  </div>

  {/* Right Model (desktop only) */}
  {/* The flex-1 wrapper is restored here as well */}
  <div className="hidden flex-1 lg:flex justify-center lg:justify-start min-w-0 w-full">
    <img
      src={modelBrown}
      alt="Model in brown suit"
      loading="lazy"
      decoding="async"
      className="w-full max-h-[600px] object-contain"
    />
  </div>

</div>
  {/* categories */}
  {loading ? (
    <div className="flex items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
    </div>
  ) : (
    <Categories categories={categories} />
  )}
  {/* random shot */}
  {/* random shot */}
  <div className="relative w-full max-w-[1920px] h-[320px] md:h-[700px] mx-auto flex items-center justify-center bg-black overflow-hidden my-10 md:my-20">

      {/* 2. Background Blur Layer */}
      {/* 'object-cover' fills the space, 'blur-2xl' creates the effect, 'scale-110' hides the white edges that blur sometimes causes */}
      <div className="absolute top-0 left-0 w-full h-[135%]">
        <img
          src="/collections/modeling.png"
          alt="Background blur"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover blur-2xl scale-110 opacity-80"
          aria-hidden="true"
        />
      </div>

      {/* Optional: A subtle dark overlay to make the center image pop more */}
      <div className="absolute inset-0 bg-black/20 z-0" />

      {/* 3. Center Foreground Image */}
      {/* 'object-contain' keeps the original aspect ratio without cropping, 'z-10' keeps it above the background */}
      <div className="relative z-10 flex h-full items-start justify-center">
        <img
          src="/collections/modeling.png"
          alt="Fashion portrait"
          loading="lazy"
          decoding="async"
          className="h-[135%] w-auto object-contain drop-shadow-2xl"
        />
      </div>

    </div>

    {/* fit and comfort */}
<div className='w-full md:max-w-6xl md:px-24 mx-auto'>
<FitAndComfortSection Button={ScrollNowBtn} preHeading={"Fit and comfort"} body={"A good outfit should never feel restrictive. We focus on getting the fit right so you can move comfortably while still looking sharp. Every detail, from the shoulders to the length, is adjusted to suit your body and your preference."} heading={<span style={{ fontWeight: 200 }}>A fit that feels <i>effortless & natural</i></span>} img={"/collections/coat1.png"}/>
</div>
{/* booking section  */}
<BookingSection />
<Footer />
    </div>
  )
}

export default Collection
