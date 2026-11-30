"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import toast from "react-hot-toast"
import { ArrowLeft, Plus, Trash2, X, UploadCloud, Copy, ChevronLeft, ChevronRight } from "lucide-react"
import { BASE_URL } from "@/utils/baseUrl"
import CategoryMultiSelect from "@/components/Dashboard/Products/CategoryMultiSelect"
import RichTextEditor from "@/components/RichTextEditor"
import MediaPicker from "@/components/Dashboard/MediaManager/MediaPicker"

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
    <div className="w-full">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      <div className="bg-white border rounded-2xl shadow-sm p-6 md:p-8">
        <h1 className="text-2xl font-semibold mb-4">
          {duplicatedFromName ? "Duplicate Product" : "Add New Product"}
        </h1>

        {duplicatedFromName && (
          <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
            <strong>Duplicating from "{duplicatedFromName}":</strong> Product Name and Design Name have been given unique suffixes, and variant SKUs will be freshly generated on save so there is no conflict.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Product Info */}
          <section>
            <h2 className="text-lg font-semibold mb-4">
              Product Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="form-label">Product Name *</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Product Name"
                />
              </div>

              <div>
                <label className="form-label">Design Name</label>
                <input
                  name="designName"
                  value={formData.designName}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="E.g. DT-123"
                />
              </div>

              <div className="md:col-span-2">
                <CategoryMultiSelect
                  selectedIds={formData.categories}
                  categories={categories}
                  onChange={(ids) => setFormData(prev => ({ ...prev, categories: ids }))}
                />
              </div>

              <div className="flex flex-wrap gap-6 mt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isFeatured"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                    className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <label htmlFor="isFeatured" className="text-sm font-medium cursor-pointer">
                    Featured Product
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium cursor-pointer">
                    Active (Product visible to customers)
                  </label>
                </div>
              </div>

              <div>
                <label className="form-label">Price *</label>
                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Offer Price </label>
                <input
                  type="text"
                  name="offerPrice"
                  value={formData?.offerPrice}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Purchase Price</label>
                <input
                  type="text"
                  name="purchasePrice"
                  value={formData?.purchasePrice}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Buying price"
                />
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <label className="text-sm font-semibold text-foreground flex justify-between items-center">
                <span>Detailed Description (Rich Content)</span>
                <span className="text-[10px] text-primary bg-primary/5 px-2 py-1 rounded">Visual Editor</span>
              </label>
              <RichTextEditor
                value={formData.richDescription}
                onChange={(content) => setFormData(prev => ({ ...prev, richDescription: content }))}
                placeholder="Write detailed product information, specifications, etc..."
              />
            </div>

            <div className="mt-5">
              <label className="form-label">Short Description (optional)</label>
              <textarea
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-textarea"
              />
            </div>

            {/* Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              {/* Featured Image */}
              <div className="space-y-4">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  Featured Image <span className="text-red-500">*</span>
                </label>
                <div className="relative group">
                  {formData.featuredImage ? (
                    <div className="relative border border-border rounded-2xl overflow-hidden group h-64 bg-gray-50 flex items-center justify-center shadow-sm">
                      <img
                        src={getPreviewSrc(formData.featuredImage)}
                        alt="Featured"
                        className="max-h-full max-w-full object-contain"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-3 backdrop-blur-[2px]">
                        <button
                          type="button"
                          onClick={() => setShowFeaturedMediaPicker(true)}
                          className="bg-white text-gray-900 px-5 py-2.5 rounded-xl text-sm font-bold shadow-xl hover:scale-105 transition-transform"
                        >
                          Choose from Library
                        </button>
                        <div className="relative">
                          <button
                            type="button"
                            className="flex items-center gap-2 bg-white text-gray-900 px-5 py-2.5 rounded-xl text-sm font-bold shadow-xl hover:scale-105 transition-transform"
                          >
                            <UploadCloud size={18} />
                            Upload New
                          </button>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFeaturedImage}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, featuredImage: null }))}
                          className="text-white text-xs font-semibold hover:text-red-400 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-border hover:border-primary rounded-2xl p-8 transition-all bg-muted/20">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <UploadCloud size={32} />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-foreground mb-3">Upload Featured Image</p>
                          <div className="flex gap-3 justify-center">
                            <label className="cursor-pointer bg-[#1E556E] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                              Upload New
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleFeaturedImage}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowFeaturedMediaPicker(true)}
                              className="bg-white border-2 border-[#1E556E] text-[#1E556E] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#1E556E] hover:text-white transition-all"
                            >
                              Choose from Library
                            </button>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">PNG, JPG or WebP (max. 5MB)</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Extra Images */}
              <div className="space-y-4">
                <label className="text-sm font-semibold text-foreground">Extra Images (Gallery)</label>
                <div className="grid grid-cols-1 gap-4">
                  <div className="border-2 border-dashed border-border hover:border-primary rounded-2xl p-6 transition-all bg-muted/20">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <Plus size={24} />
                      </div>
                      <p className="text-xs font-bold text-foreground">Add Gallery Images</p>
                      <div className="flex gap-2">
                        <label className="cursor-pointer bg-[#1E556E] text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity">
                          Upload New
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleExtraImages}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowGalleryMediaPicker(true)}
                          className="bg-white border-2 border-[#1E556E] text-[#1E556E] px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#1E556E] hover:text-white transition-all"
                        >
                          Choose from Library
                        </button>
                      </div>
                    </div>
                  </div>

                  {formData.images.length > 0 && (
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                      {formData.images.map((img, i) => (
                        <div
                          key={i}
                          draggable
                          onDragStart={() => setDraggedImageIndex(i)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => handleImageDrop(i)}
                          onDragEnd={() => setDraggedImageIndex(null)}
                          className={`relative group aspect-square cursor-move ${draggedImageIndex === i ? "opacity-50" : ""}`}
                        >
                          <img
                            src={getPreviewSrc(img)}
                            className="w-full h-full rounded-xl border border-border object-cover shadow-sm transition-transform group-hover:scale-[1.02]"
                          />
                          <span className="absolute top-1.5 left-1.5 bg-black/65 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            #{i + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeExtraImage(i)}
                            className="absolute -top-2 -right-2 bg-white rounded-full p-1.5 text-red-500 shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 border border-red-50 cursor-pointer"
                            title="Remove image"
                          >
                            <Trash2 size={14} />
                          </button>
                          {formData.images.length > 1 && (
                            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 rounded-full px-1.5 py-0.5">
                              <button
                                type="button"
                                disabled={i === 0}
                                onClick={() => moveExtraImage(i, -1)}
                                className="p-0.5 text-white hover:text-sky-300 disabled:opacity-30 cursor-pointer"
                                title="Move earlier"
                              >
                                <ChevronLeft size={14} />
                              </button>
                              <button
                                type="button"
                                disabled={i === formData.images.length - 1}
                                onClick={() => moveExtraImage(i, 1)}
                                className="p-0.5 text-white hover:text-sky-300 disabled:opacity-30 cursor-pointer"
                                title="Move later"
                              >
                                <ChevronRight size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Size Chart Image */}
              <div className="space-y-4">
                <label className="text-sm font-semibold text-foreground flex items-center justify-between">
                  <span>Size Chart (Optional)</span>
                  <span className="text-xs text-muted-foreground font-normal">Measurement guide image</span>
                </label>
                <div className="relative group">
                  {formData.sizeChart ? (
                    <div className="relative border border-border rounded-2xl overflow-hidden group h-64 bg-gray-50 flex items-center justify-center shadow-sm">
                      <img
                        src={getPreviewSrc(formData.sizeChart)}
                        alt="Size Chart"
                        className="max-h-full max-w-full object-contain"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-3 backdrop-blur-[2px]">
                        <button
                          type="button"
                          onClick={() => setShowSizeChartMediaPicker(true)}
                          className="bg-white text-gray-900 px-5 py-2.5 rounded-xl text-sm font-bold shadow-xl hover:scale-105 transition-transform"
                        >
                          Choose from Library
                        </button>
                        <div className="relative">
                          <button
                            type="button"
                            className="flex items-center gap-2 bg-white text-gray-900 px-5 py-2.5 rounded-xl text-sm font-bold shadow-xl hover:scale-105 transition-transform"
                          >
                            <UploadCloud size={18} />
                            Upload New
                          </button>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleSizeChart}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, sizeChart: null }))}
                          className="text-white text-xs font-semibold hover:text-red-400 transition-colors"
                        >
                          Remove Size Chart
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-border hover:border-primary rounded-2xl p-8 transition-all bg-muted/20">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <UploadCloud size={32} />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-semibold text-foreground mb-1">
                            Upload Size Chart image or choose from library
                          </p>
                          <p className="text-xs text-muted-foreground mb-4">
                            Helps customers select the right size on the product page
                          </p>
                          <div className="flex items-center justify-center gap-3">
                            <label className="bg-[#1E556E] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 cursor-pointer transition-all">
                              Upload New
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleSizeChart}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowSizeChartMediaPicker(true)}
                              className="bg-white border-2 border-[#1E556E] text-[#1E556E] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#1E556E] hover:text-white transition-all"
                            >
                              Choose from Library
                            </button>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">PNG, JPG or WebP (max. 5MB)</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Variants (UNCHANGED) */}
          <section>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
              <div className="flex items-center gap-4">
                <h2 className="text-lg font-semibold">Variants & Stock</h2>
                {formData.variants.length > 0 && (
                  <button
                    type="button"
                    onClick={selectAllVariants}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    {selectedVariantIndexes.length === formData.variants.length ? "Deselect All" : "Select All"}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {selectedVariantIndexes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowBulkImagePicker(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-xs font-bold hover:bg-primary/20 transition-colors"
                  >
                    <UploadCloud size={14} />
                    Set Image for Selected ({selectedVariantIndexes.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={addVariant}
                  className="inline-flex items-center gap-1 text-sm md:text-base text-[#1E556E] font-bold"
                >
                  <Plus className="w-4 h-4" />
                  Add Variant
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {formData.variants.map((variant, index) => (
                <div
                  key={index}
                  className={`relative border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4 items-end transition-colors ${selectedVariantIndexes.includes(index) ? 'bg-primary/5 border-primary/30' : 'bg-gray-50'}`}
                >
                  {/* Selection Checkbox */}
                  <div className="absolute top-4 left-4 z-10">
                    <input
                      type="checkbox"
                      checked={selectedVariantIndexes.includes(index)}
                      onChange={() => toggleVariantSelection(index)}
                      className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg h-[80px] w-[80px] mx-auto relative group overflow-hidden bg-white">
                    {variant.image ? (
                      <>
                        <img src={variant.image} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => updateVariant(index, "image", "")}
                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setVariantImagePicker({ open: true, index })}
                        className="flex flex-col items-center text-gray-400 hover:text-primary transition-colors"
                      >
                        <Plus size={20} />
                        <span className="text-[10px] font-bold">Image</span>
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="form-label">Color Name *</label>
                    <input
                      value={variant.colorName}
                      onChange={(e) =>
                        updateVariant(index, "colorName", e.target.value)
                      }
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Color *</label>
                    <input
                      type="color"
                      value={variant.colorHex}
                      onChange={(e) =>
                        updateVariant(index, "colorHex", e.target.value)
                      }
                      className="h-11 w-full rounded-lg border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="form-label">Size *</label>
                    <input
                      value={variant.size}
                      onChange={(e) =>
                        updateVariant(index, "size", e.target.value)
                      }
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Stock *</label>
                    <input
                      type="text"
                      value={variant.stock}
                      onChange={(e) =>
                        updateVariant(index, "stock", e.target.value)
                      }
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">SKU</label>
                    <input
                      value={variant.sku || ""}
                      placeholder="Auto-generated"
                      disabled
                      className="form-input bg-gray-100 cursor-not-allowed"
                    />
                  </div>

                  <div className="flex justify-end items-center gap-4">
                    <button
                      type="button"
                      onClick={() => duplicateVariant(index)}
                      className="text-[#1E556E] hover:scale-110 transition-transform"
                      title="Duplicate Variant"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="text-red-500 hover:scale-110 transition-transform"
                      title="Remove Variant"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-[#1E556E] text-white font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Product"}
          </button>
        </form>

        {/* Media Pickers */}
        <MediaPicker
          isOpen={showFeaturedMediaPicker}
          onClose={() => setShowFeaturedMediaPicker(false)}
          onSelect={(url) => {
            setFormData(prev => ({ ...prev, featuredImage: url }))
            setShowFeaturedMediaPicker(false)
          }}
          folder="products"
          multiple={false}
        />

        <MediaPicker
          isOpen={showSizeChartMediaPicker}
          onClose={() => setShowSizeChartMediaPicker(false)}
          onSelect={(url) => {
            setFormData(prev => ({ ...prev, sizeChart: url }))
            setShowSizeChartMediaPicker(false)
          }}
          folder="products"
          multiple={false}
        />

        <MediaPicker
          isOpen={showGalleryMediaPicker}
          onClose={() => setShowGalleryMediaPicker(false)}
          onSelect={(urls) => {
            setFormData(prev => ({
              ...prev,
              images: [...prev.images, ...urls]
            }))
            setShowGalleryMediaPicker(false)
          }}
          folder="products"
          multiple={true}
        />

        <MediaPicker
          isOpen={variantImagePicker.open}
          onClose={() => setVariantImagePicker({ open: false, index: null })}
          onSelect={(url) => {
            updateVariant(variantImagePicker.index, "image", url)
            setVariantImagePicker({ open: false, index: null })
          }}
          folder="products"
          multiple={false}
        />

        <MediaPicker
          isOpen={showBulkImagePicker}
          onClose={() => setShowBulkImagePicker(false)}
          onSelect={applyBulkImage}
          folder="products"
          multiple={false}
        />
      </div>
    </div>
  )
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-gray-500">Loading product form...</div>}>
      <NewProductContent />
    </Suspense>
  )
}
