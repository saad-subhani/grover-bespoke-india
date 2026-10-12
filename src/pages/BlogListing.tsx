import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/navbar";
import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import { Button, Container, PageHeader, PageShell, Section, motionVariants, motionViewport } from "../components/design-system";
import { fetchBlogs } from "../services/api";
import type { BlogListItem } from "../services/api";
import { usePageMeta } from "../lib/usePageMeta";

export default function BlogListing() {
  usePageMeta(
    "Fashion Insights | Grover Bespoke Blog",
    "More than 100+ pulse insights about trending fashion, styling tips and bespoke tailoring guides from Grover Bespoke."
  );

  const [posts, setPosts] = useState<BlogListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    fetchBlogs({ page: 1, limit: 9 })
      .then((res) => {
        setPosts(res.data);
        setTotalPages(res.meta.total_pages);
      })
      .catch((err) => console.error("Failed to load blogs:", err))
      .finally(() => setLoading(false));
  }, []);

  const loadMore = async () => {
    const nextPage = page + 1;
    if (nextPage > totalPages) return;
    setLoadingMore(true);
    try {
      const res = await fetchBlogs({ page: nextPage, limit: 9 });
      setPosts((prev: BlogListItem[]) => [...prev, ...res.data]);
      setPage(nextPage);
    } catch (err) {
      console.error("Failed to load more blogs:", err);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <PageShell>
      <div className="bg-paper-cool blog-listing-header">
        <Navbar />
        <PageHeader
          eyebrow="Home / Our Blogs"
          title="Fashion Insights"
          subtitle="More Than 100+ pulse insights about trending fashion"
        />
      </div>

      <Section tone="muted" spacing="compact">
        <Container className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <motion.article key={i} className="group" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="image-frame aspect-[1.48] bg-gray-100 animate-pulse" />
                <div className="pt-4 space-y-2">
                  <div className="h-3 w-1/4 bg-gray-200 animate-pulse rounded" />
                  <div className="h-5 w-3/4 bg-gray-200 animate-pulse rounded" />
                  <div className="h-3 w-full bg-gray-200 animate-pulse rounded" />
                </div>
              </motion.article>
            ))
          ) : posts.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <p className="text-gray-500">No blog posts published yet.</p>
            </div>
          ) : (
            posts.map((post) => (
              <motion.article
                key={post.id}
                variants={motionVariants.fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={motionViewport}
                className="group sm:block"
              >
                <Link to={`/blog-detail/${post.slug}`} className="block">
                  <div className="image-frame aspect-[1.48] sm:aspect-[1.48] overflow-hidden">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>

                <div className="pt-4">
                  <p className="body-copy-sm">{post.published_date ? new Date(post.published_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—"}</p>
                  <Link to={`/blog-detail/${post.slug}`}>
                    <h2 className="blog-title mt-2 max-w-none sm:max-w-[330px]">
                      {post.title}
                    </h2>
                  </Link>
                  <p className="body-copy-sm mt-3 max-w-none sm:max-w-[330px]">{post.excerpt}</p>
                  <Link
                    to={`/blog-detail/${post.slug}`}
                    className="mt-5 text-xs font-bold text-ink underline underline-offset-4 transition hover:text-ink-muted"
                  >
                    Read More
                  </Link>
                </div>
              </motion.article>
            ))
          )}
        </Container>

        {posts.length > 0 && totalPages > 1 && (
          <div className="mt-12 flex justify-center">
            <Button
              variant="outline"
              className="min-h-[38px]"
              onClick={loadMore}
              disabled={loadingMore || page >= totalPages}
            >
              {loadingMore ? "Loading..." : `View ${9} More`}
            </Button>
          </div>
        )}
      </Section>

      <BookingSection />
      <Footer />
    </PageShell>
  );
}