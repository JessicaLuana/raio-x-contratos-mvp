"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle, CheckCircle2, ChevronDown, Clock, Copy, FileText, FileUp, FlaskConical,
  Lock, Printer, RotateCcw, ScanSearch, ShieldCheck, Sparkles, XCircle, Check, Loader2,
} from "lucide-react";
import { DEMO_PAPEL, DEMO_TIPO } from "@/lib/demo";
import { Analise, Clausula, LIMITES, Nivel, PAPEIS_USUARIO, TIPOS_CONTRATO } from "@/lib/types";

type Etapa = "inicio" | "processando" | "previa" | "relatorio";
type Filtro = "todos" | Nivel;

const ESTILO: Record<Nivel, { rotulo: string; borda: string; badge: string; fundo: string; Icone: typeof XCircle }> = {
  vermelho: { rotulo: "Risco alto", borda: "border-l-red-500", badge: "bg-red-100 text-red-700", fundo: "bg-red-50", Icone: XCircle },
  amarelo: { rotulo: "Atenção", borda: "border-l-amber-400", badge: "bg-amber-100 text-amber-800", fundo: "bg-amber-50", Icone: AlertTriangle },
  verde: { rotulo: "Padrão", borda: "border-l-emerald-500", badge: "bg-emerald-100 text-emerald-700", fundo: "bg-emerald-50", Icone: CheckCircle2 },
};
const ORDEM: Record<Nivel, number> = { vermelho: 0, amarelo: 1, verde: 2 };

const PASSOS = [
  "1. Extraindo texto em memória...",
  "2. Identificando multas, prazos e obrigações...",
  "3. Traduzindo cláusulas e montando contrapropostas...",
];

const AVISO =
  "Esta análise tem caráter informativo e educacional e não substitui a assessoria de um advogado. Em caso de dúvida ou valores relevantes, consulte um profissional.";

export default function RaioX() {
  const [etapa, setEtapa] = useState<Etapa>("inicio");
  const [tipo, setTipo] = useState<string>(TIPOS_CONTRATO[0]);
  const [papel, setPapel] = useState<string>(PAPEIS_USUARIO[0]);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [demo, setDemo] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [passo, setPasso] = useState(0);
  const [analise, setAnalise] = useState<Analise | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (etapa !== "processando") return;
    setPasso(0);
    const t1 = setTimeout(() => setPasso(1), 2500);
    const t2 = setTimeout(() => setPasso(2), 8000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [etapa]);

  function escolherArquivo(f: File | undefined) {
    if (!f) return;
    setDemo(false);
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setArquivo(null);
      return setErro("Selecione um arquivo no formato PDF.");
    }
    if (f.size > LIMITES.maxBytes) {
      setArquivo(null);
      return setErro("O arquivo excede o limite de 5 MB.");
    }
    setErro(null);
    setArquivo(f);
  }

  function carregarDemo() {
    setTipo(DEMO_TIPO);
    setPapel(DEMO_PAPEL);
    setArquivo(null);
    setDemo(true);
    setErro(null);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!arquivo && !demo) return setErro("Anexe um PDF ou carregue o contrato de exemplo.");
    setErro(null);
    setEtapa("processando");
    const fd = new FormData();
    fd.set("tipoContrato", tipo);
    fd.set("papelUsuario", papel);
    if (demo) fd.set("demo", "1");
    else if (arquivo) fd.set("file", arquivo);
    try {
      const res = await fetch("/api/analisar", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Falha ao analisar o contrato.");
      setAnalise(data as Analise);
      setFiltro("todos");
      setEtapa("previa");
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao analisar o contrato.");
      setEtapa("inicio");
    }
  }

  function reiniciar() {
    setAnalise(null);
    setArquivo(null);
    setDemo(false);
    setErro(null);
    setEtapa("inicio");
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">
      <header className="no-print mb-6 flex items-center gap-2 text-slate-800">
        <ScanSearch className="h-6 w-6 text-indigo-600" />
        <span className="text-lg font-bold">Raio-X de Contratos</span>
      </header>

      {etapa === "inicio" && (
        <Inicio
          {...{ tipo, setTipo, papel, setPapel, arquivo, demo, arrastando, setArrastando, erro, inputRef }}
          onFile={escolherArquivo}
          onDemo={carregarDemo}
          onSubmit={enviar}
        />
      )}
      {etapa === "processando" && <Processando passo={passo} />}
      {etapa === "previa" && analise && (
        <Previa analise={analise} onDesbloquear={() => setEtapa("relatorio")} onNovo={reiniciar} />
      )}
      {etapa === "relatorio" && analise && (
        <Relatorio analise={analise} filtro={filtro} setFiltro={setFiltro} onNovo={reiniciar} />
      )}
    </main>
  );
}

