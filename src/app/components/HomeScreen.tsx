import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  FileText,
  Phone,
  Building2,
  Scale,
  Star,
} from "lucide-react";
import { useThemeClasses } from "./AccessibilityContext";
import { useI18n } from "./i18nContext";
import { useOffline } from "./OfflineContext";
import { Screen } from "./BottomNav";

interface HomeScreenProps {
  onNavigate: (screen: Screen) => void;
  userName: string;
}

export function HomeScreen({ onNavigate, userName }: HomeScreenProps) {
  const { theme, scale, settings } = useThemeClasses();
  const { t } = useI18n();
  const { isOnline, insuranceCache, cacheAge } = useOffline();

  const quickActions: {
    icon: React.ElementType;
    label: string;
    color: string;
    bg: string;
    ariaLabel: string;
    screen: Screen;
  }[] = [
    {
      icon: FileText,
      label: t("home_constancia"),
      color: "#003087",
      bg: "#EBF0FF",
      screen: "status",
      ariaLabel: `${t("home_constancia")}: Ver constancia de afiliación`,
    },
    {
      icon: ShieldCheck,
      label: t("home_seguros"),
      color: "#00703C",
      bg: "#E8F5E9",
      screen: "insurances",
      ariaLabel: `${t("home_seguros")}: Ver tus seguros afiliados`,
    },
    {
      icon: Phone,
      label: t("home_ayuda"),
      color: "#B45309",
      bg: "#FEF3C7",
      screen: "home",
      ariaLabel: `${t("home_ayuda")}: Llamar a línea de ayuda`,
    },
    {
      icon: Building2,
      label: t("home_establecimientos"),
      color: "#7C3AED",
      bg: "#F3E8FF",
      screen: "establishments",
      ariaLabel: `${t("home_establecimientos")}: Buscar centros de salud`,
    },
    {
      icon: Scale,
      label: t("home_consulta"),
      color: "#C62828",
      bg: "#FFEBEE",
      screen: "consulta",
      ariaLabel: `${t("home_consulta")}: Realizar una consulta o denuncia virtual`,
    },
    {
      icon: Star,
      label: t("home_calificar"),
      color: "#92400E",
      bg: "#FEF3C7",
      screen: "calificar",
      ariaLabel: `${t("home_calificar")}: Califica la atención recibida`,
    },
  ];

  const statusData = insuranceCache || {
    tipo: "SIS Gratuito",
    estado: t("home_active"),
    vigencia: "31/12/2026",
  };

  return (
    <div className="flex flex-col gap-5 pb-4">
      {/* Offline banner */}
      {!isOnline && (
        <div
          role="alert"
          aria-live="polite"
          className="bg-[#B45309]/10 border-b border-[#B45309]/20 px-5 py-3 flex items-center gap-2"
        >
          <AlertTriangle
            size={16}
            className="text-[#B45309] flex-shrink-0"
            aria-hidden="true"
          />
          <p className={`text-[#B45309] ${scale.sm}`}>
            Sin conexión{cacheAge ? ` — datos guardados ${cacheAge}` : ""}
          </p>
        </div>
      )}

      {/* Header */}
      <div
        className={`${theme.headerBg} px-5 pt-15 pb-8 relative overflow-hidden`}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className={`text-white opacity-80 ${scale.sm}`}>
              {t("home_welcome")}
            </p>
            <h1 className={`text-white font-bold ${scale["2xl"]} mt-0.5`}>
              {userName}
            </h1>
          </div>
          <button
            aria-label="Ver notificaciones. 2 nuevas notificaciones"
            className="relative p-3 rounded-full bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-white min-w-[48px] min-h-[48px] flex items-center justify-center"
          >
            <Bell size={22} className="text-white" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 w-3 h-3 bg-[#F97316] rounded-full border-2 border-[#003087]"
            />
          </button>
        </div>

        {/* Estado principal */}
        <button
          onClick={() => onNavigate("status")}
          aria-label={`Ver estado de seguro. Estado: ${statusData.estado}. Tap para ver detalle`}
          className={`w-full ${theme.surface} rounded-2xl p-4 flex items-center gap-4 shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-white active:scale-[0.98] transition-transform`}
        >
          <div
            className="w-12 h-12 rounded-xl bg-[#E8F5E9] flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            <CheckCircle2 size={28} className="text-[#00703C]" />
          </div>
          <div className="flex-1 text-left">
            <p className={`${theme.text} ${scale.sm}`}>
              {t("home_status_label")}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#00703C] flex-shrink-0"
                aria-hidden="true"
              />
              <p className={`text-[#00703C] font-bold ${scale.lg}`}>
                {t("home_active")}
              </p>
            </div>
            <p className={`${theme.text} ${scale.sm} mt-0.5`}>
              {statusData.tipo} · {t("home_sis_vigencia")} {statusData.vigencia}
            </p>
          </div>
          <ChevronRight
            size={20}
            className={`${theme.text} flex-shrink-0`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="px-5 pt-3 flex flex-col gap-5 -mt-3">
        {/* Acciones rápidas */}
        <section aria-labelledby="acciones-titulo">
          <h2
            id="acciones-titulo"
            className={`${theme.text} font-bold ${scale.lg} mb-3`}
          >
            {t("home_quick")}
          </h2>
          {settings.simplifiedMode ? (
            <div className="flex flex-col gap-3">
              {quickActions.map(
                ({ icon: Icon, label, color, bg, ariaLabel, screen }) => (
                  <button
                    key={label}
                    onClick={() => onNavigate(screen)}
                    aria-label={ariaLabel}
                    className={`${theme.surface} rounded-2xl p-4 flex items-center gap-4 ${theme.cardShadow} min-h-[64px] w-full text-left focus:outline-none focus-visible:ring-4 ${theme.ring} active:scale-[0.98] transition-transform`}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: bg }}
                      aria-hidden="true"
                    >
                      <Icon size={24} style={{ color }} />
                    </div>
                    <span
                      className={`${theme.text} font-semibold ${scale.base}`}
                    >
                      {label}
                    </span>
                    <ChevronRight
                      size={18}
                      className={`${theme.textMuted} ml-auto flex-shrink-0`}
                      aria-hidden="true"
                    />
                  </button>
                ),
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map(
                ({ icon: Icon, label, color, bg, ariaLabel, screen }) => (
                  <button
                    key={label}
                    onClick={() => onNavigate(screen)}
                    aria-label={ariaLabel}
                    className={`${theme.surface} rounded-2xl p-4 flex flex-col items-center gap-2.5 ${theme.cardShadow} min-h-[100px] focus:outline-none focus-visible:ring-4 ${theme.ring} active:scale-[0.97] transition-transform`}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: bg }}
                      aria-hidden="true"
                    >
                      <Icon size={24} style={{ color }} />
                    </div>
                    <span
                      className={`${theme.text} font-semibold ${scale.sm} text-center leading-tight`}
                    >
                      {label}
                    </span>
                  </button>
                ),
              )}
            </div>
          )}
        </section>

        {/* Avisos recientes */}
        <section aria-labelledby="notif-titulo">
          <h2
            id="notif-titulo"
            className={`${theme.text} font-bold ${scale.lg} mb-3`}
          >
            {t("home_notices")}
          </h2>
          <div className="flex flex-col gap-3">
            {[
              {
                id: 1,
                type: "success",
                text: "Tu seguro SIS está activo y vigente.",
                time: "Hoy",
              },
              {
                id: 2,
                type: "warning",
                text: "Tienes una cita programada para el 25 de junio.",
                time: "hace 1h",
              },
            ].map((n) => (
              <div
                key={n.id}
                role="listitem"
                className={`${theme.surface} rounded-2xl p-4 flex items-start gap-3 ${theme.cardShadow}`}
              >
                <div
                  className={`mt-0.5 flex-shrink-0 ${n.type === "success" ? "text-[#00703C]" : "text-[#B45309]"}`}
                  aria-hidden="true"
                >
                  {n.type === "success" ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <AlertTriangle size={20} />
                  )}
                </div>
                <div className="flex-1">
                  <p className={`${theme.text} ${scale.base} leading-snug`}>
                    {n.text}
                  </p>
                  <p className={`${theme.textMuted} ${scale.sm} mt-1`}>
                    {n.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
