import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, MessageCircle } from "lucide-react";
import Navbar from "../components/navbar";
import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import PublicSocialLinks from "../components/PublicSocialLinks";
import blazers from "../assets/blazers.png";
import ethnicWear from "../assets/ethnic-wear.png";
import formalWoman from "../assets/formal-woman.png";
import menOvercoat from "../assets/men-overcoat.png";
import men from "../assets/men.png";
import shirts from "../assets/shirts.png";
import suits from "../assets/suits.png";
import teleBooking from "../assets/tele-booking.png";
import { usePageMeta } from "../lib/usePageMeta";
import trouser from "../assets/trouser.png";
import tuxedos from "../assets/tuxedos.png";
import womenOvercoat from "../assets/women-overcoat.png";
import women from "../assets/women.png";
import { Breadcrumb, motionVariants, motionViewport } from "../components/design-system";
import { submitOrder } from "../services/api";

const tailoringFor = [
  { label: "Men", image: men },
  { label: "Women", image: women },
];

const interests = [
  { label: "Suits", image: suits },
  { label: "Tuxedos", image: tuxedos },
  { label: "Blazers", image: blazers },
  { label: "Shirts", image: shirts },
  { label: "Ethnic Wear", image: ethnicWear },
  { label: "Trousers", image: trouser },
  { label: "Men's Overcoats", image: menOvercoat },
  { label: "Women's Overcoats", image: womenOvercoat },
  { label: "Women's Formals", image: formalWoman },
];

const colors = ["Black", "Blue", "Grey", "Others"];
const patterns = [
  "Solids (No Pattern)", "Pinstrips", "Checks", "Bird's Eye", "Nailhead",
  "Self Striped", "Sharkskin", "Hopsack", "Hound's Tooth", "Chalk Strips",
];

function FormInput({ label, placeholder, value, onChange, full = false, field, error, type = "text" }: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  full?: boolean;
  field: string;
  error?: string;
  type?: string;
}) {
  return (
    <label data-form-field={field} className={full ? "md:col-span-2" : ""}>
      <span className="block min-h-[18px] text-[12px] text-[#111]" style={{ fontFamily: "Open Sans", fontWeight: 700 }}>
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className="mt-3 h-[34px] w-full border-b border-[#cfcfcf] bg-transparent text-[11px] outline-none placeholder:text-[#9a9a9a] focus:border-black"
        style={{ fontFamily: "Open Sans", fontWeight: 500 }}
      />
      {error && <span role="alert" className="mt-1 block text-[10px] text-red-600">{error}</span>}
    </label>
  );
}

function CheckBadge() {
  return (
    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-white">
      <Check className="h-3 w-3" strokeWidth={2.4} />
    </span>
  );
}

