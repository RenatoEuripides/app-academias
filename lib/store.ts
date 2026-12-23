"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seedState } from "@/lib/mock/seed";
import { slugify, todayLabel, uid } from "@/lib/format";
import { photoForSegment, photos } from "@/lib/photos";
import type {
  AppState,
  Campaign,
  Charge,
  Company,
  Gateway,
  Lead,
  PageBlock,
  PaymentMethod,
  Role,
  SportEvent,
  Student,
  TicketOrder,
  UserAccount,
  Workout,
} from "@/lib/types";

type Store = AppState & {
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  login: (email: string) => UserAccount | null;
  logout: () => void;
  resetDemo: () => void;
  createCompany: (input: {
    name: string;
    segment: string;
    city: string;
    ownerName: string;
    email: string;
    primary: string;
    logoText: string;
    bannerLabel: string;
    modalities: string[];
    gateway: Gateway;
  }) => Company;
  updateCompany: (companyId: string, patch: Partial<Company>) => void;
  saveCompanyPage: (companyId: string, page: PageBlock[]) => void;
  saveEventPage: (eventId: string, page: PageBlock[]) => void;
  updateEvent: (eventId: string, patch: Partial<SportEvent>) => void;
  enrollStudent: (input: {
    companyId: string;
    name: string;
    email: string;
    phone: string;
    document: string;
    birthDate: string;
    modality: string;
    classId: string;
    planId: string;
    method: PaymentMethod;
  }) => Student;
  buyTicket: (input: {
    companyId: string;
    eventId: string;
    lotId: string;
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    coupon?: string;
    method: PaymentMethod;
  }) => TicketOrder | null;
  updateLeadStatus: (leadId: string, status: Lead["status"]) => void;
  sendCampaign: (campaignId: string) => void;
  createCampaign: (input: Omit<Campaign, "id" | "status">) => void;
  addCollaborator: (input: Omit<UserAccount, "id">) => void;
  createEvent: (input: Omit<SportEvent, "id" | "page" | "lots" | "coupons" | "photo"> & { lots: SportEvent["lots"]; coupons: SportEvent["coupons"] }) => void;
  addWorkout: (input: Omit<Workout, "id">) => void;
  replyThread: (threadId: string, text: string) => void;
};

function cloneSeed(): AppState {
  return structuredClone(seedState);
}

