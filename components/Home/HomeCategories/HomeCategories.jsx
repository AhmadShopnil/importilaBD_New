import Link from "next/link";
import Container from "@/components/Container";
import { LayoutGrid, ArrowRight } from "lucide-react";
import { optimizeCloudinaryUrl } from "@/utils/optimizeImage";

const HomeCategories = ({ categories = [] }) => {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="py-3.5 md:py-10 bg-gray-50/70 border-b border-gray-100">
      <Container>
        <div className="flex items-center justify-between mb-3 md:mb-6">
          <div>
            <h2 className="text-lg sm:text-2xl md:text-3xl font-bold text-[#1C546D]">
              Shop by Category
            </h2>
            <p className="hidden sm:block text-sm md:text-base text-gray-500 mt-0.5">
              Explore our curated collections for your little ones
            </p>
          </div>

          <Link
            href="/shop"
            className="text-xs sm:text-sm md:text-base font-medium text-[#1C546D] hover:underline flex items-center gap-1 transition-colors shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>
        </div>

        <div className="flex sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/category/${cat.slug}`}
              className="group shrink-0 w-[84px] sm:w-auto bg-white rounded-xl border border-gray-200/80 p-2 sm:p-4 flex flex-col items-center text-center shadow-xs hover:shadow-md hover:border-[#1C546D]/40 sm:hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="w-11 h-11 sm:w-20 sm:h-20 rounded-full bg-[#1C546D]/8 border border-[#1C546D]/15 flex items-center justify-center overflow-hidden mb-1.5 sm:mb-3 group-hover:scale-105 group-hover:bg-[#1C546D]/12 transition-all duration-200">
                {cat.image ? (
                  <img
                    src={optimizeCloudinaryUrl(cat.image, 240)}
                    alt={cat.name}
                    width={80}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <LayoutGrid className="w-5 h-5 sm:w-8 sm:h-8 text-[#1C546D]" />
                )}
              </div>

              <h3 className="text-[11px] sm:text-base font-semibold text-gray-800 group-hover:text-[#1C546D] transition-colors line-clamp-1 leading-tight">
                {cat.name}
              </h3>

              {cat.description && (
                <p className="hidden sm:block text-xs text-gray-500 mt-1 line-clamp-1">
                  {cat.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default HomeCategories;
