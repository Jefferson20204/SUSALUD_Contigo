import { useState } from "react";
import {
  ChevronLeft,
  ShieldCheck,
  ShieldOff,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useThemeClasses } from "./AccessibilityContext";
import { useI18n } from "./i18nContext";

// ─── Data ─────────────────────────────────────────────────────────────────────

type InsuranceStatus = "ACTIVO" | "CANCELADO";
type Regimen = "SUBSIDIADO" | "CONTRIBUTIVO";

interface AffiliatedInsurance {
  id: number;
  nombre: string;
  regimen: Regimen;
  inicio: string;
  fin: string;
  estado: InsuranceStatus;
  codigoAsegurado: string;
}

const INSURANCES: AffiliatedInsurance[] = [
  {
    id: 1,
    nombre: "SIS",
    regimen: "SUBSIDIADO",
    inicio: "01/01/2022",
    fin: "31/12/2026",
    estado: "ACTIVO",
    codigoAsegurado: "SIS-2022-001234",
  },
  {
    id: 2,
    nombre: "SIS",
    regimen: "SUBSIDIADO",
    inicio: "01/01/2019",
    fin: "31/12/2021",
    estado: "CANCELADO",
    codigoAsegurado: "SIS-2019-005678",
  },
  {
    id: 3,
    nombre: "SIS",
    regimen: "SUBSIDIADO",
    inicio: "15/06/2016",
    fin: "14/06/2019",
    estado: "CANCELADO",
    codigoAsegurado: "SIS-2016-009012",
  },
  {
    id: 4,
    nombre: "SIS",
    regimen: "SUBSIDIADO",
    inicio: "20/03/2013",
    fin: "19/03/2016",
    estado: "CANCELADO",
    codigoAsegurado: "SIS-2013-003456",
  },
];

// ─── Insurance Card ───────────────────────────────────────────────────────────

interface InsuranceCardProps {
  insurance: AffiliatedInsurance;
  defaultOpen?: boolean;
}

