import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Navbar from "../components/navbar";
import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import { Button, Container, PageHeader, PageShell, Section, motionVariants, motionViewport } from "../components/design-system";
import menCasual from "../assets/men1.jpg";
import officeWear from "../assets/model2.jpg";
import fabricCloseup from "../assets/cloth3.png";
import streetStyle from "../assets/client1.jpg";
import { usePageMeta } from "../lib/usePageMeta";
import tailoringHands from "../assets/tailor1.png";
import sketching from "../assets/tailor2.png";
import formalSuit from "../assets/suit1.jpg";
import fitting from "../assets/suit2.jpg";
import womensWear from "../assets/women4.jpg";

const posts = [
  {
    title: "Formal Shirt Styling Hacks Every Man Should Know to Look Professional",
    image: menCasual,
    excerpt: "Key Takeaways A well-fitted formal shirt instantly improves posture, confidence,...",
  },
  {
    title: "Smart Casual Winter Office Wear for Men: Look Stylish & Professional This Season",
    image: officeWear,
    excerpt: "Smart casual winter office wear for men should balance professional style, warmth,...",
  },
  {
    title: "Polyester vs Cotton: What's the Real Difference?",
    image: fabricCloseup,
    excerpt: "What is the difference between polyester and cotton? Cotton and Polyester are the...",
  },
  {
    title: "Formal Shirt Styling Hacks Every Man Should Know to Look Professional",
    image: streetStyle,
    excerpt: "Key Takeaways A well-fitted formal shirt instantly improves posture, confidence,...",
  },
  {
    title: "Smart Casual Winter Office Wear for Men: Look Stylish & Professional This Season",
    image: tailoringHands,
    excerpt: "Smart casual winter office wear for men should balance professional style, warmth,...",
  },
  {
    title: "Polyester vs Cotton: What's the Real Difference?",
    image: sketching,
    excerpt: "What is the difference between polyester and cotton? Cotton and Polyester are the...",
  },
  {
    title: "Formal Shirt Styling Hacks Every Man Should Know to Look Professional",
    image: formalSuit,
    excerpt: "Key Takeaways A well-fitted formal shirt instantly improves posture, confidence,...",
  },
  {
    title: "Smart Casual Winter Office Wear for Men: Look Stylish & Professional This Season",
    image: fitting,
    excerpt: "Smart casual winter office wear for men should balance professional style, warmth,...",
  },
  {
    title: "Polyester vs Cotton: What's the Real Difference?",
    image: womensWear,
    excerpt: "What is the difference between polyester and cotton? Cotton and Polyester are the...",
  },
];

export default function BlogListing() {
  usePageMeta(
    "Fashion Insights | Grover Bespoke Blog",
    "More than 100+ pulse insights about trending fashion, styling tips and bespoke tailoring guides from Grover Bespoke."
  );
  return (
    <PageShell>
      <div className="bg-paper-cool">
        <Navbar />
        <PageHeader
          eyebrow="Home / Grover Blog"
          title="Fashion Insights"
          subtitle="More Than 100+ pulse insights about trending fashion"
        />
      </div>

      <Section tone="muted" spacing="compact">
        <Container className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <motion.article
              key={`${post.title}-${index}`}
              variants={motionVariants.fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={motionViewport}
              className="group"
            >
              <Link to="/blog-detail" className="block">
                <div className="image-frame aspect-[1.48]">
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                </div>
              </Link>

              <div className="pt-4">
                <p className="body-copy-sm">Mar 24, 2026</p>
                <Link to="/blog-detail">
                  <h2 className="blog-title mt-2 max-w-[330px]">
                    {post.title}
                  </h2>
                </Link>
                <p className="body-copy-sm mt-3 max-w-[330px]">{post.excerpt}</p>
                <Link
                  to="/blog-detail"
                  className="mt-5 text-xs font-semibold text-ink underline underline-offset-2 transition hover:text-ink-muted"
                >
                  Read More
                </Link>
              </div>
            </motion.article>
          ))}
        </Container>

        <div className="mt-12 flex justify-center">
          <Button variant="outline" className="min-h-[38px]">
            View 25 More
          </Button>
        </div>
      </Section>

      <BookingSection />
      <Footer />
    </PageShell>
  );
}
