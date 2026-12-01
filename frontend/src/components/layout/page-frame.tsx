import { motion } from "motion/react";
import { useId, type ReactNode } from "react";
import { fadeInUp, staggerContainer } from "@/lib/motion";

export function PageFrame({
  title,
  lede,
  children,
}: {
  title: string;
  lede: string;
  children?: ReactNode;
}) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="mx-auto flex w-full max-w-6xl flex-col gap-6"
    >
      <motion.header variants={fadeInUp} className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          DEMO DATA
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
          {lede}
        </p>
      </motion.header>
      {children}
    </motion.div>
  );
}

export function PageSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const headingId = useId();

  return (
    <motion.section
      variants={fadeInUp}
      aria-labelledby={headingId}
      className="space-y-3"
    >
      <h2 id={headingId} className="text-lg font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </motion.section>
  );
}
