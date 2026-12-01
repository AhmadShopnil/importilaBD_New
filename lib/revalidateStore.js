import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  settings: "store-settings",
  menus: "store-menus",
  sliders: "store-sliders",
  products: "store-products",
  combos: "store-combos",
  categories: "store-categories",
};

/**
 * Invalidates Next.js Data Cache (unstable_cache tags) and Full Route Cache
 * for the storefront whenever admin data or product stock changes.
 */
export function revalidateStore(scopes = ["all"], extraPaths = []) {
  const scopeList = Array.isArray(scopes) ? scopes : [scopes];
  const isAll = scopeList.includes("all");

  try {
    if (isAll) {
      Object.values(CACHE_TAGS).forEach((tag) => {
        revalidateTag(tag, { expire: 0 });
      });
      revalidatePath("/", "layout");
    } else {
      for (const scope of scopeList) {
        const tag = CACHE_TAGS[scope];
        if (tag) {
          revalidateTag(tag, { expire: 0 });
        }
      }

      if (scopeList.includes("settings") || scopeList.includes("menus")) {
        revalidatePath("/", "layout");
      }
      if (scopeList.includes("sliders")) {
        revalidatePath("/", "page");
        revalidatePath("/combo/kids/[slug]", "page");
      }
      if (scopeList.includes("categories")) {
        revalidatePath("/", "page");
        revalidatePath("/shop", "page");
        revalidatePath("/category/[slug]", "page");
      }
      if (scopeList.includes("products")) {
        revalidatePath("/", "page");
        revalidatePath("/shop", "page");
        revalidatePath("/category/[slug]", "page");
        revalidatePath("/product/[id]", "page");
      }
      if (scopeList.includes("combos")) {
        revalidatePath("/", "page");
        revalidatePath("/combo", "page");
        revalidatePath("/combo/kids/[slug]", "page");
      }
    }

    for (const p of extraPaths) {
      if (p) revalidatePath(p, "page");
    }
  } catch (err) {
    console.error("revalidateStore error:", err);
  }
}
