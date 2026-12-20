import { isValidCpf } from "@/lib/certificate-config";

export interface PixPayloadInput {
  key: string;
  beneficiary: string;
  city?: string;
  amountCents?: number | null;
  txid?: string;
}

function emvField(id: string, value: string): string {
  const length = String(value.length).padStart(2, "0");
  return `${id}${length}${value}`;
}

/**
 * Strips accents and non-ASCII characters as required by the EMVCo BR Code spec.
 */
function sanitizeEmvText(
  value: string,
  maxLength: number,
  fallback: string
): string {
  const cleaned = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase()
    .slice(0, maxLength)
    .trim();

  return cleaned || fallback;
}

/**
 * Normalizes any official Bacen Pix key format (email, EVP, CPF, CNPJ, phone)
 * so bank apps accept the generated BR Code regardless of input punctuation.
 */
export function normalizePixKey(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (trimmed.includes("@")) {
    return trimmed.toLowerCase();
  }

  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      trimmed
    )
  ) {
    return trimmed.toLowerCase();
  }

  const digits = trimmed.replace(/\D/g, "");

  if (trimmed.startsWith("+")) {
    return `+${digits}`;
  }

  if (trimmed.includes("(") || trimmed.includes(")")) {
    if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
      return `+${digits}`;
    }
    return `+55${digits}`;
  }

  if (/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(trimmed)) {
    return digits;
  }

  if (/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(trimmed)) {
    return digits;
  }

  if (digits.length === 14) {
    return digits;
  }

  if (digits.length === 13 && digits.startsWith("55")) {
    return `+${digits}`;
  }

  if (digits.length === 11 && !isValidCpf(digits) && /^[1-9]{2}9\d{8}$/.test(digits)) {
    return `+55${digits}`;
  }

  if (digits.length === 11 && /^[0-9]+$/.test(trimmed)) {
    return digits;
  }

  return trimmed;
}

function sanitizeTxid(raw?: string): string {
  const cleaned = (raw ?? "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25);
  return cleaned || "***";
}

/**
 * Computes CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF) per Bacen BR Code spec.
 */
export function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;

  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Generates a static Pix BR Code ("Copia e Cola") payload with optional fixed
 * amount and transaction reference (txid) compatible with Brazilian bank apps.
 */
export function buildPixPayload(input: PixPayloadInput): string {
  const normalizedKey = normalizePixKey(input.key);
  if (!normalizedKey) return "";

  const merchantAccount =
    emvField("00", "br.gov.bcb.pix") + emvField("01", normalizedKey);
  const merchantName = sanitizeEmvText(
    input.beneficiary,
    25,
    "MASTER EDUCACAO"
  );
  const merchantCity = sanitizeEmvText(input.city ?? "", 15, "BRASIL");
  const additionalData = emvField("05", sanitizeTxid(input.txid));

  const amountField =
    typeof input.amountCents === "number" && input.amountCents > 0
      ? emvField("54", (input.amountCents / 100).toFixed(2))
      : "";

  const partial =
    emvField("00", "01") +
    emvField("26", merchantAccount) +
    emvField("52", "0000") +
    emvField("53", "986") +
    amountField +
    emvField("58", "BR") +
    emvField("59", merchantName) +
    emvField("60", merchantCity) +
    emvField("62", additionalData) +
    "6304";

  return partial + computeCrc16Ccitt(partial);
}
