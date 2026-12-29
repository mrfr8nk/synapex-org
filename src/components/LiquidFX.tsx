import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Pointer-following light on glass, and magnetic pull on the white buttons. */
export function LiquidFX({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let magnet: HTMLElement | null = null;

    const move = (e: PointerEvent) => {
      const target = e.target as Element;
      const glass = target.closest<HTMLElement>(".glass, .glass-strong, .glass-nav");
      if (glass) {
        const r = glass.getBoundingClientRect();
        glass.style.setProperty("--mx", `${e.clientX - r.left}px`);
        glass.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      const button = still ? null : target.closest<HTMLElement>("a.rounded-full.bg-white");
      if (magnet && magnet !== button) magnet.style.translate = "";
      magnet = button;
      if (button) {
        const r = button.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        button.style.translate = `${x}px ${y}px`;
      }
    };

    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="scroll-progress" aria-hidden="true" />
      {children}
    </MotionConfig>
  );
}
