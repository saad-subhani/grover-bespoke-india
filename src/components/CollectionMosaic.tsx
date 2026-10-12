import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCollections, type Collection } from "../services/api";

interface CollectionMosaicProps {
  gender: "male" | "female";
  eyebrow?: string;
  titleStart?: string;
  titleItalic?: string;
  subtitle?: string;
  viewCollectionLabel?: string;
  viewCollectionTo?: string;
}

// Exact grid positions from the original home-page mosaic layout.
// Array order matches DB sortOrder (display order 1 -> 6).
const POSITIONS = [
  "col-start-2 row-span-2 row-start-1 lg:col-start-1 lg:row-start-1 h-full min-h-[400px] lg:h-[760px]",
  "col-start-1 row-start-1 lg:col-start-2 lg:row-start-1 h-[240px] sm:h-[300px] lg:h-[370px]",
  "col-start-1 row-start-2 lg:col-start-3 lg:row-start-1 h-[240px] sm:h-[300px] lg:h-[370px]",
  "col-start-1 row-span-2 row-start-3 lg:col-start-4 lg:row-start-1 lg:row-span-2 h-full min-h-[400px] lg:h-[760px]",
  "col-start-2 row-start-3 lg:col-start-2 lg:row-start-2 h-[240px] sm:h-[300px] lg:h-[370px]",
  "col-start-2 row-start-4 lg:col-start-3 lg:row-start-2 h-[240px] sm:h-[300px] lg:h-[370px]",
];

const CollectionMosaic = ({
  gender,
  eyebrow = "Browse Collection",
  titleStart = "Men’s",
  titleItalic = "Collection",
  subtitle = "Timeless styles with a focus on fit, structure, and everyday confidence.",
  viewCollectionLabel = "View Collection",
  viewCollectionTo,
}: CollectionMosaicProps) => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchCollections({ gender })
      .then((data) => {
        if (cancelled) return;
        setCollections(data.slice(0, 6));
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load collections:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [gender]);

  const linkTo = viewCollectionTo ?? `/category/${gender === "male" ? "men" : "women"}`;

  return (
    <section className="bg-white px-6 py-32">
      <div className="mx-auto max-w-7xl">
        {/* Small Heading */}
        <p
          className="mb-1 text-center text-[14px] text-[#8f8f8f] lg:mb-[10px]"
          style={{ fontFamily: "Open Sans", fontWeight: 700 }}
        >
          {eyebrow}
        </p>

        {/* Main Title */}
        <h2 className="heading-h2 text-center">
          {titleStart}{" "}
          <span className="italic">{titleItalic}</span>
        </h2>

        {/* Subtitle */}
        <p
          className="mx-auto mb-[-8px] mt-2 max-w-[520px] text-center text-[14px] leading-[1.7] tracking-[-1.3px] text-[#9a9a9a] font-[600] lg:mb-[-22px] lg:mt-[22px]"
          style={{ fontFamily: "Open Sans" }}
        >
          {subtitle}
        </p>

        {/* Mosaic Gallery */}
        {loading ? (
          <div className="mt-20 flex justify-center text-sm text-gray-400">Loading collection...</div>
        ) : (
          <div className="mt-14 grid grid-cols-2 gap-2 sm:gap-4 lg:mt-20 lg:grid-cols-4 lg:grid-rows-2">
            {POSITIONS.map((position, i) => {
              const item = collections[i];
              return (
                <div key={item ? item.id : i} className={`${position} overflow-hidden`}>
                  {item ? (
                    <Link to={linkTo} className="group relative block h-full w-full">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="h-full w-full bg-neutral-200" />
                      )}
                      {/* Dark gradient overlay from below */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      {/* Collection name on hover */}
                      <div className="absolute bottom-0 left-0 right-0 translate-y-2 p-6 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                        <h3 className="heading-h3 font-sans text-white">{item.name}</h3>
                      </div>
                    </Link>
                  ) : (
                    <div className="h-full w-full bg-neutral-100" />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Button */}
        <div className="mt-8 flex justify-center lg:mt-16">
          <Link to={linkTo} className="button-base button-outline">
            {viewCollectionLabel}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CollectionMosaic;
