"use client"

import { useEffect, useState, useCallback } from "react"
import toast from "react-hot-toast"
import {
  Mail,
  Trash2,
  Search,
  Phone,
  MessageCircle,
  Inbox,
  RefreshCw,
  X,
  Copy,
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react"

const STATUS_OPTIONS = [
  {
    value: "unread",
    label: "Unread",
    dot: "bg-amber-500",
    badge: "bg-amber-100/90 text-amber-800 border border-amber-300/70",
    activeBtn: "bg-amber-600 text-white shadow-2xs",
  },
  {
    value: "read",
    label: "Read",
    dot: "bg-sky-500",
    badge: "bg-sky-100/80 text-sky-800 border border-sky-300/70",
    activeBtn: "bg-sky-600 text-white shadow-2xs",
  },
  {
    value: "replied",
    label: "Replied",
    dot: "bg-emerald-500",
    badge: "bg-emerald-100/80 text-emerald-800 border border-emerald-300/70",
    activeBtn: "bg-emerald-600 text-white shadow-2xs",
  },
]

const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, s]))

const formatRelativeTime = (dateStr) => {
  if (!dateStr) return ""
  const d = new Date(dateStr)
  const diffMs = Date.now() - d.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return "Just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

const formatFullDateTime = (dateStr) => {
  if (!dateStr) return ""
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([])
  const [counts, setCounts] = useState({ total: 0, unread: 0, read: 0, replied: 0 })
  const [statusFilter, setStatusFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [activeMessage, setActiveMessage] = useState(null)
  const [mobileShowDetail, setMobileShowDetail] = useState(false)
  const [noteDraft, setNoteDraft] = useState("")
  const [savingNote, setSavingNote] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => clearTimeout(t)
  }, [search])

  const fetchMessages = useCallback(
    async (keepActiveId = null) => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (statusFilter !== "all") params.set("status", statusFilter)
        if (debouncedSearch) params.set("search", debouncedSearch)

        const res = await fetch(`/api/messages?${params.toString()}`, {
          credentials: "include",
        })
        const data = await res.json()
        if (res.ok) {
          const list = data.messages || []
          setMessages(list)
          setCounts(data.counts || { total: 0, unread: 0, read: 0, replied: 0 })

          setActiveMessage((prev) => {
            const targetId = keepActiveId || prev?._id
            if (targetId) {
              const found = list.find((m) => m._id === targetId)
              if (found) return found
              if (prev && prev._id === targetId) return prev
            }
            if (list.length > 0) {
              setNoteDraft(list[0].adminNote || "")
              return list[0]
            }
            return null
          })
        } else {
          toast.error(data.error || "Failed to load messages")
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error)
        toast.error("Failed to load messages")
      } finally {
        setLoading(false)
      }
    },
    [statusFilter, debouncedSearch]
  )

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  const patchMessage = async (id, patch, { silent = false } = {}) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(patch),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        if (!silent) toast.error(err.error || "Failed to update")
        return false
      }

      setActiveMessage((prev) =>
        prev && prev._id === id ? { ...prev, ...patch } : prev
      )
      setMessages((prev) =>
        prev.map((m) => (m._id === id ? { ...m, ...patch } : m))
      )

      if (!silent) {
        if (patch.status) {
          toast.success(`Marked as ${STATUS_MAP[patch.status]?.label || patch.status}`)
        } else {
          toast.success("Note saved")
        }
      }

      fetchMessages(id)
      return true
    } catch {
      if (!silent) toast.error("Failed to update message")
      return false
    }
  }

  const handleSelectMessage = (msg) => {
    setActiveMessage(msg)
    setNoteDraft(msg.adminNote || "")
    setMobileShowDetail(true)

    if (msg.status === "unread") {
      patchMessage(msg._id, { status: "read" }, { silent: true })
    }
  }

  const handleStatusChange = async (newStatus) => {
    if (!activeMessage || activeMessage.status === newStatus || updatingStatus) return
    setUpdatingStatus(true)
    await patchMessage(activeMessage._id, { status: newStatus })
    setUpdatingStatus(false)
  }

  const handleSaveNote = async () => {
    if (!activeMessage) return
    setSavingNote(true)
    await patchMessage(activeMessage._id, { adminNote: noteDraft })
    setSavingNote(false)
  }

  const handleDelete = async (id) => {
    if (!confirm("Delete this message permanently?")) return
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      if (res.ok) {
        toast.success("Message deleted")
        if (activeMessage?._id === id) {
          setActiveMessage(null)
          setMobileShowDetail(false)
        }
        fetchMessages()
      } else {
        toast.error("Failed to delete message")
      }
    } catch {
      toast.error("Failed to delete message")
    }
  }

  const copyText = (text, label) => {
    navigator.clipboard?.writeText(text)
    toast.success(`${label} copied`)
  }

  const formatWaPhone = (raw) => {
    const digits = (raw || "").replace(/\D/g, "")
    return digits.length === 11 && digits.startsWith("01") ? `88${digits}` : digits
  }

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Messages
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Customer inquiries submitted through your storefront contact page.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchMessages(activeMessage?._id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 bg-white text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-zinc-500 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Main Flat Bordered Workspace */}
      <div className="border border-zinc-200 rounded-lg bg-white overflow-hidden flex flex-col">
        {/* Filter Tabs + Search Toolbar */}
        <div className="px-4 py-2.5 border-b border-zinc-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto">
            {[
              { key: "all", label: "All", count: counts.total },
              { key: "unread", label: "Unread", count: counts.unread },
              { key: "read", label: "Read", count: counts.read },
              { key: "replied", label: "Replied", count: counts.replied },
            ].map((tab) => {
              const active = statusFilter === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-xs tabular-nums ${
                      active ? "text-zinc-300" : "text-zinc-400"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search messages..."
              className="w-full h-9 pl-9 pr-8 rounded-md border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 2-Pane Layout */}
        <div className="flex flex-col lg:flex-row min-h-[560px] lg:h-[calc(100vh-240px)]">
          {/* LEFT LIST */}
          <div
            className={`w-full lg:w-[350px] xl:w-[380px] shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-200 overflow-y-auto divide-y divide-zinc-100 ${
              mobileShowDetail ? "hidden lg:block" : "block"
            }`}
          >
            {loading && messages.length === 0 ? (
              <div className="p-4 space-y-4 animate-pulse">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-2 py-1">
                    <div className="h-4 w-1/2 bg-zinc-100 rounded" />
                    <div className="h-3.5 w-3/4 bg-zinc-100 rounded" />
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center">
                <Inbox className="w-8 h-8 text-zinc-300 mb-2.5" />
                <p className="text-sm font-medium text-zinc-800">No messages</p>
                <p className="text-xs text-zinc-500 mt-1 max-w-[240px]">
                  {debouncedSearch || statusFilter !== "all"
                    ? "Try clearing your search or changing the filter."
                    : "Customer inquiries from /contact will appear here."}
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isActive = activeMessage?._id === msg._id
                const isUnread = msg.status === "unread"
                const cfg = STATUS_MAP[msg.status] || STATUS_MAP.unread

                return (
                  <button
                    key={msg._id}
                    type="button"
                    onClick={() => handleSelectMessage(msg)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer block relative ${
                      isActive ? "bg-zinc-100/90" : "hover:bg-zinc-50"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#1E556E]" />
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                        )}
                        <span
                          className={`text-[15px] truncate ${
                            isUnread ? "font-bold text-gray-900" : "font-semibold text-gray-800"
                          }`}
                        >
                          {msg.name}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-gray-500 shrink-0 tabular-nums">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </div>

                    <p
                      className={`text-sm truncate mt-1 ${
                        isUnread ? "font-semibold text-gray-900" : "font-medium text-gray-800"
                      }`}
                    >
                      {msg.subject || "General Inquiry"}
                    </p>

                    <p className="text-[13px] text-gray-600 line-clamp-2 mt-1 leading-relaxed">
                      {msg.message}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-2.5">
                      <span className="text-xs font-medium text-gray-500 truncate">
                        {msg.phone || msg.email}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${cfg.badge}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {/* RIGHT READING & ACTION PANE */}
          <div
            className={`flex-1 min-w-0 bg-white flex flex-col overflow-y-auto ${
              mobileShowDetail ? "block" : "hidden lg:flex"
            }`}
          >
            {!activeMessage ? (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-zinc-400">
                <Mail className="w-8 h-8 text-zinc-300 mb-2.5" />
                <p className="text-sm font-medium text-zinc-700">No message selected</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Select a message from the list to view details.
                </p>
              </div>
            ) : (
              <>
                {/* Detail Top Bar */}
                <div className="px-6 py-4 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 mb-2 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Back
                    </button>
                    <h2 className="text-xl font-bold text-gray-900 leading-snug">
                      {activeMessage.subject || "General Inquiry"}
                    </h2>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1 flex-wrap">
                      <span className="font-semibold text-gray-900">{activeMessage.name}</span>
                      <span className="text-gray-400">·</span>
                      <span className="text-xs font-medium text-gray-500">{formatFullDateTime(activeMessage.createdAt)}</span>
                    </div>
                  </div>

                  {/* Status Segmented Control + Delete */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex items-center p-1 rounded-lg bg-gray-100 border border-gray-200">
                      {STATUS_OPTIONS.map((opt) => {
                        const isCurrent = activeMessage.status === opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            disabled={updatingStatus}
                            onClick={() => handleStatusChange(opt.value)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                              isCurrent
                                ? opt.activeBtn
                                : "text-gray-600 hover:text-gray-900"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isCurrent ? "bg-white" : opt.dot
                              }`}
                            />
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(activeMessage._id)}
                      className="p-1.5 rounded-md border border-zinc-200 text-zinc-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Contact Info Strip */}
                <div className="px-6 py-2.5 border-b border-zinc-100 bg-zinc-50/70 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  {activeMessage.phone && (
                    <div className="inline-flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-zinc-400" />
                      <a
                        href={`tel:${activeMessage.phone}`}
                        className="font-medium text-zinc-800 hover:text-[#1E556E]"
                      >
                        {activeMessage.phone}
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText(activeMessage.phone, "Phone")}
                        className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
                        title="Copy phone"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {activeMessage.email && (
                    <div className="inline-flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-zinc-400" />
                      <a
                        href={`mailto:${activeMessage.email}?subject=Re: ${encodeURIComponent(
                          activeMessage.subject || "Your Inquiry"
                        )}`}
                        onClick={() => {
                          if (activeMessage.status !== "replied") {
                            patchMessage(activeMessage._id, { status: "replied" }, { silent: true })
                          }
                        }}
                        className="font-medium text-zinc-800 hover:text-[#1E556E]"
                      >
                        {activeMessage.email}
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText(activeMessage.email, "Email")}
                        className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
                        title="Copy email"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {activeMessage.phone && (
                    <a
                      href={`https://wa.me/${formatWaPhone(activeMessage.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (activeMessage.status !== "replied") {
                          patchMessage(activeMessage._id, { status: "replied" }, { silent: true })
                        }
                      }}
                      className="sm:ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#1E556E] hover:bg-[#174357] text-xs font-medium text-white transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Reply on WhatsApp
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
                    </a>
                  )}
                </div>

                {/* Clean Message Body */}
                <div className="flex-1 px-6 py-6">
                  <p className="text-base text-gray-800 whitespace-pre-wrap leading-7 max-w-3xl">
                    {activeMessage.message}
                  </p>
                </div>

                {/* Quiet Internal Note Footer */}
                <div className="px-6 py-4 border-t border-zinc-200 bg-zinc-50/50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-600">
                      Internal Note
                    </label>
                    <button
                      type="button"
                      onClick={handleSaveNote}
                      disabled={savingNote}
                      className="px-3 py-1 rounded-md border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {savingNote ? "Saving..." : "Save note"}
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add a private note for your team..."
                    className="w-full p-2.5 rounded-md border border-zinc-200 bg-white text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 transition-colors"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
