import { ObjectId } from "mongodb"
import { clearCache } from "@/lib/cache"
import { revalidateStore } from "@/lib/revalidateStore"

const INACTIVE_STOCK_STATUSES = new Set(["cancelled", "canceled", "returned", "rto"])

/**
 * Returns true if the order status means stock should NOT be held (i.e. cancelled or returned).
 */
export function isStockReleasedStatus(status) {
  const s = String(status || "").toLowerCase().trim()
  return INACTIVE_STOCK_STATUSES.has(s)
}

/**
 * Clear all caches affected by order or stock mutations.
 */
export function clearAllOrderCaches() {
  clearCache("orders_")
  clearCache("admin_stats_")
  clearCache("daily_by_month_")
  clearCache("report_")
  revalidateStore("products")
}

/**
 * Clear caches affected by product or cost mutations.
 */
export function clearProductCaches() {
  clearCache("admin_stats_")
  clearCache("products_cost_map")
  clearCache("report_")
  clearCache("combos_")
  revalidateStore(["products", "combos"])
}

/**
 * Adjust product stock for all items in an order.
 * @param {import("mongodb").Db} db
 * @param {object} order - Order document containing items/products
 * @param {1|-1} direction - +1 to restore stock, -1 to deduct stock
 */
export async function adjustOrderStock(db, order, direction = 1) {
  if (!order || (direction !== 1 && direction !== -1)) return

  const rawItems = [
    ...(Array.isArray(order.items) ? order.items : []),
    ...(Array.isArray(order.products) ? order.products : []),
  ]

  if (rawItems.length === 0) return

  const bulkOps = []

  for (const item of rawItems) {
    const pid = item.productId || item.originalId || item._id || item.id
    if (!pid) continue

    let productObjectId
    try {
      productObjectId = new ObjectId(String(pid))
    } catch {
      continue
    }

    const qty = Math.max(1, Number(item.quantity) || 1) * direction
    const sku = item.sku && item.sku !== "N/A" ? String(item.sku).trim() : ""
    const colorName = String(item.colorName || item.color || "").trim()
    const size = String(item.size || order.productSize || "").trim()

    if (sku) {
      bulkOps.push({
        updateOne: {
          filter: { _id: productObjectId, "variants.sku": sku },
          update: { $inc: { "variants.$.stock": qty } },
        },
      })
    } else if (colorName || size) {
      const variantFilter = { _id: productObjectId }
      if (colorName) variantFilter["variants.colorName"] = colorName
      if (size) variantFilter["variants.size"] = size

      bulkOps.push({
        updateOne: {
          filter: variantFilter,
          update: { $inc: { "variants.$.stock": qty } },
        },
      })
    } else {
      bulkOps.push({
        updateOne: {
          filter: { _id: productObjectId, stock: { $exists: true } },
          update: { $inc: { stock: qty } },
        },
      })
    }
  }

  if (bulkOps.length > 0) {
    await db.collection("products").bulkWrite(bulkOps)
  }
}
