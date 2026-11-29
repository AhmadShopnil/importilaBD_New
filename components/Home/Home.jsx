import Combos from './ComboSection/Combos';
import HeroSection from './HeroSection/HeroSection';
import HomeCategories from './HomeCategories/HomeCategories';
import ProductsList from './ProductList/ProductList';
import { getCombos, getHomeCategories, getProducts, getSliders } from '../../utils/apiActions';

export default async function Home() {
  const [banners, categories, products, combos] = await Promise.all([
    getSliders("hero_home").then((res) => res || []),
    getHomeCategories(),
    getProducts(),
    getCombos(),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <HeroSection banners={banners} />
      <HomeCategories categories={categories} />
      <ProductsList products={products} />
      <Combos combos={combos} />
    </div>
  );
}
