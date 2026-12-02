import React, { useEffect, useState } from 'react'
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Edit2,
  Globe,
  Layers,
  LayoutDashboard,
  Package,
  Plus,
  RefreshCw,
  Scissors,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { Modal } from '../../components/ui/modal.tsx'
import type {
  PricingPlan,
  PricingPlanCreatePayload,
  PricingPlanUpdatePayload,
} from '../../interface/plan.types.ts'
import { plansService } from '../../services/plans.service.ts'

export interface SystemPageCategory {
  id: string
  name: string
  route: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  features: {
    id: string
    name: string
    description: string
    isProOnly?: boolean
  }[]
}

export const SYSTEM_PAGE_CATEGORIES: SystemPageCategory[] = [
  {
    id: 'dashboard',
    name: 'Dashboard Page',
    route: '/dashboard',
    icon: LayoutDashboard,
    features: [
      {
        id: 'dashboard_overview',
        name: 'Dashboard & Real-time Metrics',
        description: 'Revenue totals, appointments counter, customer counts, and today summary overview',
      },
      {
        id: 'dashboard_charts',
        name: 'Revenue Trends & Performance Charts',
        description: '7-day booking trends, service popularity breakdown, and order volume analytics',
      },
    ],
  },
  {
    id: 'appointments',
    name: 'Appointments Page',
    route: '/appointments',
    icon: Calendar,
    features: [
      {
        id: 'appointments_calendar',
        name: 'Appointment Booking & Calendar',
        description: 'Interactive timeslot booking, specialist assignment, and calendar scheduling',
      },
      {
        id: 'appointments_workflow',
        name: 'Booking Status Workflow',
        description: 'Approve, confirm, checkout, in-progress, complete, or cancel appointments',
      },
      {
        id: 'appointments_invoice',
        name: 'Invoice Generator & WhatsApp Share',
        description: 'Printable bill generator, thermal receipts, and 1-click WhatsApp invoice share',
      },
    ],
  },
  {
    id: 'pos_checkout',
    name: 'Walk-in POS Terminal Page',
    route: '/checkout',
    icon: CreditCard,
    features: [
      {
        id: 'pos_direct_billing',
        name: 'Walk-in POS Terminal & Direct Billing',
        description: 'Fast walk-in checkout counter, service + product unified cart, and instant billing',
      },
      {
        id: 'pos_multi_payment',
        name: 'Multi-Payment Tender (Cash, Card, QR)',
        description: 'Split payments, card transaction recording, and cash change calculations',
      },
      {
        id: 'pos_discounts',
        name: 'Discounts & Custom Adjustments',
        description: 'Apply percentage or flat discounts, promo coupons, and custom tax adjustments',
      },
    ],
  },
  {
    id: 'services',
    name: 'Services Catalog Page',
    route: '/services',
    icon: Scissors,
    features: [
      {
        id: 'services_catalog',
        name: 'Service Catalog & Pricing Setup',
        description: 'Service treatment listings, custom duration, price tag, and description setup',
      },
      {
        id: 'services_categories',
        name: 'Service Category Organization',
        description: 'Group treatments by Hair, Nails, Facial, Bridal, and Spa categories',
      },
      {
        id: 'share_service_catalog',
        name: 'Share Service Catalog Link',
        description: 'Generate & share public service catalog links via WhatsApp and social media',
        isProOnly: true,
      },
    ],
  },
  {
    id: 'products',
    name: 'Products & Inventory Page',
    route: '/products',
    icon: Package,
    features: [
      {
        id: 'products_inventory',
        name: 'Retail Product Inventory Tracking',
        description: 'Stock count monitoring, SKU/barcode lookup, and retail product catalog',
      },
      {
        id: 'products_alerts',
        name: 'Low-Stock Automatic Alerts',
        description: 'Real-time warning alerts when inventory drops below safe reorder threshold',
      },
      {
        id: 'share_product_catalog',
        name: 'Share Product Catalog Link',
        description: 'Generate & share public retail product catalog links via WhatsApp and social media',
        isProOnly: true,
      },
    ],
  },
  {
    id: 'web_orders',
    name: 'Web Orders Page (Share Web)',
    route: '/orders',
    icon: ShoppingBag,
    badge: 'Pro Tier Only',
    features: [
      {
        id: 'web_orders_management',
        name: 'Web Orders Management & Pickup Checkout',
        description: 'View, track, mark ready, checkout, and print bills for Share Web product orders',
        isProOnly: true,
      },
    ],
  },
  {
    id: 'customers',
    name: 'Customers Directory Page',
    route: '/customers',
    icon: Users,
    features: [
      {
        id: 'customers_directory',
        name: 'Client Directory & Profile Cards',
        description: 'Client contact database, phone numbers, visit counts, and total spending',
      },
      {
        id: 'customers_history',
        name: 'Treatment & Visit History',
        description: 'Detailed past appointment logs, preferred stylists, and invoice archive',
      },
    ],
  },
  {
    id: 'staff',
    name: 'Staff & Stylists Page',
    route: '/staff',
    icon: UserCheck,
    features: [
      {
        id: 'staff_management',
        name: 'Staff & Stylist Management',
        description: 'Staff page access, stylist roster, roles, phone, and assigned services (Multi-staff tiers)',
        isProOnly: true,
      },
      {
        id: 'staff_commissions',
        name: 'Staff Commission Tracking & Payouts',
        description: 'Tiered service commission tracking and automated monthly stylist earnings',
        isProOnly: true,
      },
    ],
  },
  {
    id: 'ledger',
    name: 'Financial Ledger Page',
    route: '/ledger',
    icon: BookOpen,
    features: [
      {
        id: 'ledger_income',
        name: 'Income & Daily Sales Ledger',
        description: 'Daily revenue receipts, payment method breakdowns, and settlement history',
      },
      {
        id: 'ledger_expenses',
        name: 'Operating Expense Management',
        description: 'Track rent, utility bills, salon supplies, staff salaries, and petty cash',
        isProOnly: true,
      },
      {
        id: 'ledger_profit',
        name: 'Net Profit & Cashflow Analytics',
        description: 'Automated income minus expenses calculation for accurate salon profit margins',
        isProOnly: true,
      },
    ],
  },
  {
    id: 'shared_web',
    name: 'Shared Web (Online Booking Website)',
    route: '/settings?section=shared-web',
    icon: Globe,
    badge: 'Pro Tier Only',
    features: [
      {
        id: 'shared_web_site',
        name: 'Shared Web (Online Salon Booking Website)',
        description: 'Dedicated public website (salora.app/s/<salon>) for 24/7 customer appointments',
        isProOnly: true,
      },
      {
        id: 'shared_web_branding',
        name: 'Custom Web Themes & Online SEO',
        description: '5 luxury salon color themes, cover banner, social media links, and SEO tags',
        isProOnly: true,
      },
    ],
  },
  {
    id: 'settings',
    name: 'Settings & Security Page',
    route: '/settings',
    icon: Settings,
    features: [
      {
        id: 'custom_branding',
        name: 'Custom Branding & Receipts Logo',
        description: 'Upload salon logo on digital and printed receipts with custom invoice footer',
      },
      {
        id: 'role_permissions',
        name: 'Role-based Security & Permissions Matrix',
        description: 'Staff Role Settings, Permission Matrix, and Login & Shift Policies for team access control',
        isProOnly: true,
      },
      {
        id: 'inapp_notifications',
        name: 'In-app Notifications & Alerts',
        description: 'Real-time popover alerts for pending bookings, inventory, and settlements',
      },
    ],
  },
]

