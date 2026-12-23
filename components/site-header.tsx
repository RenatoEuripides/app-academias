"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

const buttonClass = "min-h-10 items-center px-2 text-sm font-medium sm:min-h-11 sm:px-4";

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
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <BrandMark />
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/login?perfil=empresa" className={`${buttonClass} inline-flex bg-black/50 hover:bg-secondary`}>
            Empresa
          </Link>
          <Link href="/login?perfil=professor" className={`${buttonClass} inline-flex bg-black/50 hover:bg-secondary`}>
            Professor
          </Link>
          <Link href="/login?perfil=aluno" className={`${buttonClass} inline-flex bg-black/50 hover:bg-secondary`}>
            Aluno
          </Link>
          <Link href="/cadastro" className={`${buttonClass} hidden bg-primary text-primary-foreground sm:inline-flex`}>
            Criar empresa
          </Link>
        </div>
      </div>
    </header>
  );
}
