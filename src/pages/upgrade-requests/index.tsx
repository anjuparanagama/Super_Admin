import React, { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  PhoneCall,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Check,
  AlertCircle,
  XCircle,
} from 'lucide-react'
import { Modal } from '../../components/ui/modal.tsx'
import type { PlanUpgradeRequestItem } from '../../interface/upgrade-request.types.ts'
import { upgradeRequestsService } from '../../services/upgrade-requests.service.ts'

export const UpgradeRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<PlanUpgradeRequestItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'rejected'>('all')
  const [search, setSearch] = useState<string>('')

  // Confirmation modal state
  const [selectedRequest, setSelectedRequest] = useState<PlanUpgradeRequestItem | null>(null)
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [isActivating, setIsActivating] = useState(false)

  // Reject modal state
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [isRejecting, setIsRejecting] = useState(false)

  const [reloadKey, setReloadKey] = useState<number>(0)

  const fetchRequests = () => {
    setLoading(true)
    upgradeRequestsService
      .getRequests(statusFilter)
      .then((res) => {
        setRequests(res.items || [])
        setError(null)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to fetch upgrade requests.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchRequests()
  }, [statusFilter, reloadKey])

  const handleOpenConfirm = (item: PlanUpgradeRequestItem) => {
    setSelectedRequest(item)
    setIsConfirmModalOpen(true)
  }

  const handleExecuteActivation = async () => {
    if (!selectedRequest) return
    setIsActivating(true)
    setError(null)

    try {
      const res = await upgradeRequestsService.confirmRequest(selectedRequest.id)
      setSuccessMsg(
        res.message ||
          `Activated plan '${selectedRequest.requested_plan_name}' for ${selectedRequest.salon_name} successfully!`
      )
      setIsConfirmModalOpen(false)
      setReloadKey((k) => k + 1)
      setTimeout(() => setSuccessMsg(null), 5000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to confirm plan activation.')
    } finally {
      setIsActivating(false)
    }
  }

  const handleOpenReject = (item: PlanUpgradeRequestItem) => {
    setSelectedRequest(item)
    setRejectReason('')
    setIsRejectModalOpen(true)
  }

  const handleExecuteReject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRequest || !rejectReason.trim()) return
    setIsRejecting(true)
    setError(null)
    try {
      const res = await upgradeRequestsService.rejectRequest(selectedRequest.id, rejectReason.trim())
      setSuccessMsg(res.message || 'Plan upgrade request rejected.')
      setIsRejectModalOpen(false)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to reject request.')
    } finally {
      setIsRejecting(false)
    }
  }

  // Filter in memory by search term
  const filteredRequests = requests.filter((r) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      r.salon_name.toLowerCase().includes(q) ||
      (r.contact_phone && r.contact_phone.toLowerCase().includes(q)) ||
      (r.user_email && r.user_email.toLowerCase().includes(q)) ||
      r.requested_plan_name.toLowerCase().includes(q)
    )
  })

  const pendingCount = requests.filter((r) => r.status === 'pending').length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">Plan Change Requests</h1>
            {pendingCount > 0 && (
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 animate-pulse">
                {pendingCount} Pending Call
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review customer package upgrade inquiries, call the salon owner to verify details, and activate their chosen tier.
          </p>
        </div>

        <button
          onClick={() => setReloadKey((k) => k + 1)}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-300 hover:text-white">
            &times;
          </button>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-300 hover:text-white">
            &times;
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { key: 'all' as const, label: 'All Requests', badge: undefined },
            { key: 'pending' as const, label: 'Pending Review', badge: pendingCount },
            { key: 'confirmed' as const, label: 'Confirmed & Active', badge: undefined },
            { key: 'rejected' as const, label: 'Rejected', badge: undefined },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                statusFilter === tab.key
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-slate-950 font-bold">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search salon, phone, email..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
          />
        </div>
      </div>

      {/* Requests Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        {loading && requests.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
            <span>Loading plan change requests...</span>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <Sparkles className="w-6 h-6 mx-auto mb-2 text-slate-500 opacity-60" />
            <p className="font-semibold text-slate-300">No plan change requests found</p>
            <p className="text-[11px] text-slate-500 mt-1">
              When salon owners request a package upgrade from their Salon POS, it will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800 font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Salon / Tenant</th>
                  <th className="py-3.5 px-4">Owner & Phone Contact</th>
                  <th className="py-3.5 px-4">Requested Plan</th>
                  <th className="py-3.5 px-4">Current Plan</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-800/30 transition-colors">
                    {/* Salon */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                          <Store className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-100">{req.salon_name}</div>
                          <div className="text-[10px] text-slate-400">
                            Requested: {new Date(req.requested_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Owner & Contact */}
                    <td className="py-4 px-4">
                      {req.contact_phone ? (
                        <a
                          href={`tel:${req.contact_phone}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:underline hover:text-indigo-300"
                          title="Click to call customer"
                        >
                          <PhoneCall className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{req.contact_phone}</span>
                        </a>
                      ) : (
                        <span className="text-slate-500 italic">No phone registered</span>
                      )}
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
                        <Mail className="w-3 h-3 text-slate-500" />
                        <span>{req.user_email || 'Owner'}</span>
                      </div>
                    </td>

                    {/* Requested Plan */}
                    <td className="py-4 px-4">
                      <div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          <Sparkles className="w-2.5 h-2.5" />
                          {req.requested_plan_name}
                        </span>
                        <div className="text-[10px] text-slate-400 capitalize mt-0.5 font-medium">
                          {req.requested_billing_cycle} billing cycle
                        </div>
                        {req.notes && (
                          <div className="text-[10px] text-slate-400 italic max-w-xs mt-1 truncate" title={req.notes}>
                            &ldquo;{req.notes}&rdquo;
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Current Plan */}
                    <td className="py-4 px-4">
                      <span className="text-slate-400 text-xs">
                        {req.current_plan_name || 'Starter / None'}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      {req.status === 'confirmed' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <Check className="w-3 h-3" />
                          Confirmed & Active
                        </span>
                      ) : req.status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <XCircle className="w-3 h-3" />
                          Rejected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          <Clock className="w-3 h-3" />
                          Pending Review
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-right">
                      {req.status === 'pending' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenConfirm(req)}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <PhoneCall className="w-3 h-3" />
                            <span>Confirm</span>
                          </button>
                          <button
                            onClick={() => handleOpenReject(req)}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/20 font-semibold text-xs transition-all inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-medium capitalize">{req.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CONFIRMATION & ACTIVATION MODAL */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        title="Confirm Plan Upgrade Activation"
        subtitle={`Tenant: ${selectedRequest?.salon_name}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Customer Phone to Call:</div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <Phone className="w-4 h-4 text-indigo-400" />
              <span>{selectedRequest?.contact_phone || 'No phone provided'}</span>
            </div>
            {selectedRequest?.user_email && (
              <div className="text-xs text-slate-400">Owner Email: {selectedRequest.user_email}</div>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 space-y-1.5">
            <div className="text-[11px] text-indigo-300 font-semibold uppercase">Target Subscription</div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{selectedRequest?.requested_plan_name}</span>
              <span className="capitalize text-xs font-normal text-slate-300">
                ({selectedRequest?.requested_billing_cycle})
              </span>
            </div>
            {selectedRequest?.notes && (
              <div className="text-xs text-slate-300 italic">Notes: &ldquo;{selectedRequest.notes}&rdquo;</div>
            )}
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            By confirming, the salon&apos;s subscription will be immediately updated and their features and quotas will unlock in real-time.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsConfirmModalOpen(false)}
              className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isActivating}
              onClick={handleExecuteActivation}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition cursor-pointer flex items-center gap-2"
            >
              {isActivating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>Confirm & Activate Plan</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Reject Request Modal */}
      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title="Reject Plan Upgrade Request"
        subtitle={selectedRequest ? `${selectedRequest.salon_name} — ${selectedRequest.requested_plan_name}` : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleExecuteReject} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Rejection Reason <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              minLength={2}
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Payment slip not verified / Customer requested cancellation"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsRejectModalOpen(false)}
              className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isRejecting || !rejectReason.trim()}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {isRejecting ? 'Rejecting...' : 'Reject Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
