import {
  Type,
  Moon,
  Sun,
  Contrast,
  Minimize2,
  Zap,
  ChevronRight,
  LogOut,
  Phone,
  Info,
  Bell,
  Languages,
} from "lucide-react";
import {
  useThemeClasses,
  useAccessibility,
  TextSize,
  ContrastMode,
} from "./AccessibilityContext";
import { useI18n } from "./i18nContext";
import { useOffline } from "./OfflineContext";

interface ProfileScreenProps {
  userName: string;
  onLogout: () => void;
}

export function ProfileScreen({ userName, onLogout }: ProfileScreenProps) {
  const { theme, scale, settings } = useThemeClasses();
  const {
    updateTextSize,
    updateContrastMode,
    toggleSimplifiedMode,
    toggleReduceMotion,
  } = useAccessibility();
  const { t, lang, setLang } = useI18n();
  const { isOnline, cacheAge, clearInsuranceCache } = useOffline();

  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("");

  const textSizes: { value: TextSize; label: string }[] = [
    { value: "normal", label: "A" },
    { value: "large", label: "A+" },
    { value: "xlarge", label: "A++" },
  ];

  const contrastModes: {
    value: ContrastMode;
    icon: React.ElementType;
    label: string;
    desc: string;
  }[] = [
    { value: "normal", icon: Sun, label: "Normal", desc: "Colores estándar" },
    {
      value: "high",
      icon: Contrast,
      label:
        t("profile_visual") === "Modo visual"
          ? "Alto contraste"
          : "Hatun rikuq",
      desc: "WCAG AAA",
    },
    {
      value: "dark",
      icon: Moon,
      label: "Oscuro / Tutayaq",
      desc: "Fondo oscuro",
    },
  ];

  function Toggle({
    checked,
    onToggle,
    ariaLabel,
  }: {
    checked: boolean;
    onToggle: () => void;
    ariaLabel: string;
  }) {
    return (
      <button
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        aria-label={ariaLabel}
        className={`relative w-14 h-7 rounded-full transition-colors duration-200 flex-shrink-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] ${checked ? "bg-[#003087]" : "bg-[#CBD5E0]"}`}
      >
        <div
          className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-200 ${checked ? "translate-x-7" : "translate-x-0"}`}
          aria-hidden="true"
        />
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-4">
      {/* Header */}
      <div className={`${theme.headerBg} px-5 pt-15 pb-8`}>
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            <span className="text-white font-bold text-2xl">{initials}</span>
          </div>
          <div>
            <h1 className={`text-white font-bold ${scale.xl}`}>{userName}</h1>
            <p className={`text-white opacity-75 ${scale.sm}`}>DNI: 12345678</p>
            <div className="flex items-center gap-1.5 mt-1">
              <div
                className={`w-2 h-2 rounded-full ${isOnline ? "bg-[#4ADE80]" : "bg-[#FCD34D]"}`}
                aria-hidden="true"
              />
              <p className={`text-white opacity-90 ${scale.sm}`}>
                SIS Gratuito · Activo{" "}
                {!isOnline && cacheAge ? `· Caché ${cacheAge}` : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 flex flex-col gap-5 -mt-2">
        {/* === IDIOMA === */}
        <section aria-labelledby="lang-titulo">
          <h2
            id="lang-titulo"
            className={`${theme.text} font-bold ${scale.lg} mb-3 flex items-center gap-2`}
          >
            <Languages
              size={18}
              className="text-[#003087]"
              aria-hidden="true"
            />
            {t("profile_language")}
          </h2>
          <div
            className={`${theme.surface} rounded-2xl p-4 ${theme.cardShadow}`}
          >
            <div
              className="flex gap-3"
              role="radiogroup"
              aria-label="Seleccionar idioma de la aplicación"
            >
              {(["es", "qu"] as const).map((l) => (
                <button
                  key={l}
                  role="radio"
                  aria-checked={lang === l}
                  onClick={() => setLang(l)}
                  className={`
                    flex-1 min-h-[56px] rounded-xl flex flex-col items-center justify-center gap-0.5
                    font-semibold transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087]
                    ${lang === l ? "bg-[#003087] text-white" : `${theme.surfaceAlt} ${theme.text} border ${theme.border}`}
                  `}
                >
                  <span className="text-lg" aria-hidden="true">
                    {l === "es" ? "🇵🇪" : "🏔"}
                  </span>
                  <span className={scale.sm}>
                    {l === "es" ? "Español" : "Quechua"}
                  </span>
                </button>
              ))}
            </div>
            {lang === "qu" && (
              <p className={`${theme.textMuted} ${scale.sm} mt-3 text-center`}>
                Runasimi (Qusqu-Qullaw simi)
              </p>
            )}
          </div>
        </section>

        {/* === ACCESIBILIDAD === */}
        <section aria-labelledby="accesibilidad-titulo">
          <h2
            id="accesibilidad-titulo"
            className={`${theme.text} font-bold ${scale.lg} mb-3 flex items-center gap-2`}
          >
            <Contrast size={18} className="text-[#003087]" aria-hidden="true" />
            {t("profile_a11y")}
          </h2>

          <div
            className={`${theme.surface} rounded-2xl overflow-hidden ${theme.cardShadow}`}
          >
            {/* Tamaño texto */}
            <div className={`p-4 border-b ${theme.border}`}>
              <div className="flex items-center gap-2 mb-3">
                <Type size={18} className="text-[#003087]" aria-hidden="true" />
                <p className={`${theme.text} font-semibold ${scale.base}`}>
                  {t("profile_text_size")}
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label={t("profile_text_size")}
                className="flex gap-2"
              >
                {textSizes.map(({ value, label }) => (
                  <button
                    key={value}
                    role="radio"
                    aria-checked={settings.textSize === value}
                    onClick={() => updateTextSize(value)}
                    className={`flex-1 py-3 rounded-xl font-bold transition-all min-h-[52px] flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] ${settings.textSize === value ? "bg-[#003087] text-white" : `${theme.surfaceAlt} ${theme.text} border ${theme.border}`}`}
                    style={{
                      fontSize:
                        value === "normal"
                          ? "1rem"
                          : value === "large"
                            ? "1.2rem"
                            : "1.4rem",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Modo visual */}
            <div className={`p-4 border-b ${theme.border}`}>
              <p className={`${theme.text} font-semibold ${scale.base} mb-3`}>
                {t("profile_visual")}
              </p>
              <div
                role="radiogroup"
                aria-label={t("profile_visual")}
                className="flex flex-col gap-2"
              >
                {contrastModes.map(({ value, icon: Icon, label, desc }) => (
                  <button
                    key={value}
                    role="radio"
                    aria-checked={settings.contrastMode === value}
                    onClick={() => updateContrastMode(value)}
                    className={`w-full min-h-[52px] px-4 rounded-xl flex items-center gap-3 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] ${settings.contrastMode === value ? "bg-[#003087] text-white" : `${theme.surfaceAlt} border ${theme.border}`}`}
                  >
                    <Icon size={20} aria-hidden="true" />
                    <div className="text-left flex-1">
                      <p
                        className={`font-semibold ${scale.base} ${settings.contrastMode === value ? "text-white" : theme.text}`}
                      >
                        {label}
                      </p>
                      <p
                        className={`${scale.sm} ${settings.contrastMode === value ? "text-white/75" : theme.textMuted}`}
                      >
                        {desc}
                      </p>
                    </div>
                    {settings.contrastMode === value && (
                      <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center flex-shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Modo simplificado */}
            <div className={`p-4 border-b ${theme.border}`}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <Minimize2
                    size={20}
                    className="text-[#003087] flex-shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className={`${theme.text} font-semibold ${scale.base}`}>
                      {t("profile_simplified")}
                    </p>
                    <p className={`${theme.textMuted} ${scale.sm}`}>
                      {t("profile_simplified_desc")}
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={settings.simplifiedMode}
                  onToggle={toggleSimplifiedMode}
                  ariaLabel={`${t("profile_simplified")}: ${settings.simplifiedMode ? "activado" : "desactivado"}`}
                />
              </div>
            </div>

            {/* Reducir movimiento */}
            <div className="p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <Zap
                    size={20}
                    className="text-[#003087] flex-shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className={`${theme.text} font-semibold ${scale.base}`}>
                      {t("profile_motion")}
                    </p>
                    <p className={`${theme.textMuted} ${scale.sm}`}>
                      {t("profile_motion_desc")}
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={settings.reduceMotion}
                  onToggle={toggleReduceMotion}
                  ariaLabel={`${t("profile_motion")}: ${settings.reduceMotion ? "activado" : "desactivado"}`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Datos offline */}
        <section aria-labelledby="offline-titulo">
          <h2
            id="offline-titulo"
            className={`${theme.text} font-bold ${scale.lg} mb-3`}
          >
            Datos sin conexión
          </h2>
          <div
            className={`${theme.surface} rounded-2xl p-4 ${theme.cardShadow}`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className={`${theme.text} font-semibold ${scale.base}`}>
                  Caché local
                </p>
                <p className={`${theme.textMuted} ${scale.sm}`}>
                  {cacheAge ? `Guardado ${cacheAge}` : "Sin datos guardados"}
                </p>
              </div>
              <button
                onClick={clearInsuranceCache}
                aria-label="Limpiar datos guardados localmente"
                className={`px-3 py-2 rounded-lg border ${theme.border} ${theme.text} ${scale.sm} font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#003087] active:scale-95 transition-transform`}
              >
                Limpiar
              </button>
            </div>
          </div>
        </section>

        {/* Más opciones */}
        <section aria-labelledby="opciones-titulo">
          <h2
            id="opciones-titulo"
            className={`${theme.text} font-bold ${scale.lg} mb-3`}
          >
            Más opciones
          </h2>
          <div
            className={`${theme.surface} rounded-2xl overflow-hidden ${theme.cardShadow}`}
          >
            {[
              {
                icon: Bell,
                label: "Notificaciones",
                desc: "Gestionar alertas",
              },
              {
                icon: Phone,
                label: "Contacto y ayuda",
                desc: "Línea SUSALUD: 0800-23-250",
              },
              {
                icon: Info,
                label: "Acerca de SUSALUD",
                desc: "v3.0 · Diseño Universal · WCAG AAA",
              },
            ].map(({ icon: Icon, label, desc }, i, arr) => (
              <button
                key={label}
                aria-label={`${label}: ${desc}`}
                className={`w-full min-h-[60px] px-4 py-3.5 flex items-center gap-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] focus-visible:ring-inset active:bg-[#003087]/5 transition-colors ${i < arr.length - 1 ? `border-b ${theme.border}` : ""}`}
              >
                <div
                  className="w-9 h-9 rounded-xl bg-[#EBF0FF] flex items-center justify-center flex-shrink-0"
                  aria-hidden="true"
                >
                  <Icon size={18} className="text-[#003087]" />
                </div>
                <div className="flex-1 text-left">
                  <p className={`${theme.text} font-semibold ${scale.base}`}>
                    {label}
                  </p>
                  <p className={`${theme.textMuted} ${scale.sm}`}>{desc}</p>
                </div>
                <ChevronRight
                  size={18}
                  className={theme.textMuted}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </section>

        <button
          onClick={onLogout}
          aria-label={t("profile_logout")}
          className={`w-full min-h-[56px] rounded-2xl flex items-center justify-center gap-2 border-2 border-[#C62828] text-[#C62828] font-bold ${scale.base} focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C62828] active:scale-[0.98] transition-transform ${theme.surface}`}
        >
          <LogOut size={20} aria-hidden="true" />
          {t("profile_logout")}
        </button>
      </div>
    </div>
  );
}
