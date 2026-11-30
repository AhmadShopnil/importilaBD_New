import { connectToDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import ProductDetailsClient from "@/components/Shop/ProductDetailsClient"
import { notFound } from "next/navigation"
import { getStoreSettings } from "@/lib/dataService"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function generateMetadata({ params }) {
  const { id } = await params
  try {
    const { db } = await connectToDatabase()
    let product = null
    try {
      product = await db.collection("products").findOne({ _id: new ObjectId(id) })
    } catch {
      product = await db.collection("products").findOne({ _id: id })
    }

    if (!product || product.isTrashed) return { title: "Product Not Found" }

    return {
      title: `${product.name} | Importila Kids`,
      description: product.description || "100% skin-safe kids apparel crafted with breathable combed cotton.",
      openGraph: {
        images: [product.featuredImage],
      },
    }
  } catch {
    return { title: "Product | Importila Kids" }
  }
}

export default async function ProductPage({ params }) {
  const { id } = await params
  let product = null
  let relatedProducts = []
  const settings = await getStoreSettings()

  try {
    const { db } = await connectToDatabase()
    let rawProduct = null
    try {
      rawProduct = await db.collection("products").findOne({ _id: new ObjectId(id) })
    } catch {
      rawProduct = await db.collection("products").findOne({ _id: id })
    }

    if (rawProduct && !rawProduct.isTrashed) {
      product = JSON.parse(JSON.stringify(rawProduct))

      // Extract category tokens (supports objects { _id, name, slug } and string IDs/slugs)
      const catTokens = []
      if (Array.isArray(rawProduct.categories)) {
        for (const c of rawProduct.categories) {
          if (!c) continue
          if (typeof c === "object") {
            if (c._id) catTokens.push(String(c._id))
            if (c.slug) catTokens.push(String(c.slug))
          } else {
            catTokens.push(String(c))
          }
        }
      } else if (rawProduct.category) {
        catTokens.push(String(rawProduct.category))
      }

      const baseFilter = {
        _id: { $ne: rawProduct._id },
        isActive: { $ne: false },
        isTrashed: { $ne: true },
      }

      let rawRelated = []
      if (catTokens.length > 0) {
        rawRelated = await db.collection("products")
          .find({
            ...baseFilter,
            $or: [
              { categories: { $in: catTokens } },
              { "categories._id": { $in: catTokens } },
              { "categories.slug": { $in: catTokens } },
            ],
          })
          .sort({ createdAt: -1 })
          .limit(4)
          .toArray()
      }

      // Fallback: fill up to 4 items if fewer than 4 exist in the same category
      if (rawRelated.length < 4) {
        const excludeIds = [rawProduct._id, ...rawRelated.map((r) => r._id)]
        const more = await db.collection("products")
          .find({
            _id: { $nin: excludeIds },
            isActive: { $ne: false },
            isTrashed: { $ne: true },
          })
          .sort({ createdAt: -1 })
          .limit(4 - rawRelated.length)
          .toArray()
        rawRelated = [...rawRelated, ...more]
      }

      relatedProducts = JSON.parse(JSON.stringify(rawRelated))
    }
  } catch (err) {
    console.error("Error fetching product details:", err)
  }

  if (!product) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-slate-50/50">
      <ProductDetailsClient
        product={product}
        relatedProducts={relatedProducts}
        whatsappNumber={settings?.whatsappNumber || ""}
        freeDeliveryMinItems={settings?.freeDeliveryMinItems !== undefined ? Number(settings.freeDeliveryMinItems) : 3}
      />
    </main>
  )
}
