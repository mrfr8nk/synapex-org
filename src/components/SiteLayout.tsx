// Mazvokuda !!!!

import { type ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { LiquidFX } from "./LiquidFX";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate min-h-screen bg-background text-foreground">
      <LiquidFX>
      <Navbar />
      <main className="pt-20">{children}</main>
      <Footer />
      </LiquidFX>
    </div>
  );
}
