// frontend/src/features/dashboard/pages/DashboardPage.jsx
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  GraduationCap,
  FileText,
  CheckCircle2,
  XCircle,
  Activity,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Fingerprint,
  Hash,
  User,
  LogIn,
  Ban,
  RefreshCw,
  Clock,
  Eye,
  Plus,
  Send,
  AlertCircle,
} from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from 'recharts'

import Card, { CardHeader } from '@/components/ui/Card.jsx'
import Badge from '@/components/ui/Badge.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import { dashboardApi } from '@/services/dashboard.api'
import { formatDate } from '@/utils/formatDate'

const DASHBOARD_BACKGROUND = '/images/verification-hero-background.png'

const statTones = {
  blue: {
    icon: 'text-[#24374b] dark:text-[#d8b779]',
    bg: 'bg-[#f0ece2] dark:bg-[#d8b779]/10',
    accent: 'bg-[#24374b] dark:bg-[#d8b779]',
  },
  violet: {
    icon: 'text-[#a47a35] dark:text-[#e3c58c]',
    bg: 'bg-[#f8f1e4] dark:bg-[#b58b45]/10',
    accent: 'bg-[#b58b45]',
  },
  emerald: {
    icon: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    accent: 'bg-emerald-600',
  },
  rose: {
    icon: 'text-rose-700 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-500/10',
    accent: 'bg-rose-600',
  },
}

const actionIcons = {
  LOGIN: LogIn,
  LOGOUT: LogIn,
  CREATE_ATTESTATION: Fingerprint,
  SIGN_ATTESTATION: Fingerprint,
  VALIDATE_ATTESTATION: ShieldCheck,
  REVOKE_ATTESTATION: Ban,
  CREATE_STUDENT: User,
  UPDATE_STUDENT: User,
  VERIFICATION_ATTEMPT: ShieldCheck,
  GENERATE_PDF: FileText,
  DOWNLOAD_PDF: FileText,
}

const okActions = [
  'LOGIN',
  'CREATE_ATTESTATION',
  'SIGN_ATTESTATION',
  'VALIDATE_ATTESTATION',
  'VERIFICATION_ATTEMPT',
  'CREATE_STUDENT',
  'UPDATE_STUDENT',
  'GENERATE_PDF',
  'DOWNLOAD_PDF',
]

function formatNumber(n) {
  if (n === null || n === undefined) return '0'
  return n.toLocaleString('fr-FR').replace(/\u202f/g, ' ')
}