/* ---------------- Tela inicial ---------------- */

interface InicioProps {
  tipo: string; setTipo: (v: string) => void;
  papel: string; setPapel: (v: string) => void;
  arquivo: File | null; demo: boolean;
  arrastando: boolean; setArrastando: (v: boolean) => void;
  erro: string | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFile: (f: File | undefined) => void;
  onDemo: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

function Inicio(p: InicioProps) {
  const selectCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
  return (
    <>
      <section className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
          Traduza seu contrato em segundos e <span className="text-indigo-600">evite armadilhas</span> antes de assinar
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          Envie o PDF, diga qual é o seu papel e receba um relatório em português claro, com semáforo de risco e
          sugestões prontas para negociar.
        </p>
        <ul className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
          {[
            [ShieldCheck, "100% Privado (arquivo descartado na hora)"],
            [FileText, "Até 15 páginas"],
            [Sparkles, "Linguagem sem juridiquês"],
          ].map(([Icon, txt]) => {
            const I = Icon as typeof ShieldCheck;
            return (
              <li key={txt as string} className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-slate-700">
                <I className="h-4 w-4 text-emerald-600" /> {txt as string}
              </li>
            );
          })}
        </ul>
      </section>

      <form onSubmit={p.onSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Tipo de contrato
            <select className={`${selectCls} mt-1`} value={p.tipo} onChange={(e) => p.setTipo(e.target.value)}>
              {TIPOS_CONTRATO.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Seu papel no contrato
            <select className={`${selectCls} mt-1`} value={p.papel} onChange={(e) => p.setPapel(e.target.value)}>
              {PAPEIS_USUARIO.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => p.inputRef.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && p.inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); p.setArrastando(true); }}
          onDragLeave={() => p.setArrastando(false)}
          onDrop={(e) => { e.preventDefault(); p.setArrastando(false); p.onFile(e.dataTransfer.files?.[0]); }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
            p.arrastando ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-slate-50 hover:border-indigo-400"
          }`}
        >
          <FileUp className="h-8 w-8 text-indigo-500" />
          {p.arquivo ? (
            <p className="text-sm font-semibold text-slate-800">{p.arquivo.name} <span className="font-normal text-slate-500">({(p.arquivo.size / 1024).toFixed(0)} KB)</span></p>
          ) : p.demo ? (
            <p className="text-sm font-semibold text-slate-800">Contrato de exemplo carregado (fictício)</p>
          ) : (
            <>
              <p className="text-sm font-semibold text-slate-800">Arraste o PDF aqui ou clique para escolher</p>
              <p className="text-xs text-slate-500">PDF com texto selecionável · até 5 MB · até 15 páginas</p>
            </>
          )}
          <input ref={p.inputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => p.onFile(e.target.files?.[0])} />
        </div>

        {p.erro && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {p.erro}
          </p>
        )}

        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white shadow transition hover:bg-indigo-700">
          <ScanSearch className="h-5 w-5" /> Fazer Raio-X do Contrato
        </button>
        <button type="button" onClick={p.onDemo} className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
          <FlaskConical className="h-4 w-4" /> Carregar Contrato de Exemplo (Demo)
        </button>
      </form>
    </>
  );
}

/* ---------------- Processamento ---------------- */

function Processando({ passo }: { passo: number }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm" aria-live="polite">
      <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-600" />
      <h2 className="mt-4 text-xl font-bold">Analisando seu contrato...</h2>
      <ul className="mx-auto mt-6 max-w-sm space-y-3 text-left text-sm">
        {PASSOS.map((txt, i) => (
          <li key={txt} className={`flex items-center gap-2 transition-opacity ${i > passo ? "opacity-30" : ""}`}>
            {i < passo ? <Check className="h-4 w-4 text-emerald-600" /> : i === passo ? <Loader2 className="h-4 w-4 animate-spin text-indigo-600" /> : <span className="h-4 w-4" />}
            <span className={i === passo ? "font-semibold text-slate-900" : "text-slate-600"}>{txt}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Prévia + Paywall ---------------- */

function contar(c: Clausula[]) {
  return {
    vermelho: c.filter((x) => x.nivel === "vermelho").length,
    amarelo: c.filter((x) => x.nivel === "amarelo").length,
    verde: c.filter((x) => x.nivel === "verde").length,
  };
}

function Resumo({ analise }: { analise: Analise }) {
  const r = analise.resumoExecutivo;
  const itens = [
    ["Objetivo", r.objetivo, FileText],
    ["Valor", r.valor, Sparkles],
    ["Prazo e cancelamento", r.prazoECancelamento, Clock],
  ] as const;
  return (
    <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
      <h2 className="mb-3 text-lg font-bold text-indigo-900">Resumo Executivo</h2>
      <dl className="grid gap-4 sm:grid-cols-3">
        {itens.map(([t, v, Icon]) => (
          <div key={t}>
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-700"><Icon className="h-3.5 w-3.5" /> {t}</dt>
            <dd className="mt-1 text-sm text-slate-800">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Previa({ analise, onDesbloquear, onNovo }: { analise: Analise; onDesbloquear: () => void; onNovo: () => void }) {
  const n = contar(analise.clausulas);
  const ordenadas = [...analise.clausulas].sort((a, b) => ORDEM[a.nivel] - ORDEM[b.nivel]);
  return (
    <div className="space-y-5">
      <Resumo analise={analise} />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">Placar do Semáforo</h2>
        <p className="mt-1 text-slate-700">
          Encontramos <b className="text-red-600">{n.vermelho} {n.vermelho === 1 ? "ponto de risco alto (vermelho)" : "pontos de risco alto (vermelho)"}</b>,{" "}
          <b className="text-amber-600">{n.amarelo} {n.amarelo === 1 ? "ponto de atenção (amarelo)" : "pontos de atenção (amarelo)"}</b> e{" "}
          <b className="text-emerald-600">{n.verde} {n.verde === 1 ? "cláusula padrão (verde)" : "cláusulas padrão (verde)"}</b>.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm font-semibold">
          <div className="rounded-lg bg-red-100 py-2 text-red-700">{n.vermelho} vermelho</div>
          <div className="rounded-lg bg-amber-100 py-2 text-amber-800">{n.amarelo} amarelo</div>
          <div className="rounded-lg bg-emerald-100 py-2 text-emerald-700">{n.verde} verde</div>
        </div>
      </section>

      {/* Cards bloqueados: só placeholders, o conteúdo real não é renderizado. */}
      <div className="relative">
        <div className="pointer-events-none select-none space-y-3 blur-sm" aria-hidden>
          {ordenadas.slice(0, 4).map((c, i) => (
            <div key={i} className={`rounded-xl border border-slate-200 border-l-4 bg-white p-4 ${ESTILO[c.nivel].borda}`}>
              <div className={`mb-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${ESTILO[c.nivel].badge}`}>{ESTILO[c.nivel].rotulo}</div>
              <div className="h-4 w-2/3 rounded bg-slate-300" />
              <div className="mt-3 h-3 w-full rounded bg-slate-200" />
              <div className="mt-2 h-3 w-5/6 rounded bg-slate-200" />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 flex items-center justify-center"><Lock className="h-10 w-10 text-slate-700" /></div>
      </div>

      <section className="rounded-2xl border-2 border-indigo-500 bg-white p-6 text-center shadow-md">
        <h2 className="text-xl font-bold">Desbloqueie o relatório completo</h2>
        <p className="mt-1 text-sm text-slate-600">
          Explicação de cada cláusula, trechos originais e mensagens prontas para pedir mudanças.
        </p>
        <p className="mt-3 text-3xl font-extrabold text-indigo-700">R$ 14,90 <span className="text-sm font-medium text-slate-500">via Pix, avulso</span></p>
        <button type="button" disabled className="mt-4 w-full cursor-not-allowed rounded-lg bg-indigo-300 px-4 py-3 font-semibold text-white" title="Pagamento real não incluído no MVP">
          Pagar com Pix (em breve)
        </button>
        <button type="button" onClick={onDesbloquear} className="mt-3 text-sm text-slate-500 underline underline-offset-2 hover:text-slate-800">
          Modo Demo (Pitch): Desbloquear Agora
        </button>
      </section>

      <button type="button" onClick={onNovo} className="mx-auto flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
        <RotateCcw className="h-4 w-4" /> Analisar outro contrato
      </button>
    </div>
  );
}

/* ---------------- Relatório completo ---------------- */

function Aviso() {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> <span><b>Aviso legal:</b> {AVISO}</span>
    </p>
  );
}

function Relatorio({ analise, filtro, setFiltro, onNovo }: { analise: Analise; filtro: Filtro; setFiltro: (f: Filtro) => void; onNovo: () => void }) {
  const n = contar(analise.clausulas);
  const lista = [...analise.clausulas]
    .sort((a, b) => ORDEM[a.nivel] - ORDEM[b.nivel])
    .filter((c) => filtro === "todos" || c.nivel === filtro);
  const filtros: [Filtro, string, number][] = [
    ["todos", "Todos", analise.clausulas.length],
    ["vermelho", "Risco Alto", n.vermelho],
    ["amarelo", "Atenção", n.amarelo],
    ["verde", "Padrão", n.verde],
  ];
  return (
    <div className="space-y-5">
      <h1 className="print-only text-2xl font-bold">Raio-X de Contratos — Relatório</h1>
      <Aviso />
      <Resumo analise={analise} />

      <div className="no-print flex flex-wrap items-center gap-2" role="tablist" aria-label="Filtrar por gravidade">
        {filtros.map(([k, rot, qtd]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFiltro(k)}
            aria-pressed={filtro === k}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
              filtro === k ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {rot} ({qtd})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {lista.map((c, i) => <Card key={`${c.titulo}-${i}`} c={c} />)}
        {lista.length === 0 && <p className="rounded-lg bg-white p-4 text-center text-sm text-slate-500">Nenhuma cláusula neste filtro.</p>}
      </div>

      <div className="no-print flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => window.print()} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700">
          <Printer className="h-5 w-5" /> Baixar / Imprimir Relatório (PDF)
        </button>
        <button type="button" onClick={onNovo} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 font-medium text-slate-700 hover:bg-slate-50">
          <RotateCcw className="h-4 w-4" /> Analisar outro contrato
        </button>
      </div>

      <Aviso />
    </div>
  );
}

function Card({ c }: { c: Clausula }) {
  const [aberto, setAberto] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const s = ESTILO[c.nivel];

  async function copiar() {
    if (!c.sugestaoAlteracao) return;
    try {
      await navigator.clipboard.writeText(c.sugestaoAlteracao);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = c.sugestaoAlteracao;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <article className={`clausula-card rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm ${s.borda}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.badge}`}>
          <s.Icone className="h-3.5 w-3.5" /> {s.rotulo}
        </span>
        <h3 className="font-semibold text-slate-900">{c.titulo}</h3>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{c.explicacaoSimples}</p>

      {c.trechoOriginal && (
        <div className="mt-3">
          <button type="button" onClick={() => setAberto(!aberto)} aria-expanded={aberto} className="no-print flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800">
            <ChevronDown className={`h-4 w-4 transition ${aberto ? "rotate-180" : ""}`} /> Ver trecho original do contrato
          </button>
          <blockquote className={`trecho-box mt-2 rounded-md border-l-2 border-slate-300 bg-slate-50 p-3 text-xs italic text-slate-600 ${aberto ? "block" : "hidden"}`}>
            <span className="print-only not-italic font-semibold">Trecho original: </span>“{c.trechoOriginal}”
          </blockquote>
        </div>
      )}

      {c.nivel !== "verde" && c.sugestaoAlteracao && (
        <div className={`mt-3 rounded-lg border border-slate-200 p-3 ${s.fundo}`}>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-700">O que pedir para mudar</p>
          <p className="mt-1 text-sm text-slate-800">{c.sugestaoAlteracao}</p>
          <button type="button" onClick={copiar} className="no-print mt-2 inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-300 hover:bg-slate-100">
            {copiado ? <><Check className="h-3.5 w-3.5 text-emerald-600" /> Copiado!</> : <><Copy className="h-3.5 w-3.5" /> Copiar mensagem</>}
          </button>
        </div>
      )}
    </article>
  );
}
