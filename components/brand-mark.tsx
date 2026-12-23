import Link from "next/link";

export function BrandMark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3">
      <span className="grid size-10 place-items-center bg-primary font-display text-2xl leading-none text-primary-foreground">
        V
      </span>
      <span className="font-display text-3xl leading-none">Volt</span>
    </Link>
  );
}
