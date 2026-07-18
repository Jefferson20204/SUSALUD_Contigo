import { createContext, useContext, useState, ReactNode } from "react";

export type TextSize = "normal" | "large" | "xlarge";
export type ContrastMode = "normal" | "high" | "dark";

interface AccessibilitySettings {
  textSize: TextSize;
  contrastMode: ContrastMode;
  simplifiedMode: boolean;
  reduceMotion: boolean;
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateTextSize: (size: TextSize) => void;
  updateContrastMode: (mode: ContrastMode) => void;
  toggleSimplifiedMode: () => void;
  toggleReduceMotion: () => void;
}

const defaultSettings: AccessibilitySettings = {
  textSize: "normal",
  contrastMode: "normal",
  simplifiedMode: false,
  reduceMotion: false,
};

const AccessibilityContext = createContext<AccessibilityContextType>({
  settings: defaultSettings,
  updateTextSize: () => {},
  updateContrastMode: () => {},
  toggleSimplifiedMode: () => {},
  toggleReduceMotion: () => {},
});

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(defaultSettings);

  const updateTextSize = (textSize: TextSize) =>
    setSettings((s) => ({ ...s, textSize }));
  const updateContrastMode = (contrastMode: ContrastMode) =>
    setSettings((s) => ({ ...s, contrastMode }));
  const toggleSimplifiedMode = () =>
    setSettings((s) => ({ ...s, simplifiedMode: !s.simplifiedMode }));
  const toggleReduceMotion = () =>
    setSettings((s) => ({ ...s, reduceMotion: !s.reduceMotion }));

  return (
    <AccessibilityContext.Provider
      value={{ settings, updateTextSize, updateContrastMode, toggleSimplifiedMode, toggleReduceMotion }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export const useAccessibility = () => useContext(AccessibilityContext);

// ─── Theme tokens ────────────────────────────────────────────────────────────
// Each mode satisfies WCAG AAA (≥7:1) for primary text.
// Dark mode fixes: textMuted → #ADBAC7 (9:1 on surface), activeText → #58A6FF (7.4:1 on bg).

const themeTokens = {
  normal: {
    bg: "bg-[#F0F4F8]",
    surface: "bg-white",
    surfaceAlt: "bg-[#F8FAFC]",
    primary: "bg-[#003087]",
    primaryText: "text-white",
    text: "text-[#1A1A2E]",
    textMuted: "text-[#4A5568]",
    border: "border-[#CBD5E0]",
    navBg: "bg-white",
    navBorder: "border-t border-[#E2E8F0]",
    cardShadow: "shadow-sm",
    headerBg: "bg-[#003087]",
    headerText: "text-white",
    // Interactive tokens
    activeText: "text-[#003087]",
    activeBg: "bg-[#003087]/10",
    iconColor: "text-[#003087]",
    ring: "focus-visible:ring-[#003087]",
    chipActive: "bg-[#003087] text-white",
    chipInactive: "bg-white text-[#1A1A2E] border border-[#CBD5E0]",
    mapBg: "#E8F4FD",
    mapWater: "#B3D9F2",
    mapRoad: "#CBD5E0",
    mapLabel: "#4A5568",
  },
  high: {
    bg: "bg-[#FFFDE7]",
    surface: "bg-white",
    surfaceAlt: "bg-[#FFF9C4]",
    primary: "bg-[#000080]",
    primaryText: "text-white",
    text: "text-[#000000]",
    textMuted: "text-[#1A1A1A]",
    border: "border-[#000000]",
    navBg: "bg-white",
    navBorder: "border-t-2 border-[#000000]",
    cardShadow: "shadow-none border-2 border-black",
    headerBg: "bg-[#000080]",
    headerText: "text-white",
    activeText: "text-[#000080]",
    activeBg: "bg-[#000080]/10",
    iconColor: "text-[#000080]",
    ring: "focus-visible:ring-[#000080]",
    chipActive: "bg-[#000080] text-white",
    chipInactive: "bg-white text-black border-2 border-black",
    mapBg: "#FFFFF0",
    mapWater: "#C8E6FF",
    mapRoad: "#000000",
    mapLabel: "#000000",
  },
  dark: {
    bg: "bg-[#0D1117]",
    surface: "bg-[#161B22]",
    surfaceAlt: "bg-[#21262D]",
    primary: "bg-[#1F6FEB]",
    primaryText: "text-white",
    // Main text: #F0F6FC on #0D1117 → ~17:1 ✓ AAA
    text: "text-[#F0F6FC]",
    // Muted text: #ADBAC7 on #161B22 → ~9:1 ✓ AAA  (was #8B949E → ~6:1 ✗)
    textMuted: "text-[#ADBAC7]",
    border: "border-[#30363D]",
    navBg: "bg-[#161B22]",
    navBorder: "border-t border-[#30363D]",
    cardShadow: "shadow-none",
    headerBg: "bg-[#1F6FEB]",
    headerText: "text-white",
    // Active: #58A6FF on #0D1117 → ~7.4:1 ✓ AAA  (was #003087 → ~1.4:1 ✗)
    activeText: "text-[#58A6FF]",
    activeBg: "bg-[#1F6FEB]/20",
    iconColor: "text-[#58A6FF]",
    ring: "focus-visible:ring-[#58A6FF]",
    chipActive: "bg-[#1F6FEB] text-white",
    chipInactive: "bg-[#21262D] text-[#F0F6FC] border border-[#30363D]",
    mapBg: "#161B22",
    mapWater: "#0D2137",
    mapRoad: "#30363D",
    mapLabel: "#ADBAC7",
  },
} as const;

export type Theme = typeof themeTokens.normal;

export function useThemeClasses() {
  const { settings } = useAccessibility();

  const textSizeScale = {
    normal:  { base: "text-base", sm: "text-sm",  lg: "text-lg",  xl: "text-xl",  "2xl": "text-2xl", "3xl": "text-3xl" },
    large:   { base: "text-lg",   sm: "text-base", lg: "text-xl",  xl: "text-2xl", "2xl": "text-3xl", "3xl": "text-4xl" },
    xlarge:  { base: "text-xl",   sm: "text-lg",   lg: "text-2xl", xl: "text-3xl", "2xl": "text-4xl", "3xl": "text-5xl" },
  };

  return {
    scale: textSizeScale[settings.textSize],
    theme: themeTokens[settings.contrastMode],
    settings,
  };
}
