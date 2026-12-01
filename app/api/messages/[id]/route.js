import { connectToDatabase } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import { NextResponse } from "next/server"
import { getAdminAuth } from "@/lib/auth"

const ALLOWED_STATUSES = new Set(["unread", "read", "replied"])

export async function PATCH(request, context) {
  const admin = await getAdminAuth()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { id } = await context.params
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid message ID" }, { status: 400 })
    }

    const body = await request.json()
    const update = { updatedAt: new Date() }

    if (body.status !== undefined) {
      if (!ALLOWED_STATUSES.has(body.status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 })
      }
      update.status = body.status
    }
    if (body.adminNote !== undefined) {
      update.adminNote = String(body.adminNote || "").trim()
    }

    const { db } = await connectToDatabase()
    const result = await db
      .collection("messages")
      .updateOne({ _id: new ObjectId(id) }, { $set: update })

    if (!result.matchedCount) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("PATCH /api/messages/[id] error:", error)
    return NextResponse.json({ error: "Failed to update message" }, { status: 500 })
  }
}

export async function DELETE(request, context) {
  const admin = await getAdminAuth()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { id } = await context.params
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid message ID" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const result = await db
      .collection("messages")
      .deleteOne({ _id: new ObjectId(id) })

    if (!result.deletedCount) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/messages/[id] error:", error)
    return NextResponse.json({ error: "Failed to delete message" }, { status: 500 })
  }
}
