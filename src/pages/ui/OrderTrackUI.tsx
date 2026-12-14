/**
 * EDITABLE UI COMPONENT - OrderTrackUI
 * TIPO B - El agente de IA puede editar libremente este componente
 */

import { useEffect, useState } from 'react'
import { EcommerceTemplate } from '@/templates/EcommerceTemplate'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Package, Truck, CheckCircle2, Clock, AlertCircle, Copy, ExternalLink, ChevronDown, MapPin, Search, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { callEdge } from '@/lib/edge'
import { STORE_ID } from '@/lib/config'
import { cn } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'

interface OrderTrackUIProps {
  token?: string
}

interface TrackStep {
  key: string
  label: string
  completed: boolean
  date?: string | null
}

interface TrackEvent {
  occurred_at: string
  status_detail?: string
  location?: string
}

interface TrackResponse {
  ok: boolean
  cancelled?: boolean
  current_step?: string
  steps?: TrackStep[]
  display_mode?: 'detailed' | 'masked'
  carrier?: { name?: string; logo_url?: string } | null
  tracking_number?: string | null
  tracking_url?: string | null
  estimated_delivery_at?: string | null
  events?: TrackEvent[]
  order_number?: string
  error?: string
  code?: string
}

const STEP_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  confirmed: CheckCircle2,
  preparing: Package,
  shipped: Truck,
  delivered: CheckCircle2,
}

const DEFAULT_STEPS: TrackStep[] = [
  { key: 'confirmed', label: 'Confirmado', completed: false },
  { key: 'preparing', label: 'Preparando', completed: false },
  { key: 'shipped', label: 'Enviado', completed: false },
  { key: 'delivered', label: 'Entregado', completed: false },
]

function fmtDate(d?: string | null, pattern = 'd MMM') {
  if (!d) return ''
  try { return format(new Date(d), pattern, { locale: es }) } catch { return '' }
}

