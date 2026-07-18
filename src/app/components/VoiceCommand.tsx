import { useState, useEffect, useRef, useCallback } from "react";
import { Mic, MicOff, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useI18n } from "./i18nContext";
import { useThemeClasses } from "./AccessibilityContext";
import { useSpeech } from "./useSpeech";
import { Screen } from "./BottomNav";

// ─── Types ────────────────────────────────────────────────────────────────────

interface VoiceCommandProps {
  onNavigate: (screen: Screen) => void;
}

type VoiceStatus = "idle" | "listening" | "processing" | "result" | "error";

// ─── Command maps ─────────────────────────────────────────────────────────────

const NAV_COMMANDS: Record<string, Screen> = {
  inicio: "home",
  qallariy: "home",
  home: "home",
  servicios: "services",
  yanapay: "services",
  perfil: "profile",
  "llamk'ay": "profile",
  llamkay: "profile",
};

const LANG_COMMANDS: Record<string, "es" | "qu"> = {
  español: "es",
  espanol: "es",
  castellano: "es",
  quechua: "qu",
  runasimi: "qu",
};

// Semantic AI queries (checked before simple nav)
const INSURANCE_KEYWORDS = [
  "seguro",
  "seguruy",
  "aseguram",
  "activo",
  "vigente",
  "sis",
];
const ESTABLISH_KEYWORDS = [
  "establecimiento",
  "hospital",
  "clínica",
  "atiendo",
  "atender",
  "centro de salud",
  "hampiy",
];

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

function getSpeechRecognition() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

// ─── Sound Wave Data ──────────────────────────────────────────────────────────

interface BarConfig {
  id: number;
  maxH: number;
  minH: number;
  color: string;
  dur: number;
  del: number;
}

const NUM_BARS = 32;

function buildWaveBars(): BarConfig[] {
  return Array.from({ length: NUM_BARS }, (_, i) => {
    const t = i / (NUM_BARS - 1);
    const sinVal = Math.sin(Math.PI * t);
    const maxH = 6 + 58 * Math.pow(sinVal, 1.6);
    const minH = Math.max(4, maxH * 0.13);
    const dist = Math.abs(t - 0.5) * 2;
    let color: string;
    if (dist > 0.88) color = "#003087";
    else if (dist > 0.68) color = "#1565C0";
    else if (dist > 0.48) color = "#1E88E5";
    else if (dist > 0.28) color = "#42A5F5";
    else if (dist > 0.1) color = "#EF9A9A";
    else color = "#E53935";
    const dur = 0.5 + (i % 8) * 0.065;
    const del = i * 0.028;
    return { id: i, maxH, minH, color, dur, del };
  });
}

const WAVE_BARS = buildWaveBars();

// ─── Sound Wave Component ─────────────────────────────────────────────────────

function SoundWaveVisualizer({ active }: { active: boolean }) {
  return (
    <div
      className="flex items-end justify-center"
      style={{ gap: 2.5, height: 72 }}
      aria-hidden="true"
    >
      {WAVE_BARS.map((bar) => (
        <motion.div
          key={bar.id}
          style={{
            width: 3.5,
            height: bar.maxH,
            backgroundColor: bar.color,
            borderRadius: 4,
            flexShrink: 0,
            transformOrigin: "50% 100%",
          }}
          animate={
            active
              ? { scaleY: [bar.minH / bar.maxH, 1, bar.minH / bar.maxH] }
              : { scaleY: 0.35 }
          }
          transition={
            active
              ? {
                  duration: bar.dur,
                  repeat: Infinity,
                  ease: [0.45, 0.05, 0.55, 0.95],
                  delay: bar.del,
                  repeatType: "loop",
                }
              : { duration: 0 }
          }
        />
      ))}
    </div>
  );
}

// ─── Listening Overlay ────────────────────────────────────────────────────────

interface ListeningOverlayProps {
  transcript: string;
  aiMessage: string;
  onStop: () => void;
  reduceMotion: boolean;
}

