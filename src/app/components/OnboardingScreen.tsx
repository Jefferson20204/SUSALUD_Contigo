import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, Cpu, Eye, Moon, Zap, Type, Settings } from "lucide-react";
import { useI18n } from "./i18nContext";
import { useAccessibility, useThemeClasses } from "./AccessibilityContext";
import { useSpeech } from "./useSpeech";

interface OnboardingScreenProps {
  onDone: () => void;
}

type Phase = "scan" | "recommend" | "applying" | "done";
type RecommendMode = "high" | "dark" | "standard";

interface DetectedPrefs {
  largeText: boolean;
  highContrast: boolean;
  darkMode: boolean;
  reduceMotion: boolean;
}

function detectOSPreferences(): DetectedPrefs {
  return {
    largeText: (() => {
      try {
        const div = document.createElement("div");
        div.style.fontSize = "1rem";
        div.style.position = "fixed";
        div.style.opacity = "0";
        document.body.appendChild(div);
        const px = parseFloat(getComputedStyle(div).fontSize);
        document.body.removeChild(div);
        return px > 18;
      } catch { return false; }
    })(),
    highContrast: window.matchMedia("(forced-colors: active)").matches ||
                  window.matchMedia("(prefers-contrast: more)").matches,
    darkMode: window.matchMedia("(prefers-color-scheme: dark)").matches,
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}

function determineRecommendation(prefs: DetectedPrefs): RecommendMode {
  if (prefs.highContrast || prefs.largeText) return "high";
  if (prefs.darkMode) return "dark";
  return "standard";
}

// Mini animated AI avatar bars
function AvatarWave({ active }: { active: boolean }) {
  const bars = [3, 7, 5, 9, 6, 8, 4];
  return (
    <div className="flex items-end gap-[2px]" style={{ height: 20 }} aria-hidden="true">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          style={{ width: 3, height: h, backgroundColor: "#fff", borderRadius: 2 }}
          animate={active ? { scaleY: [0.3, 1, 0.3] } : { scaleY: 0.4 }}
          transition={active ? {
            duration: 0.6 + i * 0.07,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.05,
          } : { duration: 0 }}
        />
      ))}
    </div>
  );
}

const SCAN_STEPS_KEYS = ["ob_scan_text", "ob_scan_contrast", "ob_scan_motion", "ob_scan_color"] as const;
const SCAN_ICONS = [Type, Eye, Zap, Moon];

