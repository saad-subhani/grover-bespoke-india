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
                className="group image-frame relative aspect-[4/5] cursor-pointer"
              >
                <img
                  src={category.image_url ?? undefined}
                  alt={category.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                />

                <div className="absolute bottom-0 left-0 flex w-full items-center justify-between p-6">
                  <h3 className="heading-h3 font-sans">
                    {category.name}
                  </h3>
                  <div className="rounded-sm border border-ink/30 p-1 text-ink-muted opacity-70 transition-opacity group-hover:opacity-100">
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