function ListeningOverlay({
  transcript,
  aiMessage,
  onStop,
  reduceMotion,
}: ListeningOverlayProps) {
  const { t } = useI18n();

  return (
    <motion.div
      className="absolute inset-0 z-40 flex flex-col"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.70)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeOut" }}
      onClick={onStop}
      role="dialog"
      aria-modal="true"
      aria-label="Escucha activa — toca para detener"
    >
      <div
        className="mt-auto flex flex-col items-center pb-28 gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.35, delay: 0.1 }}
        >
          <SoundWaveVisualizer active={!reduceMotion} />
        </motion.div>

        <motion.div
          className="text-center px-8"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.3, delay: 0.18 }}
          role="status"
          aria-live="polite"
        >
          {aiMessage ? (
            <div className="bg-white/15 rounded-2xl px-4 py-3 text-left border border-white/20 max-w-xs">
              <p className="text-white/60 text-xs mb-1 font-medium">
                SUSALUD AI
              </p>
              <p
                className="text-white font-medium leading-snug"
                style={{ fontSize: "0.88rem" }}
              >
                {aiMessage}
              </p>
            </div>
          ) : (
            <>
              <p
                className="text-white font-bold leading-snug"
                style={{ fontSize: "1.05rem" }}
                aria-label={
                  transcript ? `Escuché: ${transcript}` : t("voice_listening")
                }
              >
                {transcript || t("voice_listening")}
              </p>
              <p className="text-white/60 mt-1" style={{ fontSize: "0.78rem" }}>
                Toca fuera para detener
              </p>
            </>
          )}
        </motion.div>

        <motion.div
          className="flex flex-col items-center gap-2"
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 0.3,
            delay: 0.22,
            type: "spring",
            stiffness: 200,
            damping: 18,
          }}
        >
          <button
            onClick={onStop}
            aria-label="Detener escucha de voz"
            className="relative w-16 h-16 rounded-full bg-[#C62828] text-white flex items-center justify-center shadow-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-white active:scale-95 transition-transform"
          >
            {!reduceMotion && (
              <motion.span
                className="absolute inset-0 rounded-full bg-[#C62828]"
                animate={{ scale: [1, 1.5, 1.5], opacity: [0.5, 0, 0] }}
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                aria-hidden="true"
              />
            )}
            <MicOff size={26} aria-hidden="true" />
          </button>
          <span
            className="text-white/80 font-semibold"
            style={{ fontSize: "0.75rem" }}
          >
            Detener
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function VoiceCommandButton({ onNavigate }: VoiceCommandProps) {
  const { t, lang, setLang } = useI18n();
  const { theme, scale, settings } = useThemeClasses();
  const { speak, stop: ttsStop } = useSpeech();

  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [transcript, setTranscript] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [showPanel, setShowPanel] = useState(false);
  const [supported] = useState(() => !!getSpeechRecognition());
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aiMsgTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setFeedback(""), 3200);
  }, []);

  const handleInsuranceQuery = useCallback(() => {
    setAiMessage(t("voice_ins_query"));
    speak(t("voice_ins_query"), 1.0);
    if (aiMsgTimerRef.current) clearTimeout(aiMsgTimerRef.current);
    aiMsgTimerRef.current = setTimeout(() => {
      setAiMessage(t("voice_ins_answer"));
      speak(t("voice_ins_answer"), 0.95);
      setTimeout(() => {
        onNavigate("status");
        setStatus("idle");
        setTranscript("");
        setAiMessage("");
        showFeedback(t("voice_showing_insurance"));
      }, 4500);
    }, 1800);
  }, [t, speak, onNavigate, showFeedback]);

  const handleEstablishQuery = useCallback(() => {
    setAiMessage(t("voice_est_query"));
    speak(t("voice_est_query"), 1.0);

    // Simulated geolocation — would use navigator.geolocation in real app
    if (aiMsgTimerRef.current) clearTimeout(aiMsgTimerRef.current);
    aiMsgTimerRef.current = setTimeout(() => {
      setAiMessage(t("voice_est_answer"));
      speak(t("voice_est_answer"), 0.95);
      setTimeout(() => {
        onNavigate("establishments");
        setStatus("idle");
        setTranscript("");
        setAiMessage("");
        showFeedback(t("voice_showing_establish"));
      }, 13000);
    }, 3000);
  }, [t, speak, onNavigate, showFeedback]);

  const processTranscript = useCallback(
    (text: string) => {
      const normalized = text.toLowerCase().trim();

      // Semantic: insurance status query
      const isInsuranceQuery = INSURANCE_KEYWORDS.some((kw) =>
        normalized.includes(kw),
      );
      if (
        isInsuranceQuery &&
        (normalized.includes("activo") ||
          normalized.includes("vigente") ||
          normalized.includes("estado") ||
          normalized.includes("mi seguro") ||
          normalized.includes("seguro"))
      ) {
        handleInsuranceQuery();
        return;
      }

      // Semantic: find nearest establishment
      const isEstablishQuery = ESTABLISH_KEYWORDS.some((kw) =>
        normalized.includes(kw),
      );
      if (isEstablishQuery) {
        handleEstablishQuery();
        return;
      }

      // Simple nav commands
      for (const [cmd, screen] of Object.entries(NAV_COMMANDS)) {
        if (normalized.includes(cmd)) {
          onNavigate(screen);
          const screenLabels: Record<Screen, string> = {
            home: t("nav_home"),
            status: t("nav_status"),
            services: t("nav_services"),
            profile: t("nav_profile"),
            establishments: t("est_title"),
            insurances: t("ins_title"),
            consulta: t("cd_title"),
            calificar: t("cal_title"),
          };
          showFeedback(`${t("voice_navigated")} ${screenLabels[screen]}`);
          return;
        }
      }

      // Language switch
      for (const [cmd, targetLang] of Object.entries(LANG_COMMANDS)) {
        if (normalized.includes(cmd)) {
          setLang(targetLang);
          showFeedback(
            `${t("voice_changed_lang")}: ${targetLang === "es" ? "Español" : "Quechua"}`,
          );
          return;
        }
      }

      showFeedback(`"${text}" — ${t("voice_help")}`);
    },
    [
      onNavigate,
      t,
      setLang,
      showFeedback,
      handleInsuranceQuery,
      handleEstablishQuery,
    ],
  );

  const startListening = useCallback(() => {
    const SR = getSpeechRecognition();
    if (!SR) return;
    if (recognitionRef.current) recognitionRef.current.abort();
    ttsStop();
    setAiMessage("");

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = lang === "qu" ? "es-PE" : "es-PE";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      setStatus("listening");
      setTranscript("");
    };
    recognition.onend = () => {
      setStatus((s) => (s === "listening" ? "idle" : s));
    };
    recognition.onerror = (e) => {
      if (e.error !== "aborted") {
        setStatus("error");
        setTimeout(() => setStatus("idle"), 2000);
      }
    };
    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      const text = result[0].transcript;
      setTranscript(text);
      if (result.isFinal) {
        setStatus("processing");
        processTranscript(text);
        if (!aiMessage) {
          setTimeout(() => {
            setStatus("idle");
            setTranscript("");
          }, 1600);
        }
      }
    };

    recognition.start();
  }, [processTranscript, ttsStop, lang, aiMessage]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    ttsStop();
    setStatus("idle");
    setTranscript("");
    setAiMessage("");
    if (aiMsgTimerRef.current) clearTimeout(aiMsgTimerRef.current);
  }, [ttsStop]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      if (aiMsgTimerRef.current) clearTimeout(aiMsgTimerRef.current);
    };
  }, []);

  if (!supported) return null;

  const isListening =
    status === "listening" || status === "processing" || !!aiMessage;

  return (
    <>
      {/* ── Listening Overlay ── */}
      <AnimatePresence>
        {isListening && (
          <ListeningOverlay
            transcript={transcript}
            aiMessage={aiMessage}
            onStop={stopListening}
            reduceMotion={settings.reduceMotion}
          />
        )}
      </AnimatePresence>

      {/* ── Floating mic controls ── */}
      <div className="absolute bottom-20 right-4 z-30 flex flex-col items-end gap-2 pointer-events-none">
        {/* Feedback toast */}
        <AnimatePresence>
          {feedback && !isListening && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: settings.reduceMotion ? 0 : 0.18 }}
              role="status"
              aria-live="polite"
              className="max-w-[210px] bg-[#1A1A2E] text-white rounded-2xl px-3 py-2 shadow-xl pointer-events-auto"
            >
              <p className={`${scale.sm} leading-snug`}>{feedback}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Help panel */}
        <AnimatePresence>
          {showPanel && !isListening && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 8 }}
              transition={{ duration: settings.reduceMotion ? 0 : 0.2 }}
              className={`${theme.surface} rounded-2xl p-4 shadow-xl w-56 border ${theme.border} pointer-events-auto`}
            >
              <div className="flex items-center justify-between mb-3">
                <p className={`${theme.text} font-bold ${scale.sm}`}>
                  Comandos de voz
                </p>
                <button
                  onClick={() => setShowPanel(false)}
                  aria-label="Cerrar panel de comandos de voz"
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors"
                >
                  <X size={14} className={theme.textMuted} aria-hidden="true" />
                </button>
              </div>
              <ul
                className={`${theme.textMuted} ${scale.sm} flex flex-col gap-1.5`}
                role="list"
              >
                <li>"inicio" / "qallariy"</li>
                <li>"¿Mi seguro está activo?"</li>
                <li>"¿Dónde me atiendo?"</li>
                <li>"servicios" / "yanapay"</li>
                <li>"perfil" / "llamk'ay"</li>
                <li>"español" / "quechua"</li>
              </ul>
              <div className={`mt-3 pt-3 border-t ${theme.border}`}>
                <p className={`${theme.textMuted} ${scale.sm}`}>
                  {t("voice_help")}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons row */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {!isListening && (
            <button
              onClick={() => setShowPanel((v) => !v)}
              aria-label="Ver comandos de voz disponibles"
              className="w-10 h-10 rounded-full bg-[#1A1A2E]/80 text-white flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087] transition-all hover:bg-[#1A1A2E]"
            >
              <span
                className="font-bold"
                style={{ fontSize: "0.65rem" }}
                aria-hidden="true"
              >
                ?
              </span>
            </button>
          )}

          <button
            onClick={isListening ? stopListening : startListening}
            aria-label={
              isListening
                ? "Detener escucha de voz"
                : "Activar comandos de voz. Toca para hablar"
            }
            aria-pressed={isListening}
            className={`
              relative w-14 h-14 rounded-full flex items-center justify-center shadow-xl
              focus:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-2
              transition-all active:scale-95
              ${
                status === "processing" || aiMessage
                  ? "bg-[#1565C0] text-white"
                  : isListening
                    ? "bg-[#C62828] text-white"
                    : "bg-[#003087] text-white"
              }
            `}
          >
            {!isListening && !settings.reduceMotion && (
              <motion.span
                className="absolute inset-0 rounded-full bg-[#003087]"
                animate={{ scale: [1, 1.35, 1.35], opacity: [0.3, 0, 0] }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                aria-hidden="true"
              />
            )}
            <Mic size={24} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
