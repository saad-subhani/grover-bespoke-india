import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense, useEffect, useRef } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CartProvider } from "./context/CartContext";
import SideCart from "./components/SideCart";
import Chatbot from "./components/Chatbot";
import AssetPreloader from "./components/AssetPreloader";
// Home is the landing route, so it is imported eagerly to avoid an extra
// round-trip before first paint. Everything else is split into its own
// chunk and only downloaded when the user navigates to it.
import Home from "./pages/home";
import UserRoute from "./components/UserRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import { PageTransition } from "./components/design-system";

const AboutUs = lazy(() => import("./pages/AboutUs"));
const Collection = lazy(() => import("./pages/Collection"));
const Swatches = lazy(() => import("./pages/Swatches"));
const BookAppointment = lazy(() => import("./pages/BookAppointment"));
const BusinessWear = lazy(() => import("./pages/BusinessWear"));
const DetailPage = lazy(() => import("./pages/DetailPage"));
const BlogListing = lazy(() => import("./pages/BlogListing"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const OrderOnline = lazy(() => import("./pages/OrderOnline"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const ThankYou = lazy(() => import("./pages/ThankYou"));
const DashboardLogin = lazy(() => import("./pages/dashboard/Login"));
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const DashboardOrders = lazy(() => import("./pages/dashboard/Orders"));
const DashboardAppointments = lazy(() => import("./pages/dashboard/Appointments"));
const DashboardProducts = lazy(() => import("./pages/dashboard/Products"));
const DashboardProductForm = lazy(() => import("./pages/dashboard/ProductForm"));
const DashboardCategories = lazy(() => import("./pages/dashboard/Categories"));
const DashboardHomeCollections = lazy(() => import("./pages/dashboard/HomeCollections"));
const DashboardTestimonials = lazy(() => import("./pages/dashboard/Testimonials"));
const DashboardUsers = lazy(() => import("./pages/dashboard/Users"));
const DashboardBlogs = lazy(() => import("./pages/dashboard/Blogs"));
const DashboardBlogForm = lazy(() => import("./pages/dashboard/BlogForm"));
const DashboardVideos = lazy(() => import("./pages/dashboard/Videos"));
const DashboardVideoForm = lazy(() => import("./pages/dashboard/VideoForm"));
const DashboardSocialLinks = lazy(() => import("./pages/dashboard/SocialLinks"));
const DashboardFounders = lazy(() => import("./pages/dashboard/Founders"));
const DashboardFounderForm = lazy(() => import("./pages/dashboard/FounderForm"));
const DashboardSwatches = lazy(() => import("./pages/dashboard/Swatches"));
const DashboardSwatchForm = lazy(() => import("./pages/dashboard/SwatchForm"));
const DashboardBookingImages = lazy(() => import("./pages/dashboard/BookingImages"));
const AccountLogin = lazy(() => import("./pages/account/AccountLogin"));
const Account = lazy(() => import("./pages/account/Account"));

gsap.registerPlugin(ScrollTrigger);

function RouteFallback() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#fdfbf8]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-black/15 border-t-black/70" />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
  }, [pathname, lenis]);

  return null;
}

function MetaPixelPageTracker() {
  const { pathname } = useLocation();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    if (previousPath.current === null) {
      previousPath.current = pathname;
      return;
    }
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    const pixel = (window as Window & { fbq?: (command: string, event: string) => void }).fbq;
    pixel?.("track", "PageView");
  }, [pathname]);

  return null;
}

