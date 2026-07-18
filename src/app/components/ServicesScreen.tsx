import {
  Heart,
  Stethoscope,
  Pill,
  TestTube,
  Baby,
  Brain,
  Bone,
  Eye,
  ChevronRight,
} from "lucide-react";
import { useThemeClasses } from "./AccessibilityContext";
import { useI18n } from "./i18nContext";

const services = [
  {
    icon: Stethoscope,
    label: "Consulta General",
    desc: "Médico de cabecera y familia",
    color: "#003087",
    bg: "#EBF0FF",
  },
  {
    icon: Heart,
    label: "Cardiología",
    desc: "Corazón y sistema cardiovascular",
    color: "#C62828",
    bg: "#FFEBEE",
  },
  {
    icon: Brain,
    label: "Neurología",
    desc: "Sistema nervioso y cerebro",
    color: "#7C3AED",
    bg: "#F3E8FF",
  },
  {
    icon: Pill,
    label: "Farmacia",
    desc: "Medicamentos del petitorio",
    color: "#00703C",
    bg: "#E8F5E9",
  },
  {
    icon: TestTube,
    label: "Laboratorio",
    desc: "Exámenes y análisis clínicos",
    color: "#B45309",
    bg: "#FEF3C7",
  },
  {
    icon: Baby,
    label: "Pediatría",
    desc: "Atención infantil hasta 17 años",
    color: "#0891B2",
    bg: "#E0F7FA",
  },
  {
    icon: Bone,
    label: "Traumatología",
    desc: "Huesos, articulaciones y músculos",
    color: "#78350F",
    bg: "#FEF3C7",
  },
  {
    icon: Eye,
    label: "Oftalmología",
    desc: "Salud visual y ocular",
    color: "#065F46",
    bg: "#D1FAE5",
  },
];

export function ServicesScreen() {
  const { theme, scale, settings } = useThemeClasses();
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-5 pb-4">
      <div className={`${theme.headerBg} px-5 pt-15 pb-5`}>
        <h1 className={`text-white font-bold ${scale["2xl"]}`}>
          {t("services_title")}
        </h1>
        <p className={`text-white opacity-75 ${scale.sm} mt-1`}>
          {t("services_sub")}
        </p>
      </div>

      <div className="px-5 flex flex-col gap-4">
        <div
          className="rounded-2xl p-4 bg-[#EBF0FF] border border-[#003087]/20"
          role="note"
        >
          <p className={`text-[#003087] ${scale.sm} leading-relaxed`}>
            {t("services_note")} <strong>SIS Gratuito</strong>. Presenta tu DNI
            en tu IPRESS asignado.
          </p>
        </div>

        <section aria-label={t("services_title")}>
          {settings.simplifiedMode ? (
            <div className="flex flex-col gap-3">
              {services.map(({ icon: Icon, label, desc, color, bg }) => (
                <button
                  key={label}
                  aria-label={`${label}: ${desc}. Tap para más información`}
                  className={`${theme.surface} rounded-2xl p-4 flex items-center gap-4 ${theme.cardShadow} min-h-[72px] w-full text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] active:scale-[0.98] transition-transform`}
                >
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: bg }}
                    aria-hidden="true"
                  >
                    <Icon size={26} style={{ color }} />
                  </div>
                  <div className="flex-1">
                    <p className={`${theme.text} font-bold ${scale.base}`}>
                      {label}
                    </p>
                    <p className={`${theme.textMuted} ${scale.sm} mt-0.5`}>
                      {desc}
                    </p>
                  </div>
                  <ChevronRight
                    size={18}
                    className={theme.textMuted}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {services.map(({ icon: Icon, label, desc, color, bg }) => (
                <button
                  key={label}
                  aria-label={`${label}: ${desc}`}
                  className={`${theme.surface} rounded-2xl p-4 flex flex-col items-center gap-2.5 ${theme.cardShadow} min-h-[120px] text-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] active:scale-[0.97] transition-transform`}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: bg }}
                    aria-hidden="true"
                  >
                    <Icon size={24} style={{ color }} />
                  </div>
                  <div>
                    <p className={`${theme.text} font-bold ${scale.sm}`}>
                      {label}
                    </p>
                    <p
                      className={`${theme.textMuted} leading-tight mt-0.5`}
                      style={{ fontSize: "0.68rem" }}
                    >
                      {desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
