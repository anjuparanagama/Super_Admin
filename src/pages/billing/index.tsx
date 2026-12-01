import React, { useEffect, useState } from 'react'
import { AlertCircle, Check, Clock, CreditCard, Plus, Receipt, RefreshCw } from 'lucide-react'
import { Modal } from '../../components/ui/modal.tsx'
import type { PricingPlan } from '../../interface/plan.types.ts'
import type { SuperAdminSalon } from '../../interface/salon.types.ts'
import { plansService } from '../../services/plans.service.ts'
import { salonsService } from '../../services/salons.service.ts'
import {
  platformService,
  type BillingSubscriptionItem,
  type SaasPaymentItem,
} from '../../services/platform.service.ts'

export const BillingPage: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<BillingSubscriptionItem[]>([])
  const [payments, setPayments] = useState<SaasPaymentItem[]>([])
  const [salons, setSalons] = useState<SuperAdminSalon[]>([])
  const [plans, setPlans] = useState<PricingPlan[]>([])
  const [tab, setTab] = useState<'subscriptions' | 'payments'>('subscriptions')
  const [subFilter, setSubFilter] = useState<'all' | 'expiring_soon' | 'active' | 'past_due'>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Record payment modal
  const [isPayOpen, setIsPayOpen] = useState(false)
  const [paySalonId, setPaySalonId] = useState('')
  const [payPlanId, setPayPlanId] = useState('')
  const [payCycle, setPayCycle] = useState<'monthly' | 'yearly'>('monthly')
  const [payAmount, setPayAmount] = useState<number>(0)
  const [payMethod, setPayMethod] = useState('bank_transfer')
  const [payRef, setPayRef] = useState('')
  const [payNotes, setPayNotes] = useState('')
  const [activateSub, setActivateSub] = useState(true)
  const [savingPay, setSavingPay] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      platformService.getSubscriptions(subFilter),
      platformService.getPayments(),
      salonsService.getSalons(),
      plansService.getPlans(true),
    ])
      .then(([subs, pays, salonsRes, plansRes]) => {
        if (!active) return
        setSubscriptions(subs)
        setPayments(pays)
        setSalons(salonsRes.items)
        setPlans(plansRes)
        setError(null)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load billing data.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [subFilter, reloadKey])

  const openRecordModal = (presetSalonId?: string, presetPlanId?: string) => {
    const sId = presetSalonId || salons[0]?.id || ''
    const pId = presetPlanId || plans[0]?.id || ''
    const plan = plans.find((p) => p.id === pId)
    setPaySalonId(sId)
    setPayPlanId(pId)
    setPayCycle('monthly')
    setPayAmount(plan ? Number(plan.price_monthly) : 0)
    setPayMethod('bank_transfer')
    setPayRef('')
    setPayNotes('')
    setActivateSub(true)
    setIsPayOpen(true)
  }

  const handlePlanChangeInModal = (planId: string, cycle: 'monthly' | 'yearly') => {
    setPayPlanId(planId)
    setPayCycle(cycle)
    const plan = plans.find((p) => p.id === planId)
    if (plan) {
      setPayAmount(cycle === 'yearly' ? Number(plan.price_yearly) : Number(plan.price_monthly))
    }
  }

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingPay(true)
    setError(null)
    try {
      const res = await platformService.recordPayment({
        salon_id: paySalonId,
        plan_id: payPlanId,
        amount: payAmount,
        billing_cycle: payCycle,
        payment_method: payMethod,
        reference_number: payRef.trim() || undefined,
        notes: payNotes.trim() || undefined,
        activate_subscription: activateSub,
      })
      setSuccessMsg(res.message)
      setIsPayOpen(false)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to record payment.')
    } finally {
      setSavingPay(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Billing, Subscriptions &amp; Payments</h2>
          <p className="text-xs text-slate-400 mt-1">
            Monitor active &amp; expiring salon subscriptions and record manual bank/cash SaaS payments.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openRecordModal()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Payment</span>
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

      {/* Tabs & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('subscriptions')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === 'subscriptions'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Subscriptions Tracker ({subscriptions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === 'payments'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Payment History ({payments.length})
          </button>
        </div>

        {tab === 'subscriptions' && (
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'expiring_soon', label: 'Expiring <= 7d' },
                { id: 'active', label: 'Active' },
                { id: 'past_due', label: 'Past Due' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSubFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  subFilter === f.id
                    ? 'bg-slate-800 text-white border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
        {tab === 'subscriptions' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Salon</th>
                  <th className="py-3.5 px-4">Package</th>
                  <th className="py-3.5 px-4">Cycle</th>
                  <th className="py-3.5 px-4">Expires On</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {subscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No subscriptions found for this filter.
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-800/30">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{s.salon_name}</div>
                        <div className="text-[11px] text-slate-400">{s.owner_email || s.salon_phone}</div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-indigo-400">{s.plan_name}</td>
                      <td className="py-3.5 px-4 capitalize text-slate-300">{s.billing_cycle}</td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {s.current_period_end ? new Date(s.current_period_end).toLocaleDateString() : '—'}
                        {typeof s.days_remaining === 'number' && (
                          <span
                            className={`ml-2 text-[10px] font-mono ${
                              s.days_remaining <= 7 ? 'text-amber-400 font-bold' : 'text-slate-400'
                            }`}
                          >
                            ({s.days_remaining}d left)
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            s.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : s.status === 'past_due'
                                ? 'bg-rose-500/10 text-rose-400'
                                : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openRecordModal(s.salon_id, s.plan_id)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600/15 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Record Payment</span>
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
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Salon</th>
                  <th className="py-3.5 px-4">Plan</th>
                  <th className="py-3.5 px-4">Method &amp; Ref</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      <Receipt className="w-6 h-6 mx-auto mb-2 opacity-50" />
                      No SaaS payments recorded yet.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/30">
                      <td className="py-3.5 px-4 text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{new Date(p.paid_at).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">{p.salon_name || 'Salon'}</td>
                      <td className="py-3.5 px-4 text-indigo-400">{p.plan_name || '—'} ({p.billing_cycle})</td>
                      <td className="py-3.5 px-4 text-slate-300">
                        <span className="capitalize">{p.payment_method.replace('_', ' ')}</span>
                        {p.reference_number && (
                          <span className="ml-2 font-mono text-[11px] text-slate-400">#{p.reference_number}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                        {p.currency} {Number(p.amount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{p.recorded_by || 'Super Admin'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Manual Payment Modal */}
      <Modal
        isOpen={isPayOpen}
        onClose={() => setIsPayOpen(false)}
        title="Record Manual SaaS Payment"
        subtitle="Log bank transfer / cash payment and optionally renew subscription"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRecordPayment} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Salon</label>
            <select
              required
              value={paySalonId}
              onChange={(e) => setPaySalonId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            >
              {salons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.owner_email || s.phone})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Package</label>
              <select
                required
                value={payPlanId}
                onChange={(e) => handlePlanChangeInModal(e.target.value, payCycle)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Cycle</label>
              <select
                value={payCycle}
                onChange={(e) =>
                  handlePlanChangeInModal(payPlanId, e.target.value as 'monthly' | 'yearly')
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Amount (LKR)</label>
              <input
                type="number"
                min={0}
                required
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Payment Method</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="online">Online</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Reference / Slip No</label>
            <input
              type="text"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="e.g. HNB-992817"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={activateSub}
              onChange={(e) => setActivateSub(e.target.checked)}
            />
            <span>Activate / renew salon subscription immediately</span>
          </label>
          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsPayOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingPay}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {savingPay ? 'Recording...' : 'Save Payment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
