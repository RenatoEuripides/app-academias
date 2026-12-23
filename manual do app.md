# Manual do app

## Build nº 2 — 23/12/2026

Redesign visual do VOLT. A operação continua a mesma da build nº 1, com cara de esporte e mais conteúdo nas páginas públicas.

### O que mudou

- Tipografia esportiva: Bebas Neue nos títulos e Barlow no texto
- Fotos de box, musculação, natação, tatame, personal e evento nas páginas da plataforma e das empresas
- Landing com modalidades, o que a empresa opera e as unidades de demonstração
- Página pública com sobre a unidade, endereço, horário, telefone, depoimentos, galeria e perguntas frequentes
- Checkout, matrícula, área do aluno, área do professor e dashboard com a foto e a marca da empresa
- Cadastro com prévia da identidade visual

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
