import { Home, Shield, Grid3X3, User } from "lucide-react";
import { useThemeClasses } from "./AccessibilityContext";
import { useI18n } from "./i18nContext";

// Sub-screens navigate fullscreen without bottom nav
export type Screen = "home" | "status" | "services" | "profile" | "establishments" | "insurances" | "consulta" | "calificar";

interface BottomNavProps {
  active: Screen;
  onChange: (screen: Screen) => void;
}

const NAV_IDS: Exclude<Screen, "establishments">[] = ["home", "status", "services", "profile"];

export function BottomNav({ active, onChange }: BottomNavProps) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();

  const labels: Record<Exclude<Screen, "establishments">, { label: string; icon: React.ElementType; ariaLabel: string }> = {
    home:     { label: t("nav_home"),     icon: Home,      ariaLabel: `Ir a ${t("nav_home")}` },
    status:   { label: t("nav_status"),   icon: Shield,    ariaLabel: `Ir a ${t("nav_status")}` },
    services: { label: t("nav_services"), icon: Grid3X3,   ariaLabel: `Ir a ${t("nav_services")}` },
    profile:  { label: t("nav_profile"),  icon: User,      ariaLabel: `Ir a ${t("nav_profile")}` },
  };

  return (
    <nav
      role="navigation"
      aria-label="Navegación principal"
      className={`${theme.navBg} ${theme.navBorder} flex items-stretch flex-shrink-0`}
    >
      {NAV_IDS.map((id) => {
        const { label, icon: Icon, ariaLabel } = labels[id];
        // "establishments" is a sub-screen; treat "home" as active when there
        const isActive = active === id || (active === "establishments" && id === "home");
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            aria-label={ariaLabel}
            aria-current={isActive ? "page" : undefined}
            className={`
              flex-1 flex flex-col items-center justify-center gap-1 py-3 min-h-[64px]
              transition-colors duration-150 focus:outline-none
              ${theme.ring} focus-visible:ring-4 focus-visible:ring-inset
              ${isActive ? theme.activeText : theme.textMuted}
            `}
          >
            <div
              className={`
                flex items-center justify-center w-10 h-10 rounded-xl transition-all
                ${isActive ? theme.activeBg + " scale-110" : ""}
              `}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 1.8} aria-hidden="true" />
            </div>
            <span className={`${scale.sm} font-medium`}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
