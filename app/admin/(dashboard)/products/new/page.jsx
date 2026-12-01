"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import toast from "react-hot-toast"
import { ArrowLeft, Plus, Trash2, X, UploadCloud, Copy, ChevronLeft, ChevronRight } from "lucide-react"
import { BASE_URL } from "@/utils/baseUrl"
import ProductFormUI from "@/components/Dashboard/Products/ProductFormUI"

import { useCreateProductMutation } from "@/lib/redux/api/productApi"

const getPreviewSrc = (img) => {
  if (!img) return ""
  if (typeof img === "string") return img
  if (typeof Blob !== "undefined" && img instanceof Blob) return URL.createObjectURL(img)
  if (typeof img === "object") return img.secure_url || img.url || ""
  return ""
}

function NewProductContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const duplicateId = searchParams.get("duplicate")
  const [duplicatedFromName, setDuplicatedFromName] = useState("")
  const [createProduct, { isLoading: loading }] = useCreateProductMutation()
  const [categories, setCategories] = useState([])

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categories: [], // Selected category IDs
    price: "",
    offerPrice: "",
    purchasePrice: "",
    featuredImage: null,
    sizeChart: null,
    images: [],
    variants: [],
    isFeatured: false,
    isActive: true,
    designName: "",
    richDescription: "",
  })

  const [showFeaturedMediaPicker, setShowFeaturedMediaPicker] = useState(false)
  const [showSizeChartMediaPicker, setShowSizeChartMediaPicker] = useState(false)
  const [showGalleryMediaPicker, setShowGalleryMediaPicker] = useState(false)
  const [variantImagePicker, setVariantImagePicker] = useState({ open: false, index: null })
  const [selectedVariantIndexes, setSelectedVariantIndexes] = useState([])
  const [showBulkImagePicker, setShowBulkImagePicker] = useState(false)

  /* ---------- Fetch Categories ---------- */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/categories/flat`)
        const data = await res.json()
        setCategories(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error("Failed to fetch categories:", error)
      }
    }
    fetchCategories()
  }, [])

  /* ---------- Pre-fill from Duplicated Product ---------- */
  useEffect(() => {
    if (!duplicateId) return
    const loadSourceProduct = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/products/${duplicateId}`)
        const src = await res.json()
        if (!res.ok || !src || src.error || !src._id) {
          toast.error("Failed to load source product for duplication")
          return
        }
        setDuplicatedFromName(src.name || "Product")
        const suffix = `COPY-${Date.now().toString().slice(-4)}`
        setFormData({
          name: `${src.name || "Product"} (Copy)`,
          description: src.description || "",
          categories: Array.isArray(src.categories)
            ? src.categories.filter(Boolean)
            : (src.category ? [src.category] : []),
          price: src.price !== undefined && src.price !== null ? String(src.price) : "",
          offerPrice: src.offerPrice !== undefined && src.offerPrice !== null ? String(src.offerPrice) : "",
          purchasePrice: src.purchasePrice ? String(src.purchasePrice) : "",
          featuredImage: src.featuredImage || null,
          sizeChart: src.sizeChart || null,
          images: Array.isArray(src.images) ? src.images.filter(Boolean) : [],
          variants: (Array.isArray(src.variants) ? src.variants : []).map((v) => ({
            ...v,
            stock: String(v.stock ?? ""),
            sku: "", // Clear SKU so fresh unique SKUs are generated on save
          })),
          isFeatured: Boolean(src.isFeatured),
          isActive: src.isActive !== undefined ? Boolean(src.isActive) : true,
          designName: src.designName ? `${src.designName}-${suffix}` : suffix,
          richDescription: src.richDescription || "",
        })
        toast.success(`Loaded "${src.name}" as template`)
      } catch (error) {
        console.error("Failed to duplicate product:", error)
        toast.error("Could not load product template")
      }
    }
    loadSourceProduct()
  }, [duplicateId])

  /* ---------- Product fields ---------- */
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  /* ---------- Images ---------- */
  const handleFeaturedImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFormData((prev) => ({ ...prev, featuredImage: file }))
  }

  const handleSizeChart = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFormData((prev) => ({ ...prev, sizeChart: file }))
  }

  const handleExtraImages = (e) => {
    const files = Array.from(e.target.files)
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...files],
    }))
  }

  const removeExtraImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const [draggedImageIndex, setDraggedImageIndex] = useState(null)

  const moveExtraImage = (index, direction) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= formData.images.length) return
    setFormData((prev) => {
      const next = [...prev.images]
      const [moved] = next.splice(index, 1)
      next.splice(targetIndex, 0, moved)
      return { ...prev, images: next }
    })
  }

  const handleImageDrop = (dropIndex) => {
    if (draggedImageIndex === null || draggedImageIndex === dropIndex) return
    setFormData((prev) => {
      const next = [...prev.images]
      const [moved] = next.splice(draggedImageIndex, 1)
      next.splice(dropIndex, 0, moved)
      return { ...prev, images: next }
    })
    setDraggedImageIndex(null)
  }

  /* ---------- Variants ---------- */
  const addVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          colorName: "",
          colorHex: "#000000",
          size: "",
          stock: "",
          sku: "",
          image: "",
        },
      ],
    }))
  }

  const updateVariant = (index, field, value) => {
    const updated = [...formData.variants]
    updated[index][field] = value

    setFormData({ ...formData, variants: updated })
  }

  const removeVariant = (index) => {
    setFormData({
      ...formData,
      variants: formData.variants.filter((_, i) => i !== index),
    })
  }

  const duplicateVariant = (index) => {
    const variantToCopy = formData.variants[index]
    const newVariant = { ...variantToCopy, sku: "" }

    const updatedVariants = [...formData.variants]
    updatedVariants.splice(index + 1, 0, newVariant)

    setFormData({ ...formData, variants: updatedVariants })
    toast.success("Variant duplicated")
  }

  const toggleVariantSelection = (index) => {
    setSelectedVariantIndexes(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    )
  }

  const selectAllVariants = () => {
    if (selectedVariantIndexes.length === formData.variants.length) {
      setSelectedVariantIndexes([])
    } else {
      setSelectedVariantIndexes(formData.variants.map((_, i) => i))
    }
  }

  const applyBulkImage = (url) => {
    const updated = [...formData.variants]
    selectedVariantIndexes.forEach(index => {
      updated[index].image = url
    })
    setFormData({ ...formData, variants: updated })
    setShowBulkImagePicker(false)
    setSelectedVariantIndexes([])
    toast.success(`Image applied to ${selectedVariantIndexes.length} variants`)
  }

  /* ---------- Submit ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || formData.categories.length === 0 || !formData.featuredImage) {
      toast.error("Please fill all required product fields")
      return
    }

    if (!formData.price || isNaN(formData.price)) {
      toast.error("Price must be a valid number")
      return
    }

    if (!formData.variants.length) {
      toast.error("Please add at least one variant")
      return
    }

    const seenCombos = new Set()
    for (const v of formData.variants) {
      if (!v.colorName || !v.size || v.stock === "" || v.stock === null || v.stock === undefined) {
        toast.error("All variant fields are required")
        return
      }
      if (isNaN(v.stock)) {
        toast.error("Stock must be a number")
        return
      }
      const combo = `${v.colorName.trim().toUpperCase()}|${v.size.trim().toUpperCase()}`
      if (seenCombos.has(combo)) {
        toast.error(`Duplicate variant combination: ${v.colorName} / ${v.size}`)
        return
      }
      seenCombos.add(combo)
    }

    try {
      const fd = new FormData()

      fd.append("name", formData.name)
      fd.append("description", formData.description)
      fd.append("categories", JSON.stringify(formData.categories))
      fd.append("price", formData.price)
      fd.append("offerPrice", formData.offerPrice)
      fd.append("purchasePrice", formData.purchasePrice)
      fd.append("isFeatured", formData.isFeatured)
      fd.append("isActive", formData.isActive)
      fd.append("designName", formData.designName)
      fd.append("richDescription", formData.richDescription)
      if (formData.featuredImage instanceof File) {
        fd.append("featuredImage", formData.featuredImage)
      } else if (typeof formData.featuredImage === "string") {
        fd.append("featuredImageURL", formData.featuredImage)
      }

      if (formData.sizeChart instanceof File) {
        fd.append("sizeChart", formData.sizeChart)
      } else if (formData.sizeChart) {
        fd.append("sizeChartURL", formData.sizeChart)
      }

      formData.images.forEach((img) => {
        if (img instanceof File) {
          fd.append("images", img)
        } else if (typeof img === "string") {
          fd.append("imageURLs", img)
        }
      })

      fd.append("variants", JSON.stringify(
        formData.variants.map((v) => ({
          ...v,
          stock: Number(v.stock),
        }))
      ))

      await createProduct(fd).unwrap()
      toast.success("Product created successfully")
      router.push("/admin/products")
    } catch (err) {
      toast.error(err.data?.error || "Failed to create product")
    }
  }

  return (
    <ProductFormUI
      mode="create"
      title={duplicatedFromName ? "Duplicate Product" : "Add New Product"}
      subtitle={
        duplicatedFromName
          ? `Creating a copy based on "${duplicatedFromName}"`
          : "Create a new product listing with variants, pricing, and media"
      }
      duplicatedFromName={duplicatedFromName}
      formData={formData}
      setFormData={setFormData}
      categories={categories}
      loading={loading}
      getPreviewSrc={getPreviewSrc}
      handleChange={handleChange}
      handleSubmit={handleSubmit}
      handleFeaturedImage={handleFeaturedImage}
      handleSizeChart={handleSizeChart}
      handleExtraImages={handleExtraImages}
      removeExtraImage={removeExtraImage}
      draggedImageIndex={draggedImageIndex}
      setDraggedImageIndex={setDraggedImageIndex}
      moveExtraImage={moveExtraImage}
      handleImageDrop={handleImageDrop}
      showFeaturedMediaPicker={showFeaturedMediaPicker}
      setShowFeaturedMediaPicker={setShowFeaturedMediaPicker}
      showSizeChartMediaPicker={showSizeChartMediaPicker}
      setShowSizeChartMediaPicker={setShowSizeChartMediaPicker}
      showGalleryMediaPicker={showGalleryMediaPicker}
      setShowGalleryMediaPicker={setShowGalleryMediaPicker}
      variantImagePicker={variantImagePicker}
      setVariantImagePicker={setVariantImagePicker}
      showBulkImagePicker={showBulkImagePicker}
      setShowBulkImagePicker={setShowBulkImagePicker}
      selectedVariantIndexes={selectedVariantIndexes}
      toggleVariantSelection={toggleVariantSelection}
      selectAllVariants={selectAllVariants}
      applyBulkImage={applyBulkImage}
      addVariant={addVariant}
      updateVariant={updateVariant}
      duplicateVariant={duplicateVariant}
      removeVariant={removeVariant}
    />
  )
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-gray-500">Loading product form...</div>}>
      <NewProductContent />
    </Suspense>
  )
}
