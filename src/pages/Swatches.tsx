import { motion } from 'framer-motion'
import { useRef } from 'react'
import Navbar from '../components/navbar'
import HeroVideo from '../assets/swatches.mp4'
import { Hexagon, ArrowDown } from 'lucide-react'
import FitAndComfortSection from '../components/FitandComfort'
import UnderstandingFabric from '../components/UnderStandingFabrics'
import FabricCategories from '../components/FabricCategories'
import BookingSection from '../components/BookingSection'
import { useParallax } from '../components/useParallax'
import Footer from '../components/footer'
import { usePageMeta } from '../lib/usePageMeta'

const HexaButton = () => {
    return (
        <button className="relative flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors  mt-6">
            {/* The outer hexagon shape */}
            <Hexagon size={80} strokeWidth={0.2} />

            {/* The inner arrow, positioned absolutely in the center */}
            <ArrowDown size={20} strokeWidth={1.5} className="absolute text-black" />
        </button>
    )
}
const Swatches = () => {
    const bannerSectionRef = useRef<HTMLDivElement>(null)
    const bannerImgRef = useRef<HTMLDivElement>(null)
    useParallax(bannerSectionRef, [{ ref: bannerImgRef }])
    usePageMeta(
        "Sample Swatches | Grover Bespoke",
        "Explore our premium fabric swatches to discover the perfect texture, color and quality for your bespoke garment."
    )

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
                        Choose What <span
                            className="home-hero-italic"
                            style={{ fontStyle: "italic" }}
                        >
                            Feels Right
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
                        Explore a range of carefully selected fabrics, each chosen for its <br /> comfort, finish, and lasting quality.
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
                        <button className="relative flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors mx-auto mt-6">
                            {/* The outer hexagon shape */}
                            <Hexagon size={80} strokeWidth={0.2} />

                            {/* The inner arrow, positioned absolutely in the center */}
                            <ArrowDown size={20} strokeWidth={1.5} className="absolute text-white" />
                        </button>
                    </motion.div>

                </div>
                {/* filler */}
            </section>

            {/* trust section  */}
            <div className='max-w-7xl px-24 mx-auto'>
                <FitAndComfortSection img={"/collections/coat2.png"} preHeading={"Crafted With Care"} heading={"Every Outfit Starts With Fabric."} body={"Every well-made outfit begins with the right fabric. It affects how the garment feels, how it moves, and how it looks over time. At Grover, we offer a curated selection of fabrics so you can choose what suits your style, your comfort, and the occasion."} Button={HexaButton} />
            </div>
            <div className='max-w-7xl px-24 mx-auto'>
                <hr className="border-black/10" />
            </div>
           {/* fabric categories */}
           <FabricCategories />
           <div ref={bannerSectionRef} className="relative mx-auto flex w-full max-w-[1920px] h-[700px] justify-center overflow-hidden bg-white">
             <div ref={bannerImgRef} className="absolute top-0 left-0 w-full h-[135%]">
               <img src="/collections/fabric-banner.png" alt="Fabric Banner" className="w-full h-full object-cover" />
             </div>
           </div>
{/* understanding the fabric */}
            <UnderstandingFabric />

            {/* booking appointment */}
            <BookingSection />
            {/* footer */}
            <Footer />
        </div>

    )
}

export default Swatches
