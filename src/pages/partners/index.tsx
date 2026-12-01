import React, { useEffect, useState } from 'react'
import { AlertCircle, Check, Plus, RefreshCw, Users, Wallet, XCircle } from 'lucide-react'
import { Modal } from '../../components/ui/modal.tsx'
import {
  platformService,
  type SuperAdminPartnerItem,
  type SuperAdminWithdrawalItem,
} from '../../services/platform.service.ts'

export const PartnersPage: React.FC = () => {
  const [partners, setPartners] = useState<SuperAdminPartnerItem[]>([])
  const [withdrawals, setWithdrawals] = useState<SuperAdminWithdrawalItem[]>([])
  const [tab, setTab] = useState<'partners' | 'withdrawals'>('partners')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Add partner modal
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'partner' | 'master_partner'>('partner')
  const [commPct, setCommPct] = useState(10)
  const [l2Pct, setL2Pct] = useState(3)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([platformService.getPartners(), platformService.getWithdrawals()])
      .then(([p, w]) => {
        if (!active) return
        setPartners(p)
        setWithdrawals(w)
        setError(null)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load partners.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await platformService.createPartner({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        role,
        commission_percent: commPct,
        level2_commission_percent: l2Pct,
      })
      setSuccessMsg(`Created partner '${fullName.trim()}' successfully.`)
      setIsAddOpen(false)
      setFullName('')
      setEmail('')
      setPhone('')
      setPassword('')
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create partner.')
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePartner = async (p: SuperAdminPartnerItem) => {
    setError(null)
    try {
      const res = await platformService.updatePartnerStatus(p.id, { is_active: !p.is_active })
      setSuccessMsg(res.message)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update partner.')
    }
  }

  const handleProcessWithdrawal = async (
    w: SuperAdminWithdrawalItem,
    status: 'processed' | 'rejected'
  ) => {
    setError(null)
    try {
      const res = await platformService.processWithdrawal(w.id, status)
      setSuccessMsg(res.message)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to process withdrawal.')
    }
  }

  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Partners &amp; Referral Payouts</h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage sales partners, referral codes, commissions, and withdrawal requests.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Partner</span>
          </button>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('partners')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
            tab === 'partners'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Partners ({partners.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('withdrawals')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
            tab === 'withdrawals'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>Withdrawals ({withdrawals.length})</span>
          {pendingWithdrawals > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold">
              {pendingWithdrawals}
            </span>
          )}
        </button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
        {tab === 'partners' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Partner</th>
                  <th className="py-3.5 px-4">Referral Code</th>
                  <th className="py-3.5 px-4">Rates (L1 / L2)</th>
                  <th className="py-3.5 px-4">Referred Salons</th>
                  <th className="py-3.5 px-4">Wallet / Earned</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {partners.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      No partners registered yet.
                    </td>
                  </tr>
                ) : (
                  partners.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/30">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{p.full_name}</div>
                        <div className="text-[11px] text-slate-400">{p.email}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-400">{p.referral_code}</td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {p.commission_percent}% / {p.level2_commission_percent}%
                      </td>
                      <td className="py-3.5 px-4 text-slate-200 font-semibold">{p.referred_salons_count}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-emerald-400">
                          LKR {Number(p.wallet_balance).toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Total: LKR {Number(p.total_commissions).toLocaleString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            p.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}
                        >
                          {p.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleTogglePartner(p)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                        >
                          {p.is_active ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Request ID</th>
                  <th className="py-3.5 px-4">Partner</th>
                  <th className="py-3.5 px-4">Bank Details</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {withdrawals.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No partner withdrawal requests yet.
                    </td>
                  </tr>
                ) : (
                  withdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-800/30">
                      <td className="py-3.5 px-4 font-mono text-slate-300">{w.request_id}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{w.partner_name}</div>
                        <div className="text-[11px] text-slate-400">{w.partner_email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        <div>{w.bank_name} · {w.branch_name}</div>
                        <div className="text-[11px] text-slate-400">{w.account_name} ({w.account_number})</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                        {w.currency} {Number(w.amount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-800 text-slate-300">
                          {w.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {w.status === 'pending' ? (
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleProcessWithdrawal(w, 'processed')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              <span>Mark Paid</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleProcessWithdrawal(w, 'rejected')}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-400 hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500 capitalize">{w.status}</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add New Sales Partner"
        subtitle="Create a referral partner account with auto-generated referral code"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreatePartner} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Partner Tier</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'partner' | 'master_partner')}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              >
                <option value="partner">Partner</option>
                <option value="master_partner">Master Partner</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Level 1 (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={commPct}
                onChange={(e) => setCommPct(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Level 2 (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={l2Pct}
                onChange={(e) => setL2Pct(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
          </div>
          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create Partner'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
