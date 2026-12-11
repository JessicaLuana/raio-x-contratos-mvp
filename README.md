# Raio-X de Contratos

Traduz contratos em PDF do juridiquês para português claro, com semáforo de risco (vermelho/amarelo/verde) e sugestões de contraproposta. 100% stateless: o PDF é lido em memória e descartado; não há banco de dados.

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · `unpdf` · Google Gemini (`@google/genai`).

## Rodar localmente

Requer **Node.js 22 ou superior** (exigência do `unpdf`/pdf.js).

```bash
npm install
cp .env.example .env.local   # preencha GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Chave gratuita em https://aistudio.google.com/apikey. Variáveis:

| Variável | Descrição |
|---|---|
| `GEMINI_API_KEY` | Obrigatória. |
| `GEMINI_MODEL` | Opcional (padrão `gemini-3.5-flash-lite`). |

## Deploy na Vercel

1. Suba o projeto para um repositório Git e importe-o em https://vercel.com/new (framework detectado: Next.js).
2. Em *Settings → Environment Variables*, defina `GEMINI_API_KEY` (e, se quiser, `GEMINI_MODEL`).
3. Em *Settings → General → Node.js Version*, use 22.x ou superior.
4. Faça o deploy. A rota `/api/analisar` usa `maxDuration = 60`s.

## Limites (travas do MVP)

PDF até 5 MB · texto selecionável (mín. 200 caracteres) · até 15 páginas · até 60.000 caracteres.

## Modo Demo (pitch)

- **Carregar Contrato de Exemplo (Demo):** usa um contrato fictício com cláusulas abusivas (`lib/demo.ts`) e percorre o fluxo real, incluindo a chamada à IA.
- **Modo Demo (Pitch): Desbloquear Agora:** libera o relatório completo sem pagamento. O Pix de R$ 14,90 é apenas simulado.
