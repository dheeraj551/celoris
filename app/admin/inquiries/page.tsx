"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import LeadSync from "@/components/admin/LeadSync"
import {
  MessageSquare,
  Search,
  LogOut,
  ArrowLeft,
  Clock,
  CheckCircle,
  Users,
  Mail,
  MapPin,
  Lock,
  Unlock,
  RefreshCw,
  Download,
  Trash2,
  UserCheck,
  Loader2,
  Send,
  Plus,
  Minus,
  UserPlus,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface TrainerApplicant {
  id: string
  lead_id: string
  trainer_id: string
  trainer_name: string | null
  trainer_email: string | null
  created_at: string
}

interface AdminInquiry {
  id: string
  name: string | null
  email?: string | null
  course: string | null
  mode: string | null
  location: string | null
  budget: string | null
  requirement: string | null
  status: string
  source: string | null
  created_at: string
  appliedCount: number
  maxApplicants: number
  applicants: TrainerApplicant[]
}

interface AdminInquiryStats {
  total: number
  open: number
  withApplicants: number
  closed: number
  totalApplications: number
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([])
  const [stats, setStats] = useState<AdminInquiryStats>({
    total: 0,
    open: 0,
    withApplicants: 0,
    closed: 0,
    totalApplications: 0,
  })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [connectedIds, setConnectedIds] = useState<Set<string>>(new Set())
  const [bannerMsg, setBannerMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null)
  const [offlineFormLeadId, setOfflineFormLeadId] = useState<string | null>(null)
  const [offlineName, setOfflineName] = useState("")
  const [offlineContact, setOfflineContact] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterApplicants, setFilterApplicants] = useState("all")
  const router = useRouter()

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed to load inquiries")
      const data = await res.json()
      setInquiries(data.inquiries || [])
      if (data.stats) setStats(data.stats)
    } catch (error) {
      console.error("Error loading admin inquiries:", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    try {
      const adminSession = localStorage.getItem("admin_session")
      if (!adminSession) {
        router.push("/admin/login")
        return
      }
      const session = JSON.parse(adminSession)
      if (Date.now() - session.timestamp > 24 * 60 * 60 * 1000) {
        localStorage.removeItem("admin_session")
        router.push("/admin/login")
        return
      }
      loadData()
    } catch {
      router.push("/admin/login")
    }
  }, [router, loadData])

  const handleSignOut = () => {
    localStorage.removeItem("admin_session")
    router.push("/admin/login")
  }

  const handleToggleStatus = async (inquiry: AdminInquiry) => {
    const nextStatus = inquiry.status === "closed" ? "open" : "closed"
    setBusyId(inquiry.id)
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: inquiry.id, status: nextStatus }),
      })
      if (res.ok) {
        await loadData(true)
      }
    } finally {
      setBusyId(null)
    }
  }

  const handleRemoveApplicant = async (applicationId: string, leadId: string) => {
    setBusyId(applicationId)
    try {
      const res = await fetch(
        `/api/admin/inquiries?applicationId=${encodeURIComponent(applicationId)}&leadId=${encodeURIComponent(leadId)}`,
        { method: "DELETE" }
      )
      if (res.ok) {
        await loadData(true)
      }
    } finally {
      setBusyId(null)
    }
  }

  const handleAddOfflineApplicant = async (
    inq: AdminInquiry,
    customName?: string,
    customContact?: string
  ) => {
    setBusyId(`add-${inq.id}`)
    setBannerMsg(null)
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: inq.id,
          trainerName: (customName || "").trim() || `Offline Trainer #${inq.appliedCount + 1}`,
          trainerEmail: (customContact || "").trim() || null,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setBannerMsg({ type: "err", text: data.error || "Could not add offline applicant." })
        return
      }
      setOfflineFormLeadId(null)
      setOfflineName("")
      setOfflineContact("")
      setBannerMsg({
        type: "ok",
        text: data.autoClosed
          ? `Added offline trainer (${data.appliedCount}/3) — inquiry automatically closed!`
          : `Added offline trainer (${data.appliedCount}/3) for ${inq.name || "student"}.`,
      })
      await loadData(true)
    } catch (err: any) {
      setBannerMsg({ type: "err", text: err?.message || "Failed to add offline applicant." })
    } finally {
      setBusyId(null)
    }
  }

  const handleConnectTrainer = async (inq: AdminInquiry, app: TrainerApplicant) => {
    setBusyId(`connect-${app.id}`)
    setBannerMsg(null)
    try {
      const res = await fetch("/api/admin/inquiries/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: inq.id,
          applicationId: app.id,
          trainerName: app.trainer_name || "Celoris Trainer",
          trainerEmail: app.trainer_email || "",
          studentName: inq.name || "Student",
          studentEmail: inq.email || "",
          course: inq.course || "Training Inquiry",
          mode: inq.mode || "Online",
          location: inq.location || "Remote",
          budget: inq.budget || "",
          requirement: inq.requirement || "",
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setBannerMsg({ type: "err", text: data.error || "Could not send connection email." })
        return
      }
      setConnectedIds((prev) => {
        const next = new Set(prev)
        next.add(app.id)
        return next
      })
      setBannerMsg({
        type: "ok",
        text: `Intro email sent via Brevo to ${(data.sentTo || []).join(" & ")}!`,
      })
      await loadData(true)
    } catch (err: any) {
      setBannerMsg({ type: "err", text: err?.message || "Failed to connect trainer." })
    } finally {
      setBusyId(null)
    }
  }

  const handleExportCsv = () => {
    const headers = [
      "Student",
      "Course",
      "Mode",
      "Location",
      "Budget",
      "Status",
      "Applied Count",
      "Applied Trainers",
      "Requirement",
      "Created At",
    ]
    const escapeCsv = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`
    const rows = filteredInquiries.map((inq) => [
      inq.name || "Anonymous",
      inq.course || "",
      inq.mode || "",
      inq.location || "",
      inq.budget || "",
      inq.status,
      `${inq.appliedCount}/${inq.maxApplicants}`,
      inq.applicants
        .map((a) => `${a.trainer_name || "Trainer"}${a.trainer_email ? ` (${a.trainer_email})` : ""}`)
        .join(" | "),
      inq.requirement || "",
      inq.created_at || "",
    ])
    const csv = [headers.map(escapeCsv).join(","), ...rows.map((r) => r.map(escapeCsv).join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `celoris-student-inquiries-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filteredInquiries = inquiries.filter((inq) => {
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch =
      !q ||
      (inq.name || "").toLowerCase().includes(q) ||
      (inq.course || "").toLowerCase().includes(q) ||
      (inq.location || "").toLowerCase().includes(q) ||
      (inq.requirement || "").toLowerCase().includes(q) ||
      inq.applicants.some(
        (a) =>
          (a.trainer_name || "").toLowerCase().includes(q) ||
          (a.trainer_email || "").toLowerCase().includes(q)
      )

    const matchesStatus = filterStatus === "all" || inq.status.toLowerCase() === filterStatus
    const matchesApplicants =
      filterApplicants === "all" ||
      (filterApplicants === "has_applicants" && inq.appliedCount > 0) ||
      (filterApplicants === "full" && inq.appliedCount >= inq.maxApplicants) ||
      (filterApplicants === "unclaimed" && inq.appliedCount === 0)

    return matchesSearch && matchesStatus && matchesApplicants
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05070A] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-400 mx-auto" />
          <p className="mt-4 text-slate-300 text-sm">Loading Student Inquiries &amp; Trainer Applicants...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#05070A] text-slate-100">
      {/* Header */}
      <header className="bg-[#0B1017] border-b border-slate-800 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-between items-center gap-4 py-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/admin/dashboard")}
                className="text-slate-400 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div className="w-10 h-10 bg-emerald-500/15 border border-emerald-500/30 rounded-xl flex items-center justify-center">
                <UserCheck className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Student Inquiries &amp; Trainer Applicants</h1>
                <p className="text-xs text-slate-400">
                  Track every trainer who applies to a student inquiry (auto-closes at 3 trainers)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <LeadSync />
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadData(true)}
                disabled={refreshing}
                className="border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
              >
                <RefreshCw className={`h-4 w-4 mr-1.5 ${refreshing ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCsv}
                className="border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
              >
                <Download className="h-4 w-4 mr-1.5" />
                Export CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4 mr-1.5" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {bannerMsg && (
          <div
            className={`mb-5 px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between ${
              bannerMsg.type === "ok"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-300"
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button onClick={() => setBannerMsg(null)} className="text-xs opacity-70 hover:opacity-100 ml-4">
              Dismiss
            </button>
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="bg-[#0B1017] border-slate-800">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Total Inquiries</p>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#0B1017] border-slate-800">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 flex items-center justify-center">
                <Users className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">With Applicants</p>
                <p className="text-2xl font-bold text-white">
                  {stats.withApplicants}{" "}
                  <span className="text-xs font-medium text-amber-400">({stats.totalApplications} apps)</span>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#0B1017] border-slate-800">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                <Clock className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Open</p>
                <p className="text-2xl font-bold text-white">{stats.open}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#0B1017] border-slate-800">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-rose-500/15 flex items-center justify-center">
                <Lock className="h-5 w-5 text-rose-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Closed (3/3 Full)</p>
                <p className="text-2xl font-bold text-white">{stats.closed}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filters */}
        <Card className="bg-[#0B1017] border-slate-800 mb-6">
          <CardContent className="p-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by student, course, city, or applied trainer name / email..."
                className="pl-9 bg-[#05070A] border-slate-800 text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-md bg-[#05070A] border border-slate-800 text-sm text-slate-200"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={filterApplicants}
              onChange={(e) => setFilterApplicants(e.target.value)}
              className="px-3 py-2 rounded-md bg-[#05070A] border border-slate-800 text-sm text-slate-200"
            >
              <option value="all">All Applicant Counts</option>
              <option value="has_applicants">Has Trainer Applicants (1–3)</option>
              <option value="full">Full / Auto-Closed (3/3)</option>
              <option value="unclaimed">No Applicants Yet (0/3)</option>
            </select>
          </CardContent>
        </Card>

        {/* Inquiries List */}
        {filteredInquiries.length === 0 ? (
          <Card className="bg-[#0B1017] border-slate-800">
            <CardContent className="p-12 text-center text-slate-400">
              No student inquiries match your current filter.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredInquiries.map((inq) => {
              const isClosed = inq.status === "closed"
              return (
                <Card
                  key={inq.id}
                  className={`bg-[#0B1017] border transition-colors ${
                    inq.appliedCount > 0 ? "border-emerald-500/30" : "border-slate-800"
                  }`}
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      {/* Student Inquiry Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <h3 className="text-base font-bold text-white">{inq.name || "Anonymous Student"}</h3>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            {inq.course || "General Inquiry"}
                          </span>
                          {inq.budget && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              {inq.budget}
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                              isClosed
                                ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                                : inq.status === "contacted"
                                ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                                : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            }`}
                          >
                            {isClosed ? <Lock className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                            {inq.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mb-2">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-500" />
                            {inq.mode || "Online"} · {inq.location || "Remote"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-500" />
                            {inq.created_at
                              ? formatDistanceToNow(new Date(inq.created_at), { addSuffix: true })
                              : "Recently"}
                          </span>
                        </div>

                        {inq.requirement && (
                          <p className="text-sm text-slate-300 leading-relaxed">{inq.requirement}</p>
                        )}
                      </div>

                      {/* Right Controls */}
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                const lastApp = inq.applicants[inq.applicants.length - 1]
                                if (lastApp) handleRemoveApplicant(lastApp.id, inq.id)
                              }}
                              disabled={inq.appliedCount === 0 || busyId !== null}
                              title="Decrease applicant count by 1 (removes latest slot)"
                              className="w-6 h-6 rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-30 flex items-center justify-center transition-colors"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-xs font-bold text-slate-200 min-w-[116px] text-center">
                              {inq.appliedCount}/{inq.maxApplicants} Trainers
                            </span>
                            <button
                              onClick={() => handleAddOfflineApplicant(inq)}
                              disabled={inq.appliedCount >= inq.maxApplicants || busyId !== null}
                              title="Add +1 offline trainer application (auto-closes at 3/3)"
                              className="w-6 h-6 rounded-md border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 disabled:opacity-30 flex items-center justify-center transition-colors"
                            >
                              {busyId === `add-${inq.id}` ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Plus className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                          <div className="flex items-center justify-end gap-1 mt-1.5">
                            {[0, 1, 2].map((slot) => (
                              <span
                                key={slot}
                                className={`h-1.5 w-6 rounded-full ${
                                  slot < inq.appliedCount
                                    ? isClosed
                                      ? "bg-rose-500"
                                      : inq.appliedCount === 2
                                      ? "bg-amber-400"
                                      : "bg-emerald-400"
                                    : "bg-slate-700"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === inq.id}
                          onClick={() => handleToggleStatus(inq)}
                          className="border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs"
                        >
                          {busyId === inq.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : isClosed ? (
                            <>
                              <Unlock className="h-3.5 w-3.5 mr-1 text-emerald-400" />
                              Reopen
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5 mr-1 text-rose-400" />
                              Close
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Applied Trainers List */}
                    <div className="mt-4 pt-3.5 border-t border-slate-800/80">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-emerald-400" />
                          Applied Trainers ({inq.appliedCount}/{inq.maxApplicants})
                        </div>
                        {inq.appliedCount < inq.maxApplicants && (
                          <button
                            onClick={() => {
                              if (offlineFormLeadId === inq.id) {
                                setOfflineFormLeadId(null)
                              } else {
                                setOfflineFormLeadId(inq.id)
                                setOfflineName("")
                                setOfflineContact("")
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1 rounded-lg transition-colors"
                          >
                            <UserPlus className="h-3 w-3" />
                            {offlineFormLeadId === inq.id ? "Cancel" : "Add Offline Trainer"}
                          </button>
                        )}
                      </div>

                      {offlineFormLeadId === inq.id && (
                        <div className="mb-3 p-3 rounded-xl bg-[#05070A] border border-emerald-500/30 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <Input
                            value={offlineName}
                            onChange={(e) => setOfflineName(e.target.value)}
                            placeholder="Offline trainer name (e.g. Rahul Sharma)"
                            className="bg-slate-900 border-slate-700 text-xs text-white h-8"
                          />
                          <Input
                            value={offlineContact}
                            onChange={(e) => setOfflineContact(e.target.value)}
                            placeholder="Email or phone (optional)"
                            className="bg-slate-900 border-slate-700 text-xs text-white h-8"
                          />
                          <Button
                            size="sm"
                            disabled={busyId === `add-${inq.id}`}
                            onClick={() => handleAddOfflineApplicant(inq, offlineName, offlineContact)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-8 shrink-0"
                          >
                            {busyId === `add-${inq.id}` ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              "Save Offline Slot"
                            )}
                          </Button>
                        </div>
                      )}

                      {inq.applicants.length === 0 ? (
                        <p className="text-xs text-slate-500 italic">No trainers have applied to this inquiry yet.</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                          {inq.applicants.map((app, idx) => (
                            <div
                              key={app.id}
                              className="flex items-center justify-between gap-2 bg-[#05070A] border border-slate-800 rounded-xl px-3 py-2.5"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                                    #{idx + 1}
                                  </span>
                                  <span className="text-xs font-bold text-white truncate">
                                    {app.trainer_name || "Celoris Trainer"}
                                  </span>
                                </div>
                                {app.trainer_email && (
                                  <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate mt-1 pl-7">
                                    <Mail className="h-3 w-3 shrink-0 text-slate-500" />
                                    <span className="truncate">{app.trainer_email}</span>
                                  </div>
                                )}
                                <div className="text-[10px] text-slate-500 mt-0.5 pl-7">
                                  Applied{" "}
                                  {app.created_at
                                    ? formatDistanceToNow(new Date(app.created_at), { addSuffix: true })
                                    : "recently"}
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  onClick={() => handleConnectTrainer(inq, app)}
                                  disabled={busyId === `connect-${app.id}` || !app.trainer_email}
                                  title={
                                    app.trainer_email
                                      ? `Send shortlist intro email to ${app.trainer_email}`
                                      : "No email available for this trainer"
                                  }
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                                    connectedIds.has(app.id)
                                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                      : "bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-40"
                                  }`}
                                >
                                  {busyId === `connect-${app.id}` ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : connectedIds.has(app.id) ? (
                                    <>
                                      <CheckCircle className="h-3 w-3" /> Sent
                                    </>
                                  ) : (
                                    <>
                                      <Send className="h-3 w-3" /> Connect
                                    </>
                                  )}
                                </button>

                                <button
                                  onClick={() => handleRemoveApplicant(app.id, inq.id)}
                                  disabled={busyId === app.id}
                                  title="Remove trainer application & free this slot"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0"
                                >
                                  {busyId === app.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
