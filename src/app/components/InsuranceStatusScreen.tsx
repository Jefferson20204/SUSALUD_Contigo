import { useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  User,
  Search,
  Shield,
  FileText,
  ArrowRight,
  WifiOff,
} from "lucide-react";
import { useThemeClasses } from "./AccessibilityContext";
import { useI18n } from "./i18nContext";
import { useOffline, InsuranceCache } from "./OfflineContext";
import { motion, AnimatePresence } from "motion/react";

type Step = 0 | 1 | 2 | 3;

const MOCK_STATUS: InsuranceCache = {
  nombre: "Juan Pérez García",
  dni: "12345678",
  tipo: "SIS Gratuito",
  estado: "ACTIVO",
  vigencia: "31 de diciembre de 2026",
  establecimiento: "C.S. San Martín de Porres",
  codigo: "SIS-2024-001234",
  beneficios: [
    "Consultas médicas generales y especializadas",
    "Hospitalización y cirugías de emergencia",
    "Medicamentos del petitorio nacional",
    "Exámenes de laboratorio básicos",
    "Atención odontológica preventiva",
  ],
};

function StepIndicator({
  current,
  total,
  labels,
}: {
  current: number;
  total: number;
  labels: string[];
}) {
  const { theme, scale } = useThemeClasses();
  return (
    <div
      role="progressbar"
      aria-valuenow={current + 1}
      aria-valuemax={total}
      aria-label={`Paso ${current + 1} de ${total}: ${labels[current]}`}
    >
      <div className="flex items-center justify-between">
        {labels.map((label, i) => (
          <div
            key={i}
            className="flex flex-col items-center gap-1"
            style={{ flex: 1 }}
          >
            <div className="flex items-center w-full">
              {i > 0 && (
                <div
                  aria-hidden="true"
                  className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= current ? "bg-white/80" : "bg-white/25"}`}
                />
              )}
              <div
                aria-hidden="true"
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${scale.sm} flex-shrink-0 ${i < current ? "bg-white text-[#003087]" : i === current ? "bg-white text-[#003087] ring-4 ring-white/30" : "bg-white/20 text-white/60"}`}
              >
                {i < current ? <CheckCircle2 size={16} /> : i + 1}
              </div>
              {i < labels.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i < current ? "bg-white/80" : "bg-white/25"}`}
                />
              )}
            </div>
            <span
              className="text-white/80 text-center leading-tight"
              style={{ fontSize: "0.6rem" }}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Step0({ onNext }: { onNext: () => void }) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const options = [t("status_myself"), t("status_family"), t("status_other")];
  return (
    <div className="flex flex-col gap-5">
      <div className={`${theme.surface} rounded-2xl p-5 ${theme.cardShadow}`}>
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-10 h-10 rounded-xl bg-[#EBF0FF] flex items-center justify-center"
            aria-hidden="true"
          >
            <User size={22} className="text-[#003087]" />
          </div>
          <div>
            <h3 className={`${theme.text} font-bold ${scale.base}`}>
              {t("status_who")}
            </h3>
            <p className={`${theme.textMuted} ${scale.sm}`}>
              {t("status_who_sub")}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={onNext}
              aria-label={`Consultar para: ${opt}`}
              className={`w-full min-h-[56px] flex items-center justify-between px-4 rounded-xl border-2 ${theme.border} ${theme.surfaceAlt} focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] hover:border-[#003087] hover:bg-[#EBF0FF]/50 transition-colors active:scale-[0.98]`}
            >
              <span className={`${theme.text} font-medium ${scale.base}`}>
                {opt}
              </span>
              <ChevronRight
                size={18}
                className={theme.textMuted}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>
      <div
        className="rounded-2xl p-4 bg-[#EBF0FF] border border-[#003087]/20"
        role="note"
      >
        <p className={`text-[#003087] ${scale.sm} leading-relaxed`}>
          {t("status_note")}
        </p>
      </div>
    </div>
  );
}

function Step1({ onNext }: { onNext: () => void }) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const [dni, setDni] = useState("12345678");
  return (
    <div className="flex flex-col gap-5">
      <div className={`${theme.surface} rounded-2xl p-5 ${theme.cardShadow}`}>
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-10 h-10 rounded-xl bg-[#EBF0FF] flex items-center justify-center"
            aria-hidden="true"
          >
            <Search size={22} className="text-[#003087]" />
          </div>
          <div>
            <h3 className={`${theme.text} font-bold ${scale.base}`}>
              {t("status_enter_dni")}
            </h3>
            <p className={`${theme.textMuted} ${scale.sm}`}>
              {t("status_8digits")}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="status-dni"
            className={`${theme.text} font-semibold ${scale.base}`}
          >
            DNI
          </label>
          <input
            id="status-dni"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={8}
            value={dni}
            onChange={(e) => setDni(e.target.value.replace(/\D/g, ""))}
            aria-describedby="status-dni-hint"
            className={`w-full min-h-[56px] px-4 rounded-xl border-2 ${theme.border} ${theme.surface} ${theme.text} text-2xl font-mono tracking-widest text-center focus:outline-none focus:border-[#003087] focus:ring-4 focus:ring-[#003087]/20 transition-colors`}
          />
          <p
            id="status-dni-hint"
            className={`${theme.textMuted} ${scale.sm}`}
            role="note"
          >
            {t("status_8digits")}
          </p>
        </div>
        <button
          onClick={onNext}
          disabled={dni.length !== 8}
          className={`mt-5 w-full min-h-[56px] rounded-xl flex items-center justify-center gap-2 font-bold ${scale.base} transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] ${dni.length === 8 ? "bg-[#003087] text-white hover:bg-[#002060] active:scale-[0.98]" : "bg-[#CBD5E0] text-[#718096] cursor-not-allowed"}`}
        >
          <Search size={20} aria-hidden="true" />
          {t("status_search")}
        </button>
      </div>
    </div>
  );
}

function Step2({ onNext }: { onNext: () => void }) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const { isOnline, insuranceCache } = useOffline();
  const [searching, setSearching] = useState(false);

  const handleConfirm = () => {
    setSearching(true);
    const delay = isOnline ? 1800 : 600;
    setTimeout(() => {
      setSearching(false);
      onNext();
    }, delay);
  };

  if (searching) {
    return (
      <div
        className="flex flex-col items-center justify-center py-16 gap-4"
        role="status"
        aria-live="polite"
      >
        <div
          className="w-16 h-16 rounded-full border-4 border-[#003087] border-t-transparent animate-spin"
          aria-hidden="true"
        />
        <p className={`${theme.text} font-semibold ${scale.lg} text-center`}>
          {t("status_searching")}
        </p>
        <p className={`${theme.textMuted} ${scale.sm} text-center`}>
          {t("status_wait")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {!isOnline && insuranceCache && (
        <div
          className="bg-[#B45309]/10 border border-[#B45309]/30 rounded-2xl px-4 py-3 flex items-start gap-2.5"
          role="alert"
        >
          <WifiOff
            size={16}
            className="text-[#B45309] flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className={`text-[#B45309] ${scale.sm}`}>{t("status_cached")}</p>
        </div>
      )}
      <div className={`${theme.surface} rounded-2xl p-5 ${theme.cardShadow}`}>
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-10 h-10 rounded-xl bg-[#E8F5E9] flex items-center justify-center"
            aria-hidden="true"
          >
            <Shield size={22} className="text-[#00703C]" />
          </div>
          <div>
            <h3 className={`${theme.text} font-bold ${scale.base}`}>
              {t("status_confirm")}
            </h3>
            <p className={`${theme.textMuted} ${scale.sm}`}>
              {t("status_confirm_sub")}
            </p>
          </div>
        </div>
        <div className={`${theme.surfaceAlt} rounded-xl p-4 mb-4`}>
          <dl className="flex flex-col gap-3">
            {[
              ["Nombre", MOCK_STATUS.nombre],
              ["DNI", MOCK_STATUS.dni],
              ["Tipo", MOCK_STATUS.tipo],
            ].map(([l, v]) => (
              <div key={l}>
                <dt className={`${theme.textMuted} ${scale.sm}`}>{l}</dt>
                <dd className={`${theme.text} font-semibold ${scale.base}`}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <button
          onClick={handleConfirm}
          className={`w-full min-h-[56px] rounded-xl flex items-center justify-center gap-2 bg-[#003087] text-white font-bold ${scale.base} hover:bg-[#002060] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087]`}
        >
          {t("status_confirm_btn")}
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Step3({ onReset }: { onReset: () => void }) {
  const { theme, scale, settings } = useThemeClasses();
  const { t } = useI18n();
  const { isOnline, insuranceCache, saveInsuranceCache, cacheAge } =
    useOffline();

  const data = insuranceCache || MOCK_STATUS;

  // Auto-save to cache when result is shown
  useState(() => {
    saveInsuranceCache(MOCK_STATUS);
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Caché info */}
      {!isOnline && cacheAge && (
        <div
          className="bg-[#B45309]/10 border border-[#B45309]/30 rounded-2xl px-4 py-3 flex items-center gap-2.5"
          role="status"
        >
          <WifiOff
            size={16}
            className="text-[#B45309] flex-shrink-0"
            aria-hidden="true"
          />
          <p className={`text-[#B45309] ${scale.sm}`}>
            {t("status_cached")} ({cacheAge})
          </p>
        </div>
      )}

      {/* Badge estado */}
      <div
        role="status"
        aria-live="polite"
        aria-label={`Estado del seguro: ${data.estado}. Vigente hasta: ${data.vigencia}`}
        className="rounded-2xl p-5 bg-[#E8F5E9] border-2 border-[#00703C] flex items-center gap-4"
      >
        <div
          className="w-14 h-14 rounded-full bg-[#00703C] flex items-center justify-center flex-shrink-0"
          aria-hidden="true"
        >
          <CheckCircle2 size={30} className="text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-3 h-3 rounded-full bg-[#00703C] animate-pulse"
              aria-hidden="true"
            />
            <span className={`text-[#00703C] font-bold ${scale.xl}`}>
              {data.estado}
            </span>
          </div>
          <p className={`text-[#1B5E20] ${scale.sm}`}>
            Seguro vigente y habilitado
          </p>
        </div>
      </div>

      {/* Detalles */}
      <div className={`${theme.surface} rounded-2xl p-5 ${theme.cardShadow}`}>
        <h3
          className={`${theme.text} font-bold ${scale.lg} mb-4 flex items-center gap-2`}
        >
          <Shield size={20} className="text-[#003087]" aria-hidden="true" />
          {t("status_detail")}
        </h3>
        <dl className="flex flex-col gap-4">
          {[
            [t("status_label_titular"), data.nombre],
            [t("status_label_tipo"), data.tipo],
            [t("status_label_vigencia"), data.vigencia],
            [t("status_label_centro"), data.establecimiento],
            [t("status_label_plan"), t("status_plan_value")],
            [t("status_label_codigo"), data.codigo],
          ].map(([label, value]) => (
            <div
              key={label}
              className={`pb-3 border-b ${theme.border} last:border-0 last:pb-0`}
            >
              <dt className={`${theme.textMuted} ${scale.sm} mb-0.5`}>
                {label}
              </dt>
              <dd className={`${theme.text} font-semibold ${scale.base}`}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Beneficios */}
      {!settings.simplifiedMode && (
        <div className={`${theme.surface} rounded-2xl p-5 ${theme.cardShadow}`}>
          <h3
            className={`${theme.text} font-bold ${scale.lg} mb-4 flex items-center gap-2`}
          >
            <FileText size={20} className="text-[#003087]" aria-hidden="true" />
            {t("status_benefits")}
          </h3>
          <ul className="flex flex-col gap-3" role="list">
            {data.beneficios.map((b) => (
              <li
                key={b}
                className={`flex items-start gap-3 ${theme.text} ${scale.sm}`}
              >
                <CheckCircle2
                  size={18}
                  className="text-[#00703C] flex-shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          className={`w-full min-h-[56px] rounded-xl flex items-center justify-center gap-2 bg-[#003087] text-white font-bold ${scale.base} focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] active:scale-[0.98] transition-transform`}
        >
          <FileText size={20} aria-hidden="true" />
          {t("status_download")}
        </button>
        <button
          onClick={onReset}
          className={`w-full min-h-[56px] rounded-xl flex items-center justify-center gap-2 border-2 border-[#003087] text-[#003087] font-bold ${scale.base} focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] active:scale-[0.98] transition-transform ${theme.surface}`}
        >
          {t("status_new")}
        </button>
      </div>
    </div>
  );
}

export function InsuranceStatusScreen() {
  const { theme, scale, settings } = useThemeClasses();
  const { t } = useI18n();
  const [step, setStep] = useState<Step>(0);

  const stepLabels = [
    t("status_who").split("?")[0].replace("¿", ""),
    "DNI",
    t("status_confirm_btn").split(" ")[0],
    t("status_detail").split(" ")[0],
  ];

  const next = () => setStep((s) => Math.min(s + 1, 3) as Step);
  const back = () => setStep((s) => Math.max(s - 1, 0) as Step);
  const reset = () => setStep(0);

  const stepComponents = [
    <Step0 key={0} onNext={next} />,
    <Step1 key={1} onNext={next} />,
    <Step2 key={2} onNext={next} />,
    <Step3 key={3} onReset={reset} />,
  ];

  return (
    <div className="flex flex-col gap-5 pb-4">
      <div className={`${theme.headerBg} px-5 pt-15 pb-5`}>
        <div className="flex items-center gap-3 mb-4">
          {step > 0 && (
            <button
              onClick={back}
              aria-label="Volver al paso anterior"
              className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-white min-w-[40px] min-h-[40px]"
            >
              <ChevronLeft
                size={22}
                className="text-white"
                aria-hidden="true"
              />
            </button>
          )}
          <div>
            <h1 className={`text-white font-bold ${scale.xl}`}>
              {t("status_title")}
            </h1>
            <p className={`text-white opacity-75 ${scale.sm}`}>
              {t("status_step")} {step + 1} {t("status_of")} {stepLabels.length}
              : {stepLabels[step]}
            </p>
          </div>
        </div>
        <StepIndicator
          current={step}
          total={stepLabels.length}
          labels={stepLabels}
        />
      </div>

      <div className="px-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: settings.reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: settings.reduceMotion ? 0 : -20 }}
            transition={{ duration: settings.reduceMotion ? 0 : 0.22 }}
          >
            {stepComponents[step]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
