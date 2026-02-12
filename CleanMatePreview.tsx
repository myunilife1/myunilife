import React, { useMemo, useState } from 'react'

/**
 * CleanMate — MVP Marketplace (canvas-safe)
 *
 * ✅ Included now:
 * - Landing (Host / Cleaner)
 * - Host onboarding + Host dashboard
 * - Worker onboarding + Worker dashboard
 * - Affidabilità: livelli + score + no-show
 * - NEW: Host Calendar (eventi check-out/check-in) + suggerimento pulizie
 *   - Inserimento manuale eventi (MVP)
 *   - Placeholder per sync ICS (Airbnb/Booking/Google Calendar)
 */

type TopTab = 'site' | 'tests' | 'go-live'

type View = 'home' | 'host' | 'worker'

type Plan = 'mono' | 'bi' | 'tri'

type WorkerType = 'privato' | 'studente' | 'impresa'

type WorkerStatus = 'draft' | 'in_verifica' | 'verificato'

type WorkerLevel = 'junior' | 'verified' | 'top'

type HostFlow = 'onboarding' | 'dashboard'

type WorkerFlow = 'onboarding' | 'dashboard'

type HostCalendarEvent = {
  id: string
  type: 'checkout' | 'checkin' | 'blocked'
  date: string // YYYY-MM-DD
  time?: string // HH:MM
  note?: string
}

type WorkerProfile = {
  id: string
  name: string
  type: WorkerType
  zone: string
  level: WorkerLevel
  jobsCompleted: number
  onTimePct: number // 0..100
  photoPct: number // 0..100
  ratingAvg: number // 1..5
  noShowStrikes: number // 0..2
}

type HostJob = {
  id: string
  plan: Plan
  express: boolean
  zone: string
  date: string
  timeWindow: string
  assignedWorkerId?: string
  status: 'draft' | 'sent' | 'assigned' | 'completed'
}

export default function CleanMatePreview() {
  const [tab, setTab] = useState<TopTab>('site')
  const [view, setView] = useState<View>('home')

  // Demo in-memory data
  const [workers, setWorkers] = useState<WorkerProfile[]>(() => demoWorkers())
  const [hostFlow, setHostFlow] = useState<HostFlow>('onboarding')
  const [workerFlow, setWorkerFlow] = useState<WorkerFlow>('onboarding')

  // Demo: selected worker profile after onboarding
  const [myWorkerId, setMyWorkerId] = useState<string | null>(null)
  const [job, setJob] = useState<HostJob>(() => demoJob())
  const [events, setEvents] = useState<HostCalendarEvent[]>(() => demoEvents())

  function goHome() {
    setView('home')
  }

  function openHost() {
    setView('host')
    setHostFlow('onboarding')
  }

  function openWorker() {
    setView('worker')
    setWorkerFlow('onboarding')
  }

  function enterHostDashboard() {
    setHostFlow('dashboard')
  }

  function enterWorkerDashboard(workerId: string) {
    setMyWorkerId(workerId)
    setWorkerFlow('dashboard')
  }

  function updateWorker(updated: WorkerProfile) {
    setWorkers(prev => prev.map(w => (w.id === updated.id ? updated : w)))
  }

  function assignWorkerToJob(workerId: string) {
    setJob(prev => ({ ...prev, assignedWorkerId: workerId, status: 'assigned' }))
  }

  function completeJobAsHost() {
    if (!job.assignedWorkerId) {
      alert('Seleziona un cleaner prima di completare.')
      return
    }

    const w = workers.find(x => x.id === job.assignedWorkerId)
    if (!w) return

    const improved = simulateSuccessfulJob(w)
    updateWorker(improved)
    setJob(prev => ({ ...prev, status: 'completed' }))

    alert('Demo: job completato ✅ (aggiornate statistiche e affidabilità del cleaner)')
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Header tab={tab} onTab={setTab} onPrimaryAction={goHome} />

      {tab === 'site' && (
        <>
          {view === 'home' && <Landing onGoHost={openHost} onGoWorker={openWorker} />}

          {view === 'host' && (
            <>
              {hostFlow === 'onboarding' && <HostOnboarding onBack={goHome} onComplete={enterHostDashboard} />}
              {hostFlow === 'dashboard' && (
                <HostDashboard
                  onBack={goHome}
                  workers={workers}
                  job={job}
                  setJob={setJob}
                  onAssignWorker={assignWorkerToJob}
                  onCompleteJob={completeJobAsHost}
                  events={events}
                  setEvents={setEvents}
                />
              )}
            </>
          )}

          {view === 'worker' && (
            <>
              {workerFlow === 'onboarding' && (
                <WorkerOnboarding
                  onBack={goHome}
                  onEnterDashboard={(workerId) => enterWorkerDashboard(workerId)}
                />
              )}
              {workerFlow === 'dashboard' && myWorkerId && (
                <WorkerDashboard
                  onBack={goHome}
                  // fallback if missing
                  me={workers.find(w => w.id === myWorkerId) || demoWorkers()[0]}
                  onUpdate={updateWorker}
                />
              )}
            </>
          )}
        </>
      )}

      {tab === 'tests' && <SelfTests />}
      {tab === 'go-live' && <GoLive />}

      <Footer />
    </div>
  )
}

