// ============================================================
// src/data/diplomas.ts
// Registro de diplomas digitais emitidos.
// TODO: Integrar com a geração de XML e cadastro de diplomas
// no painel /admin ou banco de dados quando o módulo for criado.
// ============================================================

export interface DiplomaRecord {
  codigo: string;
  aluno: string;
  curso: string;
  dataEmissao: string;
  status: "valido" | "revogado";
  xmlHash?: string;
}

// TODO: Preencher dinamicamente a partir da geração de XML no /admin
export const DIPLOMAS_REGISTRY: DiplomaRecord[] = [];
