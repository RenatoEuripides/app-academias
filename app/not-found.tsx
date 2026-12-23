import Link from "next/link";
import { SportPhoto } from "@/components/sport-photo";
import { photos } from "@/lib/photos";

export default function NotFound() {
  return (
    <div className="relative grid min-h-screen place-items-center px-4 text-center">
      <SportPhoto src={photos.treino} alt="" className="absolute inset-0" />
      <div className="absolute inset-0 bg-black/70" />
      <div className="relative">
        <h1 className="font-display text-6xl">Página não encontrada</h1>
        <Link href="/" className="mt-4 inline-block text-primary">Voltar ao início</Link>
      </div>
    </div>
  );
}