function Header({ tab, onTab, onPrimaryAction }: { tab: TopTab; onTab: (t: TopTab) => void; onPrimaryAction: () => void }) {
  return (
    <header className="bg-blue-600 text-white sticky top-0 z-10 shadow">
      <div className="max-w-screen-md mx-auto px-4 py-4 flex items-center justify-between">
        <button onClick={onPrimaryAction} className="flex items-center gap-2">
          <Logo />
          <div className="text-left">
            <h1 className="text-lg font-semibold leading-tight">CleanMate</h1>
            <p className="text-xs text-blue-100">Host calendar + marketplace pulizie</p>
          </div>
        </button>

        <nav className="flex gap-1">
          <TabButton active={tab === 'site'} onClick={() => onTab('site')}>Sito</TabButton>
          <TabButton active={tab === 'tests'} onClick={() => onTab('tests')}>Test</TabButton>
          <TabButton active={tab === 'go-live'} onClick={() => onTab('go-live')}>Go-live</TabButton>
        </nav>
      </div>
    </header>
  )
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-sm border ${active
        ? 'bg-orange-500 text-white border-orange-500'
        : 'bg-white text-blue-600 hover:bg-blue-50 border-blue-200'
        }`}
    >
      {children}
    </button>
  )
}

function Landing({ onGoHost, onGoWorker }: { onGoHost: () => void; onGoWorker: () => void }) {
  const [email, setEmail] = useState('')
  const [plan, setPlan] = useState<Plan>('bi')
  const [express, setExpress] = useState(false)
  const price = calcPrice(plan, express)

  const MAILCHIMP_FORM_ACTION = '' // TODO: paste Mailchimp action URL

  function handleBetaSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (MAILCHIMP_FORM_ACTION) {
      ;(e.target as HTMLFormElement).submit()
      return
    }
    alert('Demo: form non collegato. In Go-live inserisci URL Mailchimp.')
  }

  return (
    <main className="max-w-screen-md mx-auto px-4">
      <section className="mt-8 sm:mt-12">
        <div className="bg-white rounded-2xl shadow-md p-5 sm:p-8 border grid sm:grid-cols-2 gap-6 items-center">
          <div>
            <Pill>Calendar host → crea pulizie automatiche</Pill>
            <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-blue-700">
              Pulizie sempre in tempo, senza stress
            </h2>
            <p className="text-gray-600 mt-2">
              Collega le date di check-out (anche via ICS) e manda il job ai cleaner più affidabili.
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button onClick={onGoHost} className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white px-4 py-3 font-semibold shadow transition">
                Ho un alloggio
                <div className="text-xs font-normal opacity-90">Calendar + pulizie</div>
              </button>
              <button onClick={onGoWorker} className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 font-semibold shadow transition">
                Voglio lavorare
                <div className="text-xs font-normal opacity-90">Diventa cleaner</div>
              </button>
            </div>

            <form
              onSubmit={handleBetaSubmit}
              action={MAILCHIMP_FORM_ACTION || undefined}
              method={MAILCHIMP_FORM_ACTION ? 'post' : undefined}
              target={MAILCHIMP_FORM_ACTION ? '_blank' : undefined}
              className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2"
            >
              <input
                type="email"
                name="EMAIL"
                required
                placeholder="Ricevi aggiornamenti (email)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-lg border px-3 py-3"
              />
              <button className="rounded-lg bg-blue-600 hover:bg-blue-700 transition text-white px-4 py-3 font-medium" type="submit">
                Iscriviti
              </button>
            </form>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
              <MiniStat label="Calendar" value="check-out" icon={<CalendarIcon />} />
              <MiniStat label="Qualità" value="foto" icon={<CameraIcon />} />
              <MiniStat label="Ranking" value="score" icon={<StarIcon />} />
            </div>
          </div>

          <HeroImage
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=60"
            alt="Casa pulita e pronta per gli ospiti"
          />
        </div>
      </section>

      <section className="mt-8 bg-blue-50 rounded-2xl p-5 sm:p-8 border border-blue-100">
        <div className="flex items-end justify-between gap-3">
          <h3 className="text-lg font-semibold text-blue-700">Prezzi turnover</h3>
          <span className="text-xs text-gray-600">No biancheria (MVP)</span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <PriceCard title="Monolocale" price={20} note="~1h" accent="blue" />
          <PriceCard title="Bilocale" price={30} note="~1.5h" accent="orange" />
          <PriceCard title="Trilocale" price={45} note="~2.5h" accent="emerald" />
        </div>

        <div className="mt-5 bg-white rounded-xl p-4 border shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Calcolo al volo</p>
              <p className="text-xs text-gray-500">Tipologia + express</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-sm font-semibold">€{price}</span>
          </div>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select value={plan} onChange={(e) => setPlan(e.target.value as Plan)} className="w-full rounded-lg border px-3 py-3">
              <option value="mono">Monolocale</option>
              <option value="bi">Bilocale</option>
              <option value="tri">Trilocale</option>
            </select>

            <label className="flex items-center gap-2 rounded-lg border px-3 py-3 bg-gray-50">
              <input type="checkbox" checked={express} onChange={(e) => setExpress(e.target.checked)} />
              <span className="text-sm">Express (≤3h) +30%</span>
            </label>
          </div>

          <p className="mt-3 text-xs text-gray-600">Extra zona/fasce orarie si applicano solo se necessari.</p>
        </div>

        <div className="mt-4">
          <WideImage
            src="https://images.unsplash.com/photo-1600585154409-98ec8d9ad83a?auto=format&fit=crop&w=1400&q=60"
            alt="Interni ordinati e puliti"
          />
        </div>
      </section>

      <section className="mt-8">
        <h3 className="text-lg font-semibold text-blue-700">Come funziona</h3>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <TrustCard title="1) Calendar" text="Inserisci check-out (o importa ICS)." icon={<CalendarIcon />} />
          <TrustCard title="2) Matching" text="Invio ai cleaner con score più alto." icon={<GaugeIcon />} />
          <TrustCard title="3) Prova" text="Foto prima/dopo + rating." icon={<CameraIcon />} />
        </div>
      </section>

      <section className="my-10 text-center">
        <div className="inline-flex flex-col sm:flex-row gap-2">
          <button onClick={onGoHost} className="inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-xl shadow transition">
            Prova come Host
            <ArrowIcon />
          </button>
          <button onClick={onGoWorker} className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl shadow transition">
            Registrati come Cleaner
            <ArrowIcon />
          </button>
        </div>
      </section>
    </main>
  )
}

// [content truncated intentionally]

function calcPrice(type: Plan, express = false) {
  const base = type === 'mono' ? 20 : type === 'bi' ? 30 : 45
  return express ? Math.round(base * 1.3) : base
}

function runPricingTests() {
  const cases = [
    { input: { type: 'mono' as const, express: false }, expected: 20 },
    { input: { type: 'bi' as const, express: false }, expected: 30 },
    { input: { type: 'tri' as const, express: false }, expected: 45 },
    { input: { type: 'mono' as const, express: true }, expected: 26 },
    { input: { type: 'bi' as const, express: true }, expected: 39 },
    { input: { type: 'tri' as const, express: true }, expected: 59 },
  ]

  return cases.map(c => {
    const got = calcPrice(c.input.type, c.input.express)
    return { ...c, got, pass: got === c.expected }
  })
}
