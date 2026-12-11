export type Nivel = "vermelho" | "amarelo" | "verde";

export interface Clausula {
  nivel: Nivel;
  titulo: string;
  trechoOriginal: string;
  explicacaoSimples: string;
  sugestaoAlteracao: string | null;
}

export interface ResumoExecutivo {
  objetivo: string;
  valor: string;
  prazoECancelamento: string;
}

export interface Analise {
  resumoExecutivo: ResumoExecutivo;
  clausulas: Clausula[];
}

export const TIPOS_CONTRATO = [
  "Aluguel Residencial/Comercial",
  "Prestação de Serviço (PJ/MEI)",
  "Compra e Venda",
  "Academia / Assinatura / Consumo",
  "Outro",
] as const;

export const PAPEIS_USUARIO = [
  "Inquilino / Contratante",
  "Locador / Contratado (Prestador)",
  "Consumidor / Comprador",
] as const;

export const LIMITES = {
  maxBytes: 5 * 1024 * 1024,
  minChars: 200,
  maxPaginas: 15,
  maxChars: 60_000,
} as const;
