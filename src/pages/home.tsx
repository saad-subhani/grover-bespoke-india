import { motion, useScroll, useTransform } from "framer-motion"
import { useState, useEffect, useRef } from "react"
import { useParallax } from "../components/useParallax"
import Preloader from "../components/Preloader"
import Navbar from "../components/navbar"
import HeroVideo from "../assets/GettyImages-1140447999.mp4"
import grovershop from "../assets/grovershop.jpg"
import men1 from "../assets/men1.jpg"
import men2 from "../assets/men2.jpg"
import men3 from "../assets/men3.jpg"
import men4 from "../assets/men4.jpg"
import men5 from "../assets/men5.jpg"
import men6 from "../assets/men6.jpg"
import layermen1 from "../assets/layer-men1.jpg"
import layermen2 from "../assets/layer-men2.jpg"
import women1 from "../assets/women1.jpg"
import women2 from "../assets/women2.jpg"
import women3 from "../assets/women3.jpg"
import women4 from "../assets/women4.jpg"
import women5 from "../assets/women5.jpg"
import women6 from "../assets/women6.jpg"
import layerwomen1 from "../assets/layer-women1.jpg"
import suit1 from "../assets/suit1.jpg"
import suit2 from "../assets/suit2.jpg"
import suit3 from "../assets/suit3.jpg"
import tailor1 from "../assets/tailor1.png"
import tailor2 from "../assets/tailor2.png"
import client1 from "../assets/client1.jpg"
import client2 from "../assets/client2.jpg"
import client3 from "../assets/client3.jpg"
import client4 from "../assets/client4.jpg"
import cloth2 from "../assets/cloth2.png"
import cloth3 from "../assets/cloth3.png"
import cloth4 from "../assets/cloth4.png"



import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import { usePageMeta } from "../lib/usePageMeta";

