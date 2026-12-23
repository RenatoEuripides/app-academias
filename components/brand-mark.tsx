import Link from "next/link";

export function BrandMark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3">
      <span className="grid size-9 place-items-center bg-primary font-display text-sm font-bold text-primary-foreground">
        V
      </span>
      <span className="font-display text-lg tracking-wide">VOLT</span>
    </Link>
  );
}
