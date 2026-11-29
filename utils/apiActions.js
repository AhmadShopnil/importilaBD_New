import {
  getStoreProducts,
  getStoreCombos,
  getSlidersByLocation,
  getHomeCategories as getHomeCategoriesService,
} from "@/lib/dataService";

export async function getProducts() {
  return await getStoreProducts(20);
}

export async function getCombos() {
  return await getStoreCombos();
}

export async function getSliders(location) {
  return await getSlidersByLocation(location);
}

export async function getHomeCategories() {
  return await getHomeCategoriesService();
}