export function OnboardingScreen({ onDone }: OnboardingScreenProps) {
  const { t } = useI18n();
  const { updateContrastMode, updateTextSize, toggleReduceMotion } = useAccessibility();
  const { settings } = useThemeClasses();
  const { speak, stop } = useSpeech();

  const [phase, setPhase] = useState<Phase>("scan");
  const [scanStep, setScanStep] = useState(0);
  const [prefs, setPrefs] = useState<DetectedPrefs | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendMode>("standard");
  const [avatarTalking, setAvatarTalking] = useState(false);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const talkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Phase: scan → detect → recommend
  useEffect(() => {
    if (phase !== "scan") return;
    let step = 0;
    setScanStep(0);

    const advance = () => {
      step++;
      if (step < SCAN_STEPS_KEYS.length) {
        setScanStep(step);
        scanTimerRef.current = setTimeout(advance, 650);
      } else {
        // Detection done — move to recommend
        const detected = detectOSPreferences();
        const rec = determineRecommendation(detected);
        setPrefs(detected);
        setRecommendation(rec);
        scanTimerRef.current = setTimeout(() => {
          setPhase("recommend");
        }, 500);
      }
    };
    scanTimerRef.current = setTimeout(advance, 650);
    return () => { if (scanTimerRef.current) clearTimeout(scanTimerRef.current); };
  }, [phase]);

  // TTS greeting on recommend phase
  useEffect(() => {
    if (phase !== "recommend") return;
    const delay = setTimeout(() => {
      setAvatarTalking(true);
      speak(t("ob_greeting"), 0.95);
      talkTimerRef.current = setTimeout(() => setAvatarTalking(false), 5200);
    }, 300);
    return () => {
      clearTimeout(delay);
      if (talkTimerRef.current) clearTimeout(talkTimerRef.current);
      stop();
    };
  }, [phase, speak, stop, t]);

  const handleAutoConfig = () => {
    stop();
    setPhase("applying");

    const apply = () => {
      if (recommendation === "high") {
        updateContrastMode("high");
        updateTextSize("xlarge");
      } else if (recommendation === "dark") {
        updateContrastMode("dark");
      } else {
        updateContrastMode("normal");
        updateTextSize("normal");
      }
      if (prefs?.reduceMotion) toggleReduceMotion();
      setTimeout(() => setPhase("done"), 1800);
    };
    setTimeout(apply, 400);
  };

  const handleManualOrSkip = () => {
    stop();
    localStorage.setItem("susalud_onboarding_done", "1");
    onDone();
  };

  const handleStart = () => {
    speak(t("ob_start"), 1.0);
    setTimeout(() => {
      localStorage.setItem("susalud_onboarding_done", "1");
      onDone();
    }, 800);
  };

  const activePrefs = prefs
    ? [
        prefs.largeText && t("ob_pref_large_text"),
        prefs.highContrast && t("ob_pref_high_contrast"),
        prefs.darkMode && t("ob_pref_dark_mode"),
        prefs.reduceMotion && t("ob_pref_reduce_motion"),
      ].filter(Boolean) as string[]
    : [];

  const recLabel = recommendation === "high"
    ? t("ob_recommend_high")
    : recommendation === "dark"
      ? t("ob_recommend_dark")
      : t("ob_recommend_standard");

  const recDesc = recommendation === "high"
    ? t("ob_recommend_desc_high")
    : recommendation === "dark"
      ? t("ob_recommend_desc_dark")
      : t("ob_recommend_desc_standard");

  const recIcon = recommendation === "high"
    ? Eye
    : recommendation === "dark"
      ? Moon
      : Settings;
  const RecIcon = recIcon;

  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden"
      style={{ background: "linear-gradient(160deg, #001A5E 0%, #003087 55%, #0D1B4B 100%)" }}
      role="main"
      aria-label="Configuración inicial de accesibilidad"
    >
      {/* Background circles */}
      <div aria-hidden="true" className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-white/5" />
      <div aria-hidden="true" className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-white/5" />

      <AnimatePresence mode="wait">
        {/* SCAN PHASE */}
        {phase === "scan" && (
          <motion.div
            key="scan"
            className="flex flex-col items-center justify-center h-full gap-8 px-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: settings.reduceMotion ? 0 : 0.3 }}
          >
            {/* AI logo / spinner */}
            <motion.div
              className="w-24 h-24 rounded-full bg-white/10 border-2 border-white/30 flex items-center justify-center"
              animate={!settings.reduceMotion ? { rotate: 360 } : {}}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            >
              <Cpu size={40} className="text-white" aria-hidden="true" />
            </motion.div>

            <div className="text-center">
              <p className="text-white font-bold text-xl mb-1">{t("ob_detecting")}</p>
              <p className="text-white/60 text-sm">SUSALUD AI Assistant</p>
            </div>

            <div className="w-full flex flex-col gap-3">
              {SCAN_STEPS_KEYS.map((key, i) => {
                const Icon = SCAN_ICONS[i];
                const done = i <= scanStep;
                const active = i === scanStep;
                return (
                  <motion.div
                    key={key}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 border transition-all ${
                      done
                        ? "bg-white/15 border-white/30"
                        : "bg-white/5 border-white/10 opacity-40"
                    }`}
                    animate={active && !settings.reduceMotion ? { x: [0, 2, 0] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    <Icon size={18} className="text-white flex-shrink-0" aria-hidden="true" />
                    <p className="text-white text-sm flex-1">{t(key)}</p>
                    {done && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        <CheckCircle size={16} className="text-[#4ADE80]" aria-hidden="true" />
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* RECOMMEND PHASE */}
        {phase === "recommend" && (
          <motion.div
            key="recommend"
            className="flex flex-col h-full px-6 pt-12 pb-8 gap-6 overflow-y-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: settings.reduceMotion ? 0 : 0.35 }}
          >
            {/* AI Avatar */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#1565C0] to-[#003087] border-2 border-white/40 flex items-center justify-center shadow-lg">
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-8 h-2 rounded-full bg-white flex items-center justify-center" aria-hidden="true">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#003087]" />
                  </div>
                  <AvatarWave active={avatarTalking} />
                </div>
              </div>
              <div className="text-center">
                <p className="text-white font-bold text-base">SUSALUD AI</p>
                <p className="text-white/50 text-xs">{t("ob_detected")}</p>
              </div>
            </div>

            {/* Greeting text */}
            <div className="bg-white/10 rounded-2xl p-4 border border-white/20">
              <p className="text-white text-sm leading-relaxed" aria-live="polite">
                {t("ob_greeting")}
              </p>
            </div>

            {/* Detected preferences */}
            {activePrefs.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activePrefs.map((pref) => (
                  <span
                    key={pref}
                    className="bg-[#4ADE80]/20 text-[#4ADE80] text-xs font-medium px-3 py-1.5 rounded-full border border-[#4ADE80]/30"
                  >
                    {pref}
                  </span>
                ))}
              </div>
            )}
            {activePrefs.length === 0 && (
              <p className="text-white/50 text-sm text-center">{t("ob_pref_standard")}</p>
            )}

            {/* Recommendation card */}
            <div className="bg-white/15 rounded-2xl p-4 border border-white/30 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <RecIcon size={20} className="text-white" aria-hidden="true" />
              </div>
              <div>
                <p className="text-white font-bold text-sm">{recLabel}</p>
                <p className="text-white/70 text-xs mt-0.5 leading-relaxed">{recDesc}</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3 mt-auto">
              <button
                onClick={handleAutoConfig}
                className="w-full min-h-[52px] bg-white text-[#003087] font-bold rounded-xl flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-white active:scale-[0.98] transition-all"
                aria-label={t("ob_auto_btn")}
              >
                <Zap size={18} aria-hidden="true" />
                {t("ob_auto_btn")}
              </button>
              <button
                onClick={handleManualOrSkip}
                className="w-full min-h-[48px] bg-white/10 border border-white/30 text-white font-semibold rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-white active:scale-[0.98] transition-all"
                aria-label={t("ob_manual_btn")}
              >
                {t("ob_manual_btn")}
              </button>
              <button
                onClick={handleManualOrSkip}
                className="text-white/40 text-sm underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
                aria-label={t("ob_skip")}
              >
                {t("ob_skip")}
              </button>
            </div>
          </motion.div>
        )}

        {/* APPLYING PHASE */}
        {phase === "applying" && (
          <motion.div
            key="applying"
            className="flex flex-col items-center justify-center h-full gap-6 px-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: settings.reduceMotion ? 0 : 0.3 }}
            role="status"
            aria-live="polite"
          >
            <motion.div
              className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/50 flex items-center justify-center"
              animate={!settings.reduceMotion ? { scale: [1, 1.08, 1] } : {}}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <Settings size={36} className="text-white" aria-hidden="true" />
            </motion.div>
            <div className="text-center">
              <p className="text-white font-bold text-lg">{t("ob_applying")}</p>
              {/* Progress bar */}
              <div className="mt-4 w-48 h-2 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-white rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.6, ease: "easeInOut" }}
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* DONE PHASE */}
        {phase === "done" && (
          <motion.div
            key="done"
            className="flex flex-col items-center justify-center h-full gap-6 px-8"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: settings.reduceMotion ? 0 : 0.4, type: "spring", stiffness: 200, damping: 22 }}
          >
            <motion.div
              className="w-24 h-24 rounded-full bg-[#4ADE80]/20 border-2 border-[#4ADE80] flex items-center justify-center"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 18 }}
            >
              <CheckCircle size={44} className="text-[#4ADE80]" aria-hidden="true" />
            </motion.div>
            <div className="text-center">
              <h1 className="text-white font-bold text-2xl mb-2">{t("ob_done_title")}</h1>
              <p className="text-white/70 text-sm leading-relaxed">{t("ob_done_sub")}</p>
            </div>
            <button
              onClick={handleStart}
              className="w-full min-h-[56px] bg-white text-[#003087] font-bold rounded-xl flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-white active:scale-[0.98] transition-all mt-4"
              aria-label={t("ob_start")}
            >
              {t("ob_start")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
