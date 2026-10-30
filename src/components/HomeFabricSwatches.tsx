import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { fetchFabricCategories, type FabricCategory } from "../services/api";

export default function HomeFabricSwatches() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [fabrics, setFabrics] = useState<FabricCategory[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    let active = true;
    let observer: IntersectionObserver | undefined;
    let fallbackTimer: number | undefined;

    const loadSwatches = () => {
      fetchFabricCategories()
        .then((data) => {
          if (active) setFabrics(data.filter((item) => item.image_url));
        })
        .catch((error) => console.error("Failed to load homepage fabric swatches:", error))
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    if (!section || !("IntersectionObserver" in window)) {
      fallbackTimer = window.setTimeout(loadSwatches, 0);
    } else {
      observer = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) {
          observer?.disconnect();
          loadSwatches();
        }
      }, { rootMargin: "400px 0px" });
      observer.observe(section);
    }

    return () => {
      active = false;
      observer?.disconnect();
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, []);

  const featuredFabrics = fabrics.slice(0, 3);
  const carouselItems = [...featuredFabrics, ...featuredFabrics];

  return (
    <section
      ref={sectionRef}
      className="flex flex-col overflow-hidden bg-[#f8f8f8] py-28 lg:py-32"
      aria-labelledby="home-fabric-swatches-title"
    >
      <div className="mx-auto max-w-7xl px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-[15px] text-center text-[14px] font-bold text-[#8f8f8f]"
          style={{ fontFamily: "Open Sans" }}
        >
          Sample Swatches
        </motion.p>

        <motion.h2
          id="home-fabric-swatches-title"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="heading-h2 text-center"
        >
          Discover The Best In <br className="hidden md:block" />
          <span className="italic">Fabric Swatches</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mx-auto mt-6 max-w-2xl text-center text-[15px] font-semibold leading-[1.7] tracking-[-0.03em] text-[#8f8f8f]"
          style={{ fontFamily: "Open Sans", WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" }}
        >
          Explore our premium fabric swatches to discover the perfect texture, color, and quality.
        </motion.p>
      </div>

      <div className="relative order-2 mt-[40px] w-full overflow-hidden md:mt-[90px]" aria-busy={loading}>
        <div className="animate-marquee items-center py-10" style={{ animationDuration: "65s" }}>
          {loading ? (
            Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="flex-shrink-0 pr-[24px] md:pr-[52px]" aria-hidden="true">
                <div className="h-[150px] w-[150px] animate-pulse bg-[#e9e7e4] md:h-[350px] md:w-[350px]" />
              </div>
            ))
          ) : carouselItems.length ? (
            carouselItems.map((item, index) => (
              <div key={`${item.id}-${index}`} className="flex-shrink-0 pr-[24px] md:pr-[52px]">
                <div className="relative flex h-[150px] w-[150px] items-center justify-center md:h-[350px] md:w-[350px]">
                  <motion.img
                    src={item.image_url!}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain drop-shadow-2xl"
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="w-full py-10 text-center text-sm text-[#8f8f8f]">Swatches will appear here soon.</p>
          )}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="order-3 mt-4 flex justify-center md:order-2"
      >
        <Link to="/swatches" className="button-base button-outline">View All</Link>
      </motion.div>
    </section>
  );
}
