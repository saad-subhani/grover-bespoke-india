import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Reveal, Stagger, motionVariants } from "./design-system";
import { fetchProducts, type ProductListItem } from "../services/api";

interface RelatedProductsProps {
  categoryId: number | null;
  gender: string;
  excludeId: number;
}

export default function RelatedProducts({ categoryId, gender, excludeId }: RelatedProductsProps) {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params: { category_id?: number; gender?: string } = {};
    if (categoryId) params.category_id = categoryId;
    if (gender) params.gender = gender;

    fetchProducts(params)
      .then((all) => {
        if (cancelled) return;
        const filtered = all.filter((p) => p.id !== excludeId).slice(0, 3);
        setProducts(filtered);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load related products:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [categoryId, gender, excludeId]);

  if (loading) return null;
  if (products.length === 0) return null;

  return (
    <section className="bg-white px-8 pb-[200px] pt-8">
      <div className="mx-auto max-w-[980px]">
        <Reveal>
        <p
          className="text-center text-[9px] uppercase tracking-[0.18em] text-[#c8c1ba]"
          style={{ fontFamily: "Open Sans", fontWeight: 600 }}
        >
          Our handcrafted products
        </p>

        <h2 className="heading-h2 mt-2 text-center" style={{ fontFamily: "EditorsNote" }}>
          You may also be <span className="italic">interested in?</span>
        </h2>
        </Reveal>

        <Stagger className="mt-8 grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-3">
          {products.map((product) => (
            <motion.article key={product.id} variants={motionVariants.fadeUp} className="group">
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
      </div>
    </section>
  );
}
