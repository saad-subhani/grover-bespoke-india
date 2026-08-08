import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";
import { useParallax } from "../components/useParallax";
import Navbar from "../components/navbar";
import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import heroImage from "../assets/suit2.jpg";
import productOne from "../assets/image 232.png";
import productTwo from "../assets/image 264.png";
import image237 from "../assets/image 237.png";
import group480957125 from "../assets/Group 480957125.png";
import maskGroup from "../assets/Mask group.png";
import blogOne from "../assets/men1.jpg";
import blogTwo from "../assets/model2.jpg";
import { usePageMeta } from "../lib/usePageMeta";
import blogThree from "../assets/cloth3.png";

const relatedProducts = [
  {
    name: "Slim fit formal two piece suit",
    price: "₹11,588",
    image: productOne,
  },
  {
    name: "Slim fit formal two piece suit",
    price: "₹11,588",
    image: productTwo,
  },
];

const secondProducts = [
  {
    name: "Slim fit formal two piece suit",
    price: "₹11,588",
    image: group480957125,
  },
  {
    name: "Slim fit formal two piece suit",
    price: "₹11,588",
    image: maskGroup,
  },
];

const relatedBlogs = [
  {
    title: "Formal Shirt Styling Hacks Every Man Should Know to Look Professional",
    image: blogOne,
    excerpt:
      "Key Takeaways A well-fitted formal shirt instantly improves posture, confidence...",
  },
  {
    title: "Smart Casual Winter Office Wear for Men: Look Stylish & Professional This Season",
    image: blogTwo,
    excerpt:
      "Smart casual winter office wear for men should balance professional style, warmth...",
  },
  {
    title: "Polyester vs Cotton: What's the Real Difference?",
    image: blogThree,
    excerpt:
      "What is the difference between polyester and cotton? Cotton and Polyester are the...",
  },
];

const BlogCard = ({ blog, index }: { blog: any; index: number }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);
  useParallax(containerRef, [{ ref: imgRef }]);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay: index * 0.06 }}
      className="group"
    >
      <div ref={containerRef} className="relative aspect-[1.48] overflow-hidden bg-[#f2f2f2]">
        <div ref={imgRef} className="absolute top-0 left-0 w-full h-[115%]">
          <img
            src={blog.image}
            alt={blog.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </div>
      </div>
      <p className="body-copy-sm mt-3">Mar 24, 2026</p>
      <h3 className="blog-title mt-2 max-w-[330px]">{blog.title}</h3>
      <p className="body-copy-sm mt-3 max-w-[330px]">{blog.excerpt}</p>
      <button
        type="button"
        className="mt-5 text-xs font-semibold text-ink underline underline-offset-2 transition hover:text-ink-muted"
      >
        Read More
      </button>
    </motion.article>
  );
};

