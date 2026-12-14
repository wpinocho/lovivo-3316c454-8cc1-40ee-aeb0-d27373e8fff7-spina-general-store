import { useState } from 'react'
import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { callEdge } from '@/lib/edge'
import { isFakeOrMissingPhone, normalizePhoneDigits } from '@/lib/phoneQuality'

interface ConfirmDeliveryCardProps {
  checkoutToken: string
  shippingAddress?: any
  phone?: string | null
  onSaved?: (order: any) => void
}

const storageKey = (token: string) => `contact_confirmed:${token}`

// Campos del formulario → claves reales de shipping_address (colonia = line2).
const FIELDS: { key: string; label: string; alt?: string[] }[] = [
  { key: 'name', label: 'Nombre' },
  { key: 'line1', label: 'Calle y número', alt: ['address1'] },
  { key: 'line2', label: 'Colonia', alt: ['address2'] },
  { key: 'postal_code', label: 'Código postal', alt: ['zip'] },
  { key: 'city', label: 'Ciudad' },
  { key: 'state', label: 'Estado', alt: ['state_name', 'province'] },
  { key: 'references', label: 'Referencias' },
]

const readField = (ship: any, f: (typeof FIELDS)[number]) => {
  if (!ship) return ''
  if (f.key === 'name') {
    return ship.name || [ship.first_name, ship.last_name].filter(Boolean).join(' ') || ''
  }
  for (const k of [f.key, ...(f.alt || [])]) if (ship[k]) return String(ship[k])
  return ''
}

export const ConfirmDeliveryCard = ({ checkoutToken, shippingAddress, phone, onSaved }: ConfirmDeliveryCardProps) => {
  const [confirmed, setConfirmed] = useState(() => {
    try { return !!localStorage.getItem(storageKey(checkoutToken)) } catch { return false }
  })
  const [phoneMissing, setPhoneMissing] = useState(() => isFakeOrMissingPhone(phone))
  const [phoneInput, setPhoneInput] = useState('')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Record<string, string>>(() =>
    Object.fromEntries(FIELDS.map(f => [f.key, readField(shippingAddress, f)]))
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [locked, setLocked] = useState(false)

  if (confirmed) {
    return (
      <div className="flex items-center gap-2 rounded-md border p-3 text-sm text-primary">
        <CheckCircle className="h-4 w-4" /> ✓ Datos confirmados
      </div>
    )
  }

  if (locked) {
    return (
      <div className="rounded-md border p-3 text-sm text-muted-foreground">
        Tu pedido ya fue enviado; escríbenos para cambios.
      </div>
    )
  }

  const submit = async (opts: { phone?: string; address?: boolean }) => {
    setError(null)
    if (opts.phone !== undefined) {
      const digits = normalizePhoneDigits(opts.phone)
      if (digits.length !== 10 || isFakeOrMissingPhone(digits)) {
        setError('Escribe un celular válido de 10 dígitos.')
        return
      }
    }
    const payload: any = { checkout_token: checkoutToken, confirm: true }
    if (opts.phone !== undefined) payload.phone = normalizePhoneDigits(opts.phone)
    if (opts.address) {
      // Conservar claves existentes (país, etc.) y sobreescribir con lo editado.
      const addr: any = { ...(shippingAddress || {}), ...form }
      // No reenviar un teléfono falso dentro de la dirección
      if (isFakeOrMissingPhone(addr.phone)) delete addr.phone
      payload.shipping_address = addr
    }

    setSaving(true)
    try {
      const res = await callEdge('order-update-contact', payload)
      if (res?.locked) { setLocked(true); return }
      if (res?.error || res?.ok === false) throw new Error(res?.error || 'error')
      if (opts.phone !== undefined) setPhoneMissing(false)
      // El celular se guarda sin confirmar la dirección: sólo marcamos todo
      // confirmado cuando ya no falta nada por revisar.
      if (opts.phone !== undefined && !opts.address) {
        onSaved?.(res?.order)
        return
      }
      try { localStorage.setItem(storageKey(checkoutToken), new Date().toISOString()) } catch {}
      setEditing(false)
      setConfirmed(true)
      onSaved?.(res?.order)
    } catch (e: any) {
      if (/locked/i.test(String(e?.message))) { setLocked(true); return }
      setError('No pudimos guardar tus datos. Intenta de nuevo en un momento.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {phoneMissing && (
        <div className="space-y-3 rounded-md border border-destructive bg-destructive/10 p-3">
          <p className="text-sm font-medium text-destructive">
            ⚠️ Falta tu celular. La paquetería lo necesita para entregarte; sin él tu pedido puede regresarse.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              type="tel"
              inputMode="numeric"
              placeholder="Celular (10 dígitos)"
              maxLength={14}
              value={phoneInput}
              onChange={e => setPhoneInput(e.target.value)}
              aria-label="Celular"
            />
            <Button onClick={() => submit({ phone: phoneInput })} disabled={saving}>
              Guardar celular
            </Button>
          </div>
        </div>
      )}

      {!editing ? (
        <div className="space-y-3 rounded-md border p-3">
          <h4 className="font-medium">¿Tu dirección de entrega es correcta?</h4>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="outline"
              disabled={saving || phoneMissing}
              onClick={() => submit({})}
            >
              Sí, es correcta
            </Button>
            <Button variant="ghost" disabled={saving} onClick={() => setEditing(true)}>
              Corregir dirección
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-md border p-3">
          {FIELDS.map(f => (
            <div key={f.key} className="space-y-1">
              <Label htmlFor={`cd-${f.key}`}>{f.label}</Label>
              <Input
                id={`cd-${f.key}`}
                value={form[f.key] || ''}
                onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="flex gap-2">
            <Button
              disabled={saving}
              onClick={() => submit({ address: true, ...(phoneMissing && { phone: phoneInput }) })}
            >
              Guardar dirección
            </Button>
            <Button variant="ghost" disabled={saving} onClick={() => setEditing(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

export default ConfirmDeliveryCard
