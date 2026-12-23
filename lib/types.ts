export type Role =
  | "dono"
  | "gestor"
  | "recepcao"
  | "financeiro"
  | "professor"
  | "marketing"
  | "aluno";

export type Gateway = "asaas" | "stripe";
export type PaymentMethod = "pix" | "cartao";
export type PaymentStatus = "pago" | "pendente" | "atrasado" | "gratuito";
export type LeadStatus =
  | "lead"
  | "proposta"
  | "assinatura"
  | "pagamento"
  | "cliente"
  | "perdido";
export type LeadOrigin = "matricula" | "evento";

export type BlockType =
  | "hero"
  | "banner"
  | "modalidades"
  | "horarios"
  | "planos"
  | "depoimentos"
  | "galeria"
  | "faq"
  | "cta"
  | "livre";

export type CanvasElementKind = "texto" | "foto" | "video" | "botao";

export type CanvasElement = {
  id: string;
  kind: CanvasElementKind;
  text: string;
  src: string;
  href: string;
  fontSize: number;
  color: string;
  background: string;
  borderColor: string;
  borderWidth: number;
  radius: number;
  padding: number;
  height: number;
};

export type CanvasColumn = {
  id: string;
  span: number;
  elements: CanvasElement[];
};

export type CanvasRow = {
  id: string;
  background: string;
  padding: number;
  columns: CanvasColumn[];
};

export type PageBlock = {
  id: string;
  type: BlockType;
  title: string;
  body: string;
  photo?: string;
  photos?: string[];
  video?: string;
  rows?: CanvasRow[];
};

export type Testimonial = {
  name: string;
  role: string;
  text: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type Company = {
  id: string;
  slug: string;
  name: string;
  segment: string;
  city: string;
  tagline: string;
  about: string;
  address: string;
  phone: string;
  hours: string;
  logoText: string;
  primary: string;
  secondary: string;
  bannerLabel: string;
  photo: string;
  gallery: string[];
  gateway: Gateway;
  gatewayAccount?: {
    asaasWallet: string;
    asaasKeyHint: string;
    stripeAccount: string;
    stripeKeyHint: string;
  };
  channels?: {
    whatsapp: { linked: boolean; phone: string };
    email: { linked: boolean; from: string };
    sms: { linked: boolean; sender: string };
  };
  modalities: string[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  page: PageBlock[];
};

export type UserAccount = {
  id: string;
  companyId: string;
  name: string;
  email: string;
  role: Role;
  title: string;
  phone?: string;
  specialty?: string;
  planIds?: string[];
  classIds?: string[];
};

export type Plan = {
  id: string;
  companyId: string;
  name: string;
  price: number;
  fidelityMonths: number;
  description: string;
  active?: boolean;
};

export type ClassGroup = {
  id: string;
  companyId: string;
  name: string;
  modality: string;
  schedule: string;
  coachId: string;
  capacity: number;
};

export type Student = {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone: string;
  document: string;
  birthDate: string;
  modality: string;
  classId: string;
  planId: string;
  contractSigned: boolean;
  status: "ativo" | "inadimplente" | "trancado";
  notes?: string;
  coachId?: string;
};

export type Lead = {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone: string;
  origin: LeadOrigin;
  status: LeadStatus;
  interest: string;
  createdAt: string;
  notes?: string;
  owner?: string;
  nextStep?: string;
};

export type Charge = {
  id: string;
  companyId: string;
  studentId?: string;
  leadId?: string;
  description: string;
  amount: number;
  method: PaymentMethod | "gratuito";
  gateway: Gateway;
  status: PaymentStatus;
  createdAt: string;
  kind?: "receita" | "despesa";
  category?: string;
  dueDate?: string;
  notes?: string;
};

export type SupportStatus = "aberto" | "em_atendimento" | "resolvido";
export type SupportPriority = "baixa" | "normal" | "alta";

export type SupportTicket = {
  id: string;
  companyId: string;
  studentId?: string;
  requesterName: string;
  requesterEmail: string;
  subject: string;
  category: "matricula" | "pagamento" | "treino" | "outro";
  status: SupportStatus;
  priority: SupportPriority;
  createdAt: string;
  messages: { id: string; from: "empresa" | "aluno"; author: string; text: string; at: string }[];
};

export type MessageThread = {
  id: string;
  companyId: string;
  name: string;
  channel: "whatsapp" | "email" | "sms" | "app";
  preview: string;
  unread: boolean;
  messages: { id: string; from: "empresa" | "contato"; text: string; at: string }[];
};

export type Campaign = {
  id: string;
  companyId: string;
  name: string;
  channel: "email" | "whatsapp" | "sms";
  audience: string;
  body?: string;
  status: "rascunho" | "enviada";
  sentAt?: string;
};

export type TicketLot = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  sold: number;
};

export type Coupon = {
  id: string;
  code: string;
  percent: number;
};

export type SportEvent = {
  id: string;
  companyId: string;
  slug: string;
  name: string;
  date: string;
  place: string;
  summary: string;
  photo: string;
  page: PageBlock[];
  lots: TicketLot[];
  coupons: Coupon[];
};

export type TicketOrder = {
  id: string;
  companyId: string;
  eventId: string;
  lotId: string;
  buyerName: string;
  buyerEmail: string;
  amount: number;
  coupon?: string;
  status: PaymentStatus;
  createdAt: string;
};

export type WorkoutPlan = {
  id: string;
  companyId: string;
  name: string;
  monthlyPrice: number;
  focus: string;
  coachId?: string;
};

export type Workout = {
  id: string;
  companyId: string;
  coachId: string;
  classId: string;
  title: string;
  day: string;
  blocks: string[];
};

export type Session = {
  userId: string;
  companyId: string;
  role: Role;
};

export type AppState = {
  companies: Company[];
  users: UserAccount[];
  plans: Plan[];
  classes: ClassGroup[];
  students: Student[];
  leads: Lead[];
  charges: Charge[];
  threads: MessageThread[];
  campaigns: Campaign[];
  events: SportEvent[];
  orders: TicketOrder[];
  workoutPlans: WorkoutPlan[];
  workouts: Workout[];
  tickets: SupportTicket[];
  session: Session | null;
};
