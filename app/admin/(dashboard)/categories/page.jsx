"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Edit2,
  Trash2,
  Plus,
  ChevronRight,
  ChevronDown,
  Home,
  Upload,
  Search,
  FolderTree,
  LayoutGrid,
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  Layers,
} from "lucide-react"
import Loading from "@/components/Loader/Loading"
import { BASE_URL } from "@/utils/baseUrl"
import toast from "react-hot-toast"
import MediaPicker from "@/components/Dashboard/MediaManager/MediaPicker"

const EMPTY_FORM = {
  name: "",
  slug: "",
  description: "",
  image: "",
  parentId: null,
  isActive: true,
  showOnHome: false,
  order: 0,
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [expandedCategories, setExpandedCategories] = useState({})
  const [searchQuery, setSearchQuery] = useState("")
  const [uploadingImage, setUploadingImage] = useState(false)
  const [showMediaPicker, setShowMediaPicker] = useState(false)
  const [formData, setFormData] = useState(EMPTY_FORM)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/categories`)
      const data = await res.json()
      setCategories(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Failed to fetch categories:", error)
      toast.error("Failed to load categories")
    } finally {
      setLoading(false)
    }
  }

  // Flatten categories for stats & dropdown
  const flatList = useMemo(() => {
    const out = []
    const walk = (nodes, level = 0) => {
      for (const n of nodes) {
        out.push({ ...n, level })
        if (Array.isArray(n.children) && n.children.length > 0) {
          walk(n.children, level + 1)
        }
      }
    }
    walk(categories)
    return out
  }, [categories])

  const stats = useMemo(() => {
    const total = flatList.length
    const active = flatList.filter((c) => c.isActive !== false).length
    const onHome = flatList.filter((c) => Boolean(c.showOnHome)).length
    return { total, active, onHome }
  }, [flatList])

  // Filter tree by search query
  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return categories

    const filterNodes = (nodes) => {
      const matched = []
      for (const node of nodes) {
        const children = Array.isArray(node.children) ? filterNodes(node.children) : []
        const selfMatches =
          node.name?.toLowerCase().includes(q) ||
          node.slug?.toLowerCase().includes(q) ||
          node.description?.toLowerCase().includes(q)
        if (selfMatches || children.length > 0) {
          matched.push({ ...node, children })
        }
      }
      return matched
    }
    return filterNodes(categories)
  }, [categories, searchQuery])

  const openCreateModal = (parentId = null) => {
    setEditingId(null)
    setFormData({
      ...EMPTY_FORM,
      parentId,
      order: flatList.length + 1,
    })
    setIsModalOpen(true)
  }

  const openEditModal = (category) => {
    setEditingId(category._id)
    setFormData({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      image: category.image || "",
      parentId: category.parentId || null,
      isActive: category.isActive !== false,
      showOnHome: Boolean(category.showOnHome),
      order: category.order || 0,
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error("Category name is required")
      return
    }
    setSaving(true)
    try {
      const method = editingId ? "PUT" : "POST"
      const url = editingId ? `${BASE_URL}/api/categories/${editingId}` : `${BASE_URL}/api/categories`

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast.success(editingId ? "Category updated successfully" : "Category created successfully")
        setIsModalOpen(false)
        setEditingId(null)
        setFormData(EMPTY_FORM)
        fetchCategories()
      } else {
        const err = await res.json().catch(() => ({}))
        toast.error(err.error || "Failed to save category")
      }
    } catch (error) {
      console.error("Failed to save category:", error)
      toast.error("Something went wrong")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    try {
      const res = await fetch(`${BASE_URL}/api/categories/${deleteTarget._id}`, {
        method: "DELETE",
      })
      if (res.ok) {
        toast.success(`"${deleteTarget.name}" deleted`)
        setDeleteTarget(null)
        fetchCategories()
      } else {
        toast.error("Failed to delete category")
      }
    } catch (error) {
      console.error("Failed to delete category:", error)
      toast.error("Something went wrong")
    }
  }

  const handleQuickUpdate = async (category, patch, successMsg) => {
    try {
      const res = await fetch(`${BASE_URL}/api/categories/${category._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      })
      if (res.ok) {
        toast.success(successMsg)
        fetchCategories()
      } else {
        toast.error("Failed to update category")
      }
    } catch (error) {
      console.error("Quick update error:", error)
      toast.error("Something went wrong")
    }
  }

  const handleImageUpload = async (file) => {
    if (!file) return
    try {
      setUploadingImage(true)
      const fd = new FormData()
      fd.append("file", file)
      fd.append("folder", "categories")
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
        credentials: "include",
      })
      const data = await res.json()
      if (res.ok && data.url) {
        setFormData((prev) => ({ ...prev, image: data.url }))
        toast.success("Image uploaded")
      } else {
        toast.error(data.error || "Upload failed")
      }
    } catch (error) {
      console.error("Image upload error:", error)
      toast.error("Upload failed")
    } finally {
      setUploadingImage(false)
    }
  }

  const toggleExpand = (categoryId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }))
  }

  const expandAll = () => {
    const next = {}
    flatList.forEach((c) => {
      if (c.children?.length > 0) next[c._id] = true
    })
    setExpandedCategories(next)
  }

  const collapseAll = () => setExpandedCategories({})

  const renderCategoryRow = (category, level = 0) => {
    const hasChildren = Array.isArray(category.children) && category.children.length > 0
    const isExpanded = searchQuery.trim() ? true : Boolean(expandedCategories[category._id?.toString()])
    const isActive = category.isActive !== false

    return (
      <div key={category._id?.toString() || category.id}>
        <div
          className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border-b border-gray-100 hover:bg-slate-50/70 transition-colors ${
            level > 0 ? "bg-slate-50/40" : ""
          }`}
          style={{ paddingLeft: `${16 + level * 28}px` }}
        >
          {/* Left: Expand + Image + Info */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-6 flex items-center justify-center shrink-0">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleExpand(category._id?.toString())}
                  className="p-1 rounded hover:bg-gray-200 text-gray-500 cursor-pointer"
                  aria-label="Toggle subcategories"
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
              )}
            </div>

            <div className="w-11 h-11 rounded-lg bg-[#1E556E]/8 border border-[#1E556E]/15 flex items-center justify-center overflow-hidden shrink-0">
              {category.image ? (
                <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
              ) : (
                <LayoutGrid className="w-5 h-5 text-[#1E556E]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-gray-900 truncate">{category.name}</h3>
                {category.slug && (
                  <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                    /{category.slug}
                  </span>
                )}
                {hasChildren && (
                  <span className="text-xs text-[#1E556E] bg-[#1E556E]/10 px-2 py-0.5 rounded font-medium">
                    {category.children.length} sub
                  </span>
                )}
              </div>
              {category.description && (
                <p className="text-sm text-gray-500 truncate mt-0.5">{category.description}</p>
              )}
            </div>
          </div>

          {/* Right: Toggles & Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 pl-9 sm:pl-0 shrink-0">
            {/* Home Page Visibility Toggle */}
            <button
              type="button"
              onClick={() =>
                handleQuickUpdate(
                  category,
                  { showOnHome: !category.showOnHome },
                  !category.showOnHome
                    ? `"${category.name}" will now show on Home Page`
                    : `"${category.name}" hidden from Home Page`
                )
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                category.showOnHome
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                  : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
              }`}
              title="Toggle visibility on Home Page"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{category.showOnHome ? "On Home" : "Not on Home"}</span>
            </button>

            {/* Active Status Toggle */}
            <button
              type="button"
              onClick={() =>
                handleQuickUpdate(
                  category,
                  { isActive: !isActive },
                  !isActive ? `"${category.name}" activated` : `"${category.name}" deactivated`
                )
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                isActive
                  ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                  : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
              }`}
              title="Toggle active status"
            >
              {isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{isActive ? "Active" : "Inactive"}</span>
            </button>

            {/* Action Buttons */}
            <div className="flex items-center gap-1.5 border-l border-gray-200 pl-2">
              <button
                type="button"
                onClick={() => openCreateModal(category._id)}
                title="Add Subcategory"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sub</span>
              </button>
              <button
                type="button"
                onClick={() => openEditModal(category)}
                title="Edit Category"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-[#1E556E] hover:text-white text-gray-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(category)}
                title="Delete Category"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-red-600 hover:text-white text-gray-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div>{category.children.map((child) => renderCategoryRow(child, level + 1))}</div>
        )}
      </div>
    )
  }

  if (loading) return <Loading />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E556E]">Category Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Organize product categories, subcategories, and choose which ones appear on the Home Page
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal(null)}
          className="inline-flex items-center justify-center gap-2 bg-[#1E556E] hover:bg-[#164155] text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-sm transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-border rounded-xl p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-lg bg-[#1E556E]/10 text-[#1E556E] flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Total Categories</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white border border-border rounded-xl p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Active Categories</p>
            <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
          </div>
        </div>

        <div className="bg-white border border-border rounded-xl p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Shown on Home Page</p>
            <p className="text-2xl font-bold text-emerald-700">{stats.onHome}</p>
          </div>
        </div>
      </div>

      {/* Category Tree Card */}
      <div className="bg-white rounded-xl border border-border shadow-xs overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search categories by name or slug..."
              className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E556E]/30 focus:border-[#1E556E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={expandAll}
              className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 cursor-pointer"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 cursor-pointer"
            >
              Collapse All
            </button>
          </div>
        </div>

        {/* List */}
        {filteredCategories.length > 0 ? (
          <div>{filteredCategories.map((cat) => renderCategoryRow(cat))}</div>
        ) : (
          <div className="text-center py-14 px-4">
            <FolderTree className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-base font-semibold text-gray-700">
              {searchQuery ? "No matching categories found" : "No categories yet"}
            </p>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              {searchQuery
                ? "Try a different search term."
                : "Create your first category to start organizing products."}
            </p>
            {!searchQuery && (
              <button
                type="button"
                onClick={() => openCreateModal(null)}
                className="inline-flex items-center gap-1.5 bg-[#1E556E] text-white px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Category
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-border shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingId ? "Edit Category" : formData.parentId ? "Add Subcategory" : "Add New Category"}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure category details, image, and home page visibility
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              {/* Image Upload / Picker */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Category Image <span className="text-xs font-normal text-muted-foreground">(Optional - shown on Home Page)</span>
                </label>
                <div className="flex items-center gap-4 p-3 rounded-xl border border-gray-200 bg-gray-50/70">
                  <div className="w-16 h-16 rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                    {formData.image ? (
                      <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <LayoutGrid className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <label className="cursor-pointer bg-[#1E556E] text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingImage ? "Uploading..." : "Upload"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingImage}
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) handleImageUpload(file)
                          }}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowMediaPicker(true)}
                        className="bg-white border border-[#1E556E] text-[#1E556E] px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#1E556E]/5 cursor-pointer"
                      >
                        Media Library
                      </button>
                      {formData.image && (
                        <button
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, image: "" }))}
                          className="text-red-600 hover:underline text-xs px-2 py-1.5 cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={formData.image || ""}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="Or paste image URL..."
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-md focus:outline-none focus:border-[#1E556E]"
                    />
                  </div>
                </div>
              </div>

              {/* Name & Parent */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1.5">Category Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Boys T-Shirts"
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E556E]/30 focus:border-[#1E556E]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1.5">Parent Category</label>
                  <select
                    value={formData.parentId || ""}
                    onChange={(e) => setFormData({ ...formData, parentId: e.target.value || null })}
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#1E556E]/30 focus:border-[#1E556E]"
                  >
                    <option value="">Top Level (None)</option>
                    {flatList
                      .filter((c) => c._id !== editingId)
                      .map((c) => (
                        <option key={c._id} value={c._id}>
                          {"— ".repeat(c.level)}
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short description shown under the category..."
                  rows={2}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E556E]/30 focus:border-[#1E556E]"
                />
              </div>

              {/* Order & Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center pt-1">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1.5">Display Order</label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#1E556E]"
                  />
                </div>

                <label className="flex items-center justify-between sm:justify-start gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 sm:mt-5">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 accent-[#1E556E]"
                  />
                  <span className="text-sm font-semibold text-gray-800">Active</span>
                </label>

                <label className="flex items-center justify-between sm:justify-start gap-3 p-3 rounded-lg border border-emerald-200 bg-emerald-50/40 cursor-pointer hover:bg-emerald-50 sm:mt-5">
                  <input
                    type="checkbox"
                    checked={formData.showOnHome}
                    onChange={(e) => setFormData({ ...formData, showOnHome: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span className="text-sm font-semibold text-emerald-800">Show on Home</span>
                </label>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-lg bg-[#1E556E] hover:bg-[#164155] text-white text-sm font-semibold shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-border shadow-xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Delete Category?</h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete <span className="font-semibold text-gray-900">"{deleteTarget.name}"</span>? Any subcategories under it may also be affected.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPicker
          isOpen={showMediaPicker}
          onClose={() => setShowMediaPicker(false)}
          onSelect={(media) => {
            const url = typeof media === "string" ? media : media?.url
            if (url) setFormData((prev) => ({ ...prev, image: url }))
            setShowMediaPicker(false)
          }}
          folder="categories"
        />
      )}
    </div>
  )
}