function GsapLenisSync() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    ScrollTrigger.refresh();

    return () => {
      lenis.off("scroll", onScroll);
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [lenis]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<RouteFallback />}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/about" element={<PageTransition><AboutUs /></PageTransition>} />
        <Route path="/category/:gender" element={<PageTransition><Collection /></PageTransition>} />
        <Route path="/category/:gender/:categorySlug" element={<PageTransition><BusinessWear /></PageTransition>} />
        <Route path="/swatches" element={<PageTransition><Swatches /></PageTransition>} />
        <Route path="/book-an-appointment" element={<PageTransition><BookAppointment /></PageTransition>} />
        <Route path="/enquire-now" element={<PageTransition><OrderOnline /></PageTransition>} />
        <Route path="/detail-page/:slug" element={<PageTransition><DetailPage /></PageTransition>} />
        <Route path="/blog-listing" element={<PageTransition><BlogListing /></PageTransition>} />
        <Route path="/blog-detail/:slug" element={<PageTransition><BlogDetail /></PageTransition>} />
        <Route path="/order-online" element={<Navigate to="/enquire-now" replace />} />
        <Route path="/cart" element={<PageTransition><Cart /></PageTransition>} />
        <Route path="/checkout" element={<PageTransition><Checkout /></PageTransition>} />
        <Route path="/thank-you" element={<PageTransition><ThankYou /></PageTransition>} />
        <Route path="/terms" element={<PageTransition><LegalPage kind="terms" /></PageTransition>} />
        <Route path="/privacy-policy" element={<PageTransition><LegalPage kind="privacy" /></PageTransition>} />
        <Route path="/dashboard/login" element={<DashboardLogin />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/dashboard/orders" element={<ProtectedRoute><DashboardOrders /></ProtectedRoute>} />
        <Route path="/dashboard/appointments" element={<ProtectedRoute><DashboardAppointments /></ProtectedRoute>} />
        <Route path="/dashboard/products" element={<ProtectedRoute><DashboardProducts /></ProtectedRoute>} />
        <Route path="/dashboard/products/new" element={<ProtectedRoute><DashboardProductForm /></ProtectedRoute>} />
        <Route path="/dashboard/products/:id/edit" element={<ProtectedRoute><DashboardProductForm /></ProtectedRoute>} />
        <Route path="/dashboard/categories" element={<ProtectedRoute><DashboardCategories /></ProtectedRoute>} />
        <Route path="/dashboard/collections" element={<ProtectedRoute><DashboardHomeCollections /></ProtectedRoute>} />
        <Route path="/dashboard/testimonials" element={<ProtectedRoute><DashboardTestimonials /></ProtectedRoute>} />
        <Route path="/dashboard/users" element={<ProtectedRoute><DashboardUsers /></ProtectedRoute>} />
        <Route path="/dashboard/blogs" element={<ProtectedRoute><DashboardBlogs /></ProtectedRoute>} />
        <Route path="/dashboard/blogs/new" element={<ProtectedRoute><DashboardBlogForm /></ProtectedRoute>} />
        <Route path="/dashboard/blogs/:id/edit" element={<ProtectedRoute><DashboardBlogForm /></ProtectedRoute>} />
        <Route path="/dashboard/videos" element={<ProtectedRoute><DashboardVideos /></ProtectedRoute>} />
        <Route path="/dashboard/videos/new" element={<ProtectedRoute><DashboardVideoForm /></ProtectedRoute>} />
        <Route path="/dashboard/videos/:id/edit" element={<ProtectedRoute><DashboardVideoForm /></ProtectedRoute>} />
        <Route path="/dashboard/swatches" element={<ProtectedRoute><DashboardSwatches /></ProtectedRoute>} />
        <Route path="/dashboard/swatches/new" element={<ProtectedRoute><DashboardSwatchForm /></ProtectedRoute>} />
        <Route path="/dashboard/swatches/:id/edit" element={<ProtectedRoute><DashboardSwatchForm /></ProtectedRoute>} />
        <Route path="/dashboard/booking-images" element={<ProtectedRoute><DashboardBookingImages /></ProtectedRoute>} />
        <Route path="/dashboard/social-links" element={<ProtectedRoute><DashboardSocialLinks /></ProtectedRoute>} />
        <Route path="/dashboard/founders" element={<ProtectedRoute><DashboardFounders /></ProtectedRoute>} />
        <Route path="/dashboard/founders/new" element={<ProtectedRoute><DashboardFounderForm /></ProtectedRoute>} />
        <Route path="/dashboard/founders/:id/edit" element={<ProtectedRoute><DashboardFounderForm /></ProtectedRoute>} />
        <Route path="/account/login" element={<PageTransition><AccountLogin /></PageTransition>} />
        <Route path="/account" element={<UserRoute><PageTransition><Account /></PageTransition></UserRoute>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <ReactLenis root>
          <ScrollToTop />
          <MetaPixelPageTracker />
          <AssetPreloader />
          <GsapLenisSync />
          <SideCart />
          <Chatbot />
          <AnimatedRoutes />
        </ReactLenis>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
