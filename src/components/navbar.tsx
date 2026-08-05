import { motion } from "framer-motion"
import { Link } from "react-router-dom";
import { X, ShoppingBag } from "lucide-react";
import { useState } from "react";
import lightLogo from "../assets/Logo white.png";
import blackLogo from "../assets/Store logo black.png";
import hamburger from "../assets/hamburger.png";
import { Button, Container, motionVariants } from "./design-system";
import { cn } from "../lib/cn";
import { useCart } from "../context/CartContext";

type NavbarProps = {
  variant?: "dark" | "light";
};

function Navbar({ variant = "dark" }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { itemCount, openSideCart } = useCart();
  const isLight = variant === "light";
  const logo = isLight ? lightLogo : blackLogo;
  const navItems = [
    { label: "Home", to: "/" },
    { label: "Mens", to: "/category/men" },
    { label: "Women's", to: "/category/women" },
    { label: "About", to: "/about" },
    { label: "Blog", to: "/blog-listing" },
    { label: "Order Online", to: "/order-online" },
    { label: "Sample Swatches", to: "/swatches" },
  ];

  return (
    <motion.nav 
      variants={motionVariants.fadeUp}
      initial="hidden"
      animate="show"
      className={cn("relative z-10 py-5", isLight ? "text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" : "text-ink")}
    >
      <Container size="wide" className="flex items-center justify-between gap-6">
        <Link to="/" aria-label="Grover Bespoke home">
          <img
            src={logo}
            alt="Grover Bespoke"
            className="h-9 w-auto object-contain md:h-10"
          />
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <motion.li
              key={item.label}
              whileHover="hover"
              variants={motionVariants.navItem}
              className="text-sm font-semibold leading-none transition"
            >
              <Link to={item.to}>{item.label}</Link>
            </motion.li>
          ))}
        </ul>

        <button
          type="button"
          onClick={openSideCart}
          className={`relative ${isLight ? "text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" : "text-ink"}`}
          aria-label="Open cart"
        >
          <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
          {itemCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[10px] font-bold text-white">
              {itemCount}
            </span>
          )}
        </button>

        <Button
          as={Link}
          to="/enquire-now"
          variant={isLight ? "lightOutline" : "outline"}
        >
          Enquire Now
        </Button>

        <button
          type="button"
          className="mobile-menu-button lg:hidden"
          aria-label="Open menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <img src={hamburger} alt="" aria-hidden="true" />
        </button>
      </Container>

      <div className={cn("mobile-menu-overlay lg:hidden", isMenuOpen && "is-open")} onClick={() => setIsMenuOpen(false)} />

      <aside className={cn("mobile-menu-sidebar lg:hidden", isMenuOpen && "is-open")} aria-hidden={!isMenuOpen}>
        <div className="mobile-menu-sidebar-header">
          <Link to="/" aria-label="Grover Bespoke home" onClick={() => setIsMenuOpen(false)}>
            <img src={blackLogo} alt="Grover Bespoke" className="mobile-menu-logo" />
          </Link>
          <button type="button" className="mobile-menu-close" aria-label="Close menu" onClick={() => setIsMenuOpen(false)}>
            <X className="h-6 w-6" />
          </button>
        </div>

        <ul className="mobile-menu-list">
          {navItems.map((item) => (
            <li key={item.label}>
              <Link to={item.to} onClick={() => setIsMenuOpen(false)}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/enquire-now" className="mobile-menu-cta" onClick={() => setIsMenuOpen(false)}>

          Enquire Now
        </Link>
      </aside>
    </motion.nav>
  )
}

export default Navbar