function Timeline({ steps, currentStep }: { steps: TrackStep[]; currentStep?: string }) {
  return (
    <div className="w-full">
      <div className="flex items-start justify-between gap-2">
        {steps.map((step, idx) => {
          const Icon = STEP_ICONS[step.key] || Clock
          const isCurrent = step.key === currentStep
          const isCompleted = step.completed && !isCurrent
          const isFuture = !step.completed && !isCurrent

          return (
            <div key={step.key} className="flex-1 flex flex-col items-center relative">
              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    'absolute top-5 left-1/2 w-full h-0.5',
                    steps[idx + 1].completed || step.completed ? 'bg-primary' : 'bg-muted'
                  )}
                />
              )}
              <div
                className={cn(
                  'relative z-10 h-10 w-10 rounded-full flex items-center justify-center border-2 transition-colors',
                  isCompleted && 'bg-primary border-primary text-primary-foreground',
                  isCurrent && 'bg-primary/10 border-primary text-primary animate-pulse',
                  isFuture && 'bg-background border-muted text-muted-foreground'
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-2 text-center">
                <p className={cn(
                  'text-xs font-medium',
                  (isCompleted || isCurrent) ? 'text-foreground' : 'text-muted-foreground'
                )}>
                  {step.label}
                </p>
                {step.date && (
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {fmtDate(step.date)}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function LookupForm({ onSubmit, loading }: { onSubmit: (orderNumber: string, email: string) => void; loading: boolean }) {
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (orderNumber.trim() && email.trim()) {
          onSubmit(orderNumber.trim(), email.trim())
        }
      }}
      className="space-y-4"
    >
      <div className="space-y-2">
        <Label htmlFor="order_number">Número de pedido</Label>
        <Input
          id="order_number"
          placeholder="Ej. 1024"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Correo del pedido</Label>
        <Input
          id="email"
          type="email"
          placeholder="tu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        <Search className="mr-2 h-4 w-4" />
        {loading ? 'Buscando...' : 'Rastrear pedido'}
      </Button>
    </form>
  )
}

export default function OrderTrackUI({ token }: OrderTrackUIProps) {
  const [loading, setLoading] = useState(!!token)
  const [error, setError] = useState<{ kind: 'not_found' | 'generic'; message?: string } | null>(null)
  const [data, setData] = useState<TrackResponse | null>(null)
  const [eventsOpen, setEventsOpen] = useState(false)

  const fetchTrack = async (payload: Record<string, any>) => {
    setLoading(true)
    setError(null)
    setData(null)
    try {
      const res: TrackResponse = await callEdge('order-track', payload)
      if (!res || res.ok === false) {
        const code = res?.code || ''
        if (code === 'not_found' || /not.?found/i.test(res?.error || '')) {
          setError({ kind: 'not_found' })
        } else {
          setError({ kind: 'generic', message: res?.error })
        }
        return
      }
      setData(res)
    } catch (e: any) {
      const msg = e?.message || ''
      if (/404|not.?found/i.test(msg)) {
        setError({ kind: 'not_found' })
      } else {
        setError({ kind: 'generic', message: msg })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchTrack({ token })
    }
  }, [token])

  const copyTracking = async () => {
    if (!data?.tracking_number) return
    try {
      await navigator.clipboard.writeText(data.tracking_number)
      toast({ title: 'Copiado', description: 'Número de guía copiado al portapapeles.' })
    } catch {}
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      )
    }

    if (error?.kind === 'not_found') {
      return (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center space-y-3">
            <div className="rounded-full bg-muted p-5 inline-flex">
              <Package className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg">No encontramos tu pedido</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Verifica el número de pedido y el correo, o usa el enlace que recibiste por email.
            </p>
            <div className="pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setError(null)
                  setData(null)
                  if (token) window.location.href = '/orders/track'
                }}
              >
                <Search className="mr-2 h-4 w-4" />
                Buscar otro pedido
              </Button>
            </div>
          </CardContent>
        </Card>
      )
    }

    if (error?.kind === 'generic') {
      return (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="py-8 text-center space-y-3">
            <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
            <p className="text-sm text-muted-foreground">
              No pudimos cargar el estado de tu pedido. Intenta de nuevo en un momento.
            </p>
            <div className="pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setError(null)
                  setData(null)
                  if (token) window.location.href = '/orders/track'
                }}
              >
                <Search className="mr-2 h-4 w-4" />
                Buscar otro pedido
              </Button>
            </div>
          </CardContent>
        </Card>
      )
    }

    if (!token && !data) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Rastrear pedido</CardTitle>
          </CardHeader>
          <CardContent>
            <LookupForm
              loading={loading}
              onSubmit={(order_number, email) =>
                fetchTrack({ store_id: STORE_ID, order_number, email })
              }
            />
          </CardContent>
        </Card>
      )
    }

    if (!data) return null

    const steps = data.steps && data.steps.length > 0 ? data.steps : DEFAULT_STEPS
    const isMasked = data.display_mode === 'masked'
    const showDetails = !isMasked

    return (
      <div className="space-y-4">
        {/* Cancelled banner */}
        {data.cancelled && (
          <Card className="border-destructive bg-destructive/5">
            <CardContent className="py-4 flex items-start gap-3">
              <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-destructive">Pedido cancelado</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Este pedido fue cancelado. Si tienes dudas, contáctanos.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order number header */}
        {data.order_number && (
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Pedido #{data.order_number}</h2>
          </div>
        )}

        {/* Timeline */}
        {!data.cancelled && (
          <Card>
            <CardContent className="py-6">
              <Timeline steps={steps} currentStep={data.current_step} />
            </CardContent>
          </Card>
        )}

        {/* Estimated delivery */}
        {data.estimated_delivery_at && !data.cancelled && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="py-4 flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-2">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Entrega estimada</p>
                <p className="font-semibold">{fmtDate(data.estimated_delivery_at, "d 'de' MMMM yyyy")}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Carrier / tracking number */}
        {showDetails && (data.carrier?.name || data.tracking_number) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Paquetería</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.carrier?.name && (
                <div className="flex items-center gap-3">
                  {data.carrier.logo_url && (
                    <img src={data.carrier.logo_url} alt={data.carrier.name} className="h-8 w-auto object-contain" />
                  )}
                  <span className="font-medium">{data.carrier.name}</span>
                </div>
              )}
              {data.tracking_number && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="font-mono text-sm py-1 px-2">
                    {data.tracking_number}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={copyTracking}>
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              {data.tracking_url && (
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <a href={data.tracking_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Rastrear con la paquetería
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Events */}
        {showDetails && data.events && data.events.length > 0 && (
          <Card>
            <Collapsible open={eventsOpen} onOpenChange={setEventsOpen}>
              <CollapsibleTrigger asChild>
                <button className="w-full text-left p-4 flex items-center justify-between focus:outline-none">
                  <span className="font-semibold">Historial de envío</span>
                  <ChevronDown className={cn('h-4 w-4 transition-transform', eventsOpen && 'rotate-180')} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Separator />
                <div className="p-4 space-y-3">
                  {data.events.map((ev, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <div className="shrink-0 text-xs text-muted-foreground w-24">
                        {fmtDate(ev.occurred_at, "d MMM, HH:mm")}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{ev.status_detail || 'Actualización'}</p>
                        {ev.location && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3" />
                            {ev.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        )}

        {/* Allow lookup again if no token */}
        {!token && (
          <div className="text-center pt-2">
            <Button variant="ghost" size="sm" onClick={() => setData(null)}>
              Rastrear otro pedido
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <EcommerceTemplate layout="centered">
      <div className="py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Rastrear pedido</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {token ? 'Estado de tu envío en tiempo real' : 'Ingresa tu número de pedido y correo'}
          </p>
        </div>
        {renderContent()}
      </div>
    </EcommerceTemplate>
  )
}
