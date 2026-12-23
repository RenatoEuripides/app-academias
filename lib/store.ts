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
  MessageThread,
  PageBlock,
  PaymentMethod,
  Role,
  SportEvent,
  Student,
  SupportTicket,
  TicketOrder,
  UserAccount,
  Workout,
  WorkoutPlan,
  ClassGroup,
  Plan,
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
  updateWorkout: (workoutId: string, patch: Partial<Workout>) => void;
  replyThread: (threadId: string, text: string) => void;
  createThread: (input: Omit<MessageThread, "id" | "messages" | "preview" | "unread"> & { text: string }) => void;
  createLead: (input: Omit<Lead, "id" | "createdAt" | "status"> & { status?: Lead["status"] }) => void;
  updateLead: (leadId: string, patch: Partial<Lead>) => void;
  convertLead: (leadId: string, input: { planId: string; classId: string; modality: string }) => Student | null;
  createStudent: (input: Omit<Student, "id">) => Student;
  updateStudent: (studentId: string, patch: Partial<Student>) => void;
  createCharge: (input: Omit<Charge, "id" | "createdAt" | "gateway"> & { gateway?: Charge["gateway"] }) => void;
  updateCharge: (chargeId: string, patch: Partial<Charge>) => void;
  createTicket: (input: Omit<SupportTicket, "id" | "createdAt" | "messages" | "status"> & { text: string }) => SupportTicket;
  replyTicket: (ticketId: string, input: { from: "empresa" | "aluno"; author: string; text: string }) => void;
  updateTicket: (ticketId: string, patch: Partial<SupportTicket>) => void;
  updateCollaborator: (userId: string, patch: Partial<UserAccount>) => void;
  createPlan: (input: Omit<Plan, "id">) => void;
  updatePlan: (planId: string, patch: Partial<Plan>) => void;
  createClass: (input: Omit<ClassGroup, "id">) => void;
  updateClass: (classId: string, patch: Partial<ClassGroup>) => void;
  createWorkoutPlan: (input: Omit<WorkoutPlan, "id">) => void;
  updateWorkoutPlan: (planId: string, patch: Partial<WorkoutPlan>) => void;
  updateCampaign: (campaignId: string, patch: Partial<Campaign>) => void;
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
          gatewayAccount: { asaasWallet: "", asaasKeyHint: "", stripeAccount: "", stripeKeyHint: "" },
          channels: {
            whatsapp: { linked: false, phone: "" },
            email: { linked: false, from: "" },
            sms: { linked: false, sender: "" },
          },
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
          notes: "",
        };
        const lead: Lead = {
          id: uid("ld"),
          companyId: input.companyId,
          name: input.name,
          email: input.email,
          phone: input.phone,
          origin: "matricula",
          status: "cliente",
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
          kind: "receita",
          category: "Matrícula",
          dueDate: todayLabel(),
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
          status: "lead",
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
          kind: "receita",
          category: "Evento",
          dueDate: todayLabel(),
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
      updateWorkout: (workoutId, patch) =>
        set((state) => ({
          workouts: state.workouts.map((workout) => (workout.id === workoutId ? { ...workout, ...patch } : workout)),
        })),
      createThread: (input) =>
        set((state) => ({
          threads: [
            {
              id: uid("th"),
              companyId: input.companyId,
              name: input.name,
              channel: input.channel,
              preview: input.text,
              unread: false,
              messages: [{ id: uid("m"), from: "empresa", text: input.text, at: "Agora" }],
            },
            ...state.threads,
          ],
        })),
      createLead: (input) =>
        set((state) => ({
          leads: [
            {
              ...input,
              id: uid("ld"),
              status: input.status ?? "lead",
              createdAt: todayLabel(),
            },
            ...state.leads,
          ],
        })),
      updateLead: (leadId, patch) =>
        set((state) => ({
          leads: state.leads.map((lead) => (lead.id === leadId ? { ...lead, ...patch } : lead)),
        })),
      convertLead: (leadId, input) => {
        const lead = get().leads.find((item) => item.id === leadId);
        if (!lead) return null;
        const existing = get().students.find(
          (student) => student.companyId === lead.companyId && student.email.toLowerCase() === lead.email.toLowerCase(),
        );
        if (existing) {
          get().updateLead(leadId, { status: "cliente" });
          return existing;
        }
        const group = get().classes.find((item) => item.id === input.classId);
        const plan = get().plans.find((item) => item.id === input.planId);
        const student = get().createStudent({
          companyId: lead.companyId,
          name: lead.name,
          email: lead.email,
          phone: lead.phone,
          document: "",
          birthDate: "",
          modality: input.modality,
          classId: input.classId,
          planId: input.planId,
          contractSigned: false,
          status: "ativo",
          coachId: group?.coachId,
          notes: lead.notes ?? "",
        });
        get().createCharge({
          companyId: lead.companyId,
          studentId: student.id,
          leadId: lead.id,
          description: `Matrícula ${plan?.name ?? "plano"}`,
          amount: plan?.price ?? 0,
          method: "pix",
          status: "pendente",
          kind: "receita",
          category: "Matrícula",
          dueDate: todayLabel(),
        });
        get().updateLead(leadId, { status: "cliente", nextStep: "Cadastro concluído em Clientes" });
        return student;
      },
      createStudent: (input) => {
        const student: Student = { ...input, id: uid("al") };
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
          users: state.users.some((user) => user.email.toLowerCase() === input.email.toLowerCase())
            ? state.users
            : [...state.users, account],
        }));
        return student;
      },
      updateStudent: (studentId, patch) =>
        set((state) => ({
          students: state.students.map((student) => (student.id === studentId ? { ...student, ...patch } : student)),
          users: state.users.map((user) => {
            const student = state.students.find((item) => item.id === studentId);
            if (!student || user.email !== student.email || user.role !== "aluno") return user;
            return {
              ...user,
              name: patch.name ?? user.name,
              email: patch.email ?? user.email,
            };
          }),
        })),
      createCharge: (input) => {
        const company = get().companies.find((item) => item.id === input.companyId);
        set((state) => ({
          charges: [
            {
              ...input,
              id: uid("cb"),
              gateway: input.gateway ?? company?.gateway ?? "asaas",
              createdAt: todayLabel(),
            },
            ...state.charges,
          ],
        }));
      },
      updateCharge: (chargeId, patch) =>
        set((state) => ({
          charges: state.charges.map((charge) => (charge.id === chargeId ? { ...charge, ...patch } : charge)),
        })),
      createTicket: (input) => {
        const ticket: SupportTicket = {
          id: uid("tk"),
          companyId: input.companyId,
          studentId: input.studentId,
          requesterName: input.requesterName,
          requesterEmail: input.requesterEmail,
          subject: input.subject,
          category: input.category,
          status: "aberto",
          priority: input.priority,
          createdAt: todayLabel(),
          messages: [{ id: uid("tm"), from: "aluno", author: input.requesterName, text: input.text, at: "Agora" }],
        };
        set((state) => ({ tickets: [ticket, ...state.tickets] }));
        return ticket;
      },
      replyTicket: (ticketId, input) =>
        set((state) => ({
          tickets: state.tickets.map((ticket) =>
            ticket.id === ticketId
              ? {
                  ...ticket,
                  status: ticket.status === "resolvido" ? "em_atendimento" : ticket.status === "aberto" && input.from === "empresa" ? "em_atendimento" : ticket.status,
                  messages: [...ticket.messages, { id: uid("tm"), from: input.from, author: input.author, text: input.text, at: "Agora" }],
                }
              : ticket,
          ),
        })),
      updateTicket: (ticketId, patch) =>
        set((state) => ({
          tickets: state.tickets.map((ticket) => (ticket.id === ticketId ? { ...ticket, ...patch } : ticket)),
        })),
      updateCollaborator: (userId, patch) =>
        set((state) => ({
          users: state.users.map((user) => (user.id === userId ? { ...user, ...patch } : user)),
        })),
      createPlan: (input) =>
        set((state) => ({
          plans: [...state.plans, { ...input, id: uid("pl") }],
        })),
      updatePlan: (planId, patch) =>
        set((state) => ({
          plans: state.plans.map((plan) => (plan.id === planId ? { ...plan, ...patch } : plan)),
        })),
      createClass: (input) =>
        set((state) => ({
          classes: [...state.classes, { ...input, id: uid("cl") }],
        })),
      updateClass: (classId, patch) =>
        set((state) => ({
          classes: state.classes.map((item) => (item.id === classId ? { ...item, ...patch } : item)),
          users:
            patch.coachId === undefined
              ? state.users
              : state.users.map((user) => {
                  if (user.role !== "professor") return user;
                  const current = user.classIds ?? [];
                  if (user.id === patch.coachId) {
                    return current.includes(classId) ? user : { ...user, classIds: [...current, classId] };
                  }
                  return { ...user, classIds: current.filter((id) => id !== classId) };
                }),
          students:
            patch.coachId === undefined
              ? state.students
              : state.students.map((student) => (student.classId === classId ? { ...student, coachId: patch.coachId } : student)),
        })),
      createWorkoutPlan: (input) =>
        set((state) => ({
          workoutPlans: [...state.workoutPlans, { ...input, id: uid("wp") }],
        })),
      updateWorkoutPlan: (planId, patch) =>
        set((state) => ({
          workoutPlans: state.workoutPlans.map((plan) => (plan.id === planId ? { ...plan, ...patch } : plan)),
        })),
      updateCampaign: (campaignId, patch) =>
        set((state) => ({
          campaigns: state.campaigns.map((campaign) => (campaign.id === campaignId ? { ...campaign, ...patch } : campaign)),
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
      name: "volt-arena-demo-v10",
      partialize: (state) => {
        const { hydrated, setHydrated, login, logout, resetDemo, createCompany, updateCompany, saveCompanyPage, saveEventPage, updateEvent, enrollStudent, buyTicket, updateLeadStatus, sendCampaign, createCampaign, addCollaborator, createEvent, addWorkout, updateWorkout, replyThread, createThread, createLead, updateLead, convertLead, createStudent, updateStudent, createCharge, updateCharge, createTicket, replyTicket, updateTicket, updateCollaborator, createPlan, updatePlan, createClass, updateClass, createWorkoutPlan, updateWorkoutPlan, updateCampaign, ...data } = state;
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
        void updateWorkout;
        void replyThread;
        void createThread;
        void createLead;
        void updateLead;
        void convertLead;
        void createStudent;
        void updateStudent;
        void createCharge;
        void updateCharge;
        void createTicket;
        void replyTicket;
        void updateTicket;
        void updateCollaborator;
        void createPlan;
        void updatePlan;
        void createClass;
        void updateClass;
        void createWorkoutPlan;
        void updateWorkoutPlan;
        void updateCampaign;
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
