import { connectToDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import { NextResponse } from "next/server"
import { getAdminAuth } from "@/lib/auth"
import { adjustOrderStock, clearAllOrderCaches, isStockReleasedStatus } from "@/lib/orderStock"

export async function GET(request, context) {
  const admin = await getAdminAuth()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { id } = await context.params
    if (!id) return NextResponse.json({ error: "Missing order ID" }, { status: 400 })

    const { db } = await connectToDatabase()
    const order = await db.collection("orders").findOne({ _id: new ObjectId(id) })

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error("GET /api/orders/[id] error:", error)
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 })
  }
}

export async function PUT(request, context) {
  const admin = await getAdminAuth()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {

    const { id } = await context.params

    if (!id) return NextResponse.json({ error: "Missing order ID" }, { status: 400 })

    const body = await request.json()
    const { db } = await connectToDatabase()

    const existingOrder = await db.collection("orders").findOne({ _id: new ObjectId(id) })
    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // Only allow updating specific fields
    const allowedFields = ["status", "paymentStatus", "address", "productSize", "items", "products"]
    const updateData = {}
    for (const key of allowedFields) {
      if (body[key] !== undefined) updateData[key] = body[key]
    }

    updateData.updatedAt = new Date()

    const result = await db.collection("orders").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // Restore or re-deduct stock if status crossed between active and cancelled/returned
    if (body.status !== undefined) {
      const wasReleased = isStockReleasedStatus(existingOrder.status)
      const isNowReleased = isStockReleasedStatus(body.status)

      if (!wasReleased && isNowReleased) {
        await adjustOrderStock(db, existingOrder, +1)
      } else if (wasReleased && !isNowReleased) {
        await adjustOrderStock(db, existingOrder, -1)
      }
    }

    clearAllOrderCaches()

    return NextResponse.json({ message: "Order updated successfully" })
  } catch (error) {
    console.error("PUT /api/orders/[id] error:", error)
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
  }
}

export async function DELETE(request, context) {
  const admin = await getAdminAuth()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { id } = await context.params
    if (!id) return NextResponse.json({ error: "Missing order ID" }, { status: 400 })

    const { db } = await connectToDatabase()
    const existingOrder = await db.collection("orders").findOne({ _id: new ObjectId(id) })

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    const result = await db.collection("orders").deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // Restore stock if the deleted order was holding stock
    if (!isStockReleasedStatus(existingOrder.status)) {
      await adjustOrderStock(db, existingOrder, +1)
    }

    clearAllOrderCaches()

    return NextResponse.json({ message: "Order deleted successfully" })
  } catch (error) {
    console.error("DELETE /api/orders/[id] error:", error)
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 })
  }
}
