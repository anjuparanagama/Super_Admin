import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  AlertCircle,
  Check,
  Copy,
  KeyRound,
  Pencil,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react'
import { Modal } from '../../components/ui/modal.tsx'
import {
  platformService,
  type ReferralProgramConfig,
  type SuperAdminPartnerItem,
  type SuperAdminWithdrawalItem,
} from '../../services/platform.service.ts'

export const PartnersPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const initialTab = searchParams.get('tab')
  const [partners, setPartners] = useState<SuperAdminPartnerItem[]>([])
  const [withdrawals, setWithdrawals] = useState<SuperAdminWithdrawalItem[]>([])
  const [refConfig, setRefConfig] = useState<ReferralProgramConfig>({
    default_commission_percent: 10,
    default_level2_commission_percent: 3,
    signup_bonus_amount: 250,
    level2_signup_bonus_amount: 75,
    min_withdrawal_amount: 1000,
  })
  const [tab, setTab] = useState<'partners' | 'withdrawals' | 'rules'>(
    initialTab === 'withdrawals' || initialTab === 'rules' ? initialTab : 'partners'
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Add partner modal
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [promoCode, setPromoCode] = useState('')
  const [role, setRole] = useState<'partner' | 'master_partner'>('partner')
  const [commPct, setCommPct] = useState(10)
  const [l2Pct, setL2Pct] = useState(3)
  const [saving, setSaving] = useState(false)

  // Edit partner modal
  const [editingPartner, setEditingPartner] = useState<SuperAdminPartnerItem | null>(null)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editCode, setEditCode] = useState('')
  const [editRole, setEditRole] = useState<'partner' | 'master_partner'>('partner')
  const [editCommPct, setEditCommPct] = useState(10)
  const [editL2Pct, setEditL2Pct] = useState(3)
  const [savingEdit, setSavingEdit] = useState(false)

  // Reset password modal
  const [resetTarget, setResetTarget] = useState<SuperAdminPartnerItem | null>(null)
  const [resetPwd, setResetPwd] = useState('')
  const [resettingPwd, setResettingPwd] = useState(false)

  // Save global referral rules
  const [savingRules, setSavingRules] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      platformService.getPartners(),
      platformService.getWithdrawals(),
      platformService.getReferralConfig(),
    ])
      .then(([p, w, cfg]) => {
        if (!active) return
        setPartners(p)
        setWithdrawals(w)
        setRefConfig({
          default_commission_percent: Number(cfg.default_commission_percent),
          default_level2_commission_percent: Number(cfg.default_level2_commission_percent),
          signup_bonus_amount: Number(cfg.signup_bonus_amount),
          level2_signup_bonus_amount: Number(cfg.level2_signup_bonus_amount),
          min_withdrawal_amount: Number(cfg.min_withdrawal_amount),
        })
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

  const openAddModal = () => {
    setFullName('')
    setEmail('')
    setPhone('')
    setPassword('')
    setPromoCode('')
    setRole('partner')
    setCommPct(refConfig.default_commission_percent)
    setL2Pct(refConfig.default_level2_commission_percent)
    setIsAddOpen(true)
  }

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const created = await platformService.createPartner({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        referral_code: promoCode.trim() || undefined,
        role,
        commission_percent: commPct,
        level2_commission_percent: l2Pct,
      })
      setSuccessMsg(`Created partner '${created.full_name}' with promo code '${created.referral_code}'.`)
      setIsAddOpen(false)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create partner.')
    } finally {
      setSaving(false)
    }
  }

  const openEditModal = (p: SuperAdminPartnerItem) => {
    setEditingPartner(p)
    setEditName(p.full_name)
    setEditPhone(p.phone || '')
    setEditCode(p.referral_code)
    setEditRole((p.role === 'master_partner' ? 'master_partner' : 'partner'))
    setEditCommPct(Number(p.commission_percent))
    setEditL2Pct(Number(p.level2_commission_percent))
  }

  const handleEditPartner = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingPartner) return
    setSavingEdit(true)
    setError(null)
    try {
      const res = await platformService.updatePartnerStatus(editingPartner.id, {
        full_name: editName.trim(),
        phone: editPhone.trim() || undefined,
        referral_code: editCode.trim(),
        role: editRole,
        commission_percent: editCommPct,
        level2_commission_percent: editL2Pct,
      })
      setSuccessMsg(res.message)
      setEditingPartner(null)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update partner.')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resetTarget) return
    setResettingPwd(true)
    setError(null)
    try {
      const res = await platformService.resetPartnerPassword(resetTarget.id, resetPwd)
      setSuccessMsg(res.message)
      setResetTarget(null)
      setResetPwd('')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to reset partner password.')
    } finally {
      setResettingPwd(false)
    }
  }

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingRules(true)
    setError(null)
    try {
      const updated = await platformService.updateReferralConfig(refConfig)
      setRefConfig({
        default_commission_percent: Number(updated.default_commission_percent),
        default_level2_commission_percent: Number(updated.default_level2_commission_percent),
        signup_bonus_amount: Number(updated.signup_bonus_amount),
        level2_signup_bonus_amount: Number(updated.level2_signup_bonus_amount),
        min_withdrawal_amount: Number(updated.min_withdrawal_amount),
      })
      setSuccessMsg('Referral program payout & bonus rules saved.')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save referral rules.')
    } finally {
      setSavingRules(false)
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

  const handleCopyCode = (p: SuperAdminPartnerItem) => {
    void navigator.clipboard.writeText(p.referral_code)
    setCopiedId(p.id)
    window.setTimeout(() => setCopiedId((prev) => (prev === p.id ? null : prev)), 1500)
  }

  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Partners &amp; Referral Program</h2>
          <p className="text-xs text-slate-400 mt-1">
            Register Partner Dashboard users, assign unique promo codes, and configure commission &amp; signup payout rules.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Partner</span>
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

      <div className="flex flex-wrap items-center gap-2">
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
        <button
          type="button"
          onClick={() => setTab('rules')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
            tab === 'rules'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Payout &amp; Bonus Rules</span>
        </button>
      </div>

      {tab === 'rules' ? (
        <form
          onSubmit={handleSaveRules}
          className="rounded-3xl bg-slate-900 border border-slate-800 p-6 max-w-2xl space-y-5"
        >
          <div>
            <h3 className="text-sm font-bold text-white">Global Referral Payout &amp; Bonus Rules</h3>
            <p className="text-xs text-slate-400 mt-1">
              Controls how much referral partners earn on salon signups and paid SaaS subscriptions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Default Level 1 Commission (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={100}
                required
                value={refConfig.default_commission_percent}
                onChange={(e) =>
                  setRefConfig((prev) => ({
                    ...prev,
                    default_commission_percent: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
              <p className="text-[10px] text-slate-500 mt-1">Earned by direct partner on paid salon plans.</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Default Level 2 Upline Commission (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={100}
                required
                value={refConfig.default_level2_commission_percent}
                onChange={(e) =>
                  setRefConfig((prev) => ({
                    ...prev,
                    default_level2_commission_percent: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
              <p className="text-[10px] text-slate-500 mt-1">Earned by upline master partner.</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Salon Signup Bonus — L1 (LKR)
              </label>
              <input
                type="number"
                min={0}
                required
                value={refConfig.signup_bonus_amount}
                onChange={(e) =>
                  setRefConfig((prev) => ({
                    ...prev,
                    signup_bonus_amount: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
              <p className="text-[10px] text-slate-500 mt-1">Fixed reward credited when a salon signs up with promo code.</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Salon Signup Bonus — L2 Upline (LKR)
              </label>
              <input
                type="number"
                min={0}
                required
                value={refConfig.level2_signup_bonus_amount}
                onChange={(e) =>
                  setRefConfig((prev) => ({
                    ...prev,
                    level2_signup_bonus_amount: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Minimum Withdrawal Amount (LKR)
              </label>
              <input
                type="number"
                min={0}
                required
                value={refConfig.min_withdrawal_amount}
                onChange={(e) =>
                  setRefConfig((prev) => ({
                    ...prev,
                    min_withdrawal_amount: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={savingRules}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {savingRules ? 'Saving...' : 'Save Referral Rules'}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
          {tab === 'partners' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold">
                  <tr>
                    <th className="py-3.5 px-4">Partner</th>
                    <th className="py-3.5 px-4">Unique Promo Code</th>
                    <th className="py-3.5 px-4">Rates (L1 / L2)</th>
                    <th className="py-3.5 px-4">Referred Salons</th>
                    <th className="py-3.5 px-4">Wallet / Earned</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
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
                        <td className="py-3.5 px-4">
                          <div className="inline-flex items-center gap-1.5">
                            <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 font-mono font-bold text-indigo-300">
                              {p.referral_code}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(p)}
                              title="Copy Promo Code"
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                            >
                              {copiedId === p.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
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
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              title="Edit Partner & Promo Code"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResetTarget(p)
                                setResetPwd('')
                              }}
                              title="Reset Partner Password"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-amber-400 cursor-pointer"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePartner(p)}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                            >
                              {p.is_active ? 'Disable' : 'Enable'}
                            </button>
                          </div>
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
      )}

      {/* Register Partner Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Register Referral Partner"
        subtitle="Create a Partner Dashboard account with a unique promo code & commission rate"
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
              <label className="block text-xs font-medium text-slate-300 mb-1">Login Email</label>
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
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Unique Promo Code (leave blank to auto-generate)
            </label>
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              placeholder="e.g. NIMALI2026"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono uppercase text-white"
            />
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
                step="0.5"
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
                step="0.5"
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
              {saving ? 'Registering...' : 'Register Partner'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Partner Modal */}
      <Modal
        isOpen={Boolean(editingPartner)}
        onClose={() => setEditingPartner(null)}
        title="Edit Partner & Promo Code"
        subtitle={editingPartner?.email}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleEditPartner} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Phone</label>
              <input
                type="text"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Unique Promo Code</label>
              <input
                type="text"
                required
                minLength={3}
                value={editCode}
                onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono uppercase text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Partner Tier</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as 'partner' | 'master_partner')}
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
                step="0.5"
                min={0}
                max={100}
                value={editCommPct}
                onChange={(e) => setEditCommPct(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Level 2 (%)</label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={100}
                value={editL2Pct}
                onChange={(e) => setEditL2Pct(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
          </div>
          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingPartner(null)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reset Partner Password Modal */}
      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Partner Password"
        subtitle={resetTarget ? `${resetTarget.full_name} (${resetTarget.email})` : ''}
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleResetPassword} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              New Password (min 6 chars)
            </label>
            <input
              type="text"
              required
              minLength={6}
              value={resetPwd}
              onChange={(e) => setResetPwd(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
          </div>
          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resettingPwd}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {resettingPwd ? 'Resetting...' : 'Reset Password'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
