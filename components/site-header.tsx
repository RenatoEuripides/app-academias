import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

const buttonClass = "inline-flex min-h-11 items-center px-4 text-sm font-medium";

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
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
