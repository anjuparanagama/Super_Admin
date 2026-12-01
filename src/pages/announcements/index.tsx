import React, { useEffect, useState } from 'react'
import { AlertCircle, Check, Megaphone, Plus, Snowflake, Trash2, Wrench } from 'lucide-react'
import { Modal } from '../../components/ui/modal.tsx'
import {
  platformService,
  type AnnouncementItem,
  type PlatformConfigPayload,
} from '../../services/platform.service.ts'

export const AnnouncementsPage: React.FC = () => {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([])
  const [config, setConfig] = useState<PlatformConfigPayload>({
    seasonal_theme: 'xmas',
    maintenance_mode: false,
    maintenance_message: 'Scheduled maintenance is in progress.',
  })
  const [savingConfig, setSavingConfig] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // New announcement modal
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [severity, setSeverity] = useState<'info' | 'promo' | 'warning' | 'maintenance'>('info')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([platformService.getAnnouncements(), platformService.getPlatformConfig()])
      .then(([anns, cfg]) => {
        if (!active) return
        setAnnouncements(anns)
        setConfig(cfg)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load platform controls.')
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const handleSaveConfig = async (next: PlatformConfigPayload) => {
    setSavingConfig(true)
    setError(null)
    try {
      const updated = await platformService.updatePlatformConfig(next)
      setConfig(updated)
      setSuccessMsg('Platform theme & maintenance settings saved.')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save platform settings.')
    } finally {
      setSavingConfig(false)
    }
  }

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    setError(null)
    try {
      await platformService.createAnnouncement({
        title: title.trim(),
        message: message.trim(),
        severity,
        is_active: true,
      })
      setSuccessMsg('Broadcast announcement published to all salons.')
      setIsAddOpen(false)
      setTitle('')
      setMessage('')
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to publish announcement.')
    } finally {
      setCreating(false)
    }
  }

  const handleToggle = async (id: string) => {
    try {
      await platformService.toggleAnnouncement(id)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to toggle announcement.')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await platformService.deleteAnnouncement(id)
      setReloadKey((k) => k + 1)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete announcement.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Announcements &amp; Platform Controls</h2>
          <p className="text-xs text-slate-400 mt-1">
            Broadcast global banners to Salon POS and toggle seasonal themes or maintenance mode.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Broadcast</span>
        </button>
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

      {/* Global Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                <Snowflake className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Seasonal POS Theme</h3>
                <p className="text-[11px] text-slate-400">Toggle Christmas snowfall theme across Salon POS</p>
              </div>
            </div>
            <button
              type="button"
              disabled={savingConfig}
              onClick={() =>
                handleSaveConfig({
                  ...config,
                  seasonal_theme: config.seasonal_theme === 'xmas' ? 'none' : 'xmas',
                })
              }
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                config.seasonal_theme === 'xmas'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              {config.seasonal_theme === 'xmas' ? 'Xmas Theme: ON' : 'Xmas Theme: OFF'}
            </button>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Wrench className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Maintenance Mode</h3>
                <p className="text-[11px] text-slate-400">Display platform-wide maintenance notice in Salon POS</p>
              </div>
            </div>
            <button
              type="button"
              disabled={savingConfig}
              onClick={() =>
                handleSaveConfig({
                  ...config,
                  maintenance_mode: !config.maintenance_mode,
                })
              }
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                config.maintenance_mode
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              {config.maintenance_mode ? 'Maintenance: ON' : 'Maintenance: OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* Broadcasts List */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">Broadcast Announcements ({announcements.length})</h3>
        </div>
        <div className="divide-y divide-slate-800/60">
          {announcements.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No broadcast announcements created yet.
            </div>
          ) : (
            announcements.map((a) => (
              <div key={a.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white">{a.title}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/15 text-indigo-300">
                      {a.severity}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        a.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {a.is_active ? 'Live' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{a.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(a.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                  >
                    {a.is_active ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(a.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Publish Broadcast Announcement"
        subtitle="Displayed at the top of Salon POS for all active salons"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateAnnouncement} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Festive Holiday Offer"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as 'info' | 'promo' | 'warning' | 'maintenance')}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            >
              <option value="info">Info</option>
              <option value="promo">Promo / Offer</option>
              <option value="warning">Warning</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Message</label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Announcement details..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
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
              disabled={creating}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {creating ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
