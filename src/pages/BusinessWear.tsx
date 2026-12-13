import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/navbar";
import BookingSection from "../components/BookingSection";
import Footer from "../components/footer";
import { Button, PageHeader, PageShell, Section, Stagger, motionVariants } from "../components/design-system";
import { useParallax } from "../components/useParallax";
import { fetchProducts, fetchCategoryBySlug, genderSlugToDb, genderDbToSlug, type ProductListItem, type Category } from "../services/api";
import featureImage from "../assets/image 261.png";
import { usePageMeta } from "../lib/usePageMeta";

function ProductGrid({ products, prefix = "" }: { products: ProductListItem[]; prefix?: string }) {
  const gridLayout = products.length === 1
    ? "mx-auto w-full max-w-lg grid-cols-1"
    : products.length === 2
      ? "mx-auto w-full max-w-5xl grid-cols-1 sm:grid-cols-2"
      : "mx-auto w-full max-w-[1400px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <Stagger className={`business-product-grid grid gap-x-4 gap-y-10 ${gridLayout}`}>
      {products.map((product) => (
        <motion.article
          key={`${prefix}${product.id}`}
          variants={motionVariants.fadeUp}
          className="group"
        >
          <Link to={`/detail-page/${product.slug}`} className="block">
            <div className="image-frame aspect-[0.82]">
              <img
                src={product.image_url || ""}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
              />
            </div>
          </Link>
          <div className="pt-3">
            <Link to={`/detail-page/${product.slug}`}>
              <h3 className="product-title heading-h3">
                {product.name}
              </h3>
            </Link>
            <p className="body-copy-sm mt-1">
              {product.price ? `₹${product.price.toLocaleString()}` : "Price on request"}
            </p>
          </div>
        </motion.article>
      ))}
    </Stagger>
  );
}

export default function BusinessWear() {
  const { gender: genderSlug, categorySlug } = useParams<{ gender: string; categorySlug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const dbGender = genderSlugToDb(genderSlug || "");
  const genderLabel = genderSlug === "men" ? "Men" : genderSlug === "women" ? "Women" : "";
  usePageMeta(
    category ? `${category.name} | Grover Bespoke` : "Collections | Grover Bespoke",
    category ? `Shop bespoke ${category.name.toLowerCase()} tailored for ${genderLabel?.toLowerCase() || "you"} at Grover Bespoke.` : undefined
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    if (!categorySlug || !dbGender) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    // Resolve the category first, then fetch products
    fetchCategoryBySlug(categorySlug)
      .then((cat) => {
        if (cancelled) return;
        setCategory(cat);
        // Now fetch products filtered by category_slug and gender
        return fetchProducts({ category_slug: categorySlug, gender: dbGender });
      })
      .then((productsData) => {
        if (cancelled) return;
        if (productsData) setProducts(productsData);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load category/products:", err);
        setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [genderSlug, categorySlug, dbGender]);

  const featureSectionRef = useRef<HTMLElement>(null);
  const featureBgImgRef = useRef<HTMLDivElement>(null);
  const featureFrontImgRef = useRef<HTMLImageElement>(null);

  useParallax(featureSectionRef, [
    { ref: featureBgImgRef },
    { ref: featureFrontImgRef },
  ]);

  if (notFound) {
    return (
      <PageShell className="business-wear-page">
        <div className="bg-paper-cool">
          <Navbar />
          <PageHeader
            eyebrow="Home"
            title={<>Page <span className="italic">Not Found</span></>}
            subtitle="The category you're looking for doesn't exist."
          />
        </div>
        <Footer />
      </PageShell>
    );
  }

  const categoryName = category?.name || categorySlug || "";
  const breadcrumb = `Home / ${genderLabel}${category ? ` / ${categoryName}` : ""}`;
  const pageTitle = genderLabel ? (
    <>{genderLabel}'s <span className="italic">{categoryName}</span></>
  ) : (
    <><span className="italic">{categoryName}</span></>
  );

  return (
    <PageShell className="business-wear-page">
      <div className="bg-paper-cool">
        <Navbar />
        <PageHeader
          eyebrow={breadcrumb}
          title={pageTitle}
          subtitle={`We've more than 1050+ products`}
        />
      </div>

      <Section tone="muted" spacing="compact">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <p className="text-ink-muted">No products found in this category.</p>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </Section>

      <section ref={featureSectionRef} className="relative h-[520px] overflow-hidden bg-[#5f625c] md:h-[650px] flex justify-center">
        {/* Background Blurred Image */}
        <div ref={featureBgImgRef} className="absolute top-0 left-0 w-full h-[130%]">
          <img
            src={featureImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="w-full h-full scale-110 object-cover object-center blur-[14px]"
          />
        </div>
        
        <div className="absolute inset-0 bg-black/25 z-10" />
        <div className="absolute inset-y-0 left-0 w-[34%] bg-gradient-to-r from-black/25 to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-[34%] bg-gradient-to-l from-black/25 to-transparent z-10" />

        {/* Front Editorial Image */}
        <div className="relative z-20 flex h-full items-start justify-center">
          <img
            ref={featureFrontImgRef}
            src={featureImage}
            alt="Business wear editorial"
            loading="lazy"
            decoding="async"
            className="h-[130%] object-cover object-center"
          />
        </div>
      </section>

      <Section tone="muted" spacing="compact" className="pb-[150px]">
        {products.length > 0 && <ProductGrid products={products} prefix="second-" />}
        {products.length > 0 && (
          <div className="mt-12 flex justify-center">
            <Button variant="outline">
              View 25 More
            </Button>
          </div>
        )}
      </Section>

      <BookingSection />
      <Footer />
    </PageShell>
  );
}
