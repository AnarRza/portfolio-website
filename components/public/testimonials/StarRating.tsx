"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

export function StarRating({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const full = Math.min(5, Math.max(0, Math.round(Number(rating) || 0)));

  return (
    <div
      className={cn("flex gap-0.5 text-amber-500 dark:text-amber-400", className)}
      aria-label={`Rating ${full} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.span
          key={i}
          className="text-xl leading-none"
          initial={reduce ? false : { opacity: 0.25, scale: 0.85 }}
          whileInView={
            reduce
              ? undefined
              : {
                  opacity: i < full ? 1 : 0.35,
                  scale: 1,
                }
          }
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{
            delay: reduce ? 0 : i * 0.08,
            duration: 0.25,
            ease: "easeOut",
          }}
        >
          ★
        </motion.span>
      ))}
    </div>
  );
}
