import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import { useTheme } from '../theme/ThemeProvider'
import { SectionHeader } from '../components/SharedComponents'
import { Save, Loader2, Clock, Calendar, Power, Globe } from 'lucide-react'

const DAYS = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' },
]

const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Los_Angeles',
  'UTC',
]

export default function ComplaintAvailabilitySection() {
  const { tokens } = useTheme()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    isEnabled: true,
    timezone: 'Asia/Kolkata',
    openingTime: '08:00',
    closingTime: '20:00',
    workingDays: { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true, saturday: false, sunday: false },
    closedMessage: '',
    isCurrentlyOpen: false,
  })

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminAPI.getComplaintSettings()
        const d = res.data
        setForm({
          isEnabled: d.enabled,
          timezone: d.timezone,
          openingTime: d.openingTime,
          closingTime: d.closingTime,
          workingDays: d.workingDays,
          closedMessage: d.closedMessage || '',
          isCurrentlyOpen: d.isCurrentlyOpen,
        })
      } catch {
        setError('Failed to load settings.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const save = async () => {
    setSaving(true)
    setError('')
    setSuccess(false)
    try {
      const res = await adminAPI.updateComplaintSettings({
        isEnabled: form.isEnabled,
        timezone: form.timezone,
        openingTime: form.openingTime,
        closingTime: form.closingTime,
        workingDays: form.workingDays,
        closedMessage: form.closedMessage || null,
      })
      const d = res.data
      setForm(f => ({ ...f, isCurrentlyOpen: d.isCurrentlyOpen }))
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80 }}>
        <Loader2 size={24} color={tokens.textMuted} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    )
  }

  return (
    <div>
      <SectionHeader
        title="Complaint Availability"
        subtitle="Control when students can submit complaints. All changes apply immediately — no app update required."
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640 }}>

        <div style={{ background: tokens.surface, border: `1px solid ${tokens.border}`, borderRadius: tokens.radius.xxl, padding: 20, boxShadow: tokens.shadow }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Power size={16} color={tokens.primary} />
            <span style={{ fontSize: 14, fontWeight: 700, color: tokens.text }}>Global Status</span>
            <span style={{
              marginLeft: 'auto', fontSize: 11, fontWeight: 700, padding: '3px 10px',
              borderRadius: tokens.radius.pill,
              background: form.isCurrentlyOpen ? '#d1fae5' : '#fee2e2',
              color: form.isCurrentlyOpen ? '#059669' : '#dc2626',
              border: `1px solid ${form.isCurrentlyOpen ? '#6ee7b7' : '#fca5a5'}`,
            }}>
              {form.isCurrentlyOpen ? 'Currently Open' : 'Currently Closed'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: tokens.surfaceLow, borderRadius: tokens.radius.xl, border: `1px solid ${tokens.border}` }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: tokens.text }}>Complaint Submission</div>
              <div style={{ fontSize: 12, color: tokens.textMuted, marginTop: 2 }}>When disabled, no new complaints can be submitted from the app</div>
            </div>
            <button
              onClick={() => setForm(f => ({ ...f, isEnabled: !f.isEnabled }))}
              style={{
                padding: '8px 20px', borderRadius: tokens.radius.lg, border: 'none',
                fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                background: form.isEnabled ? tokens.success : tokens.surfaceHigh,
                color: form.isEnabled ? '#fff' : tokens.textSecondary,
                transition: 'all 0.2s',
              }}
            >
              {form.isEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div style={{ background: tokens.surface, border: `1px solid ${tokens.border}`, borderRadius: tokens.radius.xxl, padding: 20, boxShadow: tokens.shadow }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Globe size={16} color={tokens.primary} />
            <span style={{ fontSize: 14, fontWeight: 700, color: tokens.text }}>Timezone</span>
          </div>
          <select
            value={form.timezone}
            onChange={e => setForm(f => ({ ...f, timezone: e.target.value }))}
            style={{
              width: '100%', padding: '10px 12px', background: tokens.inputBg, color: tokens.text,
              border: `1.5px solid ${tokens.inputBorder}`, borderRadius: tokens.radius.lg,
              fontSize: 14, outline: 'none', fontFamily: 'inherit', cursor: 'pointer',
            }}
          >
            {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
          </select>
        </div>

        <div style={{ background: tokens.surface, border: `1px solid ${tokens.border}`, borderRadius: tokens.radius.xxl, padding: 20, boxShadow: tokens.shadow }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Clock size={16} color={tokens.primary} />
            <span style={{ fontSize: 14, fontWeight: 700, color: tokens.text }}>Operating Hours</span>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: tokens.textMuted, letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Opening Time</label>
              <input
                type="time"
                value={form.openingTime}
                onChange={e => setForm(f => ({ ...f, openingTime: e.target.value }))}
                style={{
                  width: '100%', padding: '10px 12px', background: tokens.inputBg, color: tokens.text,
                  border: `1.5px solid ${tokens.inputBorder}`, borderRadius: tokens.radius.lg,
                  fontSize: 14, outline: 'none', fontFamily: 'inherit',
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: tokens.textMuted, letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Closing Time</label>
              <input
                type="time"
                value={form.closingTime}
                onChange={e => setForm(f => ({ ...f, closingTime: e.target.value }))}
                style={{
                  width: '100%', padding: '10px 12px', background: tokens.inputBg, color: tokens.text,
                  border: `1.5px solid ${tokens.inputBorder}`, borderRadius: tokens.radius.lg,
                  fontSize: 14, outline: 'none', fontFamily: 'inherit',
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ background: tokens.surface, border: `1px solid ${tokens.border}`, borderRadius: tokens.radius.xxl, padding: 20, boxShadow: tokens.shadow }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Calendar size={16} color={tokens.primary} />
            <span style={{ fontSize: 14, fontWeight: 700, color: tokens.text }}>Working Days</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {DAYS.map(day => (
              <div
                key={day.key}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 16px', background: tokens.surfaceLow,
                  borderRadius: tokens.radius.xl, border: `1px solid ${tokens.border}`,
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 600, color: tokens.text }}>{day.label}</span>
                <button
                  onClick={() => setForm(f => ({ ...f, workingDays: { ...f.workingDays, [day.key]: !f.workingDays[day.key] } }))}
                  style={{
                    padding: '6px 18px', borderRadius: tokens.radius.lg, border: 'none',
                    fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                    background: form.workingDays[day.key] ? tokens.success : tokens.surfaceHigh,
                    color: form.workingDays[day.key] ? '#fff' : tokens.textSecondary,
                    transition: 'all 0.2s',
                    minWidth: 52,
                  }}
                >
                  {form.workingDays[day.key] ? 'ON' : 'OFF'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: tokens.surface, border: `1px solid ${tokens.border}`, borderRadius: tokens.radius.xxl, padding: 20, boxShadow: tokens.shadow }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: tokens.textMuted, letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Custom Closed Message (optional)</label>
          <textarea
            value={form.closedMessage}
            onChange={e => setForm(f => ({ ...f, closedMessage: e.target.value }))}
            placeholder="Leave blank to auto-generate from schedule settings."
            rows={3}
            style={{
              width: '100%', padding: '10px 12px', background: tokens.inputBg, color: tokens.text,
              border: `1.5px solid ${tokens.inputBorder}`, borderRadius: tokens.radius.lg,
              fontSize: 14, outline: 'none', fontFamily: 'inherit', resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {error && (
          <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: tokens.radius.lg, padding: '12px 16px', fontSize: 13, color: '#dc2626', fontWeight: 600 }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ background: '#d1fae5', border: '1px solid #6ee7b7', borderRadius: tokens.radius.lg, padding: '12px 16px', fontSize: 13, color: '#059669', fontWeight: 600 }}>
            Settings saved successfully.
          </div>
        )}

        <button
          onClick={save}
          disabled={saving}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '13px 24px', background: tokens.primary, color: '#fff',
            border: 'none', borderRadius: tokens.radius.xl, fontSize: 14, fontWeight: 700,
            cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1,
            fontFamily: 'inherit', transition: 'opacity 0.15s',
          }}
        >
          {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={16} />}
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}