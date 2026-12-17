import { DIPLOMAS_REGISTRY, type DiplomaRecord } from "@/data/diplomas";

export interface XmlDiplomaSummary {
  wellFormed: boolean;
  hasDigitalSignature: boolean;
  rootTag: string | null;
  codigoValidacao: string | null;
  nomeDiplomado: string | null;
  nomeCurso: string | null;
  iesEmissora: string | null;
  dataEmissao: string | null;
}

export interface DiplomaValidationResult {
  ok: boolean;
  mode: "code" | "xml";
  status: "valid" | "unverified_integration" | "not_found" | "invalid_xml";
  title: string;
  message: string;
  record?: DiplomaRecord;
  xmlSummary?: XmlDiplomaSummary;
  registryReady: boolean;
}

function extractTagValue(xml: string, tagNames: string[]): string | null {
  for (const tag of tagNames) {
    const regex = new RegExp(
      `<(?:[a-zA-Z0-9_-]+:)?${tag}\\b[^>]*>([\\s\\S]*?)<\\/(?:[a-zA-Z0-9_-]+:)?${tag}>`,
      "i"
    );
    const match = xml.match(regex);
    if (match?.[1]) {
      const cleaned = match[1].replace(/<[^>]+>/g, "").trim();
      if (cleaned) return cleaned;
    }
  }
  return null;
}

/**
 * Analisa com segurança a estrutura básica de um arquivo XML sem resolver
 * entidades externas (prevenindo XXE) e extrai metadados comuns do padrão
 * de Diploma Digital (MEC) quando presentes.
 */
export function parseDiplomaXmlSafely(rawXml: string): XmlDiplomaSummary {
  // Rejeita declarações DOCTYPE/ENTITY por segurança (anti-XXE)
  const sanitized = rawXml.trim();
  if (/<!DOCTYPE|<!ENTITY/i.test(sanitized)) {
    return {
      wellFormed: false,
      hasDigitalSignature: false,
      rootTag: null,
      codigoValidacao: null,
      nomeDiplomado: null,
      nomeCurso: null,
      iesEmissora: null,
      dataEmissao: null,
    };
  }

  const withoutProlog = sanitized
    .replace(/^\uFEFF/, "")
    .replace(/<\?xml[\s\S]*?\?>/i, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  const rootMatch = withoutProlog.match(/^<([a-zA-Z0-9_:-]+)\b[^>]*>/);
  const rootTag = rootMatch?.[1] ?? null;

  let wellFormed = false;
  if (rootTag) {
    const closeTagRegex = new RegExp(`<\\/${rootTag}>\\s*$`);
    wellFormed = closeTagRegex.test(withoutProlog);
  }

  const hasDigitalSignature = /<(?:[a-zA-Z0-9_-]+:)?Signature\b/i.test(
    withoutProlog
  );

  return {
    wellFormed,
    hasDigitalSignature,
    rootTag,
    codigoValidacao: extractTagValue(withoutProlog, [
      "CodigoValidacao",
      "CodigoDiploma",
      "CodigoVerificacao",
      "id",
    ]),
    nomeDiplomado: extractTagValue(withoutProlog, [
      "Nome",
      "NomeDiplomado",
      "NomeAluno",
    ]),
    nomeCurso: extractTagValue(withoutProlog, ["NomeCurso", "Curso"]),
    iesEmissora: extractTagValue(withoutProlog, [
      "NomeIES",
      "RazaoSocial",
      "IESEmissora",
    ]),
    dataEmissao: extractTagValue(withoutProlog, [
      "DataEmissao",
      "DataConclusao",
      "dhEmi",
    ]),
  };
}

export function validateDiplomaByCode(rawCode: string): DiplomaValidationResult {
  const code = rawCode.trim();
  const registryReady = DIPLOMAS_REGISTRY.length > 0;

  if (!registryReady) {
    return {
      ok: false,
      mode: "code",
      status: "unverified_integration",
      title: "Módulo de emissão ainda não integrado",
      message: `Recebemos o código "${code}", mas a geração e o registro de diplomas digitais no painel administrativo ainda estão em implantação. Para confirmar a autenticidade agora, fale com a secretaria.`,
      registryReady: false,
    };
  }

  const found = DIPLOMAS_REGISTRY.find(
    (item) => item.codigo.toLowerCase() === code.toLowerCase()
  );

  if (!found) {
    return {
      ok: false,
      mode: "code",
      status: "not_found",
      title: "Código não localizado",
      message: `Não encontramos um diploma registrado com o código "${code}". Verifique a digitação ou confirme com nossa secretaria.`,
      registryReady: true,
    };
  }

  return {
    ok: found.status === "valido",
    mode: "code",
    status: found.status === "valido" ? "valid" : "not_found",
    title:
      found.status === "valido"
        ? "Diploma validado com sucesso"
        : "Diploma revogado ou inválido",
    message:
      found.status === "valido"
        ? "Os dados conferem com o registro institucional."
        : "Este registro consta como revogado.",
    record: found,
    registryReady: true,
  };
}

export function validateDiplomaByXml(rawXml: string): DiplomaValidationResult {
  const summary = parseDiplomaXmlSafely(rawXml);
  const registryReady = DIPLOMAS_REGISTRY.length > 0;

  if (!summary.wellFormed) {
    return {
      ok: false,
      mode: "xml",
      status: "invalid_xml",
      title: "Arquivo XML inválido",
      message:
        "Não foi possível ler a estrutura XML enviada. Verifique se o arquivo é um XML válido e sem restrições de leitura.",
      xmlSummary: summary,
      registryReady,
    };
  }

  if (registryReady && summary.codigoValidacao) {
    const found = DIPLOMAS_REGISTRY.find(
      (item) =>
        item.codigo.toLowerCase() === summary.codigoValidacao?.toLowerCase()
    );
    if (found && found.status === "valido") {
      return {
        ok: true,
        mode: "xml",
        status: "valid",
        title: "XML verificado e registrado",
        message:
          "O arquivo XML é válido e o código de validação confere com a base institucional.",
        record: found,
        xmlSummary: summary,
        registryReady: true,
      };
    }
  }

  return {
    ok: false,
    mode: "xml",
    status: "unverified_integration",
    title: "XML lido — conferência na base pendente",
    message: registryReady
      ? "O arquivo XML tem estrutura válida, mas não localizamos correspondência na base de diplomas emitidos."
      : "A leitura do arquivo XML foi concluída, porém a geração e o registro oficial de XML pelo painel administrativo ainda estão em implantação. Confirme a autenticidade com a secretaria se necessário.",
    xmlSummary: summary,
    registryReady,
  };
}
