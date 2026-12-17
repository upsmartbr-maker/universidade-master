import { revalidatePath, revalidateTag } from "next/cache";

export function invalidateCatalogCache() {
  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/cursos/[categoria]", "page");
  revalidatePath("/cursos/[categoria]/[curso]", "page");
  revalidatePath("/sitemap.xml");
}

export function invalidateSiteSettingsCache() {
  revalidateTag("site-settings", { expire: 0 });
  revalidatePath("/", "layout");
}
