import { Link } from "react-router-dom";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import { usePageMeta } from "../lib/usePageMeta";

export default function NotFound() {
  usePageMeta("Page not found | Grover Bespoke", "The page you requested could not be found.");

  return (
    <div className="min-h-screen bg-white text-[#211f1c]">
      <Navbar />
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-20 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9e8877]">404 · Page not found</p>
        <h1 className="mt-4 text-4xl font-light sm:text-6xl" style={{ fontFamily: "var(--font-display)" }}>This page isn’t here.</h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-[#777]">The page may have moved, or the link may be incorrect.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="button-base button-primary">Back to Home</Link>
          <Link to="/category/men" className="button-base button-outline">Explore Collections</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
