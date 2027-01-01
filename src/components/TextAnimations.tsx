"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import * as React from "react";
import { cn } from "../lib/utils";

// Outcomes the hero headline cycles through, in order
const words = [
  "Revenue.",
  "Productivity.",
  "Efficiency.",
  "Capacity.",
  "Profitability.",
  "Growth.",
];

const WORD_DURATION_MS = 4000;

// StaggeredFade Animation Component for Main Words
type TextStaggeredFadeProps = {
  text: string;
  className?: string;
};

export const StaggeredFade: React.FC<TextStaggeredFadeProps> = ({
  text,
  className = "",
}) => {
  const variants = {
    hidden: { opacity: 0 },
    show: (i: number) => ({
      y: 0,
      opacity: 1,
      transition: { delay: i * 0.07, duration: 0.8 },
    }),
  };

  const letters = Array.from(text);

  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "show" : ""}
      variants={variants}
      viewport={{ once: true }}
      className={cn(className)}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        margin: 0,
        padding: 0,
        lineHeight: 1,
      }}
    >
      {letters.map((letter, i) => (
        <motion.span key={`${letter}-${i}`} variants={variants} custom={i}>
          {letter === " " ? "\u00A0" : letter}
        </motion.span>
      ))}
    </motion.div>
  );
};

// Hero headline: one word at a time, fading in letter by letter
interface TextAnimationsProps {
  isMobile?: boolean;
  className?: string;
}

export function TextAnimations({
  isMobile = false,
  className = "",
}: TextAnimationsProps) {
  const [wordIndex, setWordIndex] = React.useState(0);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, WORD_DURATION_MS);

    return () => clearTimeout(timeout);
  }, [wordIndex]);

  // Every word shares one size, set so the widest ("Productivity.", about 5.7em)
  // fits beside the rail on phones and clear of the portrait on desktop.
  const textSizeClass = isMobile
    ? "text-[clamp(32px,calc((100vw_-_104px)/5.8),72px)]"
    : "text-[10vw] lg:text-[clamp(4rem,6.8vw,7rem)]";

  const containerHeight = isMobile ? "h-[64px]" : "h-[clamp(6rem,10vw,10rem)]";

  return (
    <div className={cn("relative flex items-center", containerHeight)}>
      <AnimatePresence mode="wait">
        <div key={wordIndex} className="flex items-center">
          <StaggeredFade
            text={words[wordIndex]}
            className={cn(
              // Pull back the first letter's side bearing so it lines up with the text around it
              "relative -left-[0.06em] font-light text-[#333333] leading-none whitespace-nowrap m-0 p-0",
              textSizeClass,
              className
            )}
          />
        </div>
      </AnimatePresence>
    </div>
  );
}

// Export both components
export default TextAnimations;
