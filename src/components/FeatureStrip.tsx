import icon1 from "../assets/icon1.png";
import icon2 from "../assets/icon2.png";
import icon3 from "../assets/icon3.png";
import icon4 from "../assets/icon4.png";
import { Container } from "./design-system";

const features = [
  { title: "Bespoke Designs", icon: icon4 },
  { title: "Premium Fabric", icon: icon3 },
  { title: "Perfect Fit", icon: icon2 },
  { title: "Expert Tailoring", icon: icon1 },
];

export default function FeatureStrip() {
  return (
    <section className="feature-strip-section bg-paper-cool">
      <Container size="wide" className="feature-strip-grid grid grid-cols-1 border-x border-line sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="feature-strip-item flex items-center justify-center gap-5 border-b border-line px-6 py-8 last:border-b-0 sm:[&:nth-child(3)]:border-b-0 sm:[&:nth-child(4)]:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
          >
            <img
              src={feature.icon}
              alt=""
              aria-hidden="true"
              className="feature-strip-icon h-12 w-12 object-contain mix-blend-multiply"
            />
            <p
              className="feature-strip-title font-display text-2xl leading-none text-ink"
            >
              {feature.title}
            </p>
          </div>
        ))}
      </Container>
    </section>
  );
}
