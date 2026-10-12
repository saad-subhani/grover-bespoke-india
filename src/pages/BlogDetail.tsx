import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useRef } from "react";
import { useParallax } from "../components/useParallax";
import Navbar from "../components/navbar";
import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import { fetchBlogBySlug, fetchBlogs } from "../services/api";
import type { BlogListItem, BlogDetail } from "../services/api";
import { usePageMeta } from "../lib/usePageMeta";

const BlogCard = ({ blog, index }: { blog: BlogListItem; index: number }) => {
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
            src={blog.image_url}
            alt={blog.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </div>
      </div>
      <p className="body-copy-sm mt-3">{blog.published_date ? new Date(blog.published_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—"}</p>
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
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogDetail | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLDivElement>(null);
  const middleContainerRef = useRef<HTMLDivElement>(null);
  const middleImgRef = useRef<HTMLDivElement>(null);

  useParallax(heroContainerRef, [{ ref: heroImgRef }]);
  useParallax(middleContainerRef, [{ ref: middleImgRef }]);

  useEffect(() => {
    if (!slug) return;
    fetchBlogBySlug(slug)
      .then((data) => {
        setPost(data);
        usePageMeta(
          data.meta_title || `${data.title} | Grover Bespoke`,
          data.meta_description || data.excerpt
        );
        return fetchBlogs({ limit: 10 });
      })
      .then((res) => {
        const others = (res.data as BlogListItem[])
          .filter((b) => b.slug !== slug)
          .slice(0, 3);
        setRelatedPosts(others);
      })
      .catch((err) => {
        if (err instanceof Error && err.message === "Blog not found") {
          setNotFound(true);
        } else {
          console.error("Failed to load blog:", err);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-[#111]">
        <Navbar />
        <div className="mx-auto max-w-[1180px] px-6 py-16 text-center">
          <p className="text-sm uppercase tracking-widest text-gray-400">Loading...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-white text-[#111]">
        <Navbar />
        <div className="mx-auto max-w-[1180px] px-6 py-16 text-center">
          <p className="text-sm text-gray-500">Blog post not found.</p>
          <Link to="/blog-listing" className="mt-4 inline-block underline underline-offset-2 hover:text-black">Back to Blog</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const relatedProducts = [
    { name: "Slim fit formal two piece suit", price: "₹11,588", image: "/assets/image 232.png" },
    { name: "Slim fit formal two piece suit", price: "₹11,588", image: "/assets/image 264.png" },
  ];

  const secondProducts = [
    { name: "Slim fit formal two piece suit", price: "₹11,588", image: "/assets/Group 480957125.png" },
    { name: "Slim fit formal two piece suit", price: "₹11,588", image: "/assets/Mask group.png" },
  ];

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
            {post.published_date ? new Date(post.published_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—"}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="mx-auto mt-5 max-w-[900px] text-[36px] leading-none tracking-[-0.04em] md:text-[68px]"
            style={{ fontFamily: "EditorsNote", fontWeight: 300 }}
          >
            {post.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-[640px] text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
          >
            {post.excerpt}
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
              src={post.image_url}
              alt={post.title}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </motion.div>

        <section className="mx-auto max-w-[760px] px-6 py-16 lg:px-0">
          <div
            className="blog-content text-[12px] leading-[1.7] text-[#777]"
            style={{ fontFamily: "Open Sans", fontWeight: 500 }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <div className="mt-14 flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-x-4 sm:gap-y-10 sm:overflow-visible sm:pb-0 sm:snap-none">
            {relatedProducts.map((product, idx) => (
              <article key={idx} className="group w-[62%] shrink-0 snap-center sm:w-auto sm:shrink sm:snap-none">
                <Link to="/detail-page" className="block">
                  <div className="image-frame aspect-[0.82]">
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
                <div className="pt-3">
                  <Link to="/detail-page">
                    <h3 className="product-title heading-h3">{product.name}</h3>
                  </Link>
                  <p className="body-copy-sm mt-1">{product.price}</p>
                </div>
              </article>
            ))}
          </div>

          <div ref={middleContainerRef} className="relative mt-12 overflow-hidden bg-[#f2f2f2] h-[500px] md:h-[800px] w-full">
            <div ref={middleImgRef} className="absolute top-0 left-0 w-full h-[115%]">
              <img
                src="/assets/image 237.png"
                alt="Navy semi formal suit"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="mt-14 flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-x-4 sm:gap-y-10 sm:overflow-visible sm:pb-0 sm:snap-none">
            {secondProducts.map((product, idx) => (
              <article key={idx} className="group w-[62%] shrink-0 snap-center sm:w-auto sm:shrink sm:snap-none">
                <Link to="/detail-page" className="block">
                  <div className="image-frame aspect-[0.82]">
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
                <div className="pt-3">
                  <Link to="/detail-page">
                    <h3 className="product-title heading-h3">{product.name}</h3>
                  </Link>
                  <p className="body-copy-sm mt-1">{product.price}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </article>

      <section className="bg-white px-6 lg:px-12" style={{ paddingBottom: 200 }}>
        <div className="mx-auto max-w-[980px]">
          <p className="text-center text-[9px] uppercase tracking-[0.18em] text-[#c8c1ba]" style={{ fontFamily: "Open Sans", fontWeight: 600 }}>
            By Grover
          </p>
          <h2 className="heading-h2 mt-2 text-center">
            Related <span className="italic">Blogs</span>
          </h2>

          <div className="mt-8 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0 md:snap-none">
            {relatedPosts.map((blog, index) => (
              <div key={blog.slug} className="w-[78%] shrink-0 snap-center md:w-auto md:shrink md:snap-none">
                <BlogCard blog={blog} index={index} />
              </div>
            ))}
            {relatedPosts.length === 0 && (
              <p className="col-span-full text-center text-gray-400">No related posts.</p>
            )}
          </div>
        </div>
      </section>

      <BookingSection />
      <Footer />
    </div>
  );
}