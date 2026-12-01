import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  Clock,
  RefreshCw,
  Search,
  Wallet,
  XCircle,
} from 'lucide-react'
import { Modal } from '../../components/ui/modal.tsx'
import { StatCard } from '../../components/ui/stat-card.tsx'
import {
  platformService,
  type SuperAdminWithdrawalItem,
} from '../../services/platform.service.ts'

type StatusFilter = 'all' | 'pending' | 'processed' | 'rejected'

export const WithdrawalRequestsPage: React.FC = () => {
  const [withdrawals, setWithdrawals] = useState<SuperAdminWithdrawalItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [search, setSearch] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  // Process modal (confirm Mark Paid or Reject with optional note)
  const [actionTarget, setActionTarget] = useState<{
    item: SuperAdminWithdrawalItem
    status: 'processed' | 'rejected'
  } | null>(null)
  const [actionNote, setActionNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    platformService
      .getWithdrawals()
      .then((list) => {
        if (active) {
          setWithdrawals(list)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load withdrawal requests.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const summary = useMemo(() => {
    const pending = withdrawals.filter((w) => w.status === 'pending')
    const paid = withdrawals.filter((w) => w.status === 'processed' || w.status === 'approved')
    const rejected = withdrawals.filter((w) => w.status === 'rejected')
    const pendingTotal = pending.reduce((sum, w) => sum + Number(w.amount || 0), 0)
    const paidTotal = paid.reduce((sum, w) => sum + Number(w.amount || 0), 0)
    return {
      pendingCount: pending.length,
      pendingTotal,
      paidCount: paid.length,
      paidTotal,
      rejectedCount: rejected.length,
    }
  }, [withdrawals])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return withdrawals.filter((w) => {
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'processed'
          ? w.status === 'processed' || w.status === 'approved'
          : w.status === statusFilter)
      if (!matchesStatus) return false
      if (!q) return true
      return (
        w.partner_name.toLowerCase().includes(q) ||
        w.partner_email.toLowerCase().includes(q) ||
        w.request_id.toLowerCase().includes(q) ||
        w.bank_name.toLowerCase().includes(q) ||
        w.account_name.toLowerCase().includes(q) ||
        w.account_number.toLowerCase().includes(q)
      )
    })
  }, [withdrawals, statusFilter, search])

  const openActionModal = (item: SuperAdminWithdrawalItem, status: 'processed' | 'rejected') => {
    setActionTarget({ item, status })
    setActionNote(
      status === 'processed'
        ? `Paid via bank transfer (${item.bank_name})`
        : ''
    )
  }

  const handleConfirmProcess = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!actionTarget) return
    setSubmitting(true)
    setError(null)
    setSuccessMsg(null)
    try {
      const res = await platformService.processWithdrawal(
        actionTarget.item.id,
        actionTarget.status,
        actionNote.trim() || undefined
      )
      setSuccessMsg(res.message)
      setActionTarget(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to process withdrawal request.')
    } finally {
      setSubmitting(false)
    }
  }

  const formatMoney = (amount: number | string, currency = 'LKR') => {
    const num = Number(amount || 0)
    return `${currency} ${(isNaN(num) ? 0 : num).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Withdrawal Requests</h2>
          <p className="text-xs text-slate-400 mt-1">
            Review and process bank withdrawal requests submitted from the Partner Referral Dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700/60 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Pending Requests"
          value={summary.pendingCount}
          subtitle="Awaiting Super Admin review"
          icon={Clock}
          iconColor="text-amber-400 bg-amber-500/10 border-amber-500/20"
        />
        <StatCard
          title="Pending Payout Total"
          value={formatMoney(summary.pendingTotal)}
          subtitle="Reserved in partner wallets"
          icon={Wallet}
          iconColor="text-indigo-400 bg-indigo-500/10 border-indigo-500/20"
        />
        <StatCard
          title="Total Paid Out"
          value={formatMoney(summary.paidTotal)}
          subtitle={`${summary.paidCount} completed payout${summary.paidCount !== 1 ? 's' : ''}`}
          icon={Check}
          iconColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
        />
        <StatCard
          title="Rejected / Refunded"
          value={summary.rejectedCount}
          subtitle="Returned to partner balance"
          icon={XCircle}
          iconColor="text-rose-400 bg-rose-500/10 border-rose-500/20"
        />
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 gap-1 self-start">
          {(['all', 'pending', 'processed', 'rejected'] as StatusFilter[]).map((key) => {
            const label =
              key === 'all'
                ? `All (${withdrawals.length})`
                : key === 'pending'
                  ? `Pending (${summary.pendingCount})`
                  : key === 'processed'
                    ? `Paid (${summary.paidCount})`
                    : `Rejected (${summary.rejectedCount})`
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === key
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search partner, bank, account, ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Request ID</th>
                <th className="py-3.5 px-4">Partner</th>
                <th className="py-3.5 px-4">Bank Details</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Requested</th>
                <th className="py-3.5 px-4">Note</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading && withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Loading withdrawal requests...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No withdrawal requests match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-300">{w.request_id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{w.partner_name}</div>
                      <div className="text-[11px] text-slate-400">{w.partner_email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <div>
                        {w.bank_name} · {w.branch_name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {w.account_name} ({w.account_number})
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-400 whitespace-nowrap">
                      {formatMoney(w.amount, w.currency)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          w.status === 'pending'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : w.status === 'processed' || w.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {w.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                      <div>{new Date(w.created_at).toLocaleDateString()}</div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(w.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 max-w-[200px] truncate" title={w.note || ''}>
                      {w.note || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {w.status === 'pending' ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => openActionModal(w, 'processed')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" />
                            <span>Mark Paid</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openActionModal(w, 'rejected')}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-400 hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 capitalize">
                          {w.processed_at
                            ? `${w.status} · ${new Date(w.processed_at).toLocaleDateString()}`
                            : w.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Process / Reject Modal */}
      <Modal
        isOpen={Boolean(actionTarget)}
        onClose={() => !submitting && setActionTarget(null)}
        title={
          actionTarget?.status === 'processed'
            ? 'Confirm Bank Payout'
            : 'Reject Withdrawal Request'
        }
      >
        {actionTarget && (
          <form onSubmit={handleConfirmProcess} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Partner</span>
                <span className="font-semibold text-white">{actionTarget.item.partner_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount</span>
                <span className="font-mono font-bold text-amber-400">
                  {formatMoney(actionTarget.item.amount, actionTarget.item.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Bank Account</span>
                <span className="text-slate-200">
                  {actionTarget.item.bank_name} · {actionTarget.item.account_number}
                </span>
              </div>
            </div>

            {actionTarget.status === 'rejected' && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
                Rejecting this request will automatically refund{' '}
                <strong>{formatMoney(actionTarget.item.amount, actionTarget.item.currency)}</strong> back
                to the partner&apos;s wallet balance.
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {actionTarget.status === 'processed'
                  ? 'Transfer Reference / Note (optional)'
                  : 'Rejection Reason (optional)'}
              </label>
              <textarea
                rows={3}
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                placeholder={
                  actionTarget.status === 'processed'
                    ? 'e.g. Bank transfer ref #123456'
                    : 'e.g. Invalid bank account number'
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setActionTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                  actionTarget.status === 'processed'
                    ? 'bg-emerald-600 hover:bg-emerald-500'
                    : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                {submitting
                  ? 'Processing...'
                  : actionTarget.status === 'processed'
                    ? 'Confirm Mark Paid'
                    : 'Confirm Reject & Refund'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
