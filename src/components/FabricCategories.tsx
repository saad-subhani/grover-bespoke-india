import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchFabricCategories } from '../services/api';
import type { FabricCategory } from '../services/api';

export default function FabricCategories() {
  const [fabrics, setFabrics] = useState<FabricCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(8);

  useEffect(() => {
    let active = true;
    fetchFabricCategories()
      .then((data) => {
        if (active) setFabrics(data as FabricCategory[]);
      })
      .catch((err) => console.error("Failed to load fabric categories:", err))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // Helper to split items into 4 distinct columns for the masonry/staggered effect
  const visibleFabrics = fabrics.slice(0, visibleCount);
  const cols = [0, 1, 2, 3].map((ci) => visibleFabrics.filter((_, idx) => idx % 4 === ci));

  // Reusable card component
  const FabricCard = ({ item }: { item: FabricCategory }) => (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.15 }}
      className="bg-white p-4 pb-8 flex flex-col items-center text-center shadow-sm hover:shadow-xl transition-all duration-300 w-full"
    >
      {/* Fabric Image Container */}
      <div className="w-full aspect-[4/5] bg-[#F5F5F5] mb-6 flex items-center justify-center p-6 overflow-hidden">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain drop-shadow-2xl"
          />
        ) : (
          <span className="text-xs text-gray-300">No image</span>
        )}
      </div>

      {/* Text Content */}
      <h3 className="heading-h3 mb-2 font-sans">
        {item.title}
      </h3>
      <p className="text-[14px] text-gray-500 leading-relaxed font-sans max-w-[200px]">
        {item.description}
      </p>
    </motion.div>
  );

  const staggerClass = (colIndex: number) =>
    colIndex === 1 || colIndex === 2 ? "mt-0 lg:mt-16" : "mt-0 lg:-mt-5";

  return (
    <section className="w-full min-h-screen bg-[#F4F4F6] py-24 px-6 md:px-12 lg:px-24">

      {/* Section Header */}
      <div className="text-center mb-16">
        <motion.span
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-6 block"
        >
          The Categories
        </motion.span>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="heading-h2"
        >
          <span className="block">Fabric Categories for</span>
          <span className="block italic mt-2">Every Occasion</span>
        </motion.h2>
      </div>

      {/* Staggered Grid Layout */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
        {loading ? (
          <div className="col-span-full py-20 text-center text-sm text-gray-400 uppercase tracking-widest">
            Loading...
          </div>
        ) : fabrics.length === 0 ? (
          <div className="col-span-full py-20 text-center text-sm text-gray-400">
            No fabric categories yet. Add them from the dashboard.
          </div>
        ) : (
          cols.map((col, ci) => (
            <div key={ci} className={`flex flex-col gap-6 md:gap-8 ${staggerClass(ci)}`}>
              {col.map((item) => (
                <FabricCard key={item.id} item={item} />
              ))}
            </div>
          ))
        )}
      </div>

      {/* Load More Button */}
      {visibleCount < fabrics.length && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-8 flex justify-center"
        >
          <button onClick={() => setVisibleCount((count) => count + 4)} className="button-base button-outline">
            Load More
          </button>
        </motion.div>
      )}

    </section>
  );
}