// Flat list of all feature names for quick matching
const ALL_SYSTEM_FEATURE_NAMES = SYSTEM_PAGE_CATEGORIES.flatMap((c) => c.features.map((f) => f.name))

export const PlansPage: React.FC = () => {
  const [plans, setPlans] = useState<PricingPlan[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null)

  // Form states
  const [formName, setFormName] = useState('')
  const [formCode, setFormCode] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formMonthly, setFormMonthly] = useState<number>(0)
  const [formYearly, setFormYearly] = useState<number>(0)
  const [formStaff, setFormStaff] = useState<number>(1)
  const [formServices, setFormServices] = useState<number>(5)
  const [formProducts, setFormProducts] = useState<number>(25)
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([])
  const [customFeatureInput, setCustomFeatureInput] = useState<string>('')
  const [formIsActive, setFormIsActive] = useState(true)
  const [formIsPopular, setFormIsPopular] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [reloadKey, setReloadKey] = useState<number>(0)

  // UI state for accordion in modal
  const [expandedPages, setExpandedPages] = useState<Record<string, boolean>>({
    dashboard: true,
    appointments: true,
    pos_checkout: true,
    services: true,
    products: true,
    customers: true,
    staff: true,
    ledger: true,
    shared_web: true,
    settings: true,
  })

  useEffect(() => {
    let active = true
    plansService
      .getPlans()
      .then((data) => {
        if (active) {
          setPlans(data)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to fetch pricing plans.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const triggerReload = () => {
    setLoading(true)
    setReloadKey((k) => k + 1)
  }

  const resetForm = () => {
    setFormName('')
    setFormCode('')
    setFormDesc('')
    setFormMonthly(3500)
    setFormYearly(36000)
    setFormStaff(1)
    setFormServices(5)
    setFormProducts(25)
    // Starter defaults: all non-Pro features
    const starterFeatures = SYSTEM_PAGE_CATEGORIES.flatMap((c) =>
      c.features.filter((f) => !f.isProOnly).map((f) => f.name)
    )
    setSelectedFeatures(starterFeatures)
    setCustomFeatureInput('')
    setFormIsActive(true)
    setFormIsPopular(false)
    setSelectedPlan(null)
  }

  const handleOpenCreate = () => {
    resetForm()
    setIsCreateOpen(true)
  }

  const handleOpenEdit = (plan: PricingPlan) => {
    setSelectedPlan(plan)
    setFormName(plan.name)
    setFormCode(plan.code)
    setFormDesc(plan.description || '')
    setFormMonthly(plan.price_monthly)
    setFormYearly(plan.price_yearly)
    setFormStaff(plan.max_staff)
    setFormServices(plan.max_services)
    setFormProducts(plan.max_products || 25)
    setSelectedFeatures(plan.features || [])
    setCustomFeatureInput('')
    setFormIsActive(plan.is_active)
    setFormIsPopular(plan.is_popular)
    setIsEditOpen(true)
  }

  const handleOpenDelete = (plan: PricingPlan) => {
    setSelectedPlan(plan)
    setIsDeleteOpen(true)
  }

  const applyPreset = (preset: 'starter' | 'pro' | 'enterprise') => {
    if (preset === 'starter') {
      setFormName('Starter Boutique')
      setFormCode('starter')
      setFormDesc('Essential salon point-of-sale and appointment management for solo stylists & boutique salons.')
      setFormMonthly(3500)
      setFormYearly(36000)
      setFormStaff(1)
      setFormServices(5)
      setFormProducts(25)
      setFormIsPopular(false)
      // Starter: only standard non-pro features (Shared Web is OFF)
      const starterFeatures = SYSTEM_PAGE_CATEGORIES.flatMap((c) =>
        c.features.filter((f) => !f.isProOnly).map((f) => f.name)
      )
      setSelectedFeatures(starterFeatures)
    } else if (preset === 'pro') {
      setFormName('Professional Salon & Spa')
      setFormCode('pro')
      setFormDesc('Comprehensive operations system with multi-stylist commissions, retail inventory, and automated client alerts.')
      setFormMonthly(6500)
      setFormYearly(68000)
      setFormStaff(3)
      setFormServices(25)
      setFormProducts(50)
      setFormIsPopular(true)
      // Pro: includes all features including Shared Web & Commission tracking
      const proFeatures = SYSTEM_PAGE_CATEGORIES.flatMap((c) => c.features.map((f) => f.name))
      setSelectedFeatures(proFeatures)
    } else if (preset === 'enterprise') {
      setFormName('Elite Salon & Spa')
      setFormCode('enterprise')
      setFormDesc('Maximum scale, unlimited volume, and priority VIP support for high-volume luxury salons & spas.')
      setFormMonthly(12500)
      setFormYearly(130000)
      setFormStaff(10)
      setFormServices(50)
      setFormProducts(100)
      setFormIsPopular(false)
      // Enterprise: all features plus custom tags
      const allFeatures = SYSTEM_PAGE_CATEGORIES.flatMap((c) => c.features.map((f) => f.name))
      setSelectedFeatures([
        ...allFeatures,
        'Dedicated Account Manager & VIP Support',
        'Custom API & Accounting Export',
      ])
    }
  }

  const isFeatureSelected = (featureName: string) => {
    return selectedFeatures.some(
      (f) =>
        f.toLowerCase() === featureName.toLowerCase() ||
        f.toLowerCase().includes(featureName.toLowerCase()) ||
        featureName.toLowerCase().includes(f.toLowerCase())
    )
  }

  const toggleFeature = (featureName: string) => {
    if (isFeatureSelected(featureName)) {
      setSelectedFeatures((prev) =>
        prev.filter(
          (f) =>
            f.toLowerCase() !== featureName.toLowerCase() &&
            !f.toLowerCase().includes(featureName.toLowerCase()) &&
            !featureName.toLowerCase().includes(f.toLowerCase())
        )
      )
    } else {
      setSelectedFeatures((prev) => [...prev, featureName])
    }
  }

  const togglePageAllFeatures = (category: SystemPageCategory) => {
    const pageFeatureNames = category.features.map((f) => f.name)
    const allAreChecked = pageFeatureNames.every((name) => isFeatureSelected(name))

    if (allAreChecked) {
      // Uncheck all for this page
      setSelectedFeatures((prev) =>
        prev.filter((f) => !pageFeatureNames.some((pfn) => pfn.toLowerCase() === f.toLowerCase()))
      )
    } else {
      // Check all for this page
      setSelectedFeatures((prev) => Array.from(new Set([...prev, ...pageFeatureNames])))
    }
  }

  const toggleAccordion = (pageId: string) => {
    setExpandedPages((prev) => ({
      ...prev,
      [pageId]: !prev[pageId],
    }))
  }

  const selectAllFeatures = () => {
    setSelectedFeatures((prev) => Array.from(new Set([...prev, ...ALL_SYSTEM_FEATURE_NAMES])))
  }

  const clearAllFeatures = () => {
    setSelectedFeatures([])
  }

  const addCustomFeature = () => {
    const trimmed = customFeatureInput.trim()
    if (!trimmed) return
    if (!selectedFeatures.includes(trimmed)) {
      setSelectedFeatures((prev) => [...prev, trimmed])
    }
    setCustomFeatureInput('')
  }

  const removeCustomFeature = (item: string) => {
    setSelectedFeatures((prev) => prev.filter((f) => f !== item))
  }

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const payload: PricingPlanCreatePayload = {
      name: formName.trim(),
      code: formCode.trim().toLowerCase(),
      description: formDesc.trim() || undefined,
      price_monthly: Number(formMonthly),
      price_yearly: Number(formYearly),
      currency: 'LKR',
      max_branches: 1,
      max_staff: Number(formStaff),
      max_services: Number(formServices),
      max_products: Number(formProducts),
      features: selectedFeatures,
      is_active: formIsActive,
      is_popular: formIsPopular,
    }

    try {
      await plansService.createPlan(payload)
      setSuccessMsg(`Plan '${formName}' created successfully!`)
      setIsCreateOpen(false)
      triggerReload()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Failed to create plan.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPlan) return

    setSubmitting(true)
    setError(null)

    const payload: PricingPlanUpdatePayload = {
      name: formName.trim(),
      code: formCode.trim().toLowerCase(),
      description: formDesc.trim() || undefined,
      price_monthly: Number(formMonthly),
      price_yearly: Number(formYearly),
      max_branches: 1,
      max_staff: Number(formStaff),
      max_services: Number(formServices),
      max_products: Number(formProducts),
      features: selectedFeatures,
      is_active: formIsActive,
      is_popular: formIsPopular,
    }

    try {
      await plansService.updatePlan(selectedPlan.id, payload)
      setSuccessMsg(`Plan '${formName}' updated successfully!`)
      setIsEditOpen(false)
      triggerReload()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Failed to update plan.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteSubmit = async () => {
    if (!selectedPlan) return
    setSubmitting(true)
    setError(null)

    try {
      await plansService.deletePlan(selectedPlan.id)
      setSuccessMsg(`Plan '${selectedPlan.name}' deleted successfully!`)
      setIsDeleteOpen(false)
      triggerReload()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Failed to delete plan.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleActive = async (plan: PricingPlan) => {
    try {
      await plansService.togglePlanStatus(plan.id, { is_active: !plan.is_active })
      setPlans((prev) =>
        prev.map((p) => (p.id === plan.id ? { ...p, is_active: !p.is_active } : p))
      )
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      }
    }
  }

  const formatPrice = (val: number) => {
    return `LKR ${Number(val).toLocaleString('en-US', { minimumFractionDigits: 0 })}`
  }

  // Renders the Page-by-Page Categorized Feature Checklist inside Modals
  const renderFeaturesCheckboxSection = () => {
    return (
      <div className="space-y-4 pt-2 border-t border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <label className="block text-xs font-bold text-slate-200">
              Salon_POS Page Access & Capabilities (Categorized Page-by-Page)
            </label>
            <p className="text-[11px] text-slate-400">
              Tick the individual pages and granular features to unlock for salons on this plan.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selectAllFeatures}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
            >
              Select All
            </button>
            <span className="text-slate-600">·</span>
            <button
              type="button"
              onClick={clearAllFeatures}
              className="text-[11px] text-slate-400 hover:text-slate-300 font-medium cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* List of Pages and their Sub-Features */}
        <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
          {SYSTEM_PAGE_CATEGORIES.map((page) => {
            const Icon = page.icon
            const isExpanded = expandedPages[page.id] !== false
            const pageFeatureNames = page.features.map((f) => f.name)
            const enabledCount = pageFeatureNames.filter((name) => isFeatureSelected(name)).length
            const isAllPageSelected = enabledCount === pageFeatureNames.length

            return (
              <div
                key={page.id}
                className="rounded-2xl border border-slate-800/90 bg-slate-950/70 overflow-hidden transition-all shadow-xs"
              >
                {/* Page Accordion Header */}
                <div className="flex items-center justify-between p-3 bg-slate-900/60 border-b border-slate-800/60">
                  <div
                    onClick={() => toggleAccordion(page.id)}
                    className="flex items-center gap-2.5 cursor-pointer flex-1 select-none"
                  >
                    <div className="flex size-7 items-center justify-center rounded-lg bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{page.name}</span>
                        <span className="font-mono text-[10px] text-slate-500 rounded bg-slate-800 px-1.5 py-0.2">
                          {page.route}
                        </span>
                        {page.badge && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                            {page.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {enabledCount} of {page.features.length} capabilities enabled
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePageAllFeatures(page)}
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md transition cursor-pointer ${
                        isAllPageSelected
                          ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {isAllPageSelected ? 'All Ticked' : 'Tick Page'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAccordion(page.id)}
                      className="p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {isExpanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Sub-Features Checkbox Grid */}
                {isExpanded && (
                  <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-950/40">
                    {page.features.map((feat) => {
                      const isChecked = isFeatureSelected(feat.name)
                      const isSharedWeb = feat.id.includes('shared_web')

                      return (
                        <div
                          key={feat.id}
                          onClick={() => toggleFeature(feat.name)}
                          className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 select-none ${
                            isChecked
                              ? isSharedWeb
                                ? 'bg-pink-950/30 border-pink-500/60 shadow-xs'
                                : 'bg-indigo-950/30 border-indigo-500/60 shadow-xs'
                              : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}} // handled by parent onClick
                            className="mt-0.5 size-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 cursor-pointer pointer-events-none shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-xs font-semibold ${
                                  isChecked ? 'text-white' : 'text-slate-300'
                                }`}
                              >
                                {feat.name}
                              </span>
                              {feat.isProOnly && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                  Pro
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                              {feat.description}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Custom Feature Add Field */}
        <div className="pt-2 border-t border-slate-800/80">
          <label className="block text-[11px] font-medium text-slate-400 mb-1">
            Additional Custom Feature Tag (Optional)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customFeatureInput}
              onChange={(e) => setCustomFeatureInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addCustomFeature()
                }
              }}
              placeholder="e.g. Dedicated Account Manager & VIP Support"
              className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={addCustomFeature}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              Add
            </button>
          </div>

          {/* Active Features Badges Summary */}
          {selectedFeatures.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {selectedFeatures.map((f, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 text-[10px] border border-slate-700"
                >
                  <span className="truncate max-w-[200px]">{f}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeCustomFeature(f)
                    }}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">SaaS Pricing Plans</h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure subscription tiers, staff & service quotas, and toggle system page capabilities available to salon owners.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={triggerReload}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Plan</span>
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
          <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-300 cursor-pointer">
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
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-400 hover:text-emerald-300 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Plan Cards Grid */}
      {loading && plans.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-400">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-400" />
          <span className="text-xs font-mono">Loading pricing plans...</span>
        </div>
      ) : plans.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900 border border-slate-800 text-center">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No Pricing Plans Configured</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Get started by creating your first subscription tier (e.g. Starter, Professional, or Enterprise).
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Plan</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 flex flex-col justify-between border transition-all ${
                plan.is_popular
                  ? 'bg-gradient-to-b from-slate-900 via-indigo-950/20 to-slate-900 border-indigo-500/50 shadow-xl shadow-indigo-500/10'
                  : 'bg-slate-900/90 border-slate-800 shadow-sm'
              }`}
            >
              <div>
                {/* Badges Bar */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-semibold uppercase text-slate-400">
                    CODE: {plan.code}
                  </span>
                  <div className="flex items-center gap-2">
                    {plan.is_popular && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" /> Popular
                      </span>
                    )}
                    <button
                      onClick={() => handleToggleActive(plan)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer transition-colors ${
                        plan.is_active
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                          : 'bg-slate-800 text-slate-400 border border-slate-700/60 hover:bg-slate-700'
                      }`}
                    >
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                </div>

                {/* Plan Name & Desc */}
                <h3 className="text-lg font-bold text-white tracking-tight">{plan.name}</h3>
                <p className="text-xs text-slate-400 mt-1 min-h-[32px]">
                  {plan.description || 'General commercial salon subscription tier.'}
                </p>

                {/* Pricing Block */}
                <div className="mt-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold text-white tracking-tight">
                      {formatPrice(plan.price_monthly)}
                    </span>
                    <span className="text-xs text-slate-400">/ month</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 font-mono">
                    Yearly: {formatPrice(plan.price_yearly)} / year
                  </div>
                </div>

                {/* Quotas: Staff, Services, Products */}
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded-xl bg-slate-800/40 border border-slate-800">
                    <div className="font-bold text-white">{plan.max_staff}</div>
                    <div className="text-[10px] text-slate-400">Staff Limit</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800/40 border border-slate-800">
                    <div className="font-bold text-white">{plan.max_services}</div>
                    <div className="text-[10px] text-slate-400">Services</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-800/40 border border-slate-800">
                    <div className="font-bold text-white">{plan.max_products || 25}</div>
                    <div className="text-[10px] text-slate-400">Products</div>
                  </div>
                </div>

                {/* Features list */}
                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Included Capabilities ({plan.features ? plan.features.length : 0})
                    </span>
                  </div>
                  {plan.features && plan.features.length > 0 ? (
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {plan.features.slice(0, 6).map((f, i) => {
                        const isShared = f.toLowerCase().includes('shared web')
                        return (
                          <li key={i} className="flex items-center gap-2">
                            {isShared ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-pink-500/20 text-pink-300 border border-pink-500/30 text-[10px] font-bold">
                                🌐 {f}
                              </span>
                            ) : (
                              <>
                                <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                <span className="truncate">{f}</span>
                              </>
                            )}
                          </li>
                        )
                      })}
                      {plan.features.length > 6 && (
                        <li className="text-[11px] text-slate-400 italic">
                          +{plan.features.length - 6} more capabilities & pages enabled
                        </li>
                      )}
                    </ul>
                  ) : (
                    <div className="text-xs text-slate-400 italic">No specific features enabled.</div>
                  )}
                </div>
              </div>

              {/* Bottom Actions & Subscriber Count */}
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                  <span>
                    {plan.subscriber_count} subscriber{plan.subscriber_count !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(plan)}
                    title="Edit Plan"
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOpenDelete(plan)}
                    title="Delete Plan"
                    className="p-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create New SaaS Pricing Tier"
        subtitle="Define package quotas and check unlocked pages & functions"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {/* Quick Preset Buttons */}
          <div className="p-3 rounded-2xl bg-indigo-950/20 border border-indigo-900/50 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Quick Presets (Click to autofill quotas & ticks)
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('starter')}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 transition font-medium cursor-pointer"
              >
                🚀 Starter (1 Staff, 5 Svcs, 25 Prods)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('pro')}
                className="px-2.5 py-1 rounded-lg bg-pink-950/40 hover:bg-pink-900/40 border border-pink-700/60 text-xs text-pink-200 transition font-medium cursor-pointer"
              >
                ⭐ Pro (3 Staff, 25 Svcs, 50 Prods + Shared Web)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('enterprise')}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 transition font-medium cursor-pointer"
              >
                👑 Enterprise (10 Staff, 50 Svcs, 100 Prods)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Plan Name</label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Starter Boutique"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Unique Code (Slug)
              </label>
              <input
                type="text"
                required
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                placeholder="e.g. starter"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
            <input
              type="text"
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Short tagline or summary for this tier"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Monthly Price (LKR)</label>
              <input
                type="number"
                min="0"
                step="100"
                required
                value={formMonthly}
                onChange={(e) => setFormMonthly(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Yearly Price (LKR)</label>
              <input
                type="number"
                min="0"
                step="500"
                required
                value={formYearly}
                onChange={(e) => setFormYearly(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Quotas: Staff, Services, Products */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Staff Limit</label>
              <input
                type="number"
                min="1"
                required
                value={formStaff}
                onChange={(e) => setFormStaff(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Services Limit</label>
              <input
                type="number"
                min="1"
                required
                value={formServices}
                onChange={(e) => setFormServices(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Products Limit</label>
              <input
                type="number"
                min="1"
                required
                value={formProducts}
                onChange={(e) => setFormProducts(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Checkboxes for Pages & Functions */}
          {renderFeaturesCheckboxSection()}

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={formIsActive}
                onChange={(e) => setFormIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700 focus:ring-0"
              />
              <span>Plan is Active (Available for purchase)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={formIsPopular}
                onChange={(e) => setFormIsPopular(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700 focus:ring-0"
              />
              <span>Highlight as "Popular"</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create Plan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT MODAL */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title={`Edit Plan: ${selectedPlan?.name}`}
        subtitle="Modify limits, quotas, and toggle system pages & functions"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {/* Quick Preset Buttons */}
          <div className="p-3 rounded-2xl bg-indigo-950/20 border border-indigo-900/50 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Apply Standard Quotas & Ticks
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('starter')}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 transition font-medium cursor-pointer"
              >
                🚀 Starter (1 Staff, 5 Svcs, 25 Prods)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('pro')}
                className="px-2.5 py-1 rounded-lg bg-pink-950/40 hover:bg-pink-900/40 border border-pink-700/60 text-xs text-pink-200 transition font-medium cursor-pointer"
              >
                ⭐ Pro (3 Staff, 25 Svcs, 50 Prods + Shared Web)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('enterprise')}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 transition font-medium cursor-pointer"
              >
                👑 Enterprise (10 Staff, 50 Svcs, 100 Prods)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Plan Name</label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Unique Code (Slug)
              </label>
              <input
                type="text"
                required
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
            <input
              type="text"
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Monthly Price (LKR)</label>
              <input
                type="number"
                min="0"
                step="100"
                required
                value={formMonthly}
                onChange={(e) => setFormMonthly(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Yearly Price (LKR)</label>
              <input
                type="number"
                min="0"
                step="500"
                required
                value={formYearly}
                onChange={(e) => setFormYearly(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Quotas: Staff, Services, Products */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Staff Limit</label>
              <input
                type="number"
                min="1"
                required
                value={formStaff}
                onChange={(e) => setFormStaff(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Services Limit</label>
              <input
                type="number"
                min="1"
                required
                value={formServices}
                onChange={(e) => setFormServices(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Products Limit</label>
              <input
                type="number"
                min="1"
                required
                value={formProducts}
                onChange={(e) => setFormProducts(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Checkboxes for Pages & Functions */}
          {renderFeaturesCheckboxSection()}

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={formIsActive}
                onChange={(e) => setFormIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700 focus:ring-0"
              />
              <span>Plan is Active</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={formIsPopular}
                onChange={(e) => setFormIsPopular(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700 focus:ring-0"
              />
              <span>Popular Tag</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE MODAL */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Confirm Plan Deletion"
        subtitle="Permanent removal of plan template"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            Are you sure you want to permanently delete plan{' '}
            <strong className="text-white">"{selectedPlan?.name}"</strong>?
          </p>

          {selectedPlan && selectedPlan.subscriber_count > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs">
              ⚠️ Warning: This plan currently has{' '}
              <strong>{selectedPlan.subscriber_count} active subscriber(s)</strong>. The system will
              prevent deletion while active subscriptions exist. Please deactivate instead.
            </div>
          )}

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button
              onClick={() => setIsDeleteOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteSubmit}
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-600/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default PlansPage
