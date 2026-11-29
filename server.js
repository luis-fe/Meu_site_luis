// Servidor de produção: entrega o build do React e repassa /api/v1/* ao backend FastAPI.
// A X-API-Key é adicionada aqui, no servidor — nunca chega ao navegador.
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const API_URL = (process.env.API_URL || "").replace(/\/$/, "");
const API_KEY = process.env.API_KEY || "";

// Só o que o site usa pode passar pelo proxy. Editar/excluir: apenas conhecimentos.
const PERMITIDOS = [
  { method: "GET", re: /^\/(areas-estudo|sub-areas-estudo|base-conhecimento)(\/\d+)?$/ },
  { method: "POST", re: /^\/(areas-estudo|sub-areas-estudo|base-conhecimento)$/ },
  { method: "PATCH", re: /^\/base-conhecimento\/\d+$/ },
  { method: "GET", re: /^\/configuracao$/ },
  { method: "GET", re: /^\/sub-areas-estudo\/\d+\/questoes$/ },
  { method: "DELETE", re: /^\/sub-areas-estudo\/\d+\/respostas$/ },
  { method: "POST", re: /^\/questoes\/\d+\/responder$/ },
  { method: "GET", re: /^\/questoes\/resumo$/ },
  { method: "GET", re: /^\/estudos-caso(\/\d+)?$/ },
  { method: "PATCH", re: /^\/estudos-caso\/\d+\/resposta$/ },
  { method: "DELETE", re: /^\/estudos-caso\/\d+\/resposta$/ },
  { method: "PATCH", re: /^\/configuracao$/ },
  { method: "DELETE", re: /^\/base-conhecimento\/\d+$/ },
];

const app = express();
app.disable("x-powered-by");

app.get("/healthz", (_req, res) => res.json({ status: "ok" }));

app.use("/api/v1", express.json({ limit: "200kb" }), async (req, res) => {
  if (!API_URL || !API_KEY) return res.status(503).json({ detail: "Backend não configurado" });
  if (!PERMITIDOS.some((p) => p.method === req.method && p.re.test(req.path))) {
    return res.status(405).json({ detail: "Operação não permitida" });
  }
  try {
    const qs = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
    const upstream = await fetch(`${API_URL}/api/v1${req.path}${qs}`, {
      method: req.method,
      headers: { "Content-Type": "application/json", "X-API-Key": API_KEY },
      body: ["POST", "PATCH"].includes(req.method) ? JSON.stringify(req.body ?? {}) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    res.status(upstream.status);
    res.type(upstream.headers.get("content-type") || "application/json");
    res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (err) {
    console.error("Falha ao chamar o backend:", err.message);
    res.status(502).json({ detail: "Backend indisponível" });
  }
});

const dist = path.join(__dirname, "dist");
app.use(
  express.static(dist, {
    setHeaders(res, file) {
      if (file.endsWith(".apk")) {
        res.setHeader("Content-Type", "application/vnd.android.package-archive");
        res.setHeader("Content-Disposition", 'attachment; filename="meu-site-luis.apk"');
      }
    },
  }),
);
// SPA: qualquer outra rota devolve o index.html
app.get("/{*rota}", (_req, res) => res.sendFile(path.join(dist, "index.html")));

app.listen(PORT, "0.0.0.0", () => console.log(`Site no ar na porta ${PORT}`));
