import { motion } from "framer-motion"
import { Link } from "react-router-dom";
import { X, ShoppingBag, User } from "lucide-react";
import { useState } from "react";
import lightLogo from "../assets/Logo white.png";
import blackLogo from "../assets/Store logo black.png";
import hamburger from "../assets/hamburger.png";
import { Container, motionVariants } from "./design-system";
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
  const signedIn = !!localStorage.getItem("user_token");
  const accountTo = signedIn ? "/account" : "/account/login";
  const navItems = [
    { label: "Home", to: "/" },
    { label: "Mens", to: "/category/men" },
    { label: "Women's", to: "/category/women" },
    { label: "About", to: "/about" },
    { label: "Blog", to: "/blog-listing" },
    { label: "Enquire now", to: "/enquire-now" },
    { label: "Sample Swatches", to: "/swatches" },
    { label: "Book an appointment", to: "/book-an-appointment" },
  ];

  return (
    <motion.nav 
      variants={motionVariants.fadeUp}
      initial="hidden"
      animate="show"
      className={cn("relative z-50 py-5", isLight ? "text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" : "text-ink")}
    >
      <Container size="wide" className="flex items-center justify-between gap-6">
        
        {/* HAMBURGER - Mobile Left */}
        <button
          type="button"
          className="mobile-menu-button order-1 lg:hidden"
          aria-label="Open menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <img src={hamburger} alt="" aria-hidden="true" className={isLight ? "invert brightness-0" : ""} />
        </button>

        {/* LOGO - Mobile Center, Desktop Left */}
        <div className="order-2 flex-1 flex justify-center lg:order-1 lg:flex-none lg:justify-start">
          <Link to="/" aria-label="Grover Bespoke home">
            <img
              src={logo}
              alt="Grover Bespoke"
              className="h-9 w-auto object-contain md:h-10"
            />
          </Link>
        </div>

        {/* DESKTOP NAV - Desktop Center/Right */}
        <ul className="hidden items-center gap-7 lg:flex lg:order-2">
          {navItems.map((item) => (
            <motion.li
              key={item.label}
              whileHover="hover"
              variants={motionVariants.navItem}
              className="text-[11px] font-semibold uppercase leading-none tracking-wider transition"
            >
              <Link to={item.to}>{item.label}</Link>
            </motion.li>
          ))}
        </ul>

        {/* CART & USER ICONS */}
        <div className="relative flex items-center gap-3 rounded-full bg-white px-4 py-2 shadow-sm order-3 lg:order-4">
          <button
            type="button"
            onClick={openSideCart}
            className="relative text-ink"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>
          <div className="h-5 w-px bg-gray-300" />
          <Link
            to={accountTo}
            className="relative text-ink"
            aria-label="Account"
            title={signedIn ? `${localStorage.getItem("user_name") || "My Account"} — My Account` : "Sign in"}
          >
            <User className="h-5 w-5" strokeWidth={1.5} />
            {signedIn && (
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-green-500" />
            )}
          </Link>
        </div>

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
              <Link to={item.to} onClick={() => setIsMenuOpen(false)} className="uppercase tracking-wider text-xs">
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link to={accountTo} onClick={() => setIsMenuOpen(false)} className="uppercase tracking-wider text-xs">
              {signedIn ? "My Account" : "Sign In / Sign Up"}
            </Link>
          </li>
        </ul>
      </aside>
    </motion.nav>
  )
}

export default Navbar
