"use client"

import Link from "next/link"
import {
  ArrowLeft,
  Plus,
  Trash2,
  UploadCloud,
  Copy,
  ChevronLeft,
  ChevronRight,
  Package,
  Image as ImageIcon,
  Ruler,
  Tag,
  Layers,
  Sparkles,
  CheckCircle2,
  EyeOff,
  Save,
  Loader2,
  FolderTree,
} from "lucide-react"
import CategoryMultiSelect from "@/components/Dashboard/Products/CategoryMultiSelect"
import RichTextEditor from "@/components/RichTextEditor"
import MediaPicker from "@/components/Dashboard/MediaManager/MediaPicker"

export default function ProductFormUI({
  mode = "create", // "create" | "edit"
  title,
  subtitle,
  duplicatedFromName = "",
  formData,
  setFormData,
  categories,
  loading,
  getPreviewSrc,
  handleChange,
  handleSubmit,
  // Image handlers
  handleFeaturedImage,
  handleSizeChart,
  handleExtraImages,
  removeExtraImage,
  draggedImageIndex,
  setDraggedImageIndex,
  moveExtraImage,
  handleImageDrop,
  // Media picker states
  showFeaturedMediaPicker,
  setShowFeaturedMediaPicker,
  showSizeChartMediaPicker,
  setShowSizeChartMediaPicker,
  showGalleryMediaPicker,
  setShowGalleryMediaPicker,
  variantImagePicker,
  setVariantImagePicker,
  showBulkImagePicker,
  setShowBulkImagePicker,
  // Variant handlers
  selectedVariantIndexes,
  toggleVariantSelection,
  selectAllVariants,
  applyBulkImage,
  addVariant,
  updateVariant,
  duplicateVariant,
  removeVariant,
}) {
  const priceNum = Number(formData.price) || 0
  const offerNum = Number(formData.offerPrice) || 0
  const purchaseNum = Number(formData.purchasePrice) || 0
  const effectivePrice = offerNum > 0 && offerNum < priceNum ? offerNum : priceNum
  const discountPct =
    priceNum > 0 && offerNum > 0 && offerNum < priceNum
      ? Math.round(((priceNum - offerNum) / priceNum) * 100)
      : 0
  const profit = effectivePrice > 0 && purchaseNum > 0 ? effectivePrice - purchaseNum : null
  const totalStock = (formData.variants || []).reduce(
    (sum, v) => sum + (Number(v.stock) || 0),
    0
  )

  const submitText =
    mode === "edit"
      ? loading
        ? "Updating Product..."
        : "Update Product"
      : loading
      ? "Creating Product..."
      : "Create Product"

  return (
    <div className="w-full pb-12">
      {/* Top Sticky Action Bar */}
      <div className="sticky top-0 z-20 -mx-2 px-2 py-3 mb-6 bg-gray-50/90 backdrop-blur-md border-b border-gray-200/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/admin/products"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-[#1E556E] hover:border-[#1E556E]/40 transition-colors shrink-0 shadow-xs"
              title="Back to Products"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight truncate">
                  {title}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    formData.isActive
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-gray-100 text-gray-600 border border-gray-200"
                  }`}
                >
                  {formData.isActive ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Active
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3 h-3" /> Hidden
                    </>
                  )}
                </span>
                {formData.isFeatured && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    <Sparkles className="w-3 h-3" /> Featured
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-xs text-gray-500 mt-0.5 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/admin/products"
              className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              form="product-editor-form"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#1E556E] text-white text-sm font-semibold shadow-sm hover:bg-[#174357] disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {submitText}
            </button>
          </div>
        </div>
      </div>

      {duplicatedFromName && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-3">
          <Copy className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Duplicating from "{duplicatedFromName}":</strong> Product Name and Design Name have been given unique suffixes, and variant SKUs will be freshly generated on save so there is no conflict.
          </div>
        </div>
      )}

      <form id="product-editor-form" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT MAIN COLUMN (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Basic Information */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5 bg-gray-50/50">
                <div className="w-8 h-8 rounded-lg bg-[#1E556E]/10 text-[#1E556E] flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Product Information</h2>
                  <p className="text-xs text-gray-500">Title, design code, and product descriptions</p>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="form-label">Product Name *</label>
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="e.g. Kids Cotton Sweatshirt"
                    />
                  </div>

                  <div>
                    <label className="form-label">Design Name / Code</label>
                    <input
                      name="designName"
                      value={formData.designName}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="e.g. DT-123"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground flex justify-between items-center">
                    <span>Detailed Description (Rich Content)</span>
                    <span className="text-[11px] font-medium text-[#1E556E] bg-[#1E556E]/10 px-2.5 py-0.5 rounded-full">
                      Visual Editor
                    </span>
                  </label>
                  <RichTextEditor
                    value={formData.richDescription}
                    onChange={(content) =>
                      setFormData((prev) => ({ ...prev, richDescription: content }))
                    }
                    placeholder="Write detailed product information, fabric specs, care instructions..."
                  />
                </div>

                <div>
                  <label className="form-label">Short Description (Optional)</label>
                  <textarea
                    rows={3}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="form-textarea"
                    placeholder="Brief summary shown in product highlights and SEO snippets..."
                  />
                </div>
              </div>
            </section>

            {/* 2. Media & Visuals */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5 bg-gray-50/50">
                <div className="w-8 h-8 rounded-lg bg-[#1E556E]/10 text-[#1E556E] flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Product Media</h2>
                  <p className="text-xs text-gray-500">Featured image, size guide, and gallery photos</p>
                </div>
              </div>

              <div className="p-6 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Featured Image */}
                  <div className="space-y-2.5">
                    <label className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                      Featured Image <span className="text-red-500">*</span>
                    </label>
                    {formData.featuredImage ? (
                      <div className="relative border border-gray-200 rounded-2xl overflow-hidden group h-60 bg-gray-50 flex items-center justify-center">
                        <img
                          src={getPreviewSrc(formData.featuredImage)}
                          alt="Featured"
                          className="max-h-full max-w-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-2.5 backdrop-blur-[2px]">
                          <button
                            type="button"
                            onClick={() => setShowFeaturedMediaPicker(true)}
                            className="bg-white text-gray-900 px-4 py-2 rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-transform cursor-pointer"
                          >
                            Choose from Library
                          </button>
                          <div className="relative">
                            <button
                              type="button"
                              className="flex items-center gap-1.5 bg-white text-gray-900 px-4 py-2 rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-transform"
                            >
                              <UploadCloud size={15} />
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
                            onClick={() => setFormData((prev) => ({ ...prev, featuredImage: null }))}
                            className="text-white text-xs font-semibold hover:text-red-300 transition-colors cursor-pointer mt-1"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-gray-200 hover:border-[#1E556E]/60 rounded-2xl p-6 h-60 flex flex-col items-center justify-center transition-all bg-gray-50/60">
                        <div className="w-12 h-12 rounded-full bg-[#1E556E]/10 flex items-center justify-center text-[#1E556E] mb-3">
                          <UploadCloud size={24} />
                        </div>
                        <p className="text-sm font-semibold text-gray-800 mb-3">Upload Featured Image</p>
                        <div className="flex gap-2.5 flex-wrap justify-center">
                          <label className="cursor-pointer bg-[#1E556E] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity">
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
                            className="bg-white border border-[#1E556E] text-[#1E556E] px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#1E556E] hover:text-white transition-all cursor-pointer"
                          >
                            Library
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-2">PNG, JPG or WebP (max. 5MB)</p>
                      </div>
                    )}
                  </div>

                  {/* Size Chart Image */}
                  <div className="space-y-2.5">
                    <label className="text-sm font-semibold text-gray-800 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <Ruler className="w-4 h-4 text-gray-500" />
                        Size Chart (Optional)
                      </span>
                      <span className="text-[11px] text-gray-400 font-normal">Measurement guide</span>
                    </label>
                    {formData.sizeChart ? (
                      <div className="relative border border-gray-200 rounded-2xl overflow-hidden group h-60 bg-gray-50 flex items-center justify-center">
                        <img
                          src={getPreviewSrc(formData.sizeChart)}
                          alt="Size Chart"
                          className="max-h-full max-w-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-2.5 backdrop-blur-[2px]">
                          <button
                            type="button"
                            onClick={() => setShowSizeChartMediaPicker(true)}
                            className="bg-white text-gray-900 px-4 py-2 rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-transform cursor-pointer"
                          >
                            Choose from Library
                          </button>
                          <div className="relative">
                            <button
                              type="button"
                              className="flex items-center gap-1.5 bg-white text-gray-900 px-4 py-2 rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-transform"
                            >
                              <UploadCloud size={15} />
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
                            onClick={() => setFormData((prev) => ({ ...prev, sizeChart: null }))}
                            className="text-white text-xs font-semibold hover:text-red-300 transition-colors cursor-pointer mt-1"
                          >
                            Remove Size Chart
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-gray-200 hover:border-[#1E556E]/60 rounded-2xl p-6 h-60 flex flex-col items-center justify-center transition-all bg-gray-50/60">
                        <div className="w-12 h-12 rounded-full bg-[#1E556E]/10 flex items-center justify-center text-[#1E556E] mb-3">
                          <Ruler size={22} />
                        </div>
                        <p className="text-sm font-semibold text-gray-800 mb-1 text-center">
                          Add Size Chart Image
                        </p>
                        <p className="text-[11px] text-gray-400 mb-3 text-center">
                          Helps customers pick the right size
                        </p>
                        <div className="flex gap-2.5 flex-wrap justify-center">
                          <label className="cursor-pointer bg-[#1E556E] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity">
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
                            className="bg-white border border-[#1E556E] text-[#1E556E] px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#1E556E] hover:text-white transition-all cursor-pointer"
                          >
                            Library
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Extra Gallery Images */}
                <div className="pt-4 border-t border-gray-100 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <label className="text-sm font-semibold text-gray-800">
                        Gallery Images ({formData.images.length})
                      </label>
                      <p className="text-xs text-gray-500">
                        Drag and drop or use arrows to reorder product gallery photos
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 bg-[#1E556E] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity">
                        <UploadCloud size={14} />
                        Upload Photos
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
                        className="bg-white border border-gray-300 text-gray-700 px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:border-[#1E556E] hover:text-[#1E556E] transition-colors cursor-pointer"
                      >
                        Choose from Library
                      </button>
                    </div>
                  </div>

                  {formData.images.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3">
                      {formData.images.map((img, i) => (
                        <div
                          key={i}
                          draggable
                          onDragStart={() => setDraggedImageIndex(i)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => handleImageDrop(i)}
                          onDragEnd={() => setDraggedImageIndex(null)}
                          className={`relative group aspect-square cursor-move rounded-xl border border-gray-200 bg-gray-50 overflow-hidden ${
                            draggedImageIndex === i ? "opacity-50 ring-2 ring-[#1E556E]" : ""
                          }`}
                        >
                          <img
                            src={getPreviewSrc(img)}
                            alt={`Gallery ${i + 1}`}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          />
                          <span className="absolute top-1.5 left-1.5 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            #{i + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeExtraImage(i)}
                            className="absolute top-1.5 right-1.5 bg-white/95 rounded-full p-1 text-red-500 shadow opacity-0 group-hover:opacity-100 transition-all hover:scale-110 cursor-pointer"
                            title="Remove image"
                          >
                            <Trash2 size={13} />
                          </button>
                          {formData.images.length > 1 && (
                            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/75 rounded-full px-1.5 py-0.5">
                              <button
                                type="button"
                                disabled={i === 0}
                                onClick={() => moveExtraImage(i, -1)}
                                className="p-0.5 text-white hover:text-sky-300 disabled:opacity-30 cursor-pointer"
                                title="Move earlier"
                              >
                                <ChevronLeft size={13} />
                              </button>
                              <button
                                type="button"
                                disabled={i === formData.images.length - 1}
                                onClick={() => moveExtraImage(i, 1)}
                                className="p-0.5 text-white hover:text-sky-300 disabled:opacity-30 cursor-pointer"
                                title="Move later"
                              >
                                <ChevronRight size={13} />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="border border-dashed border-gray-200 rounded-xl py-6 text-center text-xs text-gray-400 bg-gray-50/40">
                      No extra gallery images added yet.
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* 3. Variants & Stock */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#1E556E]/10 text-[#1E556E] flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-gray-900">Variants & Stock</h2>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-200/70 text-gray-700">
                        {formData.variants.length} variants
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {totalStock} total stock
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">Manage color, size, stock quantity and variant photos</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {formData.variants.length > 0 && (
                    <button
                      type="button"
                      onClick={selectAllVariants}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      {selectedVariantIndexes.length === formData.variants.length
                        ? "Deselect All"
                        : "Select All"}
                    </button>
                  )}
                  {selectedVariantIndexes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowBulkImagePicker(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1E556E]/10 text-[#1E556E] rounded-lg text-xs font-bold hover:bg-[#1E556E]/20 transition-colors cursor-pointer"
                    >
                      <UploadCloud size={14} />
                      Set Image ({selectedVariantIndexes.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={addVariant}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1E556E] text-white text-xs font-semibold hover:bg-[#174357] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Variant
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-3">
                {formData.variants.length === 0 ? (
                  <div className="border-2 border-dashed border-gray-200 rounded-2xl py-10 text-center bg-gray-50/50">
                    <Layers className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-gray-700">No variants added yet</p>
                    <p className="text-xs text-gray-500 mt-1 mb-4">
                      Add at least one color & size variant to track stock and SKUs.
                    </p>
                    <button
                      type="button"
                      onClick={addVariant}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E556E] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add First Variant
                    </button>
                  </div>
                ) : (
                  formData.variants.map((variant, index) => (
                    <div
                      key={index}
                      className={`relative border rounded-xl p-4 transition-all ${
                        selectedVariantIndexes.includes(index)
                          ? "bg-[#1E556E]/5 border-[#1E556E]/40 shadow-xs"
                          : "bg-gray-50/70 border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex flex-col xl:flex-row gap-4 xl:items-end">
                        {/* Selection + Thumbnail */}
                        <div className="flex items-center gap-3 shrink-0">
                          <input
                            type="checkbox"
                            checked={selectedVariantIndexes.includes(index)}
                            onChange={() => toggleVariantSelection(index)}
                            className="w-4 h-4 rounded border-gray-300 text-[#1E556E] focus:ring-[#1E556E] cursor-pointer"
                            title="Select variant"
                          />
                          <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl h-16 w-16 relative group overflow-hidden bg-white shrink-0">
                            {variant.image ? (
                              <>
                                <img
                                  src={variant.image}
                                  alt={variant.colorName || `Variant ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => updateVariant(index, "image", "")}
                                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity cursor-pointer"
                                  title="Remove variant image"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setVariantImagePicker({ open: true, index })}
                                className="flex flex-col items-center text-gray-400 hover:text-[#1E556E] transition-colors cursor-pointer"
                              >
                                <Plus size={16} />
                                <span className="text-[10px] font-semibold">Image</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Variant Fields */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 flex-1">
                          <div>
                            <label className="form-label text-xs">Color Name *</label>
                            <input
                              value={variant.colorName}
                              onChange={(e) => updateVariant(index, "colorName", e.target.value)}
                              className="form-input"
                              placeholder="e.g. Navy"
                            />
                          </div>

                          <div>
                            <label className="form-label text-xs">Color *</label>
                            <div className="flex items-center gap-2 h-11 px-2 rounded-lg border border-gray-300 bg-white">
                              <input
                                type="color"
                                value={variant.colorHex}
                                onChange={(e) => updateVariant(index, "colorHex", e.target.value)}
                                className="h-7 w-9 rounded border-0 cursor-pointer bg-transparent p-0"
                              />
                              <span className="text-xs font-mono text-gray-500 uppercase truncate">
                                {variant.colorHex}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label className="form-label text-xs">Size *</label>
                            <input
                              value={variant.size}
                              onChange={(e) => updateVariant(index, "size", e.target.value)}
                              className="form-input"
                              placeholder="e.g. 3-4Y"
                            />
                          </div>

                          <div>
                            <label className="form-label text-xs">Stock *</label>
                            <input
                              type="text"
                              value={variant.stock}
                              onChange={(e) => updateVariant(index, "stock", e.target.value)}
                              className="form-input"
                              placeholder="0"
                            />
                          </div>

                          <div className="col-span-2 sm:col-span-1">
                            <label className="form-label text-xs">SKU</label>
                            <input
                              value={variant.sku || ""}
                              placeholder="Auto"
                              disabled
                              className="form-input bg-gray-100 text-gray-500 cursor-not-allowed text-xs font-mono"
                            />
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end items-center gap-2 shrink-0 pt-1 xl:pt-0">
                          <button
                            type="button"
                            onClick={() => duplicateVariant(index)}
                            className="p-2 rounded-lg text-[#1E556E] hover:bg-[#1E556E]/10 transition-colors cursor-pointer"
                            title="Duplicate Variant"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeVariant(index)}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Remove Variant"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* RIGHT SIDEBAR COLUMN (4 cols) */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            {/* Categories Card (placed at top so dropdown has ample room) */}
            <section className="relative z-10 bg-white border border-gray-200/80 rounded-2xl shadow-xs">
              <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2 bg-gray-50/50 rounded-t-2xl">
                <FolderTree className="w-4 h-4 text-[#1E556E]" />
                <h2 className="text-sm font-bold text-gray-900">Categories</h2>
              </div>
              <div className="p-5">
                <CategoryMultiSelect
                  selectedIds={formData.categories}
                  categories={categories}
                  onChange={(ids) =>
                    setFormData((prev) => ({ ...prev, categories: ids }))
                  }
                />
              </div>
            </section>

            {/* Visibility & Status Card */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-sm font-bold text-gray-900">Status & Visibility</h2>
              </div>
              <div className="p-5 space-y-4">
                <label
                  htmlFor="isActive"
                  className="flex items-start justify-between gap-3 p-3 rounded-xl border border-gray-200 hover:border-[#1E556E]/40 cursor-pointer transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-gray-900">Active Product</div>
                    <p className="text-xs text-gray-500">Visible to customers on the storefront</p>
                  </div>
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, isActive: e.target.checked }))
                    }
                    className="w-5 h-5 mt-0.5 rounded border-gray-300 text-[#1E556E] focus:ring-[#1E556E] cursor-pointer"
                  />
                </label>

                <label
                  htmlFor="isFeatured"
                  className="flex items-start justify-between gap-3 p-3 rounded-xl border border-gray-200 hover:border-amber-300 cursor-pointer transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-gray-900">Featured Product</div>
                    <p className="text-xs text-gray-500">Highlight in featured collections</p>
                  </div>
                  <input
                    type="checkbox"
                    id="isFeatured"
                    checked={formData.isFeatured}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, isFeatured: e.target.checked }))
                    }
                    className="w-5 h-5 mt-0.5 rounded border-gray-300 text-[#1E556E] focus:ring-[#1E556E] cursor-pointer"
                  />
                </label>
              </div>
            </section>

            {/* Pricing Card */}
            <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2 bg-gray-50/50">
                <Tag className="w-4 h-4 text-[#1E556E]" />
                <h2 className="text-sm font-bold text-gray-900">Pricing</h2>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="form-label">Regular Price (৳) *</label>
                  <input
                    type="text"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="0"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="form-label">Offer Price (৳)</label>
                    {discountPct > 0 && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {discountPct}% OFF
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    name="offerPrice"
                    value={formData?.offerPrice}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Optional discounted price"
                  />
                </div>

                <div>
                  <label className="form-label">Purchase Price (৳)</label>
                  <input
                    type="text"
                    name="purchasePrice"
                    value={formData?.purchasePrice}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Buying cost (internal only)"
                  />
                </div>

                {profit !== null && (
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs">
                    <span className="text-gray-600 font-medium">Estimated Margin</span>
                    <span
                      className={`font-bold ${
                        profit >= 0 ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      ৳{profit.toLocaleString()} / unit
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* Mobile/Bottom Submit CTA */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#1E556E] text-white font-semibold shadow-sm hover:bg-[#174357] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {submitText}
            </button>
          </div>
        </div>
      </form>

      {/* Media Pickers */}
      <MediaPicker
        isOpen={showFeaturedMediaPicker}
        onClose={() => setShowFeaturedMediaPicker(false)}
        onSelect={(url) => {
          setFormData((prev) => ({ ...prev, featuredImage: url }))
          setShowFeaturedMediaPicker(false)
        }}
        folder="products"
        multiple={false}
      />

      <MediaPicker
        isOpen={showSizeChartMediaPicker}
        onClose={() => setShowSizeChartMediaPicker(false)}
        onSelect={(url) => {
          setFormData((prev) => ({ ...prev, sizeChart: url }))
          setShowSizeChartMediaPicker(false)
        }}
        folder="products"
        multiple={false}
      />

      <MediaPicker
        isOpen={showGalleryMediaPicker}
        onClose={() => setShowGalleryMediaPicker(false)}
        onSelect={(urls) => {
          setFormData((prev) => ({
            ...prev,
            images: [...prev.images, ...urls],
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
  )
}
