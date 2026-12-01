"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import toast from "react-hot-toast"
import { ArrowLeft, Plus, Trash2, X, UploadCloud, Copy, ChevronLeft, ChevronRight } from "lucide-react"
import { BASE_URL } from "@/utils/baseUrl"
import ProductFormUI from "@/components/Dashboard/Products/ProductFormUI"

import {
  useGetProductQuery,
  useUpdateProductMutation
} from "@/lib/redux/api/productApi"

const getPreviewSrc = (img) => {
  if (!img) return ""
  if (typeof img === "string") return img
  if (typeof Blob !== "undefined" && img instanceof Blob) return URL.createObjectURL(img)
  if (typeof img === "object") return img.secure_url || img.url || ""
  return ""
}

export default function EditProductPage() {
  const { id } = useParams()
  const router = useRouter()

  const { data: productData, isLoading: fetching } = useGetProductQuery(id)
  const [updateProduct, { isLoading: loading }] = useUpdateProductMutation()
  const [categories, setCategories] = useState([])

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categories: [], // Array of category IDs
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

  /* ---------- Populates formData when productData is available ---------- */
  useEffect(() => {
    if (productData && !productData.error && productData._id) {
      setFormData({
        ...productData,
        price: productData.price !== undefined && productData.price !== null ? String(productData.price) : "",
        offerPrice: productData.offerPrice !== undefined && productData.offerPrice !== null ? String(productData.offerPrice) : "",
        featuredImage: productData.featuredImage || null,
        sizeChart: productData.sizeChart || null,
        images: Array.isArray(productData.images) ? productData.images.filter(Boolean) : [],
        categories: Array.isArray(productData.categories)
          ? productData.categories.filter(Boolean)
          : (productData.category ? [productData.category] : []),
        isFeatured: !!productData.isFeatured,
        isActive: productData.isActive !== undefined ? !!productData.isActive : true,
        designName: productData.designName || "",
        richDescription: productData.richDescription || "",
        purchasePrice: productData.purchasePrice ? String(productData.purchasePrice) : "",
        variants: (Array.isArray(productData.variants) ? productData.variants : []).map((v) => ({
          ...v,
          stock: String(v.stock ?? ""),
          sku: v.sku || "",
        })),
      })
    }
  }, [productData])

  /* ---------- Product fields ---------- */
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  /* ---------- Image fields ---------- */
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
    setFormData((prev) => ({ ...prev, images: [...prev.images, ...files] }))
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
        { colorName: "", colorHex: "#000000", size: "", stock: "", image: "" },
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
      } else {
        fd.append("featuredImageURL", formData.featuredImage)
      }

      if (formData.sizeChart instanceof File) {
        fd.append("sizeChart", formData.sizeChart)
      } else if (formData.sizeChart) {
        fd.append("sizeChartURL", formData.sizeChart)
      } else {
        fd.append("removeSizeChart", "true")
      }

      formData.images.forEach((img) => {
        if (img instanceof File) {
          fd.append("images", img)
        } else {
          fd.append("imageURLs", img)
        }
      })

      fd.append(
        "variants",
        JSON.stringify(formData.variants.map((v) => ({ ...v, stock: Number(v.stock) })))
      )

      await updateProduct({ id, body: fd }).unwrap()
      toast.success("Product updated successfully")
      router.push("/admin/products")
    } catch (error) {
      toast.error(error.data?.error || "Update failed")
    }
  }

  if (fetching) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-8 h-8 border-4 border-[#1E556E] border-t-transparent rounded-full animate-spin"></div>
    </div>
  )

  return (
    <ProductFormUI
      mode="edit"
      title={formData.name ? `Edit: ${formData.name}` : "Edit Product"}
      subtitle="Update product details, pricing, stock variants, and media"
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
