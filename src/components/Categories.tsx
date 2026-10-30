import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Container, Section, SectionHeader, Stagger, motionVariants } from "./design-system";
import { motion } from "framer-motion";
import type { Category } from "../services/api";
import { genderDbToSlug } from "../services/api";

interface CategoriesProps {
  categories: Category[];
}

const Categories = ({ categories = [] }: CategoriesProps) => {
  return (
    <Section>
      <Container size="wide">
        <SectionHeader
          centered
          eyebrow="Let's Explore"
          title="Collection Categories"
          body="Explore our diverse clothing categories featuring timeless essentials, modern trends, and versatile styles designed to elevate your everyday wardrobe effortlessly."
        />

        <Stagger className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/category/${genderDbToSlug(category.gender)}/${category.slug}`}
              className="block"
            >
              <motion.div
                variants={motionVariants.scaleIn}
                className="group image-frame relative aspect-[4/5] cursor-pointer overflow-hidden"
              >
                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt={category.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full bg-neutral-200" aria-hidden="true" />
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/40 to-transparent md:hidden" />
                <div className="absolute bottom-0 left-0 flex w-full min-w-0 items-center justify-between gap-2 p-3 sm:p-6">
                  <h3 className="heading-h3 min-w-0 flex-1 font-sans text-[13px] leading-tight text-white sm:text-base md:text-ink">
                    {category.name}
                  </h3>
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-white/75 text-white opacity-100 transition-colors group-hover:bg-white/15 md:border-ink/30 md:text-ink-muted md:opacity-70 md:group-hover:opacity-100">
                    <ArrowRight size={16} strokeWidth={1.5} />
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
};

export default Categories;
