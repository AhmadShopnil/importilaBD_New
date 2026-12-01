import { connectToDatabase } from "@/lib/mongodb"
import { NextResponse } from "next/server"
import { getAdminAuth } from "@/lib/auth"
import { ObjectId } from "mongodb"
import { clearCache } from "@/lib/cache"
import { revalidateStore } from "@/lib/revalidateStore"

export async function POST(request, context) {
  const admin = await getAdminAuth()
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { id } = await context.params
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid slider ID" }, { status: 400 })
    }

    const targetId = new ObjectId(id)
    const { db } = await connectToDatabase()

    const targetSlider = await db.collection("sliders").findOne({ _id: targetId })
    if (!targetSlider) {
      return NextResponse.json({ error: "Slider not found" }, { status: 404 })
    }

    // Move any other slider currently occupying "hero_home" to a unique archived location
    const currentHomeSliders = await db
      .collection("sliders")
      .find({ location: "hero_home", _id: { $ne: targetId } })
      .toArray()

    for (const prev of currentHomeSliders) {
      const fallbackLoc = `archived_${prev._id.toString().slice(-6)}`
      await db.collection("sliders").updateOne(
        { _id: prev._id },
        { $set: { location: fallbackLoc, updatedAt: new Date() } }
      )
    }

    // Set target slider as active hero_home
    await db.collection("sliders").updateOne(
      { _id: targetId },
      { $set: { location: "hero_home", isActive: true, updatedAt: new Date() } }
    )

    clearCache("sliders_")
    revalidateStore("sliders")

    const updatedSliders = await db
      .collection("sliders")
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({
      success: true,
      message: `"${targetSlider.name}" is now active on Home Page`,
      sliders: updatedSliders,
    })
  } catch (error) {
    console.error("POST /api/sliders/[id]/set-home error:", error)
    return NextResponse.json({ error: "Failed to switch home slider" }, { status: 500 })
  }
}