export default function OrderOnline() {
  const [firstName, setFirstName] = useState("");
  usePageMeta(
    "Enquire Now | Grover Bespoke",
    "Order bespoke tailored clothing online at Grover Bespoke. Tell us your measurements and preferences - we craft a perfect fit for you."
  );
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [selectedTailoring, setSelectedTailoring] = useState<Set<string>>(new Set());
  const [selectedInterests, setSelectedInterests] = useState<Set<string>>(new Set());
  const [selectedColors, setSelectedColors] = useState<Set<string>>(new Set());
  const [selectedPatterns, setSelectedPatterns] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const errorRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const websiteRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!error) return;
    errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    errorRef.current?.focus({ preventScroll: true });
  }, [error]);

  const toggleItem = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, value: string) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const clearFieldError = (field: string) => {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation: Record<string, string> = {};
    if (!firstName.trim()) validation.firstName = "Enter your first name.";
    if (!email.trim()) validation.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) validation.email = "Enter a valid email address.";
    if (!contactNumber.trim()) validation.contactNumber = "Enter a contact number.";
    else {
      const digits = contactNumber.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15 || /^(\d)\1+$/.test(digits)) validation.contactNumber = "Enter a valid phone number.";
    }
    if (address.trim().length < 5) validation.address = "Enter your full address with PIN code.";
    if (selectedTailoring.size === 0) validation.tailoringFor = "Choose Men or Women.";
    if (selectedInterests.size === 0) validation.interests = "Choose at least one item.";
    if (selectedColors.size === 0) validation.colors = "Choose at least one color.";
    if (selectedPatterns.size === 0) validation.patterns = "Choose at least one pattern.";
    if (!message.trim()) validation.message = "Enter a message for our team.";
    setFieldErrors(validation);
    const firstInvalidField = Object.keys(validation)[0];
    if (firstInvalidField) {
      requestAnimationFrame(() => {
        const field = formRef.current?.querySelector<HTMLElement>(`[data-form-field="${firstInvalidField}"]`);
        field?.scrollIntoView({ behavior: "smooth", block: "center" });
        field?.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true });
      });
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const result = await submitOrder({
        firstName,
        lastName,
        email,
        contactNumber,
        address,
        tailoringFor: Array.from(selectedTailoring),
        interestedIn: Array.from(selectedInterests),
        colors: Array.from(selectedColors),
        patterns: Array.from(selectedPatterns),
        message,
        website: websiteRef.current?.value || "",
      });
      navigate("/thank-you", { state: { reference: result.reference, type: "order" } });
    } catch (err: any) {
      setError(err.message || "Failed to submit order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-paper-muted text-[#111]">
        <section className="bg-paper-cool">
          <Navbar />
          <div className="order-page-header mx-auto max-w-[1180px] px-6 pb-24 pt-16 lg:px-12">
            <Breadcrumb items="Home / Enquire Now" />
            <h1 className="mobile-page-title mt-8 text-[36px] leading-none tracking-[-0.04em] md:text-[68px]" style={{ fontFamily: "EditorsNote", fontWeight: 300 }}>
              Place Your Order
            </h1>
          </div>
        </section>
        <main className="px-6 pb-24 pt-16 lg:px-12 lg:pt-20">
          <div className="mx-auto max-w-lg text-center">
            <div className="rounded-2xl bg-white p-12 shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Thank You!</h2>
              <p className="mt-3 text-sm text-gray-500">Your order has been submitted successfully. Our team will get back to you shortly.</p>
            </div>
          </div>
        </main>
        <BookingSection />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-muted text-[#111]">
      <section className="bg-paper-cool">
        <Navbar />

        <div className="order-page-header mx-auto max-w-[1180px] px-6 pb-24 pt-16 lg:px-12">
          <motion.div variants={motionVariants.fadeUp} initial="hidden" animate="show">
            <Breadcrumb items="Home / Enquire Now" />
          </motion.div>

          <motion.h1
            variants={motionVariants.fadeUp}
            initial="hidden"
            animate="show"
            className="mobile-page-title mt-8 text-[36px] leading-none tracking-[-0.04em] md:text-[68px]"
            style={{ fontFamily: "EditorsNote", fontWeight: 300 }}
          >
            Place Your Order
          </motion.h1>

          <motion.p
            variants={motionVariants.fadeUp}
            initial="hidden"
            animate="show"
            className="mt-5 text-[13px] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            Let us know your preferences.
          </motion.p>
        </div>
      </section>

      <section className="bg-paper-muted px-6 pb-24 pt-16 lg:px-12 lg:pt-20">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,760px)_340px]">
          <motion.section
            variants={motionVariants.fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={motionViewport}
            className="rounded-[18px] bg-white px-8 py-10 shadow-[0_18px_60px_rgba(0,0,0,0.04)] md:px-12 md:py-12"
          >
            <h2 className="heading-h2">Enquire Now</h2>
            <p className="mt-4 text-[12px] text-[#777]" style={{ fontFamily: "Open Sans", fontWeight: 500 }}>
              Once we receive your details, our team will get back to you on your order shortly.
            </p>

            {error && (
              <div ref={errorRef} role="alert" tabIndex={-1} className="scroll-mt-24 mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 outline-none">{error}</div>
            )}

            <form ref={formRef} noValidate onSubmit={handleSubmit} className="mt-10">
              <div className="sr-only" aria-hidden="true">
                <label>
                  Leave this field blank
                  <input ref={websiteRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2">
                <FormInput field="firstName" error={fieldErrors.firstName} label="First Name*" placeholder="First Name" value={firstName} onChange={(value) => { setFirstName(value); clearFieldError("firstName"); }} />
                <FormInput field="lastName" label="" placeholder="Last Name" value={lastName} onChange={setLastName} />
                <FormInput field="email" error={fieldErrors.email} label="Email Address*" placeholder="Ex. jhon.doe@example.com" type="email" value={email} onChange={(value) => { setEmail(value); clearFieldError("email"); }} />
                <FormInput field="contactNumber" error={fieldErrors.contactNumber} label="Contact Number*" placeholder="Eg. 9808080885" value={contactNumber} onChange={(value) => { setContactNumber(value); clearFieldError("contactNumber"); }} />
                <FormInput field="address" error={fieldErrors.address} label="Address*" placeholder="Eg. New Delhi" value={address} onChange={(value) => { setAddress(value); clearFieldError("address"); }} full />
              </div>

              <p className="mt-2 text-[9px] text-[#9a9a9a]" style={{ fontFamily: "Open Sans", fontWeight: 500 }}>
                Please enter your full address with pin code
              </p>

              <div className="mt-10" data-form-field="tailoringFor">
                <p className="text-[12px] text-[#111]" style={{ fontFamily: "Open Sans", fontWeight: 700 }}>
                  Bespoke Tailoring For*
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  {tailoringFor.map((item) => {
                    const active = selectedTailoring.has(item.label);
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => { toggleItem(setSelectedTailoring, item.label); clearFieldError("tailoringFor"); }}
                        className={`relative flex h-[112px] w-[110px] flex-col items-center justify-center rounded-[6px] border bg-white transition ${
                          active ? "border-black" : "border-[#d8d8d8]"
                        }`}
                      >
                        {active && <CheckBadge />}
                        <img src={item.image} alt={item.label} loading="lazy" decoding="async" className="h-16 w-16 object-contain" />
                        <span className="mt-2 text-[11px] text-[#555]" style={{ fontFamily: "Open Sans", fontWeight: 500 }}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.tailoringFor && <p role="alert" className="mt-2 text-[10px] text-red-600">{fieldErrors.tailoringFor}</p>}
              </div>

              <div className="mt-10" data-form-field="interests">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <p className="text-[12px] text-[#111]" style={{ fontFamily: "Open Sans", fontWeight: 700 }}>
                    Interested In?*
                  </p>
                  <p className="text-[9px] text-[#9a9a9a]" style={{ fontFamily: "Open Sans", fontWeight: 500 }}>
                    Please select an item(s) you are interested in ordering
                  </p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {interests.map((item) => {
                    const active = selectedInterests.has(item.label);
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => { toggleItem(setSelectedInterests, item.label); clearFieldError("interests"); }}
                        className={`relative flex h-[102px] flex-col items-center justify-center rounded-[6px] border bg-white transition ${
                          active ? "border-black" : "border-[#d8d8d8]"
                        }`}
                      >
                        {active && <CheckBadge />}
                        <img src={item.image} alt={item.label} className="h-10 w-10 object-contain" />
                        <span className="mt-3 text-[10px] text-[#555]" style={{ fontFamily: "Open Sans", fontWeight: 500 }}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.interests && <p role="alert" className="mt-2 text-[10px] text-red-600">{fieldErrors.interests}</p>}
              </div>

              <div className="mt-10" data-form-field="colors">
                <p className="text-[12px] text-[#111]" style={{ fontFamily: "Open Sans", fontWeight: 700 }}>
                  Colors*
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {colors.map((color) => {
                    const active = selectedColors.has(color);
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => { toggleItem(setSelectedColors, color); clearFieldError("colors"); }}
                        className={`flex h-[28px] items-center gap-2 rounded-[3px] border px-3 text-[10px] ${
                          active ? "border-black" : "border-[#d8d8d8]"
                        }`}
                        style={{ fontFamily: "Open Sans", fontWeight: 500 }}
                      >
                        <span className={`flex h-3 w-3 items-center justify-center border ${active ? "border-black bg-black text-white" : "border-[#cfcfcf]"}`}>
                          {active && <Check className="h-2.5 w-2.5" />}
                        </span>
                        {color}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.colors && <p role="alert" className="mt-2 text-[10px] text-red-600">{fieldErrors.colors}</p>}
              </div>

              <div className="mt-10" data-form-field="patterns">
                <p className="text-[12px] text-[#111]" style={{ fontFamily: "Open Sans", fontWeight: 700 }}>
                  Patterns*
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {patterns.map((pattern) => {
                    const active = selectedPatterns.has(pattern);
                    return (
                      <button
                        key={pattern}
                        type="button"
                        onClick={() => { toggleItem(setSelectedPatterns, pattern); clearFieldError("patterns"); }}
                        className={`flex h-[28px] items-center gap-2 rounded-[3px] border px-3 text-[10px] ${
                          active ? "border-black" : "border-[#d8d8d8]"
                        }`}
                        style={{ fontFamily: "Open Sans", fontWeight: 500 }}
                      >
                        <span className={`flex h-3 w-3 items-center justify-center border ${active ? "border-black bg-black text-white" : "border-[#cfcfcf]"}`}>
                          {active && <Check className="h-2.5 w-2.5" />}
                        </span>
                        {pattern}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.patterns && <p role="alert" className="mt-2 text-[10px] text-red-600">{fieldErrors.patterns}</p>}
                <p className="mt-3 text-[9px] text-[#9a9a9a]" style={{ fontFamily: "Open Sans", fontWeight: 500 }}>
                  Select the kind of pattern(s) you'd want to look at.
                </p>
              </div>

              <label className="mt-10 block" data-form-field="message">
                <span className="text-[12px] text-[#111]" style={{ fontFamily: "Open Sans", fontWeight: 700 }}>
                  Message*
                </span>
                <textarea
                  value={message}
                  onChange={(e) => { setMessage(e.target.value); clearFieldError("message"); }}
                  placeholder="Eg. New Delhi"
                  className="mt-3 min-h-[78px] w-full resize-none border-b border-[#cfcfcf] bg-transparent text-[11px] outline-none placeholder:text-[#9a9a9a] focus:border-black"
                  style={{ fontFamily: "Open Sans", fontWeight: 500 }}
                  aria-invalid={Boolean(fieldErrors.message)}
                />
                {fieldErrors.message && <span role="alert" className="mt-1 block text-[10px] text-red-600">{fieldErrors.message}</span>}
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="button-base button-primary mt-8"
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </form>
          </motion.section>

          <motion.aside
            variants={motionVariants.fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={motionViewport}
            className="rounded-[18px] bg-white px-8 py-9 text-center shadow-[0_18px_60px_rgba(0,0,0,0.08)] lg:sticky lg:top-8"
          >
            <img src={teleBooking} alt="Tele-booking illustration" loading="lazy" decoding="async" className="mx-auto h-[170px] w-full object-contain" />
            <h2 className="mt-5" style={{ fontSize: 32 }}>Tele-Booking</h2>
            <p className="mx-auto mt-3 max-w-[220px] text-[12px] leading-[1.5] text-[#9a9a9a]" style={{ fontFamily: "Open Sans", fontWeight: 500 }}>
              You can also make a booking with us directly through the telephone
            </p>
            <div className="mt-5 space-y-1 text-[11px] text-[#777]">
              <p><strong>Khan Market:</strong> <a className="underline underline-offset-2" href="tel:+917777011110">+91 7777011110</a>, <a className="underline underline-offset-2" href="tel:+919810026788">+91 9810026788</a></p>
              <p><strong>Aerocity:</strong> <a className="underline underline-offset-2" href="tel:+919999974444">+91 9999974444</a></p>
            </div>
            <PublicSocialLinks className="mt-7 flex justify-center gap-3" linkClassName="flex h-8 w-8 items-center justify-center rounded-full border border-[#d8d8d8] text-black transition hover:border-black hover:bg-black hover:text-white" />
          </motion.aside>
        </div>
      </section>

      <section className="h-[430px] w-full overflow-hidden bg-[#e6edf2]">
        <iframe title="Grover Bespoke Khan Market map" src="https://maps.google.com/maps?q=47A%20Khan%20Market%20New%20Delhi&t=&z=16&ie=UTF8&iwloc=&output=embed" className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </section>

      <BookingSection />
      <Footer />
    </div>
  );
}
