import { DIPLOMAS_REGISTRY, type DiplomaRecord } from "@/data/diplomas";
import {
  formatDatePtBr,
  type CertificatePublicView,
} from "@/lib/certificate-config";
import { getCertificateByCode } from "@/lib/certificates-repo";
import { isDatabaseConfigured } from "@/lib/db";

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
  certificate?: CertificatePublicView;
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

function buildCertificateValidationResult(
  cert: CertificatePublicView,
  mode: "code" | "xml",
  xmlSummary?: XmlDiplomaSummary
): DiplomaValidationResult {
  const isValid = cert.status === "valido";
  return {
    ok: isValid,
    mode,
    status: isValid ? "valid" : "not_found",
    title: isValid
      ? "Certificado Válido"
      : "Certificado revogado ou inválido",
    message: isValid
      ? `Documento autêntico registrado na modalidade ${cert.segmentLabel}.`
      : "Este certificado foi revogado pela instituição.",
    certificate: cert,
    record: {
      codigo: cert.validationCode,
      aluno: cert.studentName,
      curso: cert.courseName,
      dataEmissao: formatDatePtBr(cert.issuedAt.slice(0, 10)),
      status: cert.status,
    },
    xmlSummary,
    registryReady: true,
  };
}

export async function validateDiplomaByCode(
  rawCode: string
): Promise<DiplomaValidationResult> {
  const code = rawCode.trim();
  const dbReady = isDatabaseConfigured();

  if (dbReady) {
    const dbCert = await getCertificateByCode(code);
    if (dbCert) {
      return buildCertificateValidationResult(dbCert, "code");
    }
  }

  const staticFound = DIPLOMAS_REGISTRY.find(
    (item) => item.codigo.toLowerCase() === code.toLowerCase()
  );

  if (staticFound) {
    return {
      ok: staticFound.status === "valido",
      mode: "code",
      status: staticFound.status === "valido" ? "valid" : "not_found",
      title:
        staticFound.status === "valido"
          ? "Diploma validado com sucesso"
          : "Diploma revogado ou inválido",
      message:
        staticFound.status === "valido"
          ? "Os dados conferem com o registro institucional."
          : "Este registro consta como revogado.",
      record: staticFound,
      registryReady: true,
    };
  }

  if (!dbReady && DIPLOMAS_REGISTRY.length === 0) {
    return {
      ok: false,
      mode: "code",
      status: "unverified_integration",
      title: "Base de validação indisponível",
      message: `Recebemos o código "${code}", mas a consulta à base de certificados não está configurada no ambiente atual.`,
      registryReady: false,
    };
  }

  return {
    ok: false,
    mode: "code",
    status: "not_found",
    title: "Código não localizado",
    message: `Não encontramos um certificado ou diploma registrado com o código "${code}". Verifique a digitação ou confirme com nossa secretaria.`,
    registryReady: true,
  };
}

export async function validateDiplomaByXml(
  rawXml: string
): Promise<DiplomaValidationResult> {
  const summary = parseDiplomaXmlSafely(rawXml);
  const dbReady = isDatabaseConfigured();
  const registryReady = dbReady || DIPLOMAS_REGISTRY.length > 0;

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

  if (summary.codigoValidacao) {
    if (dbReady) {
      const dbCert = await getCertificateByCode(summary.codigoValidacao);
      if (dbCert) {
        return buildCertificateValidationResult(dbCert, "xml", summary);
      }
    }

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
      ? "O arquivo XML tem estrutura válida, mas não localizamos correspondência na base de certificados/diplomas emitidos."
      : "A leitura do arquivo XML foi concluída, porém a base de validação ainda não está configurada neste ambiente.",
    xmlSummary: summary,
    registryReady,
  };
}
