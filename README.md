# Meu_site_luis

Frontend em **React + TypeScript (Vite)** dos estudos do Luis. Consome a API
[Apis_projetoPessoais](https://github.com/luis-fe/Apis_projetoPessoais).

## Estrutura

```
src/
├── styles/            # tokens.css (design system) e global.css
├── components/
│   ├── layout/        # AppLayout, Header, Sidebar (expandir/recolher), useSidebar
│   └── ui/            # Button, Modal, Field, Toast
├── features/estudos/  # formulários de Área, SubÁrea e Base de Conhecimento
├── pages/             # Home, BaseConhecimento
├── services/api.ts    # cliente HTTP (fala só com /api do próprio site)
server.js              # produção: serve o build e faz proxy seguro para a API
```

## Como a chave da API fica protegida

O navegador nunca recebe a `X-API-Key`. Ele chama `/api/v1/...` no próprio site, e o `server.js`
repassa ao backend adicionando a chave. O proxy só permite `GET` e `POST` nas rotas usadas pelo site.

## Rodando localmente

```bash
npm install
cp .env.example .env      # API_URL e API_KEY
npm run build && npm start   # http://localhost:3000
```

Para desenvolver com recarga automática, deixe `npm start` rodando e, em outro terminal, `npm run dev`.

## Deploy (Railway)

Serviço com as variáveis `API_URL` e `API_KEY` (referências ao serviço da API). O `railway.json`
define build, start e healthcheck (`/healthz`).

## App Android

O botão **Baixar APK** do menu entrega `public/downloads/meu-site-luis.apk`. Veja `android/README.md`.