export default function BlogDetail() {
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLDivElement>(null);
  useParallax(heroContainerRef, [{ ref: heroImgRef }]);
  usePageMeta(
    "What is a Semi Formal Dress Code? | Grover Bespoke",
    "What is a semi formal dress code? outfit ideas & style tips. Discover how to look polished and stylish while keeping a relaxed modern appearance."
  );

  const middleContainerRef = useRef<HTMLDivElement>(null);
  const middleImgRef = useRef<HTMLDivElement>(null);
  useParallax(middleContainerRef, [{ ref: middleImgRef }]);

  return (
    <div className="min-h-screen bg-white text-[#111]">
      <Navbar />

      <article>
        <header className="mx-auto max-w-[1180px] px-6 pb-14 pt-14 text-center lg:px-12">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-[10px] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            Mar 24, 2026
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="mx-auto mt-5 max-w-[900px] text-[48px] leading-none tracking-[-0.04em] md:text-[68px]"
            style={{ fontFamily: "EditorsNote", fontWeight: 300 }}
          >
            What is a semi formal dress code?
            <br />
            outfit ideas & style tips
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-[640px] text-[12px] leading-[1.6] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            The semi-formal dress code sits between formal black-tie attire and
            casual dressing. It allows you to look polished and stylish while
            maintaining a relaxed and modern appearance.
          </motion.p>
        </header>

        <motion.div
          ref={heroContainerRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="relative h-[430px] overflow-hidden bg-[#f2f2f2] md:h-[620px]"
        >
          <div ref={heroImgRef} className="absolute top-0 left-0 w-full h-[115%]">
            <img
              src={heroImage}
              alt="Semi formal outfit editorial"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </motion.div>

        <section className="mx-auto max-w-[760px] px-6 py-16 lg:px-0">
          <p
            className="text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            Understanding the semi-formal dress code helps you choose the right
            outfit for different occasions. From semi-formal wear to weddings or
            corporate parties, it sits between formal black tie and casual
            dressing, giving you more creative space while still keeping a
            polished finish.
          </p>

          <h2 className="heading-h2 mt-12 max-w-[550px]">
            What is the semi-formal
            
            dress code?
          </h2>

          <p
            className="mt-6 text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            The semi-formal dress code falls between formal black-tie attire and
            casual dressing, offering a balance of comfort and sophistication. It
            focuses on combining personal style with refined clothing pieces
            such as dress shirts, tailored trousers, blazers, and polished shoes,
            making you look confident and sophisticated at weddings, business
            events, and high-profile gatherings.
          </p>

          <div
            className="mt-6 text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            <p>For men, what is semi formal? For men includes refined pieces like:</p>
            <ul className="mt-3 list-disc pl-5">
              <li>Tailored trouser</li>
              <li>dress shirts</li>
              <li>blazers or suits</li>
              <li>polished leather shoes</li>
            </ul>
            <p className="mt-3">
              This dress code helps you to get a sophisticated and confident look
              and become suitable for business events, weddings and social
              gatherings.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2">
            {relatedProducts.map((product) => (
              <article key={product.image} className="group">
                <Link to="/detail-page" className="block">
                  <div className="image-frame aspect-[0.82]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
                <div className="pt-3">
                  <Link to="/detail-page">
                    <h3 className="product-title heading-h3">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="body-copy-sm mt-1">{product.price}</p>
                </div>
              </article>
            ))}
          </div>

          <h2 className="heading-h2 mt-16 max-w-[520px]">
            When is semi formal
            <br />
            attire required?
          </h2>

          <div
            className="mt-6 text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            <p>Semi-formal outfits are commonly worn for events such as:</p>
            <ul className="mt-3 list-disc pl-5">
              <li>Cocktail events</li>
              <li>Dinner dates</li>
              <li>Office parties</li>
              <li>Weddings especially reception or evening events</li>
              <li>Business meetings or networking events</li>
              <li>Festive celebrations</li>
            </ul>
            <p className="mt-3">
              Daytime semi-formal outfits need lighter, relaxed, and comfortable
              tailoring, softer colors and breathable fabrics, whereas evening
              looks appear more polished and sophisticated, using darker shades,
              elegant textures, and richer materials for elegance.
            </p>
          </div>

          <div ref={middleContainerRef} className="relative mt-12 overflow-hidden bg-[#f2f2f2] h-[500px] md:h-[800px] w-full">
            <div ref={middleImgRef} className="absolute top-0 left-0 w-full h-[115%]">
              <img
                src={image237}
                alt="Navy semi formal suit"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <h2 className="heading-h2 mt-16">
            Semi-formal outfits for men
          </h2>

          <p
            className="mt-6 text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            When describing what semi-formal attire for men is, you need balance:
            comfort and structure. Here are some popular outfit ideas.
          </p>

          <div
            className="mt-7 space-y-6 text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            <div>
              <h3 className="heading-h3" style={{ fontFamily: "EditorsNote" }}>
                1. Blazer and Trousers
              </h3>
              <p className="mt-2">
                A well-fitted blazer paired with tailored trousers is one of the
                most classic semi-formal outfit combinations. You can wear the
                light-colored blazer for daytime events and darker colors for
                evening gatherings. A crisp button-down shirt elevates it
                completely.
              </p>
            </div>

            <div>
              <h3 className="heading-h3" style={{ fontFamily: "EditorsNote" }}>
                2. Dress Shirt and Chinos
              </h3>
              <p className="mt-2">
                You must combine the dress shirt with chinos to get a relaxed
                semi-formal look. It works well for daytime events. Rolling the
                sleeves for a smart casual look and keeping it clean for a
                polished appearance.
              </p>
            </div>

            <div>
              <h3 className="heading-h3" style={{ fontFamily: "EditorsNote" }}>
                3. Suit Without Tie
              </h3>
              <p className="mt-2">
                Wearing a suit without a tie is a popular option for
                semi-formal occasions, offering a clean and relaxed look. It
                creates smart, professional outfit without being overly formal.
              </p>
            </div>

            <div>
              <h3 className="heading-h3" style={{ fontFamily: "EditorsNote" }}>
                4. Footwear
              </h3>
              <p className="mt-2">
                For men, classic leather loafers or oxfords are perfect for
                semi-formal outfits. Avoid casual shoes or sandals.
              </p>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2">
            {secondProducts.map((product) => (
              <article key={product.image} className="group">
                <Link to="/detail-page" className="block">
                  <div className="image-frame aspect-[0.82]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
                <div className="pt-3">
                  <Link to="/detail-page">
                    <h3 className="product-title heading-h3">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="body-copy-sm mt-1">{product.price}</p>
                </div>
              </article>
            ))}
          </div>

          <h2 className="heading-h2 mt-16">
            Upgrade your look with stunning
            <br />
            formal dresses.
          </h2>

          <p
            className="mt-6 text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            Elevate your wardrobe with timeless elegance at The Formal Club.
            From stunning men&apos;s semi-formal, pairing a smart blazer look or
            selecting the refined semi-formal pieces, explore our exclusive
            range of formal dresses designed for every occasion. Don&apos;t miss
            our latest men&apos;s fashion collection, curated for comfort, style,
            and confidence all in one place. Visit our store today and discover
            outfits that redefine your semi-formal style.
          </p>

          <h3 className="heading-h3 mt-8" style={{ fontFamily: "EditorsNote" }}>
            Conclusion
          </h3>
          <p
            className="mt-3 text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            Semi-formal attire is a versatile and practical choice for various
            occasions, balancing comfort and sophistication. Understanding what a
            semi-formal dress code is ensures you&apos;re well dressed, leaving you
            free to enjoy the event without worrying about your outfit.
          </p>
          <p
            className="mt-3 text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            The art of semi-formal attire lies in its adaptability, allowing you
            to make a stylish statement, whether you&apos;re enjoying cocktails at a
            party or attending a wedding celebration.
          </p>
        </section>
      </article>

      <section className="bg-white px-6 lg:px-12" style={{ paddingBottom: 200 }}>
        <div className="mx-auto max-w-[980px]">
          <p
            className="text-center text-[9px] uppercase tracking-[0.18em] text-[#c8c1ba]"
            style={{ fontFamily: "Open Sans", fontWeight: 600 }}
          >
            By Grover
          </p>
          <h2 className="heading-h2 mt-2 text-center">
            Related <span className="italic">Blogs</span>
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedBlogs.map((blog, index) => (
              <BlogCard key={blog.title} blog={blog} index={index} />
            ))}
          </div>
        </div>
      </section>

      <BookingSection />
      <Footer />
    </div>
  );
}