export default function DashboardPage() {
  const [lastRefresh, setLastRefresh] = useState(new Date())

  // ─── STATS ───
  const {
    data: stats,
    isLoading,
    refetch: refetchStats,
    isFetching,
  } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await dashboardApi.stats()
      return res.data.data
    },
    refetchInterval: 30000,
  })

  // ─── ACTIVITY ───
  const {
    data: activity = [],
    refetch: refetchActivity,
  } = useQuery({
    queryKey: ['dashboard-activity'],
    queryFn: async () => {
      const res = await dashboardApi.activity()
      return res.data.data || []
    },
    refetchInterval: 30000,
  })

  // ─── CHARTS ───
  const {
    data: chartsData,
    refetch: refetchCharts,
    isLoading: isChartsLoading,
    isError: isChartsError,
  } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: async () => {
      const res = await dashboardApi.charts()
      return res.data.data
    },
    refetchInterval: 30000,
  })

  const handleRefresh = () => {
    refetchStats()
    refetchActivity()
    refetchCharts()
    setLastRefresh(new Date())
  }

  // ─── Loading général ───
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center bg-[#f7f6f2] dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center border border-[#b58b45]/40 bg-[#19324e] text-[#d8b779]">
            <Spinner size="lg" />
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Chargement du tableau de bord...
          </p>
        </div>
      </div>
    )
  }

  // ─── Stats display ───
  const statsDisplay = [
    {
      label: 'Étudiants',
      value: formatNumber(stats?.totalStudents || 0),
      icon: GraduationCap,
      tone: 'blue',
      trend: '+12%',
      positive: true,
      link: '/admin/students',
    },
    {
      label: 'Attestations',
      value: formatNumber(stats?.totalAttestations || 0),
      icon: FileText,
      tone: 'violet',
      trend: '+8%',
      positive: true,
      link: '/admin/attestations',
    },
    {
      label: 'Actives',
      value: formatNumber(stats?.activeAttestations || 0),
      icon: CheckCircle2,
      tone: 'emerald',
      trend: '+5%',
      positive: true,
      link: '/admin/attestations?status=ACTIVE',
    },
    {
      label: 'Révoquées',
      value: formatNumber(stats?.revokedAttestations || 0),
      icon: XCircle,
      tone: 'rose',
      trend: '-2%',
      positive: false,
      link: '/admin/attestations?status=REVOKED',
    },
  ]

  const successRate = stats?.successRate ?? 100
  const pendingSecurity = stats?.pendingSecurity || 0

  // ⭐ VAOVAO: Safe parsing ho an'ny chartData
  const rawAttestations = chartsData?.attestations || []
  const chartData = rawAttestations
    .map((item) => {
      try {
        // Raha "YYYY-MM" ny format
        const [year, month] = String(item.month || '').split('-')
        if (!year || !month) return null

        const date = new Date(parseInt(year), parseInt(month, 10) - 1)
        if (isNaN(date.getTime())) return null

        const monthName = date.toLocaleDateString('fr-FR', { month: 'short' })
        const formattedMonth = 
          monthName.charAt(0).toUpperCase() + monthName.slice(1).replace('.', '')

        // ⭐ Safe Number conversion (BigInt-safe)
        let count = 0
        if (typeof item.count === 'bigint') {
          count = Number(item.count)
        } else if (item.count !== null && item.count !== undefined) {
          count = Number(item.count)
          if (isNaN(count)) count = 0
        }

        return { month: formattedMonth, count }
      } catch (err) {
        console.warn('Chart parsing error:', err)
        return null
      }
    })
    .filter(Boolean)

  return (
    <div className="w-full min-w-0 space-y-6 text-[#24374b] dark:text-white">

      {/* HEADER INSTITUTIONNEL */}
      <header
        className="relative isolate overflow-hidden border-b-2 border-[#b58b45] bg-[#19324e] px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-9"
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(25, 50, 78, 0.97) 0%,
              rgba(25, 50, 78, 0.92) 55%,
              rgba(25, 50, 78, 0.68) 100%
            ),
            url("${DASHBOARD_BACKGROUND}")
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-5 -top-14 h-60 w-60 rounded-full border border-white/10"
        />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-[2px] w-8 bg-[#d8b779]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e3c58c]">
                Espace administration
              </span>
            </div>
            <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Tableau de bord
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-200">
              Vue d'ensemble de votre plateforme de gestion des attestations scolaires.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden items-center gap-2 border border-white/20 bg-white/5 px-3 py-2 text-[10px] font-medium text-slate-200 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Plateforme opérationnelle
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              className="inline-flex h-10 items-center justify-center gap-2 border border-[#d8b779]/60 bg-[#d8b779] px-4 text-xs font-bold text-[#19324e] transition-colors hover:bg-[#e5ca91] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
              />
              {isFetching ? 'Actualisation...' : 'Actualiser'}
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2 border-t border-white/15 pt-4 text-[10px] text-slate-300">
          <Clock className="h-3.5 w-3.5 text-[#d8b779]" />
          <span>
            Dernière actualisation :
            {' '}
            {formatDate(lastRefresh, 'HH:mm:ss')}
          </span>
          <span className="mx-1 text-white/30">|</span>
          <span>Actualisation automatique toutes les 30 secondes</span>
        </div>
      </header>

      {/* STATS */}
      <section aria-label="Statistiques de la plateforme">
        <SectionHeading
          eyebrow="Indicateurs principaux"
          title="Vue générale"
          description="Suivez les principales données de votre établissement."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statsDisplay.map((s) => {
            const tone = statTones[s.tone]
            const TrendIcon = s.positive ? TrendingUp : TrendingDown
            const Icon = s.icon

            return (
              <Link
                key={s.label}
                to={s.link}
                className="group block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b58b45]"
              >
                <div className="relative flex h-full min-h-[145px] flex-col overflow-hidden border border-[#dedbd2] bg-white p-5 shadow-[0_4px_15px_-12px_rgba(15,23,42,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b58b45] hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                  <div className={`absolute left-0 top-0 h-[3px] w-full ${tone.accent}`} />

                  <div className="flex items-center justify-between gap-3">
                    <div className={`flex h-11 w-11 items-center justify-center ${tone.bg}`}>
                      <Icon className={`h-5 w-5 ${tone.icon}`} strokeWidth={1.9} />
                    </div>
                    <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${s.positive ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                      <TrendIcon className="h-3.5 w-3.5" />
                      {s.trend}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="text-3xl font-bold tabular-nums tracking-tight text-[#19324e] dark:text-white">
                      {s.value}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      {s.label}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-end pt-2 text-[10px] font-semibold text-[#a47a35] opacity-0 transition-opacity group-hover:opacity-100">
                    Consulter
                    <TrendingUp className="ml-1 h-3 w-3" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* MAIN GRID (CHART + SECURITY) */}
      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
        {/* ═══════════ CHART ═══════════ */}
        <Card className="!overflow-hidden !rounded-none !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900 xl:col-span-2">
          <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-5 py-5 dark:border-slate-800 dark:bg-slate-950/50 sm:px-6">
            <CardHeader
              title="Évolution des attestations"
              subtitle="Sur les 12 derniers mois"
            />
          </div>

          <div className="px-4 pb-5 pt-4 sm:px-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#a47a35]">
                  Activité documentaire
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Nombre d'attestations par période
                </p>
              </div>

              <span className="inline-flex items-center gap-2 border border-[#e5dfd2] bg-[#fbfaf7] px-3 py-2 text-[10px] font-semibold text-[#24374b] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                <span className="h-2 w-2 bg-[#b58b45]" />
                Attestations
              </span>
            </div>

            {/* Zone Graphique */}
            <div className="h-[260px] w-full">
              {isChartsLoading ? (
                <div className="flex h-full w-full items-center justify-center">
                  <Spinner size="md" />
                </div>
              ) : isChartsError ? (
                <div className="flex h-full w-full flex-col items-center justify-center text-center">
                  <AlertCircle className="mb-2 h-8 w-8 text-rose-400" />
                  <p className="text-sm text-rose-600 dark:text-rose-400">
                    Erreur lors du chargement du graphique.
                  </p>
                </div>
              ) : chartData.length === 0 ? (
                <div className="flex h-full w-full flex-col items-center justify-center text-center">
                  <Activity className="mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Aucune attestation enregistrée sur les 12 derniers mois.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#b58b45" stopOpacity={0.30} />
                        <stop offset="95%" stopColor="#b58b45" stopOpacity={0.015} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="month"
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#94a3b8' }}
                    />

                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      width={35}
                      tick={{ fill: '#94a3b8' }}
                      allowDecimals={false}
                    />

                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: '#19324e',
                        border: '1px solid #b58b45',
                        borderRadius: '0px',
                        padding: '9px 12px',
                        fontSize: '12px',
                        color: '#ffffff',
                      }}
                      labelStyle={{
                        color: '#e3c58c',
                        fontSize: '11px',
                        marginBottom: 5,
                      }}
                      itemStyle={{
                        color: '#ffffff',
                      }}
                      cursor={{
                        stroke: '#b58b45',
                        strokeWidth: 1,
                        strokeDasharray: '3 3',
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="count"
                      name="Attestations"
                      stroke="#b58b45"
                      strokeWidth={2.5}
                      fill="url(#colorCount)"
                      activeDot={{
                        r: 5,
                        fill: '#b58b45',
                        stroke: '#ffffff',
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </Card>

        {/* ═══════════ SECURITY ═══════════ */}
        <Card className="!overflow-hidden !rounded-none !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">
          <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-5 py-5 dark:border-slate-800 dark:bg-slate-950/50">
            <CardHeader
              title="Sécurité"
              subtitle="État du système"
            />
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            <ProgressItem
              label="Taux de réussite"
              value={successRate}
              color="#168354"
            />

            <ProgressItem
              label="Signatures valides"
              value={100}
              color="#b58b45"
            />

            <Link to="/admin/security" className="block">
              <div
                className={`
                  flex items-center gap-3 border p-4 transition-all
                  ${
                    pendingSecurity === 0
                      ? 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50'
                      : 'border-amber-200 bg-amber-50/70 hover:bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 dark:hover:bg-amber-950/50'
                  }
                `}
              >
                <div
                  className={`
                    flex h-10 w-10 shrink-0 items-center justify-center
                    ${
                      pendingSecurity === 0
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400'
                    }
                  `}
                >
                  {pendingSecurity === 0 ? (
                    <ShieldCheck className="h-5 w-5" />
                  ) : (
                    <AlertCircle className="h-5 w-5" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-bold ${
                      pendingSecurity === 0
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {pendingSecurity === 0
                      ? 'Aucune alerte'
                      : `${pendingSecurity} alerte(s)`}
                  </p>

                  <p
                    className={`mt-1 text-[11px] ${
                      pendingSecurity === 0
                        ? 'text-emerald-700/80 dark:text-emerald-400/70'
                        : 'text-amber-700/80 dark:text-amber-400/70'
                    }`}
                  >
                    {pendingSecurity === 0
                      ? 'Système optimal'
                      : 'Action requise'}
                  </p>
                </div>

                <ArrowRightSmall />
              </div>
            </Link>

            <div className="border-t border-[#dedbd2] pt-4 dark:border-slate-800">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a47a35]">
                Technologies de sécurité
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 border border-[#e5e1d8] bg-[#fbfaf7] px-3 py-3 dark:border-slate-800 dark:bg-slate-950">
                  <Hash className="h-4 w-4 text-[#a47a35]" />
                  <span className="text-xs font-bold text-[#24374b] dark:text-slate-200">
                    SHA-256
                  </span>
                </div>

                <div className="flex items-center gap-2 border border-[#e5e1d8] bg-[#fbfaf7] px-3 py-3 dark:border-slate-800 dark:bg-slate-950">
                  <Fingerprint className="h-4 w-4 text-[#a47a35]" />
                  <span className="text-xs font-bold text-[#24374b] dark:text-slate-200">
                    Ed25519
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* ACTIONS RAPIDES */}
      <Card className="!overflow-hidden !rounded-none !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">
        <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-5 py-5 dark:border-slate-800 dark:bg-slate-950/50">
          <CardHeader
            title="Actions rapides"
            subtitle="Accédez directement aux fonctionnalités principales"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
          {[
            {
              to: '/admin/students',
              icon: Plus,
              label: 'Nouvel étudiant',
              description: 'Ajouter un étudiant',
              tone: 'blue',
            },
            {
              to: '/admin/attestations/new',
              icon: FileText,
              label: 'Nouvelle attestation',
              description: 'Créer un document',
              tone: 'violet',
            },
            {
              to: '/admin/attestations?status=SIGNED',
              icon: Send,
              label: 'À délivrer',
              description: 'Consulter les documents signés',
              tone: 'emerald',
            },
            {
              to: '/verify',
              icon: Eye,
              label: 'Vérification',
              description: 'Accéder au portail public',
              tone: 'rose',
            },
          ].map((action) => {
            const tone = statTones[action.tone]
            const Icon = action.icon

            return (
              <Link
                key={action.label}
                to={action.to}
                className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b58b45]"
              >
                <div className="flex h-full items-center gap-3 border border-[#dedbd2] bg-white p-4 transition-all duration-200 hover:border-[#b58b45] hover:bg-[#fbfaf7] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#b58b45]/50 dark:hover:bg-slate-800">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center ${tone.bg}`}>
                    <Icon className={`h-5 w-5 ${tone.icon}`} strokeWidth={2} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#24374b] dark:text-white">
                      {action.label}
                    </p>
                    <p className="mt-1 truncate text-[10px] text-slate-500 dark:text-slate-400">
                      {action.description}
                    </p>
                  </div>

                  <ArrowRightSmall />
                </div>
              </Link>
            )
          })}
        </div>
      </Card>

      {/* ACTIVITÉ RÉCENTE */}
      <Card className="!overflow-hidden !rounded-none !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">
        <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-5 py-5 dark:border-slate-800 dark:bg-slate-950/50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardHeader
              title="Activité récente"
              subtitle="Dernières opérations enregistrées sur la plateforme"
            />

            <Link
              to="/admin/audit"
              className="inline-flex items-center gap-2 border border-[#dedbd2] bg-white px-3 py-2 text-[11px] font-bold text-[#a47a35] transition-colors hover:border-[#b58b45] hover:bg-[#f8f3e8] dark:border-slate-700 dark:bg-slate-900 dark:text-[#d8b779] dark:hover:bg-slate-800"
            >
              Tout voir
              <ArrowRightSmall />
            </Link>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {activity.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center bg-[#f0ece2] text-[#a47a35] dark:bg-slate-800 dark:text-[#d8b779]">
                <Activity className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-[#24374b] dark:text-white">
                Aucune activité récente
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Les dernières opérations apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#eeeae1] dark:divide-slate-800">
              {activity.slice(0, 6).map((a) => {
                const isOk = okActions.includes(a.action)
                const I = actionIcons[a.action] || Activity

                return (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`
                          flex h-10 w-10 shrink-0 items-center justify-center
                          ${
                            isOk
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                          }
                        `}
                      >
                        <I className="h-4.5 w-4.5" strokeWidth={2} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#24374b] dark:text-white sm:text-sm">
                          {a.action.replace(/_/g, ' ')}
                        </p>
                        <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {a.user}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <Badge color={isOk ? 'green' : 'red'}>
                        {isOk ? 'OK' : 'FAIL'}
                      </Badge>

                      <span className="hidden text-[10px] tabular-nums text-slate-400 sm:inline dark:text-slate-500">
                        {formatDate(a.createdAt, "dd MMM 'à' HH:mm")}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </Card>

      {/* FOOTER DU DASHBOARD */}
      <div className="flex flex-col gap-3 border-t border-[#dedbd2] pt-5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-[#a47a35]" />
          <span>
            Dernière actualisation :
            {' '}
            {formatDate(lastRefresh, 'HH:mm:ss')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-50" />
            <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="font-medium">
            Actualisation automatique · 30s
          </span>
        </div>
      </div>
    </div>
  )
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="h-[2px] w-7 bg-[#b58b45]" />
        <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#a47a35]">
          {eyebrow}
        </span>
      </div>
      <h2 className="font-serif text-xl font-bold text-[#19324e] dark:text-white">
        {title}
      </h2>
      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  )
}

function ProgressItem({ label, value, color }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {label}
        </span>
        <span className="text-sm font-bold tabular-nums text-[#24374b] dark:text-white">
          {value}%
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden bg-[#eeeae1] dark:bg-slate-800">
        <div
          className="h-full transition-all duration-500"
          style={{
            width: `${Math.min(100, Math.max(0, value))}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  )
}

function ArrowRightSmall() {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center text-slate-400 transition-all group-hover:translate-x-1 group-hover:text-[#a47a35] dark:text-slate-500">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </svg>
    </span>
  )
}