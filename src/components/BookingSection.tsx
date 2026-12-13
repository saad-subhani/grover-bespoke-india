import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button, Container, SectionHeader } from "./design-system";
import { fetchBookingSectionImages, type BookingSectionImages } from "../services/api";

export default function BookingSection() {
  const [images, setImages] = useState<BookingSectionImages | null>(null);

  useEffect(() => {
    let active = true;
    fetchBookingSectionImages()
      .then((data) => { if (active) setImages(data); })
      .catch((error) => console.error("Failed to load booking section images:", error));
    return () => { active = false; };
  }, []);

  const topImage = images?.top_image_url || "/collections/artboard3.png";
  const leftImage = images?.left_image_url || "/collections/artboard1.png";
  const bottomImage = images?.bottom_image_url || "/collections/artboard2.png";

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0 } },
      }}
      className="w-full"
    >
      <section className="booking-cta-section relative bg-charcoal py-32 text-white md:py-44">
        <Container size="wide" className="booking-cta-container relative flex min-h-[400px] items-center justify-center lg:px-8">

          <motion.div
            variants={{
              hidden: { scaleY: 0, transformOrigin: "bottom" },
              visible: { scaleY: 1, transformOrigin: "bottom" },
            }}
            transition={{ duration: 0.4, ease: [0.7, 0, 0.3, 1] }}
            className="booking-cta-image booking-cta-image-top absolute -top-60 -right-2 z-20 hidden aspect-[3/4] w-40 overflow-hidden md:block md:-top-72 md:right-2 md:w-60 lg:right-8 lg:w-68"
          >
            <img
              src={topImage}
              alt="Model in brown suit"
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-card object-cover shadow-floating"
            />
          </motion.div>

          <motion.div
            variants={{
              hidden: { scaleY: 0, transformOrigin: "bottom" },
              visible: { scaleY: 1, transformOrigin: "bottom" },
            }}
            transition={{ duration: 0.4, ease: [0.7, 0, 0.3, 1] }}
            className="booking-cta-image booking-cta-image-left relative z-20 mx-auto mb-7 aspect-[4/5] w-44 overflow-hidden md:absolute md:left-0 md:top-1/2 md:mx-0 md:mb-0 md:w-52 md:-translate-y-1/2 lg:left-12 lg:w-68"
          >
            <img
              src={leftImage}
              alt="Models in yellow suits"
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-card object-cover shadow-floating"
            />
          </motion.div>

          <div className="booking-cta-copy relative z-30 mx-auto flex max-w-xl flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <SectionHeader
                centered
                className="booking-cta-header"
                eyebrow="Book Your Appointment"
                title={<><span className="booking-cta-title-main">A better fit starts</span><br className="hidden md:block" /> <span>with <span className="italic">a simple step.</span></span></>}
              />
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="body-copy mx-auto mb-10 mt-6 max-w-md text-white/70"
            >
              We follow a simple and thoughtful process to make sure your outfit fits
              just right and feels comfortable from day one.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <Button as={Link} to="/enquire-now" variant="lightOutline">
                Book Your Appointment
              </Button>
            </motion.div>
          </div>

          <motion.div
            variants={{
              hidden: { scaleY: 0, transformOrigin: "bottom" },
              visible: { scaleY: 1, transformOrigin: "bottom" },
            }}
            transition={{ duration: 0.4, ease: [0.7, 0, 0.3, 1] }}
            className="booking-cta-image booking-cta-image-bottom relative z-20 mx-auto mt-9 aspect-[3/4] w-44 overflow-hidden md:absolute md:-bottom-24 md:mt-0 md:right-1/4 lg:right-[10%] lg:w-52"
          >
            <img
              src={bottomImage}
              alt="Model in tan suit"
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-card object-cover shadow-floating"
            />
          </motion.div>
          
        </Container>
      </section>
    </motion.div>
  );
}