function InsuranceCard({ insurance, defaultOpen = false }: InsuranceCardProps) {
  const { theme, scale, settings } = useThemeClasses();
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(defaultOpen);

  const isActive = insurance.estado === "ACTIVO";

  const statusBadgeClasses = isActive
    ? "bg-[#E8F5E9] text-[#1B5E20] border border-[#00703C]/30"
    : "bg-[#F5F5F5] text-[#616161] border border-[#BDBDBD]";

  const cardBorderClass = isActive
    ? "border-2 border-[#00703C]"
    : `border ${theme.border}`;

  const detailRows: [string, string][] = [
    [t("ins_nombre"), t("ins_nombre_completo")],
    [
      t("ins_regimen"),
      t(
        insurance.regimen === "SUBSIDIADO"
          ? "ins_subsidiado"
          : "ins_contributivo",
      ),
    ],
    [t("ins_inicio"), insurance.inicio],
    [t("ins_fin"), insurance.fin],
    [t("ins_plan"), t("ins_plan_value")],
    [t("ins_estado"), t(isActive ? "ins_active_badge" : "ins_cancelled_badge")],
    [t("ins_codigo"), insurance.codigoAsegurado],
  ];

  const descriptionForScreenReader = [
    `${t("ins_nombre")}: ${t("ins_nombre_completo")}`,
    `${t("ins_regimen")}: ${t(insurance.regimen === "SUBSIDIADO" ? "ins_subsidiado" : "ins_contributivo")}`,
    `${t("ins_afiliacion")}: ${t("ins_inicio")} ${insurance.inicio}, ${t("ins_fin")} ${insurance.fin}`,
    `${t("ins_plan")}: ${t("ins_plan_value")}`,
    `${t("ins_estado")}: ${t(isActive ? "ins_active_badge" : "ins_cancelled_badge")}`,
  ].join(". ");

  return (
    <article
      aria-label={`${insurance.nombre} — ${descriptionForScreenReader}`}
      className={`${theme.surface} rounded-2xl overflow-hidden ${theme.cardShadow} ${cardBorderClass}`}
    >
      {/* Card header — always visible, tap to expand */}
      <button
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-controls={`ins-detail-${insurance.id}`}
        className={`
          w-full text-left p-4 flex items-center gap-3
          focus:outline-none ${theme.ring} focus-visible:ring-2 focus-visible:ring-inset
          transition-colors
        `}
      >
        {/* Icon */}
        <div
          className={`
            w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
            ${isActive ? "bg-[#E8F5E9]" : theme.surfaceAlt}
          `}
          aria-hidden="true"
        >
          {isActive ? (
            <ShieldCheck size={26} className="text-[#00703C]" />
          ) : (
            <ShieldOff size={26} className={theme.textMuted} />
          )}
        </div>

        {/* Title + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`${theme.text} font-bold ${scale.lg}`}>
              {insurance.nombre}
            </span>
            {/* Status badge — color + text + border (never color alone) */}
            <span
              className={`px-2 py-0.5 rounded-full ${scale.sm} font-bold ${statusBadgeClasses} flex items-center gap-1`}
              aria-hidden="true"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isActive ? "bg-[#00703C]" : "bg-[#9E9E9E]"}`}
              />
              {t(isActive ? "ins_active_badge" : "ins_cancelled_badge")}
            </span>
          </div>
          <p className={`${theme.textMuted} ${scale.sm} mt-0.5`}>
            {t("ins_nombre_completo")}
          </p>
          <p className={`${theme.textMuted} ${scale.sm}`}>
            {insurance.inicio} — {insurance.fin}
          </p>
        </div>

        {/* Chevron */}
        <div
          className={`flex-shrink-0 ${theme.textMuted} transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <ChevronDown size={20} />
        </div>
      </button>

      {/* Expandable detail */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={`ins-detail-${insurance.id}`}
            key="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: settings.reduceMotion ? 0 : 0.22,
              ease: "easeInOut",
            }}
            className="overflow-hidden"
          >
            <dl
              className={`border-t ${theme.border} px-4 pt-4 pb-5 flex flex-col gap-0`}
              aria-label={`Detalles de ${insurance.nombre}`}
            >
              {detailRows.map(([term, definition], idx) => {
                const isLastRow = idx === detailRows.length - 1;
                const isEstado = term === t("ins_estado");
                return (
                  <div
                    key={term}
                    className={`
                      flex items-start justify-between gap-4 py-3
                      ${!isLastRow ? `border-b ${theme.border}` : ""}
                    `}
                  >
                    <dt
                      className={`${theme.textMuted} ${scale.sm} flex-shrink-0 w-2/5`}
                    >
                      {term}
                    </dt>
                    <dd
                      className={`
                        text-right flex-1 font-semibold ${scale.base} leading-snug
                        ${
                          isEstado
                            ? isActive
                              ? "text-[#00703C]"
                              : "text-[#9E9E9E]"
                            : theme.text
                        }
                      `}
                    >
                      {definition}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

// ─── Summary Stats ─────────────────────────────────────────────────────────────

function SummaryStats({
  total,
  active,
  cancelled,
}: {
  total: number;
  active: number;
  cancelled: number;
}) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();

  const stats = [
    {
      label: t("ins_total"),
      value: total,
      color: theme.text,
      bg: theme.surfaceAlt,
    },
    {
      label: t("ins_count_active"),
      value: active,
      color: "text-[#00703C]",
      bg: "bg-[#E8F5E9]",
    },
    {
      label: t("ins_count_cancelled"),
      value: cancelled,
      color: "text-[#9E9E9E]",
      bg: theme.surfaceAlt,
    },
  ];

  return (
    <div
      className={`${theme.surface} rounded-2xl p-4 ${theme.cardShadow} flex gap-3`}
      role="region"
      aria-label="Resumen de seguros"
    >
      {stats.map(({ label, value, color, bg }) => (
        <div
          key={label}
          className={`flex-1 rounded-xl px-3 py-3 flex flex-col items-center gap-1 ${bg}`}
        >
          <span
            className={`font-bold ${scale["2xl"]} ${color}`}
            aria-label={`${label}: ${value}`}
          >
            {value}
          </span>
          <span
            className={`${theme.textMuted} ${scale.sm} text-center leading-tight`}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────────────────

interface AffiliatedInsurancesScreenProps {
  onBack: () => void;
}

export function AffiliatedInsurancesScreen({
  onBack,
}: AffiliatedInsurancesScreenProps) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();

  const active = INSURANCES.filter((i) => i.estado === "ACTIVO");
  const cancelled = INSURANCES.filter((i) => i.estado === "CANCELADO");

  return (
    <div
      className={`flex flex-col h-full ${theme.bg}`}
      role="main"
      aria-label={t("ins_title")}
    >
      {/* ── Header ── */}
      <div className={`${theme.headerBg} px-4 pt-15 pb-5 flex-shrink-0`}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Volver a inicio"
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
          >
            <ChevronLeft size={22} className="text-white" aria-hidden="true" />
          </button>
          <div>
            <h1 className={`text-white font-bold ${scale.xl}`}>
              {t("ins_title")}
            </h1>
            <p className={`text-white/75 ${scale.sm}`}>{t("ins_sub")}</p>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
        {/* Summary */}
        <SummaryStats
          total={INSURANCES.length}
          active={active.length}
          cancelled={cancelled.length}
        />

        {/* Active insurance */}
        <section aria-labelledby="active-section-title">
          <h2
            id="active-section-title"
            className={`${theme.text} font-bold ${scale.lg} mb-3 flex items-center gap-2`}
          >
            <ShieldCheck
              size={18}
              className="text-[#00703C]"
              aria-hidden="true"
            />
            {t("ins_active_section")}
          </h2>
          <div className="flex flex-col gap-3">
            {active.map((ins) => (
              <InsuranceCard key={ins.id} insurance={ins} defaultOpen={true} />
            ))}
          </div>
        </section>

        {/* Cancelled insurances */}
        <section aria-labelledby="history-section-title">
          <h2
            id="history-section-title"
            className={`${theme.text} font-bold ${scale.lg} mb-3 flex items-center gap-2`}
          >
            <ShieldOff
              size={18}
              className={theme.textMuted}
              aria-hidden="true"
            />
            {t("ins_history_section")}
          </h2>
          <div
            className="flex flex-col gap-3"
            role="list"
            aria-label={`${cancelled.length} seguros cancelados`}
          >
            {cancelled.map((ins) => (
              <div key={ins.id} role="listitem">
                <InsuranceCard insurance={ins} defaultOpen={false} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
