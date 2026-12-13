import Navbar from "../components/navbar";
import Footer from "../components/footer";
import { PageHeader, PageShell } from "../components/design-system";
import { usePageMeta } from "../lib/usePageMeta";

type LegalPageKind = "terms" | "privacy";

const legalContent = {
  terms: {
    title: "Terms and Conditions",
    description: "Terms for using Grover Bespoke’s website, appointment and tailoring services.",
  },
  privacy: {
    title: "Privacy Policy",
    description: "How Grover Bespoke collects and uses personal information under India’s DPDP Act.",
  },
} satisfies Record<LegalPageKind, { title: string; description: string }>;

export default function LegalPage({ kind }: { kind: LegalPageKind }) {
  const page = legalContent[kind];
  usePageMeta(`${page.title} | Grover Bespoke`, page.description);

  return (
    <PageShell className="bg-paper-muted">
      <div className="bg-paper-cool">
        <Navbar />
        <PageHeader eyebrow="Home / Legal" title={page.title} subtitle={page.description} />
      </div>
      <main className="px-6 py-14 sm:py-20">
        <article className="prose mx-auto max-w-3xl rounded-xl bg-white p-6 text-[#514d48] shadow-sm sm:p-10">
          <p className="text-xs text-[#8e867d]">Last updated: November 19, 2026</p>
          {kind === "terms" ? (
            <div className="mt-7 space-y-7 text-sm leading-7">
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Our tailoring service</h2>
                <p className="mt-2">Grover Bespoke provides custom tailoring and related services. Product and fabric details on this site are general information; our team confirms the final design, measurements, price, and delivery timing with you before proceeding.</p>
              </section>
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Custom orders, returns, and exchanges</h2>
                <p className="mt-2">Because garments are made to an individual customer’s specifications, custom-made orders cannot be returned or exchanged. Please confirm the selected style, fabric, and order details with our team before production begins.</p>
              </section>
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Measurements and appointments</h2>
                <p className="mt-2">After an order is submitted, our team will contact you to arrange measurements and any required fitting. Appointment requests are subject to confirmation by the store.</p>
              </section>
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Contact</h2>
                <p className="mt-2">For questions about these terms or an order, email <a className="underline underline-offset-2" href="mailto:groverbespoke@gmail.com">groverbespoke@gmail.com</a>.</p>
              </section>
            </div>
          ) : (
            <div className="mt-7 space-y-7 text-sm leading-7">
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Information we collect</h2>
                <p className="mt-2">When you contact us, request an appointment, place an order, or create an account, we may collect information such as your name, email address, phone number, address, appointment preferences, and tailoring or order details.</p>
              </section>
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">How we use your information</h2>
                <p className="mt-2">We use this information to respond to enquiries, arrange appointments and fittings, prepare and fulfil orders, provide customer support, and operate and protect our website.</p>
              </section>
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Sharing and retention</h2>
                <p className="mt-2">We do not sell your personal information. We share it only with service providers who help us operate the website or provide our services, and retain it only as long as needed for those purposes or as required by law.</p>
              </section>
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Analytics and advertising</h2>
                <p className="mt-2">We use Meta Pixel to measure visits and understand the performance of our advertising. Meta may receive browser and page interaction information when you visit this website. You can manage cookies and similar technologies through your browser settings.</p>
              </section>
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Your choices and rights</h2>
                <p className="mt-2">Subject to applicable law, including India’s Digital Personal Data Protection Act, 2023, you may ask us to access, correct, or erase your personal information, or withdraw consent where processing is based on consent. Contact us using the email below to make a request.</p>
              </section>
              <section>
                <h2 className="text-xl font-medium text-[#211f1c]">Contact</h2>
                <p className="mt-2">For privacy requests or questions, email <a className="underline underline-offset-2" href="mailto:groverbespoke@gmail.com">groverbespoke@gmail.com</a>.</p>
              </section>
            </div>
          )}
        </article>
      </main>
      <Footer />
    </PageShell>
  );
}
