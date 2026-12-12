# Raio-X de Contratos

Traduz contratos em PDF do juridiquês para português claro, com semáforo de risco (vermelho/amarelo/verde) e sugestões de contraproposta prontas para copiar e colar. 100% stateless: o PDF é lido em memória e descartado; não há banco de dados.

**🔗 Acesse o projeto online: [raioxcontratos.vercel.app](https://raioxcontratos.vercel.app/)**

> Aviso: a análise tem caráter informativo e educacional e não substitui a assessoria de um advogado.

## Como funciona

1. Escolha o tipo de contrato e o seu papel nele.
2. Envie o PDF (ou use o contrato de exemplo).
3. Veja o resumo e o placar do semáforo de graça.
4. Desbloqueie o relatório completo: explicação de cada cláusula, trecho original e o que pedir para mudar.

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
| `GEMINI_API_KEY` | Obrigatória. Nunca faça commit dela. |
| `GEMINI_MODEL` | Opcional (padrão `gemini-3.5-flash-lite`). |

## Limites

PDF até 5 MB · texto selecionável (mín. 200 caracteres) · até 15 páginas · até 60.000 caracteres.
