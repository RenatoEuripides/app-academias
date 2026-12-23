import type { Role } from "@/lib/types";

export const roleLabels: Record<Role, string> = {
  dono: "Dono",
  gestor: "Gestor",
  recepcao: "Recepção",
  financeiro: "Financeiro",
  professor: "Professor",
  marketing: "Marketing",
  aluno: "Aluno",
};

export type CompanyNavKey =
  | "dashboard"
  | "crm"
  | "clientes"
  | "financeiro"
  | "mensageria"
  | "disparos"
  | "colaboradores"
  | "pagina"
  | "eventos"
  | "treinos"
  | "configuracoes";

const access: Record<Role, CompanyNavKey[]> = {
  dono: [
    "dashboard",
    "crm",
    "clientes",
    "financeiro",
    "mensageria",
    "disparos",
    "colaboradores",
    "pagina",
    "eventos",
    "treinos",
    "configuracoes",
  ],
  gestor: [
    "dashboard",
    "crm",
    "clientes",
    "financeiro",
    "mensageria",
    "disparos",
    "colaboradores",
    "pagina",
    "eventos",
    "treinos",
    "configuracoes",
  ],
  recepcao: ["dashboard", "crm", "clientes", "mensageria", "eventos"],
  financeiro: ["dashboard", "clientes", "financeiro"],
  professor: ["dashboard", "clientes", "treinos"],
  marketing: ["dashboard", "crm", "mensageria", "disparos", "pagina", "eventos"],
  aluno: [],
};

export function canAccess(role: Role, key: CompanyNavKey) {
  return access[role]?.includes(key) ?? false;
}

export function homeForRole(role: Role, slug: string) {
  if (role === "aluno") return `/aluno/${slug}`;
  if (role === "professor") return `/professor/${slug}`;
  return `/app/${slug}`;
}
