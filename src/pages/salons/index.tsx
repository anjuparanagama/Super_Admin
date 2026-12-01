import React, { useEffect, useState } from 'react'
import {
  AlertCircle,
  Check,
  CreditCard,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Power,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Trash2,
  Users,
} from 'lucide-react'
import { Modal } from '../../components/ui/modal.tsx'
import type { PricingPlan } from '../../interface/plan.types.ts'
import type { SalonDetailResponse, SuperAdminSalon } from '../../interface/salon.types.ts'
import { plansService } from '../../services/plans.service.ts'
import { salonsService } from '../../services/salons.service.ts'

export const SalonsPage: React.FC = () => {
  const [salons, setSalons] = useState<SuperAdminSalon[]>([])
  const [plans, setPlans] = useState<PricingPlan[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [search, setSearch] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState<string>('')

  // Assign plan modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
  const [selectedSalon, setSelectedSalon] = useState<SuperAdminSalon | null>(null)
  const [selectedPlanId, setSelectedPlanId] = useState<string>('')
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')
  const [submitting, setSubmitting] = useState(false)

  // Create salon & owner user modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [createFullName, setCreateFullName] = useState('')
  const [createEmail, setCreateEmail] = useState('')
  const [createPhone, setCreatePhone] = useState('')
  const [createPassword, setCreatePassword] = useState('')
  const [showCreatePassword, setShowCreatePassword] = useState(false)
  const [createSalonName, setCreateSalonName] = useState('')
  const [createSalonPhone, setCreateSalonPhone] = useState('')
  const [createCity, setCreateCity] = useState('')
  const [createAddress, setCreateAddress] = useState('')
  const [createPlanId, setCreatePlanId] = useState('')
  const [createBillingCycle, setCreateBillingCycle] = useState<'monthly' | 'yearly'>('monthly')
  const [createStatus, setCreateStatus] = useState<'active' | 'trialing'>('active')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  // Salon details, edit, reset password, delete modals
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [salonDetail, setSalonDetail] = useState<SalonDetailResponse | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)

  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editAddress, setEditAddress] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const [isResetPwdModalOpen, setIsResetPwdModalOpen] = useState(false)
  const [resetNewPassword, setResetNewPassword] = useState('')
  const [resettingPwd, setResettingPwd] = useState(false)

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [deletingSalon, setDeletingSalon] = useState(false)

  const [reloadKey, setReloadKey] = useState<number>(0)

  useEffect(() => {
    let active = true
    Promise.all([
      salonsService.getSalons(searchTerm.trim() || undefined),
      plansService.getPlans(true),
    ])
      .then(([salonsRes, plansRes]) => {
        if (active) {
          setSalons(salonsRes.items)
          setPlans(plansRes)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to fetch salons directory.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [searchTerm, reloadKey])

  const triggerReload = () => {
    setLoading(true)
    setReloadKey((k) => k + 1)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSearchTerm(search)
  }

  const handleOpenAssign = (salon: SuperAdminSalon) => {
    setSelectedSalon(salon)
    const requestedPlan = salon.pending_upgrade_plan
      ? plans.find((p) => p.name.toLowerCase() === salon.pending_upgrade_plan?.toLowerCase())
      : null

    if (requestedPlan) {
      setSelectedPlanId(requestedPlan.id)
      setBillingCycle((salon.pending_upgrade_cycle as 'monthly' | 'yearly') || 'monthly')
    } else {
      const matchingPlan = plans.find((p) => p.name === salon.current_plan_name)
      setSelectedPlanId(matchingPlan ? matchingPlan.id : (plans[0]?.id || ''))
      setBillingCycle((salon.billing_cycle as 'monthly' | 'yearly') || 'monthly')
    }
    setIsAssignModalOpen(true)
  }

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSalon || !selectedPlanId) return

    setSubmitting(true)
    setError(null)

    try {
      const res = await salonsService.assignSalonPlan(selectedSalon.id, {
        plan_id: selectedPlanId,
        billing_cycle: billingCycle,
        status: 'active',
        auto_renew: true,
      })
      setSuccessMsg(res.message)
      setIsAssignModalOpen(false)
      triggerReload()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Failed to assign subscription plan.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleOpenCreateModal = () => {
    setCreateFullName('')
    setCreateEmail('')
    setCreatePhone('')
    setCreatePassword('')
    setShowCreatePassword(false)
    setCreateSalonName('')
    setCreateSalonPhone('')
    setCreateCity('')
    setCreateAddress('')
    setCreatePlanId(plans[0]?.id || '')
    setCreateBillingCycle('monthly')
    setCreateStatus('active')
    setCreateError(null)
    setIsCreateModalOpen(true)
  }

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!createPlanId) {
      setCreateError('Please select a subscription package.')
      return
    }
    setCreating(true)
    setCreateError(null)
    setError(null)

    try {
      const res = await salonsService.createSalonUser({
        full_name: createFullName.trim(),
        email: createEmail.trim(),
        phone: createPhone.trim(),
        password: createPassword,
        salon_name: createSalonName.trim(),
        salon_phone: createSalonPhone.trim() || undefined,
        city: createCity.trim() || undefined,
        address: createAddress.trim() || undefined,
        plan_id: createPlanId,
        billing_cycle: createBillingCycle,
        subscription_status: createStatus,
        auto_renew: true,
      })
      setSuccessMsg(res.message)
      setIsCreateModalOpen(false)
      triggerReload()
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create salon & user.')
    } finally {
      setCreating(false)
    }
  }

  const handleOpenDetail = async (salon: SuperAdminSalon) => {
    setSelectedSalon(salon)
    setSalonDetail(null)
    setIsDetailModalOpen(true)
    setLoadingDetail(true)
    try {
      const detail = await salonsService.getSalonDetails(salon.id)
      setSalonDetail(detail)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load salon details.')
      setIsDetailModalOpen(false)
    } finally {
      setLoadingDetail(false)
    }
  }

  const handleOpenEdit = (salon: SuperAdminSalon) => {
    setSelectedSalon(salon)
    setEditName(salon.name)
    setEditEmail(salon.email || salon.owner_email || '')
    setEditPhone(salon.phone || '')
    setEditAddress(salon.address || '')
    setIsEditModalOpen(true)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSalon) return
    setSavingEdit(true)
    setError(null)
    try {
      const res = await salonsService.updateSalon(selectedSalon.id, {
        name: editName.trim(),
        email: editEmail.trim() || undefined,
        phone: editPhone.trim() || undefined,
        address: editAddress.trim() || undefined,
      })
      setSuccessMsg(res.message)
      setIsEditModalOpen(false)
      triggerReload()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update salon.')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleToggleStatus = async (salon: SuperAdminSalon) => {
    setError(null)
    try {
      const res = await salonsService.toggleSalonStatus(salon.id, !salon.is_active)
      setSuccessMsg(res.message)
      triggerReload()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update salon status.')
    }
  }

  const handleOpenResetPwd = (salon: SuperAdminSalon) => {
    setSelectedSalon(salon)
    setResetNewPassword('')
    setIsResetPwdModalOpen(true)
  }

  const handleResetPwdSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSalon) return
    setResettingPwd(true)
    setError(null)
    try {
      const res = await salonsService.resetOwnerPassword(selectedSalon.id, resetNewPassword)
      setSuccessMsg(res.message)
      setIsResetPwdModalOpen(false)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to reset owner password.')
    } finally {
      setResettingPwd(false)
    }
  }

  const handleOpenDelete = (salon: SuperAdminSalon) => {
    setSelectedSalon(salon)
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedSalon) return
    setDeletingSalon(true)
    setError(null)
    try {
      const res = await salonsService.deleteSalon(selectedSalon.id)
      setSuccessMsg(res.message)
      setIsDeleteModalOpen(false)
      triggerReload()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete salon.')
    } finally {
      setDeletingSalon(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Salons & Tenant Directory</h2>
          <p className="text-xs text-slate-400 mt-1">
            Registered salon businesses, account owners, active staff sizes, and SaaS subscription assignments.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Salon & User</span>
          </button>
          <button
            onClick={triggerReload}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh List</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-300">
            Dismiss
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-400 hover:text-emerald-300">
            Dismiss
          </button>
        </div>
      )}

      {/* Search Toolbar */}
      <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search salon name, email, or telephone number..."
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
        />
      </form>

      {/* Salons Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-sm">
        {loading && salons.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin text-indigo-400" />
            <span className="text-xs font-mono">Fetching salon directory...</span>
          </div>
        ) : salons.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No salon accounts found matching your query.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Salon Business</th>
                  <th className="py-3.5 px-4">Owner / Contact</th>
                  <th className="py-3.5 px-4">Location / Address</th>
                  <th className="py-3.5 px-4">Staff Count</th>
                  <th className="py-3.5 px-4">Current Plan</th>
                  <th className="py-3.5 px-4">Subscription</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {salons.map((salon) => (
                  <tr key={salon.id} className="hover:bg-slate-800/30 transition-colors">
                    {/* Salon Name & Slug */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                          <Store className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-100">{salon.name}</span>
                            {!salon.is_active && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[9px] font-bold uppercase">
                                Suspended
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            /{salon.slug || 'default'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Owner / Contact */}
                    <td className="py-4 px-4">
                      <div className="text-slate-200 font-medium">{salon.owner_name || 'Admin'}</div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                        <Mail className="w-3 h-3 text-slate-500" />
                        <span>{salon.email || salon.owner_email || 'No email registered'}</span>
                      </div>
                      {salon.phone && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-500" />
                          <span>{salon.phone}</span>
                        </div>
                      )}
                    </td>

                    {/* Address */}
                    <td className="py-4 px-4 max-w-xs">
                      <div className="flex items-start gap-1 text-slate-300">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                        <span className="truncate">{salon.address || 'Sri Lanka'}</span>
                      </div>
                    </td>

                    {/* Staff Count */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                        <Users className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{salon.staff_count} active staff</span>
                      </div>
                    </td>

                    {/* Plan */}
                    <td className="py-4 px-4">
                      {salon.pending_upgrade_plan ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse">
                            <Sparkles className="w-2.5 h-2.5" />
                            Req: {salon.pending_upgrade_plan} ({salon.pending_upgrade_cycle || 'monthly'})
                          </span>
                          <div className="text-[10px] text-slate-400">
                            Current: {salon.current_plan_name || 'None'}
                          </div>
                          {salon.pending_upgrade_notes && (
                            <div className="text-[10px] text-amber-300/80 italic max-w-[200px] truncate" title={salon.pending_upgrade_notes}>
                              Note: {salon.pending_upgrade_notes}
                            </div>
                          )}
                        </div>
                      ) : salon.current_plan_name ? (
                        <div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            <Sparkles className="w-2.5 h-2.5" />
                            {salon.current_plan_name}
                          </span>
                          <div className="text-[10px] text-slate-400 capitalize mt-0.5">
                            {salon.billing_cycle || 'monthly'} billing
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No Plan Assigned</span>
                      )}
                    </td>

                    {/* Subscription Status */}
                    <td className="py-4 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase font-mono ${
                          salon.subscription_status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-slate-800 text-slate-400 border border-slate-700/60'
                        }`}
                      >
                        {salon.subscription_status || 'NONE'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(salon)}
                          title="View Details & Usage"
                          className="p-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(salon)}
                          title="Edit Salon"
                          className="p-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenResetPwd(salon)}
                          title="Reset Owner Password"
                          className="p-1.5 rounded-lg bg-slate-800/70 hover:bg-amber-500/20 text-amber-400 transition-colors cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(salon)}
                          title={salon.is_active ? 'Suspend Salon' : 'Activate Salon'}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            salon.is_active
                              ? 'bg-slate-800/70 hover:bg-rose-500/20 text-rose-400'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(salon)}
                          title="Delete Salon"
                          className="p-1.5 rounded-lg bg-slate-800/70 hover:bg-rose-500/20 text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenAssign(salon)}
                          className="px-2.5 py-1.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-xs font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Plan</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ASSIGN PLAN MODAL */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Assign SaaS Subscription Plan"
        subtitle={`Tenant: ${selectedSalon?.name}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Select Pricing Plan Tier
            </label>
            <div className="space-y-2">
              {plans.map((p) => (
                <label
                  key={p.id}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedPlanId === p.id
                      ? 'bg-indigo-600/10 border-indigo-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="plan_choice"
                      checked={selectedPlanId === p.id}
                      onChange={() => setSelectedPlanId(p.id)}
                      className="text-indigo-600"
                    />
                    <div>
                      <div className="text-xs font-semibold">{p.name}</div>
                      <div className="text-[10px] text-slate-400">
                        Up to {p.max_staff} staff · {p.max_services} services
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-right font-mono">
                    LKR {Number(p.price_monthly).toLocaleString()}
                    <span className="text-[10px] text-slate-400 font-normal"> /mo</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Billing Cycle</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                  billingCycle === 'yearly'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                Yearly Billing (Discounted)
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !selectedPlanId}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Assigning...' : 'Confirm Subscription'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Salon & Owner User Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add New Salon & User"
        subtitle="Directly create a salon business, owner login account, and assign a package"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {createError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{createError}</span>
            </div>
          )}

          {/* Owner Account Details */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Owner Account Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Owner Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={createFullName}
                  onChange={(e) => setCreateFullName(e.target.value)}
                  placeholder="e.g. Nimali Perera"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Login Email <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={createEmail}
                  onChange={(e) => setCreateEmail(e.target.value)}
                  placeholder="owner@salon.lk"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Owner Phone <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={createPhone}
                  onChange={(e) => setCreatePhone(e.target.value)}
                  placeholder="0771234567"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Password <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCreatePassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full pl-3 pr-9 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatePassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    aria-label={showCreatePassword ? 'Hide password' : 'Show password'}
                  >
                    {showCreatePassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Salon Business Details */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Salon Business Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Salon Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={createSalonName}
                  onChange={(e) => setCreateSalonName(e.target.value)}
                  placeholder="e.g. Velvet Rose Salon"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Salon Phone (optional)
                </label>
                <input
                  type="text"
                  value={createSalonPhone}
                  onChange={(e) => setCreateSalonPhone(e.target.value)}
                  placeholder="Defaults to owner phone"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  City (optional)
                </label>
                <input
                  type="text"
                  value={createCity}
                  onChange={(e) => setCreateCity(e.target.value)}
                  placeholder="e.g. Colombo"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Address (optional)
                </label>
                <input
                  type="text"
                  value={createAddress}
                  onChange={(e) => setCreateAddress(e.target.value)}
                  placeholder="Street address"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Package Assignment */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Assign Subscription Package
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {plans.map((p) => (
                <label
                  key={p.id}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    createPlanId === p.id
                      ? 'bg-indigo-600/10 border-indigo-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="create_plan_choice"
                      checked={createPlanId === p.id}
                      onChange={() => setCreatePlanId(p.id)}
                      className="text-indigo-600"
                    />
                    <div>
                      <div className="text-xs font-semibold">{p.name}</div>
                      <div className="text-[10px] text-slate-400">
                        Up to {p.max_staff} staff · {p.max_services} services · {p.max_products || 25} products
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-right font-mono">
                    LKR {Number(p.price_monthly).toLocaleString()}
                    <span className="text-[10px] text-slate-400 font-normal"> /mo</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Billing Cycle</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateBillingCycle('monthly')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      createBillingCycle === 'monthly'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateBillingCycle('yearly')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      createBillingCycle === 'yearly'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    Yearly
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Subscription Status</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateStatus('active')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      createStatus === 'active'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateStatus('trialing')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      createStatus === 'trialing'
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    Trialing
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating || !createPlanId}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Salon & Assign Package'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Salon Details & Quota Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={salonDetail?.name || selectedSalon?.name || 'Salon Details'}
        subtitle={`Owner: ${salonDetail?.owner_email || selectedSalon?.owner_email || '—'}`}
        maxWidth="max-w-2xl"
      >
        {loadingDetail ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
            <span className="text-xs">Loading tenant metrics...</span>
          </div>
        ) : salonDetail ? (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Staff Used', used: salonDetail.staff_count, max: salonDetail.max_staff },
                { label: 'Services Used', used: salonDetail.services_count, max: salonDetail.max_services },
                { label: 'Products Used', used: salonDetail.products_count, max: salonDetail.max_products },
              ].map((q) => (
                <div key={q.label} className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">{q.label}</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {q.used} <span className="text-xs font-normal text-slate-400">/ {q.max}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-slate-400">Active Plan</div>
                <div className="font-semibold text-indigo-400 mt-0.5">
                  {salonDetail.current_plan_name || 'None'} ({salonDetail.billing_cycle || 'monthly'})
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Period Expiry</div>
                <div className="font-semibold text-slate-200 mt-0.5">
                  {salonDetail.current_period_end
                    ? new Date(salonDetail.current_period_end).toLocaleDateString()
                    : '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Referral Code</div>
                <div className="font-mono text-slate-200 mt-0.5">{salonDetail.referral_code || '—'}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Status</div>
                <div className={`font-semibold mt-0.5 ${salonDetail.is_active ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {salonDetail.is_active ? 'Active' : 'Suspended'}
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Staff Members ({salonDetail.staff_members.length})
              </h4>
              <div className="max-h-36 overflow-y-auto space-y-1.5">
                {salonDetail.staff_members.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-800"
                  >
                    <div>
                      <span className="font-medium text-slate-200">{st.name}</span>
                      <span className="ml-2 text-[11px] text-slate-400">{st.email || st.phone}</span>
                    </div>
                    <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {st.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Edit Salon Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Salon Details"
        subtitle={selectedSalon?.name}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleEditSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Salon Name</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Phone</label>
            <input
              type="text"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Address</label>
            <input
              type="text"
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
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

      {/* Reset Owner Password Modal */}
      <Modal
        isOpen={isResetPwdModalOpen}
        onClose={() => setIsResetPwdModalOpen(false)}
        title="Reset Owner Password"
        subtitle={`Salon: ${selectedSalon?.name} (${selectedSalon?.owner_email || 'Owner'})`}
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleResetPwdSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              New Password (min 6 chars)
            </label>
            <input
              type="text"
              required
              minLength={6}
              value={resetNewPassword}
              onChange={(e) => setResetNewPassword(e.target.value)}
              placeholder="Enter new login password"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsResetPwdModalOpen(false)}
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

      {/* Delete Salon Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Salon Account"
        subtitle={selectedSalon?.name}
        maxWidth="max-w-sm"
      >
        <div className="space-y-4 text-xs text-slate-300">
          <p>
            Are you sure you want to permanently delete{' '}
            <strong className="text-white">{selectedSalon?.name}</strong> and its owner/staff login accounts? This action cannot be undone.
          </p>
          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deletingSalon}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {deletingSalon ? 'Deleting...' : 'Delete Permanently'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
