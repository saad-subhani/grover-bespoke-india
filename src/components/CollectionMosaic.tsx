import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCategories, fetchCollections, genderDbToSlug, type Category, type Collection } from "../services/api";

interface CollectionMosaicProps {
  gender: "male" | "female";
  eyebrow?: string;
  titleStart?: string;
  titleItalic?: string;
  subtitle?: string;
  viewCollectionLabel?: string;
  viewCollectionTo?: string;
}

// Preserve the original home-page mosaic positions/order from the database.
const POSITIONS = [
  "col-start-2 row-span-2 row-start-1 lg:col-start-1 lg:row-start-1 h-full min-h-[400px] lg:h-[760px]",
  "col-start-1 row-start-1 lg:col-start-2 lg:row-start-1 h-[240px] sm:h-[300px] lg:h-[370px]",
  "col-start-1 row-start-2 lg:col-start-3 lg:row-start-1 h-[240px] sm:h-[300px] lg:h-[370px]",
  "col-start-1 row-span-2 row-start-3 lg:col-start-4 lg:row-start-1 lg:row-span-2 h-full min-h-[400px] lg:h-[760px]",
  "col-start-2 row-start-3 lg:col-start-2 lg:row-start-2 h-[240px] sm:h-[300px] lg:h-[370px]",
  "col-start-2 row-start-4 lg:col-start-3 lg:row-start-2 h-[240px] sm:h-[300px] lg:h-[370px]",
];

function normalizeCategoryName(name: string) {
  return name
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/\b(womens|mens)\b/g, (match) => match.slice(0, -1))
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findCollectionCategory(name: string, gender: string, categories: Category[]) {
  const normalizedName = normalizeCategoryName(name);
  const matches = categories.filter(
    (category) => category.gender === gender && normalizeCategoryName(category.name) === normalizedName,
  );

  return matches.find((category) => category.parent_id !== null) ?? matches[0] ?? null;
}

const CollectionMosaic = ({
  gender,
  eyebrow = "Browse Collection",
  titleStart = "Men?s",
  titleItalic = "Collection",
  subtitle = "Timeless styles with a focus on fit, structure, and everyday confidence.",
  viewCollectionLabel = "View Collection",
  viewCollectionTo,
}: CollectionMosaicProps) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const [collectionResult, categoryResult] = await Promise.allSettled([
        fetchCollections({ gender }),
        fetchCategories({ gender }),
      ]);

      if (cancelled) return;

      if (collectionResult.status === "fulfilled") {
        setCollections(collectionResult.value.slice(0, POSITIONS.length));
      } else {
        console.error("Failed to load collections:", collectionResult.reason);
      }

      if (categoryResult.status === "fulfilled") {
        setCategories(categoryResult.value);
      } else {
        console.error("Failed to load collection categories:", categoryResult.reason);
      }

      setLoading(false);
    };

    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) {
      void load();
      return () => { cancelled = true; };
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect();
        void load();
      }
    }, { rootMargin: "500px 0px" });
    observer.observe(section);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [gender]);

  const linkTo = viewCollectionTo ?? `/category/${gender === "male" ? "men" : "women"}`;

  return (
    <section ref={sectionRef} className="bg-white px-6 py-32">
      <div className="mx-auto max-w-7xl">
        <p
          className="mb-1 text-center text-[14px] text-[#8f8f8f] lg:mb-[10px]"
          style={{ fontFamily: "Open Sans", fontWeight: 700 }}
        >
          {eyebrow}
        </p>

        <h2 className="heading-h2 text-center">
          {titleStart} <span className="italic">{titleItalic}</span>
        </h2>

        <p
          className="mx-auto mb-[-8px] mt-2 max-w-[520px] text-center text-[14px] font-[600] leading-[1.7] tracking-[-1.3px] text-[#9a9a9a] lg:mb-[-22px] lg:mt-[22px]"
          style={{ fontFamily: "Open Sans" }}
        >
          {subtitle}
        </p>

        <div className="mt-14 grid grid-cols-2 gap-2 sm:gap-4 lg:mt-20 lg:grid-cols-4 lg:grid-rows-2" aria-busy={loading}>
          {POSITIONS.map((position, index) => {
            const item = collections[index];
            const category = item ? findCollectionCategory(item.name, gender, categories) : null;
            const itemLinkTo = category
              ? `/category/${genderDbToSlug(category.gender)}/${category.slug}`
              : linkTo;
            return (
              <div key={item?.id ?? `collection-slot-${index}`} className={`${position} overflow-hidden`}>
                {loading ? (
                  <div className="h-full w-full animate-pulse bg-[#eeece9]" aria-hidden="true" />
                ) : item ? (
                  <Link to={itemLinkTo} className="group relative block h-full w-full bg-neutral-100">
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                      <h3 className="heading-h3 font-sans text-white drop-shadow-md">{item.name}</h3>
                    </div>
                  </Link>
                ) : (
                  <div className="h-full w-full bg-neutral-100" />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center lg:mt-16">
          <Link to={linkTo} className="button-base button-outline">{viewCollectionLabel}</Link>
        </div>
      </div>
    </section>
  );
};

export default CollectionMosaic;
