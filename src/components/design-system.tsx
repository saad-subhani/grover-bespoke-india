import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import { cn } from "../lib/cn";

type PolymorphicProps<T extends ElementType> = HTMLAttributes<HTMLElement> & {
  as?: T;
  children: ReactNode;
};

export const motionViewport = { once: false, margin: "-80px" } as const;

export const motionVariants: Record<string, Variants> = {
  page: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { duration: 0.45, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      transition: { duration: 0.25, ease: "easeIn" },
    },
  },
  fadeUp: {
    hidden: { opacity: 0, y: 28 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  },
  fadeSoft: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  },
  scaleIn: {
    hidden: { opacity: 0, scale: 0.96 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.85, ease: "easeOut" },
    },
  },
  slideLeft: {
    hidden: { opacity: 0, x: -44 },
    show: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.9, ease: "easeOut" },
    },
  },
  slideRight: {
    hidden: { opacity: 0, x: 44 },
    show: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.9, ease: "easeOut" },
    },
  },
  stagger: {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.08,
      },
    },
  },
  navItem: {
    show: { opacity: 1 },
    hover: { opacity: 0.72 },
  },
};

export type RevealVariant = "fadeUp" | "fadeSoft" | "scaleIn" | "slideLeft" | "slideRight";

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      variants={motionVariants.page}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

export function Reveal({
  children,
  className,
  variant = "fadeUp",
}: HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: RevealVariant;
}) {
  return (
    <motion.div
      variants={motionVariants[variant]}
      initial="hidden"
      whileInView="show"
      viewport={motionViewport}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({
  children,
  className,
}: HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
}) {
  return (
    <motion.div
      variants={motionVariants.stagger}
      initial="hidden"
      whileInView="show"
      viewport={motionViewport}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PageShell({ children, className }: HTMLAttributes<HTMLDivElement>) {
  return <motion.div variants={motionVariants.fadeSoft} initial="hidden" animate="show" className={cn("app-shell", className)}>{children}</motion.div>;
}

export function Container({
  children,
  className,
  size = "page",
}: HTMLAttributes<HTMLDivElement> & { size?: "page" | "wide" }) {
  return <div className={cn(size === "wide" ? "container-wide" : "container-page", className)}>{children}</div>;
}

export function Section({
  children,
  className,
  tone = "white",
  spacing = "default",
}: HTMLAttributes<HTMLElement> & {
  tone?: "white" | "warm" | "cool" | "muted" | "dark";
  spacing?: "default" | "compact" | "none";
}) {
  const toneClass = {
    white: "bg-paper text-ink",
    warm: "bg-paper-warm text-ink",
    cool: "bg-paper-cool text-ink",
    muted: "bg-paper-muted text-ink",
    dark: "bg-charcoal text-white",
  }[tone];

  const spacingClass = spacing === "none" ? "" : spacing === "compact" ? "section-block-sm" : "section-block";

  return (
    <motion.section
      variants={motionVariants.fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={motionViewport}
      className={cn(toneClass, spacingClass, className)}
    >
      {children}
    </motion.section>
  );
}

export function Breadcrumb({ items }: { items: ReactNode }) {
  if (typeof items === "string") {
    const parts = items.split("/").map((item) => item.trim()).filter(Boolean);

    return (
      <p className="page-breadcrumb" aria-label="Breadcrumb">
        {parts.map((part, index) => (
          <span key={`${part}-${index}`}>
            <span className={cn("page-breadcrumb-item", index === parts.length - 1 && "current")}>
              {part}
            </span>
            {index < parts.length - 1 && <span className="page-breadcrumb-separator">/</span>}
          </span>
        ))}
      </p>
    );
  }

  return <p className="page-breadcrumb">{items}</p>;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  centered = false,
  tone = "cool",
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  centered?: boolean;
  tone?: "white" | "warm" | "cool" | "dark";
}) {
  return (
    <Section tone={tone} spacing="compact" className="page-header-section">
      <Container className={cn(centered && "text-center")}>
        {eyebrow && (
          <motion.div
            variants={motionVariants.fadeUp}
            initial="hidden"
            animate="show"
          >
            <Breadcrumb items={eyebrow} />
          </motion.div>
        )}
        <motion.h1
          variants={motionVariants.fadeUp}
          initial="hidden"
          animate="show"
          className={cn("page-title", centered && "mx-auto")}
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            variants={motionVariants.fadeUp}
            initial="hidden"
            animate="show"
            className={cn("body-copy mt-5", centered && "mx-auto max-w-2xl")}
          >
            {subtitle}
          </motion.p>
        )}
      </Container>
    </Section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  body,
  centered = false,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  centered?: boolean;
  className?: string;
}) {
  return (
    <motion.div
      variants={motionVariants.stagger}
      initial="hidden"
      whileInView="show"
      viewport={motionViewport}
      className={cn(centered && "mx-auto max-w-3xl text-center", className)}
    >
      {eyebrow && <motion.p variants={motionVariants.fadeUp} className="section-kicker mb-5">{eyebrow}</motion.p>}
      <motion.h2 variants={motionVariants.fadeUp} className="heading-h2">{title}</motion.h2>
      {body && <motion.p variants={motionVariants.fadeUp} className={cn("body-copy mt-6", centered && "mx-auto max-w-2xl")}>{body}</motion.p>}
    </motion.div>
  );
}

export function Button({
  as,
  children,
  className,
  variant = "primary",
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & Record<string, unknown> & {
  as?: ElementType;
  variant?: "primary" | "outline" | "light" | "lightOutline";
}) {
  const Component = as ?? "button";
  const variantClass = {
    primary: "button-primary",
    outline: "button-outline",
    light: "button-light",
    lightOutline: "button-light-outline",
  }[variant];

  return (
    <Component type={as ? undefined : type} className={cn("button-base", variantClass, className)} {...props}>
      {children}
    </Component>
  );
}

export function Card<T extends ElementType = "div">({
  as,
  children,
  className,
  ...props
}: PolymorphicProps<T> & Record<string, unknown>) {
  const Component = as ?? "div";
  return (
    <Component className={cn("surface-card", className)} {...props}>
      {children}
    </Component>
  );
}

export function Field({
  label,
  children,
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="form-label">{label}</span>
      {children}
    </label>
  );
}

export function Text<T extends ElementType = "p">({
  as,
  children,
  className,
}: PolymorphicProps<T>) {
  const Component = as ?? "p";
  return <Component className={cn("body-copy", className)}>{children}</Component>;
}
