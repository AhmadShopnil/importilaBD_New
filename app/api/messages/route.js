import { connectToDatabase } from "@/lib/mongodb"
import { NextResponse } from "next/server"
import { getAdminAuth } from "@/lib/auth"

export async function GET(request) {
  const admin = await getAdminAuth()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") || "all"
    const search = (searchParams.get("search") || "").trim()

    const { db } = await connectToDatabase()
    const col = db.collection("messages")

    const query = {}
    if (status && status !== "all") {
      query.status = status
    }
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
      query.$or = [
        { name: regex },
        { phone: regex },
        { email: regex },
        { subject: regex },
        { message: regex },
      ]
    }

    const [messages, total, unread, read, replied] = await Promise.all([
      col.find(query).sort({ createdAt: -1 }).toArray(),
      col.countDocuments({}),
      col.countDocuments({ status: "unread" }),
      col.countDocuments({ status: "read" }),
      col.countDocuments({ status: "replied" }),
    ])

    return NextResponse.json({
      messages: messages.map((m) => ({ ...m, _id: m._id.toString() })),
      counts: { total, unread, read, replied },
    })
  } catch (error) {
    console.error("GET /api/messages error:", error)
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const name = String(body.name || "").trim()
    const phone = String(body.phone || "").trim()
    const email = String(body.email || "").trim()
    const subject = String(body.subject || "").trim()
    const message = String(body.message || "").trim()

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }
    if (!phone && !email) {
      return NextResponse.json(
        { error: "Please provide a phone number or email address" },
        { status: 400 }
      )
    }
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const doc = {
      name,
      phone,
      email,
      subject: subject || "General Inquiry",
      message,
      status: "unread",
      adminNote: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("messages").insertOne(doc)
    return NextResponse.json(
      { success: true, _id: result.insertedId.toString() },
      { status: 201 }
    )
  } catch (error) {
    console.error("POST /api/messages error:", error)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}
