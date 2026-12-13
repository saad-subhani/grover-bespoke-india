import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, Mail, MapPin, Phone, Check } from "lucide-react";
import Navbar from "../components/navbar";
import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import PublicSocialLinks from "../components/PublicSocialLinks";
import { Card, PageHeader, PageShell, motionVariants, motionViewport } from "../components/design-system";
import { submitEnquiry } from "../services/api";
import { usePageMeta } from "../lib/usePageMeta";

const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
const slots = [
  "8:00 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "1:00 PM", "02:00 PM", "03:00 PM",
  "04:30 PM", "05:30 PM",
];

const contactRows = [
  {
    Icon: MapPin,
    title: "Grover Bespoke",
    text: "Khan Market: 47A, Khan Market, New Delhi - 110003, India.\n\nAerocity: Shop No.9, The Square, GMR Aerocity, Hospitality District, New Delhi 110037 next to Modern Baazar.",
    type: "address",
  },
  {
    Icon: Phone,
    title: "Contact Number",
    text: "Khan Market: +91 7777011110, +91 9810026788\nAerocity: +91 9999974444",
    type: "phone",
  },
  {
    Icon: Mail,
    title: "Email Address",
    text: "groverbespoke@gmail.com\nstudiogrover@gmail.com",
    type: "email",
  },
];

