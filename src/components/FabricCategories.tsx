import { motion } from 'framer-motion';

type FabricItem = {
  id: number;
  title: string;
  desc: string;
  img: string;
};

// Mock data array representing the 12 fabric cards
const fabrics: FabricItem[] = [
  { id: 1, title: 'Wedding Wear', desc: 'Structured breathable fabrics for formal business wear', img: '/collections/wedding-fabric.png' },
  { id: 2, title: 'Wedding & Occasion', desc: 'Rich textures and refined finishes for occasions', img: '/collections/wedding-fabric.png' },
  { id: 3, title: 'Lightweight Fabrics', desc: 'Easy, comfortable fabrics for everyday warm weather', img: '/collections/wedding-fabric.png' },
  { id: 4, title: 'Premium Fabrics', desc: 'Sourced materials known for quality, feel, durability', img: '/collections/wedding-fabric.png' },
  { id: 5, title: 'Wedding Wear', desc: 'Structured breathable fabrics for formal business wear', img: '/collections/wedding-fabric.png' },
  { id: 6, title: 'Wedding & Occasion', desc: 'Rich textures and refined finishes for occasions', img: '/collections/wedding-fabric.png' },
  { id: 7, title: 'Lightweight Fabrics', desc: 'Easy, comfortable fabrics for everyday warm weather', img: '/collections/wedding-fabric.png' },
  { id: 8, title: 'Premium Fabrics', desc: 'Sourced materials known for quality, feel, durability', img: '/collections/wedding-fabric.png' },
  { id: 9, title: 'Wedding Wear', desc: 'Structured breathable fabrics for formal business wear', img: '/collections/wedding-fabric.png' },
  { id: 10, title: 'Wedding & Occasion', desc: 'Rich textures and refined finishes for occasions', img: '/collections/wedding-fabric.png' },
  { id: 11, title: 'Lightweight Fabrics', desc: 'Easy, comfortable fabrics for everyday warm weather', img: '/collections/wedding-fabric.png' },
  { id: 12, title: 'Premium Fabrics', desc: 'Sourced materials known for quality, feel, durability', img: '/collections/wedding-fabric.png' },
];

export default function FabricCategories() {
  // Helper to split our 12 items into 4 distinct columns for the masonry/staggered effect
  const col1 = fabrics.slice(0, 3);
  const col2 = fabrics.slice(3, 6);
  const col3 = fabrics.slice(6, 9);
  const col4 = fabrics.slice(9, 12);

  // Reusable card component
  const FabricCard = ({ item }: { item: FabricItem }) => (
    <motion.div 
      whileHover={{ y: -3 }}
      transition={{ duration: 0.15 }}
      className="bg-white p-4 pb-8 flex flex-col items-center text-center shadow-sm hover:shadow-xl transition-all duration-300 w-full"
    >
      {/* Fabric Image Container */}
      <div className="w-full aspect-[4/5] bg-[#F5F5F5] mb-6 flex items-center justify-center p-6 overflow-hidden">
        {/* Placeholder src used, replace with actual transparent fabric PNGs */}
        <img 
          src={item.img} 
          alt={item.title} 
          className="w-full h-full object-contain drop-shadow-2xl"
        />
      </div>
      
      {/* Text Content */}
      <h3 className="heading-h3 mb-2 font-sans">
        {item.title}
      </h3>
      <p className="text-[14px] text-gray-500 leading-relaxed font-sans max-w-[200px]">
        {item.desc}
      </p>
    </motion.div>
  );

  return (
    <section className="w-full min-h-screen bg-[#F4F4F6] py-24 px-6 md:px-12 lg:px-24">
      
      {/* Section Header */}
      <div className="text-center mb-1">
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
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
        
        {/* Column 1 (Standard) */}
        <div className="flex flex-col gap-6 md:gap-8 lg:-mt-5">
          {col1.map((item) => (
            <FabricCard key={item.id} item={item} />
          ))}
        </div>

        {/* Column 2 (Pushed down on desktop for staggered U-shape) */}
        <div className="flex flex-col gap-6 md:gap-8 lg:mt-16">
          {col2.map((item) => (
            <FabricCard key={item.id} item={item} />
          ))}
        </div>

        {/* Column 3 (Pushed down on desktop for staggered U-shape) */}
        <div className="flex flex-col gap-6 md:gap-8 lg:mt-16">
          {col3.map((item) => (
            <FabricCard key={item.id} item={item} />
          ))}
        </div>

        {/* Column 4 (Standard) */}
        <div className="flex flex-col gap-6 md:gap-8 lg:-mt-5">
          {col4.map((item) => (
            <FabricCard key={item.id} item={item} />
          ))}
        </div>

      </div>

      {/* Load More Button */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="mt-20 flex justify-center"
      >
        <button className="button-base button-outline">
          Load More
        </button>
      </motion.div>

    </section>
  );
}
