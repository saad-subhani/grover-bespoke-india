import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { useParallax } from './useParallax';
import { fetchVideos } from '../services/api';
import type { PublicVideo } from '../services/api';

interface VideoMediaProps {
  video: PublicVideo;
  onEnded?: () => void;
}

function VideoMedia({ video, onEnded }: VideoMediaProps) {
  const isYoutube = video.video_type === "youtube";
  const isSelfHosted = video.video_type === "self_hosted";

  if (isYoutube) {
    return (
      <iframe
        title={video.title}
        src={video.video_url}
        className="h-full w-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
      />
    );
  }

  if (isSelfHosted) {
    return (
      <video
        src={video.video_url}
        className="h-full w-full object-cover"
        controls
        playsInline
        preload="metadata"
        onEnded={onEnded}
      />
    );
  }

  return (
    <iframe
      title={video.title}
      src={video.video_url}
      className="h-full w-full border-0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      loading="lazy"
      onLoad={() => {}}
    />
  );
}

export default function UnderstandingFabric() {
  const scissorsContainerRef = useRef<HTMLDivElement>(null);
  const scissorsImgRef = useRef<HTMLDivElement>(null);

  const tailorContainerRef = useRef<HTMLDivElement>(null);
  const tailorImgRef = useRef<HTMLDivElement>(null);

  useParallax(scissorsContainerRef, [{ ref: scissorsImgRef }]);
  useParallax(tailorContainerRef, [{ ref: tailorImgRef }]);

  const [videos, setVideos] = useState<PublicVideo[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    fetchVideos()
      .then((data) => setVideos(data))
      .catch(() => setVideos([]));
  }, []);

  const activeVideo = videos[activeIndex] || null;
  const thumbVideos = videos;

  const handleVideoEnded = () => {
    if (videos.length < 2) return;
    setActiveIndex((prev) => (prev + 1) % videos.length);
  };

  return (
    <section className="w-full min-h-screen bg-white py-24 px-6 md:px-12 lg:px-24 mb-12 md:mb-[200px] overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">

        {/* LEFT COLUMN WRAPPER: contents on mobile (children are grid items for ordering), 
            flex-col on desktop (text top, scissors bottom in same column) */}
        <div className="contents lg:block lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:h-full lg:pt-4">

          {/* TEXT BLOCK: order-1 on mobile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="order-1"
          >
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3 lg:mb-6 block">
              What Suits You Best
            </span>

            <h2 className="heading-h2 mb-8 lg:mb-12">
              <span className="block">Understanding</span>
              <span className="block italic mt-2">the Fabric.</span>
            </h2>

            <div className="flex gap-6 items-start">
              <div className="w-6 md:w-8 border-t border-gray-300 mt-3 shrink-0"></div>
              <div className="flex-1 text-[15px] md:text-[16px] leading-relaxed text-gray-500 font-sans space-y-6">
                <p>
                  Each fabric has its own character. Some are softer, some more
                  structured, and some are designed for specific seasons or occasions.
                </p>
                <p>
                  Our team helps you understand the differences so you can make a choice
                  that feels right for you.
                </p>
              </div>
            </div>
          </motion.div>

          {/* SCISSORS IMAGE: order-3 on mobile */}
          <motion.div
            ref={scissorsContainerRef}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="order-3 mt-8 lg:mt-0"
          >
            <div className="relative w-full max-w-sm aspect-[5/4] bg-gray-100 overflow-hidden">
              <div ref={scissorsImgRef} className="absolute top-0 left-0 w-full h-[115%]">
                <img
                  src="/collections/scissors.png"
                  alt="Tailor cutting fabric"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>

        </div>

        {/* VIDEO + THUMBNAILS ROW: mobile order-2, desktop col-span-7 */}
        <div className="order-2 lg:col-span-7 flex items-center gap-4 sm:gap-6 lg:gap-8">

          {/* Main Large Video Container */}
          <motion.div
            ref={tailorContainerRef}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative w-full aspect-[3/4] md:aspect-[4/5] bg-[#F5F5F5] overflow-hidden group"
          >
            {activeVideo ? (
              <div className="relative h-full w-full">
                <VideoMedia video={activeVideo} onEnded={handleVideoEnded} />
              </div>
            ) : (
              <div ref={tailorImgRef} className="absolute top-0 left-0 w-full h-[115%]">
                <img
                  src="/collections/tailor.png"
                  alt="Tailor measuring client"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            )}
          </motion.div>

          {/* Vertical Video Thumbnails — visible on mobile as pills */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col gap-3 sm:gap-5 shrink-0"
          >
            {thumbVideos.length === 0 && (
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-[3px] border-gray-900 p-[2px] relative cursor-pointer group">
                <div className="w-full h-full rounded-full overflow-hidden relative">
                  <img src="/collections/tailor.png" alt="Thumbnail 1" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                    <Play className="w-5 h-5 text-white fill-current ml-0.5" strokeWidth={1} />
                  </div>
                </div>
              </div>
            )}
            {thumbVideos.map((video, i) => (
              <div
                key={video.id}
                onClick={() => setActiveIndex(i)}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-[3px] p-[2px] relative cursor-pointer group transition ${
                  i === activeIndex ? "border-gray-900" : "border-transparent opacity-80 hover:opacity-100"
                }`}
              >
                <div className="w-full h-full rounded-full overflow-hidden relative">
                  {video.cover_image ? (
                    <img src={video.cover_image} alt={video.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gray-200" />
                  )}
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                    <Play className="w-5 h-5 text-white fill-current ml-0.5" strokeWidth={1} />
                  </div>
                </div>
              </div>
            ))}
          </motion.div>

        </div>

      </div>
    </section>
  );
}
