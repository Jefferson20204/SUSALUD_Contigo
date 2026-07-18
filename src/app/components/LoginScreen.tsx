import { useState, useRef, useEffect, useCallback } from "react";
import {
  Eye,
  EyeOff,
  Fingerprint,
  AlertCircle,
  Wifi,
  WifiOff,
  ChevronRight,
  Mic,
  MicOff,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useI18n } from "./i18nContext";
import { useOffline } from "./OfflineContext";
import { useThemeClasses } from "./AccessibilityContext";
import { useSpeech } from "./useSpeech";
import SUSALUD_logo from "../../imports/SUSALUD_logo.png";

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

interface LoginScreenProps {
  onLogin: (dni: string, nombre: string) => void;
}

// Demo credentials
const VALID_CREDENTIALS: Record<string, { pin: string; nombre: string }> = {
  "12345678": { pin: "010190", nombre: "Juan Pérez García" },
  "87654321": { pin: "150285", nombre: "María López Quispe" },
  "11223344": { pin: "220378", nombre: "Carlos Mamani Ccoa" },
};

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const { t, lang, setLang } = useI18n();
  const { isOnline, insuranceCache } = useOffline();
  const { theme, scale, settings } = useThemeClasses();
  const { speak } = useSpeech();

  const [dni, setDni] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [biometricPulse, setBiometricPulse] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceHint, setVoiceHint] = useState("");

  const pinRef = useRef<HTMLInputElement>(null);
  const voiceRecogRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBiometricPulse(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async () => {
    setError("");
    if (dni.length !== 8) {
      setError("Ingresa 8 dígitos de tu DNI.");
      return;
    }
    if (pin.length < 4) {
      setError("Ingresa tu PIN de acceso.");
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1600));

    const cred = VALID_CREDENTIALS[dni];
    if (cred && cred.pin === pin) {
      onLogin(dni, cred.nombre);
    } else {
      setAttempts((a) => a + 1);
      setError(t("login_error"));
      setPin("");
      setLoading(false);
    }
  };

  const handleBiometric = useCallback(() => {
    setLoading(true);
    speak(t("login_verifying"));
    setTimeout(() => {
      speak(t("login_voice_success"));
      setTimeout(() => onLogin("12345678", "Juan Pérez García"), 1400);
    }, 1200);
  }, [onLogin, speak, t]);

  const startVoiceLogin = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (voiceRecogRef.current) voiceRecogRef.current.abort();

    const recog = new SR();
    voiceRecogRef.current = recog;
    recog.lang = "es-PE";
    recog.continuous = false;
    recog.interimResults = false;
    recog.maxAlternatives = 3;

    recog.onstart = () => {
      setVoiceListening(true);
      setVoiceHint(t("login_mic_hint"));
    };
    recog.onend = () => setVoiceListening(false);
    recog.onerror = () => setVoiceListening(false);
    recog.onresult = (event) => {
      const text = event.results[0][0].transcript.toLowerCase().trim();
      setVoiceListening(false);
      if (
        text.includes("iniciar") ||
        text.includes("ingresar") ||
        text.includes("entrar") ||
        text.includes("sesión") ||
        text.includes("login")
      ) {
        setVoiceHint("");
        handleBiometric();
      } else {
        setVoiceHint(
          `"${event.results[0][0].transcript}" — Di "Iniciar sesión"`,
        );
        setTimeout(() => setVoiceHint(""), 3000);
      }
    };
    recog.start();
  }, [handleBiometric, t]);

  const pinDots = Array.from({ length: 6 }, (_, i) => i < pin.length);

  return (
    <div
      className={`flex flex-col h-full ${theme.bg} overflow-y-auto scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none]`}
      role="main"
      aria-label="Pantalla de inicio de sesión SUSALUD Contigo"
    >
      {/* Header decorativo */}
      <div className="bg-[#003087] pt-15 pb-10 px-6 relative overflow-hidden flex-shrink-0">
        <div
          aria-hidden="true"
          className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-white/5"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-white/5"
        />

        {/* Badge online/offline */}
        <div className="flex justify-end mb-6">
          <div
            role="status"
            aria-label={
              isOnline ? "Conectado a internet" : "Sin conexión a internet"
            }
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${isOnline ? "bg-[#00703C]/30 text-[#4ADE80]" : "bg-white/10 text-white/60"}`}
          >
            {isOnline ? (
              <Wifi size={14} aria-hidden="true" />
            ) : (
              <WifiOff size={14} aria-hidden="true" />
            )}
            <span className={`${scale.sm} font-medium`}>
              {isOnline ? "En línea" : "Sin conexión"}
            </span>
          </div>
        </div>

        {/* Logo / nombre */}
        <div className="flex items-center gap-4 mb-2">
          <div
            className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            <img src={SUSALUD_logo} />
          </div>
          <div>
            <h1 className="text-white font-bold text-2xl leading-tight">
              {t("login_title")}
            </h1>
            <p className="text-white/70 text-sm mt-0.5">
              {t("login_subtitle")}
            </p>
          </div>
        </div>
      </div>

      {/* Aviso offline con caché */}
      <AnimatePresence>
        {!isOnline && insuranceCache && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-[#B45309]/10 border-b border-[#B45309]/20 px-5 py-3 flex items-start gap-2 overflow-hidden"
            role="alert"
          >
            <WifiOff
              size={16}
              className="text-[#B45309] flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className={`text-[#B45309] ${scale.sm} leading-snug`}>
              {t("login_offline_warn")}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Formulario */}
      <div className="flex-1 px-5 pt-6 flex flex-col gap-5">
        {/* Language toggle */}
        <div
          className="flex gap-2"
          role="group"
          aria-label="Seleccionar idioma"
        >
          {(["es", "qu"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              aria-label={
                l === "es" ? "Cambiar a Español" : "Cambiar a Quechua"
              }
              className={`
                flex-1 py-2.5 rounded-xl font-semibold transition-all ${scale.sm}
                min-h-[44px] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087]
                ${lang === l ? "bg-[#003087] text-white" : `${theme.surface} ${theme.text} border ${theme.border}`}
              `}
            >
              {l === "es" ? "🇵🇪 Español" : "🏔 Quechua"}
            </button>
          ))}
        </div>

        {/* DNI */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="login-dni"
            className={`${theme.text} font-semibold ${scale.base}`}
          >
            {t("login_dni")}
          </label>
          <input
            id="login-dni"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={8}
            value={dni}
            onChange={(e) => {
              setDni(e.target.value.replace(/\D/g, ""));
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && pinRef.current?.focus()}
            placeholder={t("login_dni_placeholder")}
            aria-describedby="dni-login-hint"
            aria-invalid={error ? "true" : "false"}
            autoComplete="username"
            className={`
              w-full min-h-[56px] px-4 rounded-xl border-2 ${theme.surface}
              text-2xl font-mono tracking-widest text-center ${theme.text}
              focus:outline-none focus:border-[#003087] focus:ring-4 focus:ring-[#003087]/20
              transition-colors
              ${error ? "border-[#C62828]" : theme.border}
            `}
          />
          <p id="dni-login-hint" className={`${theme.textMuted} ${scale.sm}`}>
            {t("login_dni_hint")}
          </p>
        </div>

        {/* PIN — visual dots */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-pin"
              className={`${theme.text} font-semibold ${scale.base}`}
            >
              {t("login_pin")}
            </label>
            <button
              type="button"
              onClick={() => setShowPin((v) => !v)}
              aria-label={showPin ? "Ocultar PIN" : "Mostrar PIN"}
              className="p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#003087] rounded"
            >
              {showPin ? (
                <EyeOff
                  size={18}
                  className={theme.textMuted}
                  aria-hidden="true"
                />
              ) : (
                <Eye size={18} className={theme.textMuted} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Dot indicators */}
          <div
            className="flex justify-center gap-3 py-2"
            aria-hidden="true"
            role="presentation"
          >
            {pinDots.map((filled, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${filled ? "bg-[#003087] scale-110" : `border-2 ${theme.border}`}`}
              />
            ))}
          </div>

          <input
            ref={pinRef}
            id="login-pin"
            type={showPin ? "text" : "password"}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ""));
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            placeholder={t("login_pin_placeholder")}
            aria-describedby="pin-login-hint"
            aria-invalid={error ? "true" : "false"}
            autoComplete="current-password"
            className={`
              w-full min-h-[56px] px-4 rounded-xl border-2 ${theme.surface}
              text-2xl font-mono tracking-widest text-center ${theme.text}
              focus:outline-none focus:border-[#003087] focus:ring-4 focus:ring-[#003087]/20
              transition-colors
              ${error ? "border-[#C62828]" : theme.border}
            `}
          />
          <p id="pin-login-hint" className={`${theme.textMuted} ${scale.sm}`}>
            {t("login_pin_hint")}
          </p>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              aria-live="assertive"
              className="flex items-start gap-2.5 bg-[#FFEBEE] border border-[#C62828]/30 rounded-xl p-3.5"
            >
              <AlertCircle
                size={18}
                className="text-[#C62828] flex-shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className={`text-[#C62828] font-semibold ${scale.sm}`}>
                  {error}
                </p>
                {attempts >= 2 && (
                  <button
                    className={`text-[#C62828] underline ${scale.sm} mt-0.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C62828] rounded`}
                    aria-label="Recuperar acceso a tu cuenta"
                  >
                    {t("login_recover")}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Botón ingresar */}
        <button
          onClick={handleLogin}
          disabled={loading || dni.length !== 8 || pin.length < 4}
          aria-label={loading ? t("login_loading") : t("login_btn")}
          aria-busy={loading}
          className={`
            w-full min-h-[56px] rounded-xl flex items-center justify-center gap-2
            font-bold ${scale.base} transition-all
            focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087]
            ${
              loading || dni.length !== 8 || pin.length < 4
                ? "bg-[#CBD5E0] text-[#718096] cursor-not-allowed"
                : "bg-[#003087] text-white hover:bg-[#002060] active:scale-[0.98]"
            }
          `}
        >
          {loading ? (
            <>
              <div
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"
                aria-hidden="true"
              />
              <span>{t("login_loading")}</span>
            </>
          ) : (
            <>
              {t("login_btn")}
              <ChevronRight size={20} aria-hidden="true" />
            </>
          )}
        </button>

        {/* Separador */}
        <div className="flex items-center gap-3" aria-hidden="true">
          <div
            className={`flex-1 h-px ${theme.border.replace("border-", "bg-")}`}
          />
          <span className={`${theme.textMuted} ${scale.sm}`}>o</span>
          <div
            className={`flex-1 h-px ${theme.border.replace("border-", "bg-")}`}
          />
        </div>

        {/* Biométrico */}
        <button
          onClick={handleBiometric}
          disabled={loading}
          aria-label={t("login_biometric")}
          className={`
            w-full min-h-[56px] rounded-xl flex items-center justify-center gap-3
            border-2 border-[#003087] font-semibold ${scale.base} ${theme.surface}
            text-[#003087] transition-all
            focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087]
            active:scale-[0.98]
            ${loading ? "opacity-50 cursor-not-allowed" : ""}
          `}
        >
          <div className="relative" aria-hidden="true">
            <Fingerprint size={26} />
            {biometricPulse && (
              <div className="absolute inset-0 rounded-full bg-[#003087]/20 animate-ping" />
            )}
          </div>
          {t("login_biometric")}
        </button>

        {/* Voice login button */}
        {(window.SpeechRecognition || window.webkitSpeechRecognition) && (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={
                voiceListening
                  ? () => {
                      voiceRecogRef.current?.stop();
                      setVoiceListening(false);
                    }
                  : startVoiceLogin
              }
              disabled={loading}
              aria-label={
                voiceListening
                  ? "Detener escucha de voz"
                  : "Ingresar con comando de voz"
              }
              aria-pressed={voiceListening}
              className={`
                w-full min-h-[52px] rounded-xl flex items-center justify-center gap-3
                font-semibold ${scale.base} transition-all
                focus:outline-none focus-visible:ring-4 focus-visible:ring-[#003087]
                active:scale-[0.98]
                ${
                  voiceListening
                    ? "bg-[#C62828] text-white"
                    : `${theme.surface} border-2 border-dashed border-[#003087]/40 text-[#003087]`
                }
                ${loading ? "opacity-50 cursor-not-allowed" : ""}
              `}
            >
              <div className="relative" aria-hidden="true">
                {voiceListening ? <MicOff size={22} /> : <Mic size={22} />}
                {voiceListening && !settings.reduceMotion && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-[#C62828]"
                    animate={{ scale: [1, 1.6, 1.6], opacity: [0.5, 0, 0] }}
                    transition={{
                      duration: 1.4,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                )}
              </div>
              {voiceListening ? "Escuchando..." : 'Di "Iniciar sesión"'}
            </button>
            <AnimatePresence>
              {voiceHint && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`${scale.sm} text-center ${theme.textMuted} px-4`}
                  role="status"
                  aria-live="polite"
                >
                  {voiceHint}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Recuperar acceso */}
        <div className="text-center pb-6">
          <button
            className={`${theme.textMuted} ${scale.sm} underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#003087] rounded`}
            aria-label={t("login_recover")}
          >
            {t("login_recover")}
          </button>
        </div>
      </div>
    </div>
  );
}
