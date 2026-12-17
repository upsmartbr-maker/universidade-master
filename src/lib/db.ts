import { neon } from "@neondatabase/serverless";

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL não configurada. Adicione a string de conexão do Neon em .env.local e na Vercel."
    );
  }
  return neon(url);
}