export const useAppStore = create<Store>()(
  persist(
    (set, get) => ({
      ...cloneSeed(),
      hydrated: false,
      setHydrated: (value) => set({ hydrated: value }),
      login: (email) => {
        const user = get().users.find((item) => item.email.toLowerCase() === email.toLowerCase());
        if (!user) return null;
        set({ session: { userId: user.id, companyId: user.companyId, role: user.role } });
        return user;
      },
      logout: () => set({ session: null }),
      resetDemo: () => set({ ...cloneSeed(), hydrated: true, session: null }),
      createCompany: (input) => {
        const id = uid("emp");
        const slugBase = slugify(input.name) || "empresa";
        const slug = get().companies.some((company) => company.slug === slugBase)
          ? `${slugBase}-${id.slice(-4)}`
          : slugBase;
        const photo = photoForSegment(input.segment);
        const company: Company = {
          id,
          slug,
          name: input.name,
          segment: input.segment,
          city: input.city,
          tagline: `${input.segment} em ${input.city}`,
          about: `${input.name} atende ${input.segment.toLowerCase()} em ${input.city}. A página pública, a matrícula e o checkout usam a identidade desta empresa.`,
          address: input.city,
          phone: "",
          hours: "Consulte a grade da unidade.",
          logoText: input.logoText.slice(0, 2).toUpperCase() || "EM",
          primary: input.primary,
          secondary: "#111111",
          bannerLabel: input.bannerLabel,
          photo,
          gallery: [photo, photo, photos.treino, photos.hero],
          gateway: input.gateway,
          modalities: input.modalities,
          testimonials: [
            { name: "Primeira turma", role: "Aluno", text: "A matrícula, o plano e o treino ficam no mesmo ambiente da empresa." },
          ],
          faqs: [
            { question: "Como faço a matrícula?", answer: "Abra a página pública, escolha modalidade, turma e plano, e confirme o pagamento simulado." },
            { question: "O checkout muda com o gateway?", answer: "Não. Asaas ou Stripe aparecem só como meio de pagamento. A tela continua com a marca da empresa." },
          ],
          page: seedState.companies[0].page.map((block) => ({ ...block, id: uid("bk") })),
        };
        const owner: UserAccount = {
          id: uid("u"),
          companyId: id,
          name: input.ownerName,
          email: input.email,
          role: "dono",
          title: "Dono",
        };
        set((state) => ({
          companies: [...state.companies, company],
          users: [...state.users, owner],
          session: { userId: owner.id, companyId: id, role: "dono" },
        }));
        return company;
      },
      updateCompany: (companyId, patch) =>
        set((state) => ({
          companies: state.companies.map((company) =>
            company.id === companyId ? { ...company, ...patch } : company,
          ),
        })),
      saveCompanyPage: (companyId, page) =>
        set((state) => ({
          companies: state.companies.map((company) =>
            company.id === companyId ? { ...company, page } : company,
          ),
        })),
      saveEventPage: (eventId, page) =>
        set((state) => ({
          events: state.events.map((event) => (event.id === eventId ? { ...event, page } : event)),
        })),
      updateEvent: (eventId, patch) =>
        set((state) => ({
          events: state.events.map((event) => (event.id === eventId ? { ...event, ...patch } : event)),
        })),
      enrollStudent: (input) => {
        const company = get().companies.find((item) => item.id === input.companyId)!;
        const plan = get().plans.find((item) => item.id === input.planId);
        const student: Student = {
          id: uid("al"),
          companyId: input.companyId,
          name: input.name,
          email: input.email,
          phone: input.phone,
          document: input.document,
          birthDate: input.birthDate,
          modality: input.modality,
          classId: input.classId,
          planId: input.planId,
          contractSigned: true,
          status: "ativo",
        };
        const lead: Lead = {
          id: uid("ld"),
          companyId: input.companyId,
          name: input.name,
          email: input.email,
          phone: input.phone,
          origin: "matricula",
          status: "matriculado",
          interest: input.modality,
          createdAt: todayLabel(),
        };
        const charge: Charge = {
          id: uid("cb"),
          companyId: input.companyId,
          studentId: student.id,
          leadId: lead.id,
          description: `Matrícula ${plan?.name ?? "plano"}`,
          amount: plan?.price ?? 0,
          method: input.method,
          gateway: company.gateway,
          status: "pago",
          createdAt: todayLabel(),
        };
        const account: UserAccount = {
          id: uid("u"),
          companyId: input.companyId,
          name: input.name,
          email: input.email,
          role: "aluno",
          title: "Aluno",
        };
        set((state) => ({
          students: [...state.students, student],
          leads: [lead, ...state.leads],
          charges: [charge, ...state.charges],
          users: state.users.some((user) => user.email === input.email)
            ? state.users
            : [...state.users, account],
        }));
        return student;
      },
      buyTicket: (input) => {
        const company = get().companies.find((item) => item.id === input.companyId);
        const event = get().events.find((item) => item.id === input.eventId);
        const lot = event?.lots.find((item) => item.id === input.lotId);
        if (!company || !event || !lot || lot.sold >= lot.quantity) return null;
        const coupon = event.coupons.find(
          (item) => item.code.toLowerCase() === (input.coupon ?? "").trim().toLowerCase(),
        );
        const amount = coupon ? Math.round(lot.price * (1 - coupon.percent / 100)) : lot.price;
        const order: TicketOrder = {
          id: uid("or"),
          companyId: company.id,
          eventId: event.id,
          lotId: lot.id,
          buyerName: input.buyerName,
          buyerEmail: input.buyerEmail,
          amount,
          coupon: coupon?.code,
          status: amount === 0 ? "gratuito" : "pago",
          createdAt: todayLabel(),
        };
        const lead: Lead = {
          id: uid("ld"),
          companyId: company.id,
          name: input.buyerName,
          email: input.buyerEmail,
          phone: input.buyerPhone,
          origin: "evento",
          status: "ingresso",
          interest: event.name,
          createdAt: todayLabel(),
        };
        const charge: Charge = {
          id: uid("cb"),
          companyId: company.id,
          leadId: lead.id,
          description: `Ingresso ${event.name} · ${lot.name}`,
          amount,
          method: amount === 0 ? "gratuito" : input.method,
          gateway: company.gateway,
          status: amount === 0 ? "gratuito" : "pago",
          createdAt: todayLabel(),
        };
        set((state) => ({
          orders: [order, ...state.orders],
          leads: [lead, ...state.leads],
          charges: [charge, ...state.charges],
          events: state.events.map((item) =>
            item.id === event.id
              ? {
                  ...item,
                  lots: item.lots.map((current) =>
                    current.id === lot.id ? { ...current, sold: current.sold + 1 } : current,
                  ),
                }
              : item,
          ),
        }));
        return order;
      },
      updateLeadStatus: (leadId, status) =>
        set((state) => ({
          leads: state.leads.map((lead) => (lead.id === leadId ? { ...lead, status } : lead)),
        })),
      sendCampaign: (campaignId) =>
        set((state) => ({
          campaigns: state.campaigns.map((campaign) =>
            campaign.id === campaignId
              ? { ...campaign, status: "enviada", sentAt: todayLabel() }
              : campaign,
          ),
        })),
      createCampaign: (input) =>
        set((state) => ({
          campaigns: [{ ...input, id: uid("cp"), status: "rascunho" }, ...state.campaigns],
        })),
      addCollaborator: (input) =>
        set((state) => ({
          users: [...state.users, { ...input, id: uid("u") }],
        })),
      createEvent: (input) =>
        set((state) => ({
          events: [
            {
              ...input,
              id: uid("ev"),
              photo: photos.evento,
              page: [
                { id: uid("bk"), type: "hero", title: input.name, body: input.summary },
                { id: uid("bk"), type: "banner", title: "Inscrições abertas", body: "Escolha o lote e confirme o ingresso." },
                { id: uid("bk"), type: "galeria", title: "O evento", body: "Fotos da prova e da arquibancada." },
                { id: uid("bk"), type: "faq", title: "Como participar", body: "A inscrição entra no CRM e no financeiro da empresa." },
                { id: uid("bk"), type: "cta", title: "Garanta seu lugar", body: "O checkout usa a identidade visual da empresa." },
              ],
            },
            ...state.events,
          ],
        })),
      addWorkout: (input) =>
        set((state) => ({
          workouts: [{ ...input, id: uid("wk") }, ...state.workouts],
        })),
      replyThread: (threadId, text) =>
        set((state) => ({
          threads: state.threads.map((thread) =>
            thread.id === threadId
              ? {
                  ...thread,
                  unread: false,
                  preview: text,
                  messages: [
                    ...thread.messages,
                    { id: uid("m"), from: "empresa", text, at: "Agora" },
                  ],
                }
              : thread,
          ),
        })),
    }),
    {
      name: "volt-arena-demo-v6",
      partialize: (state) => {
        const { hydrated, setHydrated, login, logout, resetDemo, createCompany, updateCompany, saveCompanyPage, saveEventPage, updateEvent, enrollStudent, buyTicket, updateLeadStatus, sendCampaign, createCampaign, addCollaborator, createEvent, addWorkout, replyThread, ...data } = state;
        void hydrated;
        void setHydrated;
        void login;
        void logout;
        void resetDemo;
        void createCompany;
        void updateCompany;
        void saveCompanyPage;
        void saveEventPage;
        void updateEvent;
        void enrollStudent;
        void buyTicket;
        void updateLeadStatus;
        void sendCampaign;
        void createCampaign;
        void addCollaborator;
        void createEvent;
        void addWorkout;
        void replyThread;
        return data;
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

export function useCompany(slug: string) {
  return useAppStore((state) => state.companies.find((company) => company.slug === slug));
}

export function useSessionUser() {
  return useAppStore((state) => {
    if (!state.session) return null;
    return state.users.find((user) => user.id === state.session?.userId) ?? null;
  });
}

export type { Role };
