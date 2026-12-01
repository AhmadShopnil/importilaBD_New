import { connectToDatabase } from "@/lib/mongodb";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/revalidateStore";

const DEFAULT_REVALIDATE = 300; // 5 minutes safety-net; instant purge via revalidateStore()

// Cache per-request (React cache) + across requests (unstable_cache)
const fetchStoreSettingsCached = unstable_cache(
  async () => {
    try {
      const { db } = await connectToDatabase();
      let settings = await db.collection("settings").findOne({ type: "general" });

      if (!settings) {
        settings = {
          type: "general",
          storeName: "Kids Shop",
          storeLogo: "/logo.svg",
          storeFavicon: "",
          storeDisplayMode: "logo_only",
          dashboardName: "Admin Panel",
          dashboardLogo: "/logo.svg",
          dashboardDisplayMode: "logo_only",
          currency: "BDT",
          currencySymbol: "৳",
          metaTitle: "Kids Shop - Quality Kids Clothing",
          metaDescription: "Shop for quality kids clothing with fun designs",
          freeDeliveryMinItems: 3,
          enableGTM: false,
          enableFBPixel: false,
        };
      } else {
        const normalizeUrl = (val) => (val && typeof val === "object" ? (val.secure_url || val.url || "") : val);
        if (settings._id) settings._id = settings._id.toString();
        settings.storeLogo = normalizeUrl(settings.storeLogo);
        settings.dashboardLogo = normalizeUrl(settings.dashboardLogo);
        settings.storeFavicon = normalizeUrl(settings.storeFavicon);
        for (const key of ["googleTagManagerId", "gtmId", "facebookPixelId", "googleAnalyticsId", "tiktokPixelId", "snapchatPixelId"]) {
          if (typeof settings[key] === "string") settings[key] = settings[key].trim();
        }
        if (settings.freeDeliveryMinItems === undefined) settings.freeDeliveryMinItems = 3;
        if (!settings.storeDisplayMode) settings.storeDisplayMode = "logo_only";
        if (!settings.dashboardDisplayMode) settings.dashboardDisplayMode = "logo_only";
        if (!settings.storeName) settings.storeName = "Kids Shop";
        if (!settings.storeLogo) settings.storeLogo = "/logo.svg";
      }

      return settings;
    } catch (error) {
      console.error("dataService.getStoreSettings error:", error);
      return null;
    }
  },
  ["store-settings-general"],
  { revalidate: DEFAULT_REVALIDATE, tags: [CACHE_TAGS.settings] }
);

export const getStoreSettings = cache(fetchStoreSettingsCached);

const fetchStoreMenusCached = unstable_cache(
  async () => {
    try {
      const { db } = await connectToDatabase();
      const menus = await db
        .collection("menus")
        .find({})
        .sort({ createdAt: 1 })
        .toArray();

      return menus.map((m) => ({
        ...m,
        _id: m._id.toString(),
        items: Array.isArray(m.items) ? m.items : [],
      }));
    } catch (error) {
      console.error("dataService.getStoreMenus error:", error);
      return [];
    }
  },
  ["store-menus"],
  { revalidate: DEFAULT_REVALIDATE, tags: [CACHE_TAGS.menus] }
);

export const getStoreMenus = cache(fetchStoreMenusCached);

const fetchSlidersByLocationCached = unstable_cache(
  async (location) => {
    try {
      const { db } = await connectToDatabase();
      const slider = await db.collection("sliders").findOne({
        location,
        isActive: true,
      });

      if (!slider) return [];
      return slider.slides || [];
    } catch (error) {
      console.error("dataService.getSlidersByLocation error:", error);
      return [];
    }
  },
  ["store-sliders-by-location"],
  { revalidate: DEFAULT_REVALIDATE, tags: [CACHE_TAGS.sliders] }
);

export const getSlidersByLocation = cache(fetchSlidersByLocationCached);

const fetchStoreProductsCached = unstable_cache(
  async (limit = 20) => {
    try {
      const { db } = await connectToDatabase();
      const products = await db
        .collection("products")
        .find({ isActive: { $ne: false }, isTrashed: { $ne: true } })
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();

      return products.map((p) => ({
        ...p,
        _id: p._id.toString(),
        price: Number(p.price || 0),
        offerPrice: Number(p.offerPrice || 0),
      }));
    } catch (error) {
      console.error("dataService.getStoreProducts error:", error);
      return [];
    }
  },
  ["store-products-list"],
  { revalidate: DEFAULT_REVALIDATE, tags: [CACHE_TAGS.products] }
);

export const getStoreProducts = cache(fetchStoreProductsCached);

const fetchStoreCombosCached = unstable_cache(
  async () => {
    try {
      const { db } = await connectToDatabase();
      const combos = await db
        .collection("combos")
        .find({ isActive: { $ne: false } })
        .sort({ createdAt: -1 })
        .toArray();

      return combos.map((c) => ({
        ...c,
        _id: c._id.toString(),
        price: Number(c.price || 0),
        comboPrice: Number(c.comboPrice || 0),
        regularPrice: Number(c.regularPrice || 0),
      }));
    } catch (error) {
      console.error("dataService.getStoreCombos error:", error);
      return [];
    }
  },
  ["store-combos-list"],
  { revalidate: DEFAULT_REVALIDATE, tags: [CACHE_TAGS.combos] }
);

export const getStoreCombos = cache(fetchStoreCombosCached);

const fetchComboBySlugCached = unstable_cache(
  async (slug) => {
    try {
      const { db } = await connectToDatabase();
      const combo = await db.collection("combos").findOne({
        slug,
        isActive: { $ne: false },
      });

      if (!combo) return null;
      return {
        ...combo,
        _id: combo._id.toString(),
      };
    } catch (error) {
      console.error("dataService.getComboBySlug error:", error);
      return null;
    }
  },
  ["store-combo-by-slug"],
  { revalidate: DEFAULT_REVALIDATE, tags: [CACHE_TAGS.combos] }
);

export const getComboBySlug = cache(fetchComboBySlugCached);

const fetchHomeCategoriesCached = unstable_cache(
  async () => {
    try {
      const { db } = await connectToDatabase();
      const categories = await db
        .collection("categories")
        .find({ isActive: { $ne: false }, showOnHome: true })
        .sort({ order: 1, createdAt: -1 })
        .toArray();

      return categories.map((cat) => ({
        ...cat,
        _id: cat._id.toString(),
      }));
    } catch (error) {
      console.error("dataService.getHomeCategories error:", error);
      return [];
    }
  },
  ["store-home-categories"],
  { revalidate: DEFAULT_REVALIDATE, tags: [CACHE_TAGS.categories] }
);

export const getHomeCategories = cache(fetchHomeCategoriesCached);

const fetchActiveCategoriesCached = unstable_cache(
  async () => {
    try {
      const { db } = await connectToDatabase();
      const categories = await db
        .collection("categories")
        .find({ isActive: { $ne: false } })
        .sort({ order: 1 })
        .toArray();

      return categories.map((cat) => ({
        ...cat,
        _id: cat._id.toString(),
      }));
    } catch (error) {
      console.error("dataService.getActiveCategories error:", error);
      return [];
    }
  },
  ["store-active-categories"],
  { revalidate: DEFAULT_REVALIDATE, tags: [CACHE_TAGS.categories] }
);

export const getActiveCategories = cache(fetchActiveCategoriesCached);
