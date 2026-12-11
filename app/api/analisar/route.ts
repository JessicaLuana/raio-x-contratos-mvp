import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import { analisarContrato } from "@/lib/analisar";
import { DEMO_CONTRATO } from "@/lib/demo";
import { LIMITES, PAPEIS_USUARIO, TIPOS_CONTRATO } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const erro = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const tipoContrato = String(form.get("tipoContrato") ?? "");
    const papelUsuario = String(form.get("papelUsuario") ?? "");
    const demo = form.get("demo") === "1";
    const file = form.get("file");

    if (!(TIPOS_CONTRATO as readonly string[]).includes(tipoContrato)) return erro("Tipo de contrato inválido.");
    if (!(PAPEIS_USUARIO as readonly string[]).includes(papelUsuario)) return erro("Papel no contrato inválido.");

    let texto: string;
    if (demo) {
      // Contrato fictício embutido: segue o mesmo fluxo de IA, sem PDF.
      texto = DEMO_CONTRATO;
    } else {
      if (!(file instanceof File)) return erro("Envie um arquivo PDF.");
      if (file.size > LIMITES.maxBytes) return erro("O arquivo excede o limite de 5 MB.");
      const buffer = new Uint8Array(await file.arrayBuffer());
      const ehPdf =
        buffer.length > 4 && String.fromCharCode(buffer[0], buffer[1], buffer[2], buffer[3]) === "%PDF";
      if (!ehPdf) return erro("O arquivo enviado não é um PDF válido.");

      // Tudo em memória: nada é gravado em disco ou banco.
      let totalPages: number;
      let extraido: string;
      try {
        const pdf = await getDocumentProxy(buffer);
        const r = await extractText(pdf, { mergePages: true });
        totalPages = r.totalPages;
        extraido = r.text;
      } catch {
        return erro("Não conseguimos abrir este PDF. Ele pode estar corrompido ou protegido por senha.");
      }
      texto = extraido.trim();

      if (texto.length < LIMITES.minChars)
        return erro(
          "Não conseguimos ler o texto deste PDF. Ele parece ser um documento escaneado ou imagem. No MVP, aceitamos apenas PDFs com texto selecionável.",
        );
      if (totalPages > LIMITES.maxPaginas)
        return erro(`Este contrato tem ${totalPages} páginas. O plano padrão do MVP analisa contratos de até 15 páginas.`);
    }

    if (texto.length > LIMITES.maxChars)
      return erro(
        `O texto extraído tem ${texto.length.toLocaleString("pt-BR")} caracteres. O limite do MVP é de 60.000 caracteres.`,
      );

    const analise = await analisarContrato(texto, tipoContrato, papelUsuario);
    return NextResponse.json(analise);
  } catch (e) {
    console.error("Erro em /api/analisar:", e instanceof Error ? e.message : e);
    return erro("Não foi possível concluir a análise agora. Tente novamente em instantes.", 500);
  }
}
