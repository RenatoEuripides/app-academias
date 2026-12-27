# Manual do app

## Build nº 11 — 27/12/2026

Os ambientes de empresa, professor e aluno passam a ter visuais diferentes, com a mesma estrutura de páginas.

### O que mudou

- O painel da empresa continua preto, com a cor da unidade na lateral e no topo
- A área do professor usa fundo de ferro, texto de giz e destaque dourado
- A área do aluno usa fundo claro e a cor da empresa na faixa e na aba ativa

## Build nº 10 — 23/12/2026

A landing passa a abrir três ambientes separados: empresa, professor e aluno.

### O que mudou

- A página principal e o topo têm entrada para empresa, professor e aluno
- O login separa as contas de cada porta e leva ao ambiente certo
- A área do professor tem início, turmas, alunos e aulas
- A área do aluno tem início, treino, cobranças e suporte
- A página pública da empresa também abre a área do aluno e a do professor

## Build nº 9 — 23/12/2026

O início do painel da empresa passa a mostrar gráficos de receita, funil, alunos e ocupação.

### O que mudou

- A página inicial desenha a receita mês a mês, colunas de pago, pendente, atraso e despesa, o funil do CRM, a rosca de situação dos alunos, os alunos por plano e a ocupação de cada turma

## Build nº 8 — 23/12/2026

Conversas e campanhas passam a ficar só em Disparos. O menu não tem mais a página Mensageria.

### O que mudou

- Disparos reúne o vínculo de WhatsApp oficial, e-mail e SMS, as conversas e as campanhas
- O endereço antigo de mensageria abre Disparos

## Build nº 7 — 23/12/2026

O painel separa o funil de venda do cadastro, ganha a gestão de planos e passa a definir valor e quantidade de cada lote do evento.

### O que mudou

- O CRM vira painel com indicadores e as etapas Lead, Recebeu Proposta, Aguardando Assinatura Contrato, Aguardando Pagamento e Cliente
- O cadastro e a edição do cliente e do contato ficam em Clientes
- A página Planos cria, edita, desativa e mostra indicadores de cada plano
- O evento permite definir nome, valor e quantidade de cada lote, além de cupom
- O financeiro configura o banco Asaas ou Stripe sem mudar a marca do checkout
- Disparos concentra o vínculo de WhatsApp oficial, e-mail e SMS
- Cada página administrativa mostra indicadores dos próprios dados

## Build nº 6 — 23/12/2026

O painel da empresa passa a operar o dia a dia: indicadores, CRM editável, clientes, financeiro, suporte, professores, turmas e as áreas de professor e aluno.

### O que mudou

- O início mostra indicadores de alunos, receita, atraso, despesas, saldo, ocupação, leads, professores e suporte, com gráficos de barras
- O CRM cadastra lead, edita contato, status, responsável, próximo passo e anotação, e matricula o lead como aluno
- Clientes cadastra e edita aluno, plano, turma, professor, contrato e situação
- O financeiro lança receita e despesa, filtra, marca como pago e mostra saldo
- O suporte recebe chamados abertos pelo aluno e a empresa responde
- A empresa cadastra professor, vincula planos e turmas, e o professor entra na própria área
- O aluno vê plano, turma, professor, treino, cobranças e abre chamado de suporte
- Treinos, eventos, mensageria e disparos passam a criar e editar os registros da unidade

## Build nº 5 — 23/12/2026

A foto de Natação da página inicial e da Maré Azul foi trocada por uma imagem em que o nadador aparece inteiro na piscina.

### O que mudou

- A foto usada no esporte Natação, na empresa Maré Azul e na biblioteca de fotos da página pública passa a mostrar o nado, a raia e a piscina

## Build nº 4 — 23/12/2026

A página inicial muda de estado ao passar o mouse ou o dedo. O editor da página pública arrasta no computador e no celular, troca fotos e aceita uma seção montada do zero.

### O que mudou

- Na landing, esporte, módulo e empresa de demonstração mudam ao passar o mouse ou o dedo. O clique fica nos botões e nos links
- O menu do celular fecha depois de abrir uma área da empresa
- O editor arrasta o bloco pela faixa, no mouse e no toque, e também sobe ou desce o bloco
- Foto principal, galeria da unidade, foto do bloco e foto do evento podem ser trocadas pela biblioteca, por um endereço ou por um arquivo
- Além dos blocos prontos, a empresa pode criar uma seção livre com linhas, colunas, texto, foto, vídeo e botão, e ajustar tamanho, borda e cor

## Build nº 3 — 23/12/2026

A interface deixa de ser só estática. A landing e as páginas públicas passam a responder ao clique e à rolagem.

### O que mudou

- Hero da landing troca foto e texto quando a pessoa escolhe o esporte
- Cabeçalho da plataforma gruda no topo ao rolar
- Faixa com as turmas da semana em movimento
- Módulos da operação abrem um de cada vez, com foto
- Prévia ao vivo das empresas de demonstração, com a cor de cada marca
- Página pública com filtro de horários, escolha de plano, galeria ampliada e botão de matrícula fixo
- Matrícula com barra de progresso e plano já escolhido na página da empresa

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
