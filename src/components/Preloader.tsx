import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import logoLeft from "../assets/Logo Left Side.png";
import logoRight from "../assets/Logo Right Side.png";

interface PreloaderProps {
  onComplete: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [phase, setPhase] = useState<"words" | "line" | "exit">("words");
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("line"), 1600);
    const t2 = setTimeout(() => setPhase("exit"), 2600);
    const t3 = setTimeout(() => onCompleteRef.current(), 3700);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Smooth power-in-out for the exit slide
  const exitEase = [0.87, 0, 0.13, 1] as const;

  return (
    <motion.div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        overflow: "hidden",
        background: "transparent",
        pointerEvents: phase === "exit" ? "none" : "auto",
      }}
    >
      {/* ── LEFT HALF ── */}
      <motion.div
        animate={phase === "exit" ? { x: "-100%" } : { x: 0 }}
        transition={{ duration: 1.1, ease: exitEase }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "50%",
          height: "100%",
          background: "#fdfbf8",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingRight: 0,
          zIndex: 2,
        }}
      >
        <motion.img
          src={logoRight}
          alt="Grover"
          initial={{ opacity: 0, y: "-50%" }}
          animate={{ opacity: 1, y: "-17.95%" }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          style={{
            height: "auto",
            width: "clamp(60px, 8vw, 120px)",
            objectFit: "contain",
            userSelect: "none",
          }}
        />
      </motion.div>

      {/* ── RIGHT HALF ── */}
      <motion.div
        animate={phase === "exit" ? { x: "100%" } : { x: 0 }}
        transition={{ duration: 1.1, ease: exitEase }}
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "50%",
          height: "100%",
          background: "#fdfbf8",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          paddingLeft: 0,
          zIndex: 2,
        }}
      >
        <motion.img
          src={logoLeft}
          alt="Bespoke"
          initial={{ opacity: 0, y: "50%" }}
          animate={{ opacity: 1, y: "27.05%" }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          style={{
            height: "auto",
            width: "clamp(60px, 8vw, 120px)",
            objectFit: "contain",
            userSelect: "none",
          }}
        />
      </motion.div>

      {/* ── CENTER LINE ── */}
      <motion.div
        initial={{ scaleY: 0, opacity: 0 }}
        animate={
          phase === "words"
            ? { scaleY: 0, opacity: 0 }
            : phase === "line"
            ? { scaleY: 1, opacity: 1 }
            : { scaleY: 1, opacity: 0 }
        }
        transition={
          phase === "line"
            ? { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
            : phase === "exit"
            ? { duration: 0.3, ease: "easeIn" }
            : { duration: 0 }
        }
        style={{
          position: "absolute",
          left: "50%",
          top: 0,
          width: "1px",
          height: "100%",
          background: "linear-gradient(to bottom, transparent, #9e8877 20%, #9e8877 80%, transparent)",
          transform: "translateX(-50%)",
          transformOrigin: "top center",
          zIndex: 3,
        }}
      />
    </motion.div>
  );
}
