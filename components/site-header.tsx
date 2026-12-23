"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

const buttonClass = "inline-flex min-h-11 items-center px-4 text-sm font-medium";

export function SiteHeader() {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    function onScroll() {
      setStuck(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-30 ${stuck ? "is-stuck" : ""}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <BrandMark />
        <div className="flex gap-2">
          <Link href="/login" className={`${buttonClass} bg-black/50 hover:bg-secondary`}>
            Entrar
          </Link>
          <Link href="/cadastro" className={`${buttonClass} bg-primary text-primary-foreground`}>
            Criar empresa
          </Link>
        </div>
      </div>
    </header>
  );
}
