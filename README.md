# VOLT

Protótipo web white-label para gestão de academias, estúdios, boxes, escolas de natação, dojos e arenas. A interface usa tipografia esportiva e fotos de treino, e cada empresa aplica a própria marca nas páginas públicas e no checkout.

Esta versão é somente frontend. Login, matrícula, pagamentos, disparos e mensagens usam dados de demonstração salvos no navegador.

## O que dá para fazer

- Criar uma empresa com logo, cores, banner e gateway Asaas ou Stripe
- Entrar com contas de demonstração de dono, gestor, recepção, financeiro, professor, marketing e aluno
- Abrir a página pública de cada empresa e fazer matrícula
- Comprar ingresso de evento com lote, cupom e checkout na identidade visual da empresa
- Operar o painel da empresa com funil de CRM, cadastro de clientes, planos, lotes de evento, banco Asaas ou Stripe e disparos por WhatsApp, e-mail e SMS
- Entrar como professor para montar aulas das turmas vinculadas
- Entrar como aluno para ver plano, treino, cobranças e abrir chamado de suporte
- Montar a página pública arrastando blocos, trocando fotos e criando seções livres com linhas e colunas

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento sobe em `http://127.0.0.1:4317`.

## Contas de demonstração

- Dono da Forja Cross: `zara.b@example.net`
- Aluna da Forja Cross: `hannah.h@example.com`
- Marketing da Forja Cross: `nina.forja@example.com`
- Aluno da Maré Azul: `theo.mare@example.com`
- Professor da Forja Cross: `leo.a@example.org`

A lista completa aparece na tela de login.

## Manual

O histórico de cada build publicada fica em [`manual do app.md`](manual%20do%20app.md).
