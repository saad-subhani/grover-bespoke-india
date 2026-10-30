import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Building2, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import FeatureStrip from "./FeatureStrip";
import logo from "../assets/Store logo black.png";
import { Container, motionVariants, motionViewport } from "./design-system";
import { fetchCollections, fetchSocialLinks } from "../services/api";
import { SocialBrandIcon } from "./SocialIcons";
import type { Collection, PublicSocialLink } from "../services/api";

type FooterProps = {
  variant?: "default" | "plain";
};

const importantLinks = [
  { label: "Home", to: "/" },
  { label: "About us", to: "/about" },
  { label: "Order Online", to: "/order-online" },
  { label: "Sample Swatches", to: "/swatches" },
  { label: "Blog", to: "/blog-listing" },
  { label: "Enquire Now", to: "/enquire-now" },
];

export default function Footer({ variant = "default" }: FooterProps) {
  const isPlain = variant === "plain";
  const [socialLinks, setSocialLinks] = useState<PublicSocialLink[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [collectionsLoading, setCollectionsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchSocialLinks()
      .then((data) => { if (active) setSocialLinks(data); })
      .catch(() => { if (active) setSocialLinks([]); });
    fetchCollections()
      .then((data) => { if (active) setCollections(data); })
      .catch((error) => console.error("Failed to load footer collections:", error))
      .finally(() => { if (active) setCollectionsLoading(false); });
    return () => { active = false; };
  }, []);

  const linkGroups = [
    { title: "Important links", links: importantLinks },
    {
      title: "Men's Bespoke",
      links: collections
        .filter((collection) => collection.gender === "male")
        .map((collection) => ({ label: collection.name, to: "/category/men" })),
    },
    {
      title: "Women's Bespoke",
      links: collections
        .filter((collection) => collection.gender === "female")
        .map((collection) => ({ label: collection.name, to: "/category/women" })),
    },
  ];

  return (
    <motion.footer
      variants={motionVariants.fadeSoft}
      initial="hidden"
      whileInView="show"
      viewport={motionViewport}
      className="w-full overflow-hidden"
    >
      {!isPlain && <div className="hidden lg:block"><FeatureStrip /></div>}

      <div className="footer-main bg-white py-16">
        <Container size="wide">
          <div className="footer-content grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="footer-brand relative lg:col-span-5 lg:pr-8">
              <Link to="/" aria-label="Grover Bespoke home" className="mb-4 inline-block lg:mb-0">
                <img
                  src={logo}
                  alt="Grover Bespoke"
                  className="footer-logo h-10 w-auto object-contain lg:mb-6"
                />
              </Link>
              <span className="absolute right-0 top-0 text-[10px] font-bold tracking-[0.2em] text-ink lg:hidden">BESPOKE</span>

              <p className="footer-description body-copy max-w-md mt-2 lg:mt-0" style={{ fontWeight: 400 }}>
                Established in 1962, Grover brings 60+ years of bespoke tailoring expertise,
                crafting premium custom formal, ethnic, casual, and luxury wear.
              </p>

              <div className="footer-contact body-copy mt-5 lg:mt-8 lg:space-y-4" style={{ fontWeight: 400 }}>
                <div className="footer-contact-row flex items-center gap-3">
                  <Mail className="footer-contact-icon h-5 w-5 text-ink" strokeWidth={1.5} />
                  <a href="mailto:groverbespoke@gmail.com" className="transition-colors hover:text-ink">
                    groverbespoke@gmail.com
                  </a>
                </div>

                <div className="footer-contact-row flex items-center gap-3">
                  <Mail className="footer-contact-icon h-5 w-5 text-ink" strokeWidth={1.5} />
                  <a href="mailto:studiogrover@gmail.com" className="transition-colors hover:text-ink">
                    studiogrover@gmail.com
                  </a>
                </div>

                <div className="footer-contact-row flex items-start gap-3">
                  <Building2 className="footer-contact-icon mt-0.5 h-5 w-5 text-ink shrink-0" strokeWidth={1.5} />
                  <p className="max-w-[260px] leading-tight">
                    <strong>Khan Market:</strong> 47A, Khan Market, New Delhi - 110003, India.<br /><br />
                    <strong>Aerocity:</strong> Shop No.9, The Square, GMR Aerocity, Hospitality District, New Delhi 11003.
                  </p>
                </div>

                <div className="footer-contact-row footer-phone-row flex items-center gap-3">
                  <Phone className="footer-contact-icon h-5 w-5 text-ink" strokeWidth={1.5} />
                  <p>+91 7777011110, +91 9810026788</p>
                </div>
              </div>
            </div>

            <div className="footer-link-groups sm:grid sm:grid-cols-3 sm:gap-8 lg:col-span-7">
              {linkGroups.map((group) => (
                <div key={group.title} className="footer-link-group sm:border-l sm:border-line sm:pl-6 lg:pl-10">
                  <h3 className="heading-h3 font-sans lg:mb-6" style={{ fontSize: 18 }}>
                    {group.title}
                  </h3>
                  <div className="footer-links body-copy lg:space-y-4" style={{ fontWeight: 400 }}>
                    {group.links.length ? group.links.map((link, index) => (
                      <Link key={`${link.to}-${link.label}-${index}`} to={link.to} className="block transition-colors hover:text-ink">
                        {link.label}
                      </Link>
                    )) : (
                      <span className="text-ink-muted">
                        {collectionsLoading ? "Loading collections?" : "No collections available"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </div>

      <div className={`footer-bottom ${isPlain ? "bg-white" : "bg-paper-cool"} border-t border-line`}>
        <Container size="wide" className="footer-bottom-inner flex min-h-[80px] flex-col items-center justify-between gap-4 py-5 lg:flex-row">
          <div className="footer-credits body-copy-sm flex flex-wrap items-center justify-center gap-2 text-center lg:text-left">
            <p>Copyrights 2026 Grover Bespoke. All Rights Reserved.</p>
            <span className="hidden text-line lg:inline-block">|</span>
            <p>
              Design & Development by
              <a href="https://www.neonboxstudios.com/" target="_blank" rel="noopener noreferrer" className="ml-1 cursor-pointer font-semibold underline decoration-ink-muted underline-offset-4 transition-colors hover:text-ink">
                Neonbox Studios
              </a>
            </p>
          </div>

          <div className="footer-socials flex items-center gap-3">
            {socialLinks.map((s) => (
              <a
                key={s.platform}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.platform}
                className="footer-social-link flex h-10 w-10 items-center justify-center rounded-full border border-accent text-accent transition hover:bg-accent hover:text-white"
              >
                <SocialBrandIcon platform={s.platform} size={15} />
              </a>
            ))}
          </div>
        </Container>
      </div>
    </motion.footer>
  );
}