export default function Home() {
  const [showPreloader, setShowPreloader] = useState(true)
  usePageMeta(
    "Grover Bespoke | Custom Tailoring & Bespoke Clothing",
    "Grover Bespoke - custom tailored suits, blazers, ethnic wear and formal clothing for men and women. Premium fabrics, bespoke fits and a simple appointment process."
  )

  const craftsmanshipRef = useRef<HTMLElement>(null)
  const { scrollYProgress: craftScroll } = useScroll({
    target: craftsmanshipRef,
    offset: ["start 85%", "center 55%"]
  })

  const coverScaleX = useTransform(craftScroll, [0, 1], [1, 0])

  const featureSectionRef = useRef<HTMLElement>(null);
  const featureBgImgRef = useRef<HTMLDivElement>(null);
  const featureFrontImgRef = useRef<HTMLImageElement>(null);

  useParallax(featureSectionRef, [
    { ref: featureBgImgRef },
    { ref: featureFrontImgRef },
  ]);

  const featureWomenSectionRef = useRef<HTMLElement>(null);
  const featureWomenBgImgRef = useRef<HTMLDivElement>(null);
  const featureWomenFrontImgRef = useRef<HTMLImageElement>(null);

  useParallax(featureWomenSectionRef, [
    { ref: featureWomenBgImgRef },
    { ref: featureWomenFrontImgRef },
  ]);

  const whoWeAreSectionRef = useRef<HTMLDivElement>(null);
  const whoWeAreImgRef = useRef<HTMLDivElement>(null);

  useParallax(whoWeAreSectionRef, [
    { ref: whoWeAreImgRef },
  ]);

  useEffect(() => {
    document.body.style.overflow = showPreloader ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [showPreloader])

  function handlePreloaderComplete() {
    document.body.style.overflow = ""
    setShowPreloader(false)
  }

  return (
    <>
      {showPreloader && <Preloader onComplete={handlePreloaderComplete} />}
      <div className="relative w-full overflow-hidden">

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

              text-[72px]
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
            Tailored for the
            <br />
            Moments{" "}
            
            <span
              className="home-hero-italic"
              style={{
                fontStyle: "italic",
              }}
            >
              That Matter
            </span>

          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.5 }}
            className="
              mt-[20px]

              max-w-[900px]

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
            Suits made with care, precision, and years of experience, designed
            <br />
            to fit you perfectly and feel like your own.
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

            {/* BUTTON 1 */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="button-base button-light"
            >
              Enquire Now
            </motion.button>

            {/* BUTTON 2 */}
            <motion.button
              whileHover={{
                scale: 1.02,
                backgroundColor: "rgba(255,255,255,0.08)",
              }}
              whileTap={{ scale: 0.98 }}
              className="button-base button-light-outline"
            >
              Explore Craft
            </motion.button>

          </motion.div>

        </div>

      </section>

      {/* SECOND SECTION */}
      <section className="bg-[#fefcf9] px-6 py-24 lg:px-12 lg:py-28">

        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">

          {/* Left Image */}
          <motion.div
            ref={whoWeAreSectionRef}
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative h-[620px] w-full overflow-hidden order-2 lg:order-1"
          >
            <div 
              ref={whoWeAreImgRef}
              className="absolute top-0 left-0 w-full h-[115%]"
            >
              <img
                src={grovershop}
                alt="Store"
                className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
          </motion.div>

          {/* Right Content Wrapper */}
          <div className="contents lg:block lg:order-2 max-w-[700px]">
            
            {/* Heading Block */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="order-1 lg:order-none text-center lg:text-left"
            >
              {/* SMALL LABEL */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="
                  mb-[12px]
                  text-[14px] 
                  tracking-[0.20em]
                  text-[#8f8f8f]
                "
                style={{
                  fontFamily: "Open Sans",
                  fontWeight: 600,
                }}
              >
                Who We Are
              </motion.p>

              {/* HEADING */}
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="heading-h2"
              >
                Crafting Class. Defining
                <br />
                <span className="italic">Style. Since 1962</span>
              </motion.h2>
            </motion.div>

            {/* Paragraphs and Button Block */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
              className="order-3 lg:order-none text-center lg:text-left"
            >
              {/* PARAGRAPH 1 */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="
                  mt-[20px]
                  max-w-[700px]
                  text-[14px]
                  leading-[1.8]
                  tracking-[-0.03em]
                  text-[#8f8f8f]
                  mx-auto lg:mx-0
                "
                style={{
                  fontFamily: "Open Sans",
                  fontWeight: 600,
                }}
              >
                Grover is synonymous with all things classy and sophisticated
                with its offering of clothing range that is simply class-apart.
                Refined tastes make for the core of this suiting and tailoring legend.
              </motion.p>

              {/* PARAGRAPH 2 */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.7 }}
                className="
                  mt-[20px]
                  max-w-[720px]
                  text-[14px]
                  leading-[2]
                  tracking-[-0.06em]
                  text-[#8f8f8f]
                  mx-auto lg:mx-0
                "
                style={{
                  fontFamily: "Open Sans",
                  fontWeight: 600,
                }}
              >
                Established in the year 1962, Grover has nearly six decades of experience of dressing with finesse to its credit. A Brainchild of RS Grover, this tailoring house changed the face of fine clothing. The reigns of the brand were taken over by O P grover and then eventually by Yogesh grover (Bobby Grover), who took the legacy several miles forward. Today, Grover is a complete brand in itself that personifies class & Style.
              </motion.p>

              {/* BUTTON */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.8, delay: 0.9 }}
                whileHover={{
                  scale: 1.03,
                  backgroundColor: "black",
                  color: "white",
                }}
                whileTap={{ scale: 0.97 }}
                className="button-base button-outline mt-[25px] mx-auto lg:mx-0"
              >
                Explore Craft
              </motion.button>

            </motion.div>
          </div>
        </div>
      </section>
      
      <div className="bg-[#fdfbf8] px-6 py-16 lg:px-12">
        <div className="h-px w-full bg-[#cdc6be]"></div>
      </div>



      {/* HOW IT WORKS SECTION */}
      <section className="bg-[#fdfbf8] px-6 py-32 pb-48">

        <div className="mx-auto max-w-4xl text-center">

          {/* Small Title */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="
                  mb-[30px]

                  text-[14px] 

                  text-[#8f8f8f]
                "
                style={{
                  fontFamily: "Open Sans",
                  fontWeight: 700,
                }}
          >
            How It Works
          </motion.p>

          {/* Main Heading */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="heading-h2 text-center"
          >
            How It Works
          </motion.h2>

          {/* Timeline */}
          <div className="mt-14 flex flex-col items-center">

            {/* STEP 1 */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
              className="flex flex-col items-center"
            >

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-black text-sm text-gray-600" style={{fontFamily: "EditorsNote", fontStyle:"italic",}}>
                01
              </div>

              <h3
                className="heading-h3 mt-6 heading-h3-display"
                style={{ fontWeight: 300 }}
              >
                Consultation
              </h3>

              <p
                className="
                  mt-[12px]
                  
                  mb-[12px]

                  max-w-[400px]

                  text-center

                  text-[14px]

                  leading-[1.5]

                  tracking-[-0.03em]

                  text-[#9a9a9a]

                  font-[400]
                "
                style={{
                  fontFamily: "Open Sans",
                }}
              >
                We start by getting to know you, your style,
                your needs, and where you'll be wearing the outfit.
              </p>

            </motion.div>

            {/* LINE */}
            <motion.div
              initial={{ height: 0 }}
              whileInView={{ height: 80 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 1.2, delay: 0.6, ease: "easeOut" }}
              className="h-20 w-px bg-gray-300 mb-[12px]"
            ></motion.div>

            {/* STEP 2 */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
              className="flex flex-col items-center"
            >

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-black text-sm text-gray-600" style={{fontFamily: "EditorsNote", fontStyle:"italic",}}>
                02
              </div>

              <h3
                className="heading-h3 mt-6 heading-h3-display"
                style={{ fontWeight: 300 }}
              >
                Fabric & Measurements
              </h3>

              <p
                className="
                  mt-[12px]
                  
                  mb-[12px]

                  max-w-[400px]

                  text-center

                  text-[14px]

                  leading-[1.5]

                  tracking-[-0.03em]

                  text-[#9a9a9a]

                  font-[400]
                "
                style={{
                  fontFamily: "Open Sans",
                }}
              >
                We help you choose the right fabric and take precise measurements
                for a flawless fit.
              </p>

            </motion.div>

            {/* LINE */}
            <motion.div
              initial={{ height: 0 }}
              whileInView={{ height: 80 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 1.2, delay: 0.6, ease: "easeOut" }}
              className="h-20 w-px bg-gray-300 mb-[12px]"
            ></motion.div>

            {/* STEP 3 */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 1, delay: 1.2, ease: "easeOut" }}
              className="flex flex-col items-center"
            >

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-black text-sm text-gray-600" style={{fontFamily: "EditorsNote", fontStyle:"italic",}}>
                03
              </div>

              <h3
                className="heading-h3 mt-6 heading-h3-display"
                style={{ fontWeight: 300 }}
              >
                Trial & Adjustments
              </h3>

              <p
                className="
                  mt-[12px]
                  
                  mb-[12px]

                  max-w-[370px]

                  text-center

                  text-[14px]

                  leading-[1.5]

                  tracking-[-0.03em]

                  text-[#9a9a9a]

                  font-[400]
                "
                style={{
                  fontFamily: "Open Sans",
                }}
              >
                You try the outfit, and we make the necessary
                changes to get the fit just right.
              </p>

            </motion.div>

            {/* LINE */}
            <motion.div
              initial={{ height: 0 }}
              whileInView={{ height: 80 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 1.2, delay: 0.6, ease: "easeOut" }}
              className="h-20 w-px bg-gray-300 mb-[12px]"
            ></motion.div>

            {/* STEP 4 */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 1, delay: 1.6, ease: "easeOut" }}
              className="flex flex-col items-center"
            >

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-black text-sm text-gray-600" style={{fontFamily: "EditorsNote", fontStyle:"italic",}}>
                04
              </div>

              <h3
                className="heading-h3 mt-6 heading-h3-display"
                style={{ fontWeight: 300 }}
              >
                Final Delivery
              </h3>

              <p
                className="
                  mt-[12px]
                  
                  mb-[12px]

                  max-w-[400px]

                  text-center

                  text-[14px]

                  leading-[1.5]

                  tracking-[-0.03em]

                  text-[#9a9a9a]

                  font-[400]
                "
                style={{
                  fontFamily: "Open Sans",
                }}
              >
                Receive a finished outfit that feels comfortable,
                sharp, and uniquely yours every time.
              </p>

            </motion.div>

            {/* BUTTON */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 1.0 }}
              whileHover={{ scale: 1.05, backgroundColor: "black", color: "white" }}
              whileTap={{ scale: 0.95 }}
              className="button-base button-outline mt-16"
            >
              Start Your Journey
            </motion.button>

          </div>

        </div>

      </section>

    {/* MEN'S COLLECTION SECTION */}
  <section className="bg-white px-6 py-32">

    <div className="mx-auto max-w-7xl">

      {/* Small Heading */}
      <p
        className="
                    text-center
                    mb-[10px]

                    text-[14px] 

                    text-[#8f8f8f]
                  "
                  style={{
                    fontFamily: "Open Sans",
                    fontWeight: 700,
                  }}
            >
        Browse Collection
      </p>

      {/* Main Title */}
      <h2 className="heading-h2 text-center">
        Men’s{" "}

        <span className="italic">
          Collection
        </span>
      </h2>

      {/* Subtitle */}
      <p
        className="
                  mx-auto
                  text-center
                
                  mt-[22px]
                  
                  mb-[-22px]

                  max-w-[520px]

                  text-[14px]

                  leading-[1.7]

                  tracking-[-1.3px]

                  text-[#9a9a9a]

                  font-[600]
                "
                style={{
                  fontFamily: "Open Sans",
                }}
              >
        Timeless styles with a focus on fit, structure,
        and everyday confidence.
      </p>

    {/* Gallery Layout */}
      <div className="mt-20 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">

        {/* LEFT LARGE IMAGE (Top Right on Mobile, Left on Desktop) */}
        <div className="col-start-2 row-span-2 row-start-1 lg:col-start-1 lg:row-start-1 h-full min-h-[400px] lg:h-[760px] overflow-hidden">
          <img
            src={men3}
            alt="Women Suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* TOP LEFT (Top Left on Mobile, Center Top Left on Desktop) */}
        <div className="col-start-1 row-start-1 lg:col-start-2 lg:row-start-1 h-[240px] sm:h-[300px] lg:h-[370px] overflow-hidden">
          <img
            src={men4}
            alt="men suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* TOP RIGHT (Middle Left on Mobile, Center Top Right on Desktop) */}
        <div className="col-start-1 row-start-2 lg:col-start-3 lg:row-start-1 h-[240px] sm:h-[300px] lg:h-[370px] overflow-hidden">
          <img
            src={men6}
            alt="men suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* RIGHT LARGE IMAGE (Bottom Left on Mobile, Right on Desktop) */}
        <div className="col-start-1 row-span-2 row-start-3 lg:col-start-4 lg:row-start-1 lg:row-span-2 h-full min-h-[400px] lg:h-[760px] overflow-hidden">
          <img
            src={men1}
            alt="men suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* BOTTOM LEFT (Bottom Right 1 on Mobile, Center Bottom Left on Desktop) */}
        <div className="col-start-2 row-start-3 lg:col-start-2 lg:row-start-2 h-[240px] sm:h-[300px] lg:h-[370px] overflow-hidden">
          <img
            src={men2}
            alt="men suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* BOTTOM RIGHT (Bottom Right 2 on Mobile, Center Bottom Right on Desktop) */}
        <div className="col-start-2 row-start-4 lg:col-start-3 lg:row-start-2 h-[240px] sm:h-[300px] lg:h-[370px] overflow-hidden">
          <img
            src={men5}
            alt="men suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

      </div>


      {/* Button */}
      <div className="mt-16 flex justify-center">

        <button className="button-base button-outline">
          View Collection
        </button>

      </div>

    </div>

  </section>


  {/* FEATURE IMAGE SECTION */}
<section ref={featureSectionRef} className="relative mx-auto flex w-full max-w-[1920px] h-[700px] justify-center overflow-hidden bg-white">

  {/* Background Blurred Image */}
  <div 
    ref={featureBgImgRef} 
    className="absolute top-0 left-0 w-full h-[135%]"
  >
    <img
      src={layermen1}
      alt="Blur Background"
      className="w-full h-full scale-110 object-cover blur-md opacity-100"
    />
  </div>

  {/* Optional Dark Overlay */}
  <div className="absolute inset-0 bg-black/5"></div>

  {/* Front Image */}
  <div className="relative z-10 flex h-full items-start justify-center">

    <img
      ref={featureFrontImgRef}
      src={layermen2}
      alt="Fashion"
      className="h-[135%] object-cover"
    />

  </div>

</section>


  {/* WOMEN'S COLLECTION SECTION */}
  <section className="bg-[#ffffff] px-6 py-32">

    <div className="mx-auto max-w-7xl">

      {/* Small Heading */}
      <p
         className="
                    text-center
                    mb-[10px]

                    text-[14px] 

                    text-[#8f8f8f]
                  "
                  style={{
                    fontFamily: "Open Sans",
                    fontWeight: 700,
                  }}
            >
        Browse Collection
      </p>

      {/* Main Title */}
      <h2 className="heading-h2 text-center">
        Women’s
        <span className="italic"> Collection</span>
      </h2>

      {/* Subtitle */}
      <p
        className="mx-auto mt-6 max-w-2xl text-center text-[15px] leading-[1.7] tracking-[-4%] text-gray-500 font-[600]"
        style={{
          fontFamily: "open sans",
        }}
      >
        Modern, comfortable, and tailored to suit your
        style and personality.
      </p>

      {/* Gallery Layout */}
      <div className="mt-20 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">

        {/* LEFT LARGE IMAGE (Top Right on Mobile, Left on Desktop) */}
        <div className="col-start-2 row-span-2 row-start-1 lg:col-start-1 lg:row-start-1 h-full min-h-[400px] lg:h-[760px] overflow-hidden">
          <img
            src={women6}
            alt="Women Suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* TOP LEFT (Top Left on Mobile, Center Top Left on Desktop) */}
        <div className="col-start-1 row-start-1 lg:col-start-2 lg:row-start-1 h-[240px] sm:h-[300px] lg:h-[370px] overflow-hidden">
          <img
            src={women4}
            alt="Women Suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* TOP RIGHT (Middle Left on Mobile, Center Top Right on Desktop) */}
        <div className="col-start-1 row-start-2 lg:col-start-3 lg:row-start-1 h-[240px] sm:h-[300px] lg:h-[370px] overflow-hidden">
          <img
            src={women2}
            alt="Women Suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* RIGHT LARGE IMAGE (Bottom Left on Mobile, Right on Desktop) */}
        <div className="col-start-1 row-span-2 row-start-3 lg:col-start-4 lg:row-start-1 lg:row-span-2 h-full min-h-[400px] lg:h-[760px] overflow-hidden">
          <img
            src={women5}
            alt="Women Suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* BOTTOM LEFT (Bottom Right 1 on Mobile, Center Bottom Left on Desktop) */}
        <div className="col-start-2 row-start-3 lg:col-start-2 lg:row-start-2 h-[240px] sm:h-[300px] lg:h-[370px] overflow-hidden">
          <img
            src={women3}
            alt="Women Suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

        {/* BOTTOM RIGHT (Bottom Right 2 on Mobile, Center Bottom Right on Desktop) */}
        <div className="col-start-2 row-start-4 lg:col-start-3 lg:row-start-2 h-[240px] sm:h-[300px] lg:h-[370px] overflow-hidden">
          <img
            src={women1}
            alt="Women Suit"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
        </div>

      </div>

      {/* Button */}
      <div className="mt-16 flex justify-center">

        <button className="button-base button-outline">
          View Collection
        </button>

      </div>

    </div>

  </section>

    {/* FEATURE IMAGE SECTION */}
    <section ref={featureWomenSectionRef} className="relative mx-auto flex w-full max-w-[1920px] h-[700px] justify-center overflow-hidden bg-white">

  {/* Background Blurred Image */}
  <div 
    ref={featureWomenBgImgRef} 
    className="absolute top-0 left-0 w-full h-[135%]"
  >
    <img
      src={layerwomen1}
      alt="Blur Background"
      className="w-full h-full scale-110 object-cover blur-md opacity-100"
    />
  </div>

  {/* Optional Dark Overlay */}
  <div className="absolute inset-0 bg-black/5"></div>

  {/* Front Image */}
  <div className="relative z-10 flex h-full items-start justify-center">

    <img
      ref={featureWomenFrontImgRef}
      src={layerwomen1}
      alt="Fashion"
      className="h-[135%] object-cover"
    />

  </div>

</section>

    {/* FOR EVERY OCCASION SECTION */}
<section className="bg-[#ffffff] px-[14px] py-28">

  <div className="mx-auto max-w-[1850px]">

    {/* Top Row */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="mb-16 flex items-center justify-between"
    >

      {/* Left Content */}
      <div className="w-full text-center md:w-auto md:text-left md:ml-20">

        <p className="mb-4 text-sm font-[700] text-gray-500 text[18px] leading-[15px] tracking-[0%]">
          Let’s Explore
        </p>

        <h2 className="heading-h2">
          For Every

          <span className="italic">
            {" "}Occasion
          </span>

        </h2>

      </div>

      {/* Button */}
      <motion.button
        whileHover={{ scale: 1.05, backgroundColor: "black", color: "white" }}
        whileTap={{ scale: 0.95 }}
        className="button-base button-outline hidden md:block"
      >
        Explore Collections
      </motion.button>

    </motion.div>

    {/* Cards Grid */}
    <div className="grid grid-cols-1 gap-[8px] md:grid-cols-3">

      {/* CARD 1 */}
      <div>

        <div className="overflow-hidden">

          <motion.img
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.7 }}
            src={suit2}
            alt="Business Wear"
            className="
              h-[600px]
              w-full
              object-cover
            "
          />

        </div>

        <h3
          className="heading-h3 mt-[18px]"
        >
          Business Wear
        </h3>

      </div>

      {/* CARD 2 */}
      <div>

        <div className="overflow-hidden">

          <motion.img
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.7 }}
            src={suit1}
            alt="Evening Wear"
            className="
              h-[600px]
              w-full
              object-cover
            "
          />

        </div>

        <h3
          className="heading-h3 mt-[18px] font-sans"
        >
          Evening Wear
        </h3>

      </div>

      {/* CARD 3 */}
      <div>

        <div className="overflow-hidden">

          <motion.img
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.7 }}
            src={suit3}
            alt="Wedding Wear"
            className="
              h-[600px]
              w-full
              object-cover
            "
          />

        </div>

        <h3
          className="heading-h3 mt-[18px] font-sans"
        >
          Wedding Wear
        </h3>

      </div>

    </div>

  </div>

</section>

{/* CRAFTSMANSHIP SECTION */}
<section ref={craftsmanshipRef} className="bg-[#ffffff] py-28 overflow-hidden mt-[-70px]">

  <div className="grid grid-cols-1 items-center lg:grid-cols-3">

    {/* LEFT IMAGE */}
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1 }}
      className="relative h-[760px] overflow-hidden"
    >

      <img
        src={tailor2}
        alt="Craftsmanship"
        className="h-full w-full object-cover"
      />

      <motion.div
        style={{ scaleX: coverScaleX, transformOrigin: "right" }}
        className="absolute inset-0 bg-[#f8f8f8] z-10"
      />

    </motion.div>

    {/* CENTER CONTENT */}
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1 }}
      className="relative flex h-[760px] flex-col items-center justify-center bg-[#f8f8f8] px-6 text-center lg:px-12"
    >
    
     
      {/* Small Heading */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="mb-6 text-sm text-gray-500 font-[700] text-[14px] leading-[15px] tracking[0%]"
      >
        Craftsmanship
      </motion.p>

      {/* Main Heading */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="heading-h2 max-w-md"
      >
        Attention
        <br />
        in every detail
      </motion.h2>

      {/* Paragraph */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="mt-10 max-w-md text-gray-500 font-[600] text-[15px] leading-[1.7] tracking[-4%]"
      >

        Every outfit is made by experienced hands,
        with care taken at every step, from cutting
        the fabric to the final finishing touches.

      </motion.p>

      {/* Scroll Text */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 1 }}
        className="mt-24 flex flex-col items-center text-gray-400"
      >

        <p className="rotate-90 text-[10px] tracking-[0.5em]">
          SCROLL NOW
        </p>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="mt-20 text-2xl"
        >
          ↓
        </motion.div>

      </motion.div>

    </motion.div>

    {/* RIGHT IMAGE */}
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1 }}
      className="relative h-[760px] overflow-hidden"
    >

      <img
        src={tailor1}
        alt="Tailor"
        className="h-full w-full object-cover"
      />

      <motion.div
        style={{ scaleX: coverScaleX, transformOrigin: "left" }}
        className="absolute inset-0 bg-[#f8f8f8] z-10"
      />

    </motion.div>

  </div>

</section>

<section className="bg-[#ffffff] py-28 overflow-hidden mt-[-100px]">

  {/* Testimonials */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="
                    text-center
                    mb-[15px]

                    text-[14px] 

                    text-[#8f8f8f]
                  "
                  style={{
                    fontFamily: "Open Sans",
                    fontWeight: 700,
                  }}
            >
        Testimonials
      </motion.p>

      {/* Main Title */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="heading-h2 text-center"
      >
        Our clients say{" "}

        <span className="italic">
          it best
        </span>
      </motion.h2>
  
  {/* TESTIMONIAL SLIDER */}
  <div className="mt-[90px] overflow-hidden w-full relative">
    <style>
      {`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          width: max-content;
          animation: marquee 40s linear infinite;
        }
      `}
    </style>
    
    {/* By setting width to 200% and having exactly 8 identical halves, we ensure seamless -50% translation */}
    <div className="animate-marquee">
      {[
        {
          img: client3,
          name: "Mr. Arthur Pendelton",
          loc: "London",
          review: "The craftsmanship is unparalleled. I've never felt more confident in a suit. Grover's attention to detail is truly something special."
        },
        {
          img: client4,
          name: "Mr. Karan Kathuria",
          loc: "New Delhi",
          review: "Impeccable service from start to finish. The team at Grover Bespoke knows exactly how to craft a suit that fits both your body and personality."
        },
        {
          img: client2,
          name: "Mr. Sam Relph",
          loc: "Turkey",
          review: "Amazing selection.. Amazing service.. Have been visiting Grover's for all my custom tailoring needs since the last 10 years and all I can say is that this is the best collection and tailoring services I've seen in my life."
        },
        {
          img: client1,
          name: "Mr. Francis Taylor",
          loc: "New Delhi",
          review: "A masterpiece of tailoring. The fabric quality and the precision of the cut are beyond anything I've experienced before."
        }
      ].concat([
        {
          img: client3,
          name: "Mr. Arthur Pendelton",
          loc: "London",
          review: "The craftsmanship is unparalleled. I've never felt more confident in a suit. Grover's attention to detail is truly something special."
        },
        {
          img: client4,
          name: "Mr. Karan Kathuria",
          loc: "New Delhi",
          review: "Impeccable service from start to finish. The team at Grover Bespoke knows exactly how to craft a suit that fits both your body and personality."
        },
        {
          img: client2,
          name: "Mr. Sam Relph",
          loc: "Turkey",
          review: "Amazing selection.. Amazing service.. Have been visiting Grover's for all my custom tailoring needs since the last 10 years and all I can say is that this is the best collection and tailoring services I've seen in my life."
        },
        {
          img: client1,
          name: "Mr. Francis Taylor",
          loc: "New Delhi",
          review: "A masterpiece of tailoring. The fabric quality and the precision of the cut are beyond anything I've experienced before."
        }
      ]).map((client, idx) => (
        <div key={idx} className="w-[85vw] md:w-[500px] flex-shrink-0 pr-[18px]">
          <div className="relative overflow-hidden group/card aspect-square md:aspect-auto md:h-[640px]">
            
            {/* BACKGROUND IMAGE */}
            <img
              src={client.img}
              alt="Client"
              className="h-full w-full object-cover object-center transition-all duration-300 grayscale md:grayscale-0 md:group-hover/card:grayscale"
            />

            {/* HOVER REVIEW BOX */}
            <div className="absolute inset-0 flex items-center justify-center opacity-100 md:opacity-0 transition-opacity duration-150 md:group-hover/card:opacity-100 bg-black/10">
              <div
                className="
                  h-[85%]
                  w-[85%]
                  md:h-[70%]
                  md:w-[78%]
                  bg-[#ffffff]
                  p-[15px]
                  md:px-[22px]
                  md:py-[40px]
                  text-center
                  flex items-center justify-center
                "
              >
                <p
                  className="text-[13px] md:text-[16px] leading-[1.6] md:leading-[1.80] italic text-[#666666]"
                  style={{ fontFamily: "Open Sans", fontWeight: 600 }}
                >
                  "{client.review}"
                </p>
              </div>
            </div>

          </div>

          <div className="mt-[24px] text-left pl-[10px]">
            <h3 className="heading-h3 font-sans">{client.name}</h3>
            <p
              className="mt-[10px] text-[14px] text-[#8e8e8e]"
              style={{ fontFamily: "Open Sans" }}
            >
              {client.loc}
            </p>
          </div>

        </div>
      ))}
    </div>

  </div>
</section>


{/* FABRIC SWATCHES SECTION */}

<section className="bg-[#f8f8f8] py-32 overflow-hidden flex flex-col">

  <div className="mx-auto max-w-7xl px-6 text-center">

    {/* Small Heading */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
         className="
                    text-center
                    mb-[15px]

                    text-[14px] 

                    text-[#8f8f8f]
                  "
                  style={{
                    fontFamily: "Open Sans",
                    fontWeight: 700,
                  }}
            >
        Sample Swatches
      </motion.p>

      {/* Main Title */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="heading-h2 text-center"
      >
        Discover The Best In <br/>
        <span className="italic">Fabric Swatches</span>
      </motion.h2>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="mx-auto mt-6 max-w-2xl text-center text-lg text-[#8f8f8f] tracking-[-0.03em] font-[600] text-[15px] leading-[1.7]"
        style={{
          fontFamily: "open sans",
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        }}
      >
        Explore our premium fabric swatches to discover
        the perfect texture, color, and quality.
      </motion.p>

  </div>

  {/* FABRIC SWATCH SLIDER */}
  <div className="mt-[90px] overflow-hidden w-full relative order-2 md:order-3">
    <div className="animate-marquee items-center py-10">
      {[
        { src: cloth2, w: "w-[350px]" },
        { src: cloth3, w: "w-[350px]" },
        { src: cloth4, w: "w-[350px]" },
        { src: cloth2, w: "w-[350px]" },
        { src: cloth3, w: "w-[350px]" },
        { src: cloth4, w: "w-[350px]" },
      ].concat([
        { src: cloth2, w: "w-[350px]" },
        { src: cloth3, w: "w-[350px]" },
        { src: cloth4, w: "w-[350px]" },
        { src: cloth2, w: "w-[350px]" },
        { src: cloth3, w: "w-[350px]" },
        { src: cloth4, w: "w-[350px]" },
      ]).map((swatch, idx) => (
        <div key={idx} className="flex-shrink-0 pr-[52px]">
          <div
            className={`
              relative
              flex
              h-[350px]
              items-center
              justify-center
              ${swatch.w}
            `}
          >
            <motion.img
              src={swatch.src}
              alt="Fabric"
              className="h-full w-full object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      ))}
    </div>
  </div>

  {/* Button */}
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay: 0.6 }}
    className="mt-10 flex justify-center order-3 md:order-2"
  >
    <motion.button
      whileHover={{ scale: 1.05, backgroundColor: "black", color: "white" }}
      whileTap={{ scale: 0.95 }}
      className="button-base button-outline"
    >
      View All
    </motion.button>
  </motion.div>
</section>

{/* BOOK APPOINTMENT SECTION */}
<BookingSection />

      <Footer />
    </div>
    </>
  )
}
