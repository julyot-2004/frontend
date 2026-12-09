
export default function Footer() {
  return (
    <footer className="relative mt-auto w-full overflow-hidden border-t border-[#dedbd2] bg-[#fbfaf7] text-[#24374b] dark:border-slate-800 dark:bg-slate-950 dark:text-white">

      {/* Ligne institutionnelle supérieure */}
      <div className="h-[3px] w-full bg-[#b58b45]" />

      {/* Décoration de fond */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025] dark:opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Contenu principal : marge de 2 cm sur desktop */}
      <div className="relative mx-auto w-full px-4 pb-7 pt-10 sm:px-6 lg:px-[2cm]">

        {/* Main content */}
        <div className="grid grid-cols-1 gap-9 border-b border-[#dedbd2] pb-9 dark:border-slate-800 lg:grid-cols-[1.4fr_1fr_1fr]">

          {/* Colonne gauche : identité et copyright */}
          <div className="flex flex-col items-center gap-5 text-center lg:items-start lg:text-left">

            {/* Brand */}
            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#b58b45]/50 bg-[#24374b] text-[#d8b779]">
                <GraduationIcon />
              </div>

              <div>
                <p className="text-sm font-bold tracking-tight text-[#24374b] dark:text-white">
                  Plateforme Attestations
                </p>

                <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Vérification cryptographique sécurisée
                </p>
              </div>

            </div>

            {/* Description */}
            <p className="max-w-sm text-xs leading-6 text-slate-500 dark:text-slate-400">
              Une solution numérique dédiée à la génération,
              à la sécurisation et à la vérification des attestations scolaires.
            </p>

            {/* Copyright */}
            <p className="text-[11px] leading-6 text-slate-400 dark:text-slate-500">
              © {new Date().getFullYear()}{' '}

              <span className="font-semibold text-[#24374b] dark:text-slate-300">
                Plateforme Attestations Scolaires
              </span>

              <br />

              Tous droits réservés.
            </p>

          </div>

          {/* Colonne centrale : standards cryptographiques */}
          <div className="flex flex-col items-center gap-4 lg:items-start">

            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-[2px] w-6 bg-[#b58b45]" />

                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a47a35]">
                  Sécurité numérique
                </p>
              </div>

              <h3 className="font-serif text-lg font-semibold text-[#24374b] dark:text-white">
                Standards cryptographiques
              </h3>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">

              <Badge icon={<ShieldIcon />} label="Ed25519" />

              <Badge icon={<HashIcon />} label="SHA-256" />

              <Badge icon={<LockIcon />} label="Bout-en-bout" />

            </div>

            <p className="max-w-xs text-center text-[11px] leading-5 text-slate-500 dark:text-slate-400 lg:text-left">
              Des mécanismes de protection conçus pour garantir
              l'intégrité et l'authenticité des documents.
            </p>

          </div>

          {/* Colonne droite : conformité et disponibilité */}
          <div className="flex flex-col items-center gap-4 lg:items-end lg:text-right">

            <div>
              <div className="mb-3 flex items-center justify-center gap-2 lg:justify-end">
                <span className="h-[2px] w-6 bg-[#b58b45]" />

                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a47a35]">
                  Références
                </p>
              </div>

              <h3 className="font-serif text-lg font-semibold text-[#24374b] dark:text-white">
                Conformité et standards
              </h3>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 lg:justify-end">

              <span className="inline-flex items-center gap-2">
                <CheckDot />
                ISO 27001
              </span>

              <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />

              <span>RGPD</span>

              <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />

              <span>SOC 2</span>

            </div>

            {/* Disponibilité */}
            <div className="inline-flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3 py-2 dark:border-emerald-900/70 dark:bg-emerald-950/30">

              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-50" />

                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-500" />
              </span>

              <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                Service opérationnel 24/7
              </span>

            </div>

          </div>

        </div>

        {/* Bottom row */}
        <div className="flex flex-col items-center justify-between gap-5 pt-6 text-center sm:flex-row sm:text-left">

          {/* Localisation */}
          <p className="text-[11px] leading-6 text-slate-500 dark:text-slate-400">
            Conçu pour les établissements scolaires —{' '}

            <span className="font-semibold text-[#a47a35] dark:text-[#d8b779]">
              Madagascar · International
            </span>
          </p>

          {/* Liens */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">

            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="transition-colors hover:text-[#a47a35] dark:hover:text-[#d8b779]"
            >
              Mentions légales
            </a>

            <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />

            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="transition-colors hover:text-[#a47a35] dark:hover:text-[#d8b779]"
            >
              Confidentialité
            </a>

            <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />

            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="transition-colors hover:text-[#a47a35] dark:hover:text-[#d8b779]"
            >
              Support
            </a>

          </div>

        </div>

        {/* Signature technique */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-[#dedbd2] pt-5 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:border-slate-800 dark:text-slate-600">

          <span>SHA-256</span>

          <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />

          <span>Ed25519</span>

          <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />

          <span>Sécurité numérique</span>

        </div>

      </div>
    </footer>
  )
}

/* Badge cryptographique */
function Badge({ icon, label }) {
  return (
    <span className="group inline-flex items-center gap-2 border border-[#dedbd2] bg-white px-3 py-2 text-[11px] font-semibold text-[#24374b] transition-colors duration-200 hover:border-[#b58b45] hover:bg-[#f7f3e9] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-[#b58b45] dark:hover:bg-slate-800">

      <span className="text-[#a47a35] transition-transform duration-200 group-hover:scale-110 dark:text-[#d8b779]">
        {icon}
      </span>

      {label}

    </span>
  )
}

/* Indicateur de conformité */
function CheckDot() {
  return (
    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500" />
  )
}

/* Icône graduation */
function GraduationIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  )
}

/* Icône Shield */
function ShieldIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

/* Icône Hash */
function HashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
      <line x1="10" y1="3" x2="8" y2="21" />
      <line x1="16" y1="3" x2="14" y2="21" />
    </svg>
  )
}

/* Icône Lock */
function LockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}
