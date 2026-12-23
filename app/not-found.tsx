import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <h1 className="font-display text-4xl">Página não encontrada</h1>
        <Link href="/" className="mt-4 inline-block text-primary">Voltar ao início</Link>
      </div>
    </div>
  );
}
