# Manual do app

## Build nº 1 — 23/12/2026

Primeira versão navegável do VOLT, protótipo white-label de gestão esportiva.

### Escopo desta build

- Somente frontend, com dados mockados persistidos no navegador
- Sem backend, banco, chaves, webhooks ou integração real de pagamento, e-mail ou WhatsApp
- Checkout de matrícula e de ingresso com a identidade visual da empresa, mesmo quando o meio escolhido for Asaas ou Stripe

### Rotas

- `/` landing da plataforma
- `/cadastro` criação da empresa
- `/login` acesso de demonstração
- `/e/[slug]` página pública da empresa
- `/e/[slug]/matricula` matrícula do aluno
- `/e/[slug]/eventos/[evento]` página do evento e compra de ingresso
- `/app/[slug]` dashboard e gestão da empresa
- `/aluno/[slug]` área do aluno
- `/professor/[slug]` área do professor

### Módulos

- Cadastro da empresa com logo, cores, banner, modalidades e gateway
- Login mock por perfil e hierarquia de acesso
- Matrícula com dados completos, modalidade, turma, plano, fidelidade, contrato e pagamento simulado
- Dashboard, CRM, clientes, financeiro, mensageria, disparos e colaboradores
- Editor arrasta e solta da página da empresa e da página do evento
- Eventos com lotes, cupons e venda simulada
- Treinos para empresa, professor e aluno

### Empresas de demonstração

- Forja Cross, São Paulo, Asaas
- Maré Azul, Santos, Stripe
- Dojo Kurogane, Curitiba, Asaas

### Fora desta build

- App nativo
- Pagamento, WhatsApp e e-mail reais
- Banco de dados e login de produção
- Domínio próprio por empresa