export default function BookAppointment() {
  const [today] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  const [currentMonth, setCurrentMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string>(() => dateKey(today.getFullYear(), today.getMonth(), today.getDate()));
  usePageMeta(
    "Book an appointment | Grover Bespoke",
    "A better fit starts with a simple step. Book a bespoke tailoring appointment at Grover Bespoke Khan Market or Aerocity, New Delhi."
  );
  const [selectedTime, setSelectedTime] = useState<string>("02:00 PM");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [budget, setBudget] = useState("");
  const [appointmentMode, setAppointmentMode] = useState("online");
  const [service, setService] = useState("Suits - Men");
  const [message, setMessage] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLDivElement>(null);
  const websiteRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!error) return;
    errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    errorRef.current?.focus({ preventScroll: true });
  }, [error]);

  const calendarYear = currentMonth.getFullYear();
  const calendarMonth = currentMonth.getMonth();
  const calendarStartOffset = new Date(calendarYear, calendarMonth, 1).getDay();
  const calendarDaysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const calendarCellCount = Math.ceil((calendarStartOffset + calendarDaysInMonth) / 7) * 7;
  const calendarCells = Array.from({ length: calendarCellCount }, (_, index) => {
    const day = index - calendarStartOffset + 1;
    return day < 1 || day > calendarDaysInMonth ? null : day;
  });
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const canGoToPreviousMonth = calendarYear > today.getFullYear() || (calendarYear === today.getFullYear() && calendarMonth > today.getMonth());
  const monthLabel = currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const result = await submitEnquiry({
        name,
        email,
        contactNumber,
        budget,
        appointmentMode,
        service,
        preferredDate: selectedDate,
        preferredTime: selectedTime,
        message,
        acceptedTerms,
        website: websiteRef.current?.value || "",
      });
      navigate("/thank-you", { state: { reference: result.reference, type: "enquiry" } });
    } catch (err: any) {
      setError(err.message || "Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <PageShell className="bg-paper-muted">
        <div className="bg-paper-cool">
          <Navbar />
          <PageHeader
            eyebrow="Home / Book an appointment"
            title={<>Book an appointment</>}
            subtitle="Get fitted at your convenience"
          />
        </div>
        <main className="px-6 pb-24 pt-16 lg:px-12 lg:pt-20">
          <div className="mx-auto max-w-lg text-center">
            <div className="rounded-2xl bg-white p-12 shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Thank You!</h2>
              <p className="mt-3 text-sm text-gray-500">Your enquiry has been submitted successfully. Our team will get back to you shortly.</p>
            </div>
          </div>
        </main>
        <BookingSection />
        <Footer variant="plain" />
      </PageShell>
    );
  }

  return (
    <PageShell className="bg-paper-muted">
      <div className="bg-paper-cool">
        <Navbar />
        <PageHeader
          eyebrow="Home / Book an appointment"
          title={<>Book an appointment</>}
          subtitle="Get fitted at your convenience"
        />
      </div>

      <main className="px-6 pb-24 pt-16 lg:px-12 lg:pt-20">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,760px)_340px]">
          <Card
            as={motion.section}
            variants={motionVariants.fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={motionViewport}
            className="px-6 py-9 md:px-12 md:py-11"
          >
            <header>
              <h2 className="heading-h2">Book an appointment</h2>
              <p className="body-copy-sm mt-4">
                Choose your preferred date and time for visiting our Khan Market flagship store.
              </p>
            </header>

            {error && (
              <div ref={errorRef} role="alert" tabIndex={-1} className="scroll-mt-24 mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 outline-none">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="mt-9">
              <div className="sr-only" aria-hidden="true">
                <label>
                  Leave this field blank
                  <input ref={websiteRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <label className="block">
                <span className="form-label">Enter Your Name*</span>
                <input className="appointment-input" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
              </label>

              <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2">
                <label className="block">
                  <span className="form-label">Email Address*</span>
                  <input className="appointment-input" placeholder="Ex. jhon.doe@example.com" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>
                <label className="block">
                  <span className="form-label">Contact Number*</span>
                  <input className="appointment-input" placeholder="Eg. 9808080885" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} required />
                </label>
              </div>

              <label className="mt-8 block">
                <span className="form-label">Please state your budget *</span>
                <input className="appointment-input" placeholder="Eg. 1 Lac or 2 Lac" value={budget} onChange={(e) => setBudget(e.target.value)} required />
              </label>

              <div className="mt-8 block">
                <span className="form-label">Select Your Preferred Appointment Mode *</span>
                <div className="mt-3 flex gap-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded border border-[#cfcfcf] px-3 py-1.5 transition hover:border-[#1a1a1a] has-[:checked]:border-[#1a1a1a]">
                    <input type="radio" name="appointmentMode" value="walk-in" checked={appointmentMode === "walk-in"} onChange={() => setAppointmentMode("walk-in")} className="peer sr-only" />
                    <div className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border border-[#cfcfcf] bg-white text-transparent peer-checked:border-[#1a1a1a] peer-checked:bg-[#1a1a1a] peer-checked:text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </div>
                    <span className="text-xs font-medium text-[#7a7a7a] peer-checked:text-[#1a1a1a]">Walk-in</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded border border-[#cfcfcf] px-3 py-1.5 transition hover:border-[#1a1a1a] has-[:checked]:border-[#1a1a1a]">
                    <input type="radio" name="appointmentMode" value="online" checked={appointmentMode === "online"} onChange={() => setAppointmentMode("online")} className="peer sr-only" />
                    <div className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border border-[#cfcfcf] bg-white text-transparent peer-checked:border-[#1a1a1a] peer-checked:bg-[#1a1a1a] peer-checked:text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </div>
                    <span className="text-xs font-medium text-[#7a7a7a] peer-checked:text-[#1a1a1a]">Online</span>
                  </label>
                </div>
              </div>

              <label className="relative mt-8 block">
                <span className="form-label">Select service interested in? *</span>
                <select className="appointment-input appearance-none bg-white pr-8" value={service} onChange={(e) => setService(e.target.value)}>
                  <option>Suits - Men</option>
                  <option>Suits - Women</option>
                  <option>Wedding Wear</option>
                  <option>Alterations</option>
                </select>
                <ChevronDown className="pointer-events-none absolute bottom-3 right-0 h-4 w-4 text-[#333]" />
              </label>

              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[310px_1fr]">
                <div>
                  <div className="mb-5 flex items-center justify-between text-xs text-[#2b2b2b]">
                    <button
                      type="button"
                      className={`calendar-arrow ${canGoToPreviousMonth ? "active" : "cursor-not-allowed opacity-40"}`}
                      aria-label="Previous month"
                      disabled={!canGoToPreviousMonth}
                      onClick={() => setCurrentMonth(new Date(calendarYear, calendarMonth - 1, 1))}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="font-medium" aria-live="polite">{monthLabel}</span>
                    <button
                      type="button"
                      className="calendar-arrow active"
                      aria-label="Next month"
                      onClick={() => setCurrentMonth(new Date(calendarYear, calendarMonth + 1, 1))}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-7 gap-y-5 text-center">
                    {days.map((day) => (
                      <span key={day} className="text-[9px] font-semibold text-ink-muted">{day}</span>
                    ))}
                    {calendarCells.map((day, index) => {
                      if (day === null) return <span key={`blank-${index}`} aria-hidden="true" />;
                      const dayKey = dateKey(calendarYear, calendarMonth, day);
                      const isPastDate = dayKey < todayKey;
                      const isSelected = dayKey === selectedDate;
                      return (
                        <button
                          key={dayKey}
                          type="button"
                          disabled={isPastDate}
                          aria-label={`Choose ${new Date(calendarYear, calendarMonth, day).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedDate(dayKey)}
                          className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[11px] transition ${
                            isSelected ? "bg-black text-white" : "text-[#505050] hover:bg-[#f0f0f0]"
                          } ${isPastDate ? "cursor-not-allowed opacity-30" : ""}`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-center text-[10px] text-[#8e8e8e]">Selected: {selectedDate}</p>
                </div>
                <div className="grid content-start grid-cols-2 gap-3 pt-8 sm:grid-cols-4">
                  {slots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`h-[27px] rounded-full border text-[9px] transition ${
                        slot === selectedTime ? "border-black bg-black text-white" : "border-[#cfcfcf] bg-white text-[#333] hover:border-black"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <label className="mt-12 block">
                <span className="form-label">Message*</span>
                <textarea className="appointment-input min-h-[74px] resize-none pt-2" placeholder="Eg. Please mention anything specific about your appointment here." value={message} onChange={(e) => setMessage(e.target.value)} required />
              </label>

              <label className="mt-4 flex items-start gap-2 text-xs font-semibold text-black">
                <input type="checkbox" required checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-0.5 h-3 w-3 accent-black" />
                <span>
                  I agree to the <Link to="/terms" className="underline underline-offset-2">Terms and Conditions</Link> and <Link to="/privacy-policy" className="underline underline-offset-2">Privacy Policy</Link>.
                </span>
              </label>

              <div className="mt-7">
                <button type="submit" disabled={submitting} className="h-[52px] w-full rounded-[2px] bg-black text-[14px] font-semibold text-white hover:bg-[#2a2a2a] transition disabled:opacity-50">
                  {submitting ? "Submitting..." : "Submit Enquiry"}
                </button>
              </div>
            </form>
          </Card>

          <Card
            as={motion.aside}
            variants={motionVariants.fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={motionViewport}
            className="contact-card-compact"
          >
            <h2 className="" style={{ fontFamily: "Poppins", fontSize: 24 }}>Contact Info.</h2>
            <div className="mt-6">
              {contactRows.map(({ Icon, title, text, type }) => (
                <div key={title} className="contact-row-compact first:pt-0">
                  <div className="flex items-start gap-2.5">
                    <span className="contact-icon-compact"><Icon className="h-2.5 w-2.5" /></span>
                    <div className="min-w-0">
                      <h3 className="contact-label-compact">{title}</h3>
                      <p className={`mt-1.5 max-w-[280px] whitespace-pre-line ${type === "address" ? "contact-detail-text" : type === "phone" ? "contact-phone-text" : "contact-detail-text"}`}>
                        {type === "address" ? text.split("\n\n").map((line, i) => (
                          <span key={i}>{i > 0 && <><br /><br /></>}<strong>{line.split(":")[0]}:</strong>{line.split(":").slice(1).join(":")}</span>
                        )) : type === "phone" ? text.split("\n").map((line) => {
                          const separator = line.indexOf(":");
                          const store = separator >= 0 ? line.slice(0, separator) : "";
                          const phoneNumbers = (separator >= 0 ? line.slice(separator + 1) : line)
                            .split(",")
                            .map((number) => number.trim())
                            .filter(Boolean);
                          return (
                            <span key={line} className="block">
                              {store && <strong>{store}:</strong>}{" "}
                              {phoneNumbers.map((number, index) => (
                                <span key={number}>
                                  {index > 0 && ", "}
                                  <a className="whitespace-nowrap underline underline-offset-2" href={`tel:${number.replace(/[^+\d]/g, "")}`}>{number}</a>
                                </span>
                              ))}
                            </span>
                          );
                        }) : text}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <PublicSocialLinks className="mt-5 flex gap-2.5" linkClassName="contact-social-compact transition hover:border-black" />
          </Card>
        </div>
      </main>

      <section className="h-[430px] w-full overflow-hidden bg-[#e6edf2]">
        <iframe title="Grover Bespoke map" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3502.966369513218!2d77.2271758!3d28.600785699999996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce2e52043e7d9%3A0x5c953cafc5dffc2f!2sGrover%20Bespoke!5e0!3m2!1sen!2s!4v1780115992099!5m2!1sen!2s" className="h-full w-full border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </section>

      <BookingSection />
      <Footer variant="plain" />
    </PageShell>
  );
}
