import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CartProvider } from "./context/CartContext";
import SideCart from "./components/SideCart";
import Home from "./pages/home";
import AboutUs from "./pages/AboutUs";
import Collection from "./pages/Collection";
import Swatches from "./pages/Swatches";
import BookAppointment from "./pages/BookAppointment";
import BusinessWear from "./pages/BusinessWear";
import DetailPage from "./pages/DetailPage";
import BlogListing from "./pages/BlogListing";
import BlogDetail from "./pages/BlogDetail";
import OrderOnline from "./pages/OrderOnline";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import ThankYou from "./pages/ThankYou";
import DashboardLogin from "./pages/dashboard/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import DashboardOrders from "./pages/dashboard/Orders";
import DashboardAppointments from "./pages/dashboard/Appointments";
import DashboardProducts from "./pages/dashboard/Products";
import DashboardProductForm from "./pages/dashboard/ProductForm";
import DashboardCategories from "./pages/dashboard/Categories";
import DashboardTestimonials from "./pages/dashboard/Testimonials";
import DashboardUsers from "./pages/dashboard/Users";
import DashboardBlogs from "./pages/dashboard/Blogs";
import DashboardBlogForm from "./pages/dashboard/BlogForm";
import DashboardVideos from "./pages/dashboard/Videos";
import DashboardVideoForm from "./pages/dashboard/VideoForm";
import DashboardSocialLinks from "./pages/dashboard/SocialLinks";
import DashboardFounders from "./pages/dashboard/Founders";
import DashboardFounderForm from "./pages/dashboard/FounderForm";
import DashboardSwatches from "./pages/dashboard/Swatches";
import DashboardSwatchForm from "./pages/dashboard/SwatchForm";
import AccountLogin from "./pages/account/AccountLogin";
import Account from "./pages/account/Account";
import UserRoute from "./components/UserRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import { PageTransition } from "./components/design-system";

gsap.registerPlugin(ScrollTrigger);

function ScrollToTop() {
  const { pathname } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
  }, [pathname, lenis]);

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
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/about" element={<PageTransition><AboutUs /></PageTransition>} />
        <Route path="/category/:gender" element={<PageTransition><Collection /></PageTransition>} />
        <Route path="/category/:gender/:categorySlug" element={<PageTransition><BusinessWear /></PageTransition>} />
        <Route path="/swatches" element={<PageTransition><Swatches /></PageTransition>} />
        <Route path="/enquire-now" element={<PageTransition><BookAppointment /></PageTransition>} />
        <Route path="/detail-page/:slug" element={<PageTransition><DetailPage /></PageTransition>} />
        <Route path="/blog-listing" element={<PageTransition><BlogListing /></PageTransition>} />
        <Route path="/blog-detail/:slug" element={<PageTransition><BlogDetail /></PageTransition>} />
        <Route path="/order-online" element={<PageTransition><OrderOnline /></PageTransition>} />
        <Route path="/cart" element={<PageTransition><Cart /></PageTransition>} />
        <Route path="/checkout" element={<PageTransition><Checkout /></PageTransition>} />
        <Route path="/thank-you" element={<PageTransition><ThankYou /></PageTransition>} />
        <Route path="/dashboard/login" element={<DashboardLogin />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/dashboard/orders" element={<ProtectedRoute><DashboardOrders /></ProtectedRoute>} />
        <Route path="/dashboard/appointments" element={<ProtectedRoute><DashboardAppointments /></ProtectedRoute>} />
        <Route path="/dashboard/products" element={<ProtectedRoute><DashboardProducts /></ProtectedRoute>} />
        <Route path="/dashboard/products/new" element={<ProtectedRoute><DashboardProductForm /></ProtectedRoute>} />
        <Route path="/dashboard/products/:id/edit" element={<ProtectedRoute><DashboardProductForm /></ProtectedRoute>} />
        <Route path="/dashboard/categories" element={<ProtectedRoute><DashboardCategories /></ProtectedRoute>} />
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
        <Route path="/dashboard/social-links" element={<ProtectedRoute><DashboardSocialLinks /></ProtectedRoute>} />
        <Route path="/dashboard/founders" element={<ProtectedRoute><DashboardFounders /></ProtectedRoute>} />
        <Route path="/dashboard/founders/new" element={<ProtectedRoute><DashboardFounderForm /></ProtectedRoute>} />
        <Route path="/dashboard/founders/:id/edit" element={<ProtectedRoute><DashboardFounderForm /></ProtectedRoute>} />
        <Route path="/account/login" element={<PageTransition><AccountLogin /></PageTransition>} />
        <Route path="/account" element={<UserRoute><PageTransition><Account /></PageTransition></UserRoute>} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <ReactLenis root>
          <ScrollToTop />
          <GsapLenisSync />
          <SideCart />
          <AnimatedRoutes />
        </ReactLenis>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
