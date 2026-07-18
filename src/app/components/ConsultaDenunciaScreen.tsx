import { useState, useRef, useEffect, useId, useCallback } from "react";
import {
  ChevronLeft,
  Scale,
  FileText,
  Paperclip,
  X,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  Upload,
  User,
  Info,
  ChevronRight,
  Mic,
  MicOff,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useThemeClasses } from "./AccessibilityContext";
import { useI18n } from "./i18nContext";
import { useSpeech } from "./useSpeech";

// ─── Types ────────────────────────────────────────────────────────────────────

type RequestType = "consulta" | "denuncia" | "";
type ResponseMethod = "email" | "telefono" | "";

interface PersonalData {
  dni: string;
  fechaNacimiento: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombres: string;
  edad: string;
  genero: string;
  departamento: string;
  provincia: string;
  distrito: string;
  direccion: string;
}

interface FileItem {
  name: string;
  size: number;
  id: string;
}

interface FormErrors {
  type?: string;
  personal?: string;
  description?: string;
  response?: string;
  email?: string;
  telefono?: string;
  celular?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_CHARS = 1000;

const EMPTY_PERSONAL: PersonalData = {
  dni: "",
  fechaNacimiento: "",
  apellidoPaterno: "",
  apellidoMaterno: "",
  nombres: "",
  edad: "",
  genero: "",
  departamento: "",
  provincia: "",
  distrito: "",
  direccion: "",
};

const MOCK_PROFILE = {
  dni: "12345678",
  fechaNacimiento: "01/01/1990",
  apellidoPaterno: "Pérez",
  apellidoMaterno: "García",
  nombres: "Juan",
  edad: "36",
  genero: "Masculino",
  departamento: "Lima",
  provincia: "Lima",
  distrito: "San Martín de Porres",
  direccion: "Jr. Canta Callao 456",
  email: "juan.perez@correo.com",
};

const GENDER_OPTIONS = [
  "Masculino",
  "Femenino",
  "No binario",
  "Prefiero no especificar",
];

const DEPT_OPTIONS = ["Lima", "Callao", "Arequipa", "La Libertad", "Piura"];

function formatDate(date: Date): string {
  const months = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];
  return `${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionCard({ children }: { children: React.ReactNode }) {
  const { theme } = useThemeClasses();
  return (
    <div className={`${theme.surface} rounded-2xl p-5 ${theme.cardShadow}`}>
      {children}
    </div>
  );
}

interface SectionHeaderProps {
  num: number;
  title: string;
  id: string;
}

function SectionHeader({ num, title, id }: SectionHeaderProps) {
  const { theme, scale } = useThemeClasses();
  return (
    <div className="flex items-center gap-3 mb-4">
      <div
        className="w-8 h-8 rounded-full bg-[#003087] flex items-center justify-center flex-shrink-0 text-white font-bold"
        style={{ fontSize: "0.85rem" }}
        aria-hidden="true"
      >
        {num}
      </div>
      <h2 id={id} className={`${theme.text} font-bold ${scale.lg}`}>
        {title}
      </h2>
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange?: (v: string) => void;
  readOnly?: boolean;
  required?: boolean;
  error?: string;
  type?: string;
  placeholder?: string;
  autoFilled?: boolean;
}

function Field({
  id,
  label,
  value,
  onChange,
  readOnly,
  required,
  error,
  type = "text",
  placeholder,
  autoFilled,
}: FieldProps) {
  const { theme, scale } = useThemeClasses();
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className={`${theme.text} font-semibold ${scale.sm} flex items-center gap-1`}
      >
        {label}
        {required && (
          <span className="text-[#C62828]" aria-hidden="true">
            *
          </span>
        )}
        {autoFilled && (
          <span
            className={`${theme.textMuted} font-normal`}
            style={{ fontSize: "0.68rem" }}
          >
            (auto)
          </span>
        )}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        readOnly={readOnly}
        required={required}
        placeholder={placeholder}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-readonly={readOnly || undefined}
        className={`
          min-h-[48px] px-3 rounded-xl border-2 ${scale.sm} transition-colors
          focus:outline-none focus:border-[#003087] focus:ring-4 focus:ring-[#003087]/20
          ${
            readOnly
              ? `${theme.surfaceAlt} ${theme.textMuted} cursor-default border-transparent`
              : `${theme.surface} ${theme.text} ${error ? "border-[#C62828]" : theme.border}`
          }
        `}
      />
      {error && (
        <p
          role="alert"
          className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1 mt-0.5`}
        >
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  required?: boolean;
  error?: string;
  readOnly?: boolean;
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  required,
  error,
  readOnly,
}: SelectFieldProps) {
  const { theme, scale } = useThemeClasses();
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className={`${theme.text} font-semibold ${scale.sm} flex items-center gap-1`}
      >
        {label}
        {required && (
          <span className="text-[#C62828]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={readOnly}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        className={`
          min-h-[48px] px-3 rounded-xl border-2 ${scale.sm} transition-colors appearance-none
          focus:outline-none focus:border-[#003087] focus:ring-4 focus:ring-[#003087]/20
          ${
            readOnly
              ? `${theme.surfaceAlt} ${theme.textMuted} cursor-default border-transparent`
              : `${theme.surface} ${theme.text} ${error ? "border-[#C62828]" : theme.border}`
          }
        `}
      >
        <option value="">— Seleccionar —</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {error && (
        <p
          role="alert"
          className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1 mt-0.5`}
        >
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

interface FileUploaderProps {
  files: FileItem[];
  onAdd: (items: FileItem[]) => void;
  onRemove: (id: string) => void;
}

function FileUploader({ files, onAdd, onRemove }: FileUploaderProps) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const processFiles = (rawFiles: FileList | null) => {
    if (!rawFiles) return;
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    const items: FileItem[] = Array.from(rawFiles)
      .filter((f) => allowed.includes(f.type) && f.size <= 5 * 1024 * 1024)
      .map((f) => ({
        name: f.name,
        size: f.size,
        id: `${f.name}-${Date.now()}-${Math.random()}`,
      }));
    if (items.length) onAdd(items);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={`${t("cd_files_label")}. ${t("cd_files_hint")}. ${t("cd_files_drop")}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFiles(e.dataTransfer.files);
        }}
        className={`
          border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all
          focus:outline-none focus:ring-4 focus:ring-[#003087]/20
          ${
            dragging
              ? "border-[#003087] bg-[#EBF0FF]"
              : `${theme.border} ${theme.surfaceAlt} hover:border-[#003087]/50`
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          className="sr-only"
          aria-hidden="true"
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Upload
          size={24}
          className={`${theme.textMuted} mx-auto mb-2`}
          aria-hidden="true"
        />
        <p className={`${theme.text} font-semibold ${scale.sm}`}>
          {t("cd_files_drop")}
        </p>
        <p
          className={`${theme.textMuted} ${scale.sm} mt-1`}
          style={{ fontSize: "0.72rem" }}
        >
          {t("cd_files_hint")}
        </p>
      </div>

      {files.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2" aria-label="Archivos adjuntos">
          {files.map((file) => (
            <li
              key={file.id}
              className={`flex items-center gap-3 p-3 rounded-xl ${theme.surfaceAlt}`}
            >
              <Paperclip
                size={16}
                className={theme.iconColor}
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <p className={`${theme.text} font-medium ${scale.sm} truncate`}>
                  {file.name}
                </p>
                <p
                  className={`${theme.textMuted} ${scale.sm}`}
                  style={{ fontSize: "0.7rem" }}
                >
                  {formatSize(file.size)}
                </p>
              </div>
              <button
                onClick={() => onRemove(file.id)}
                aria-label={`${t("cd_files_remove")}: ${file.name}`}
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                  ${theme.surfaceAlt} hover:bg-[#FFEBEE] hover:text-[#C62828]
                  focus:outline-none focus:ring-2 focus:ring-[#003087]/40 transition-colors
                `}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface ConfirmModalProps {
  requestType: RequestType;
  onConfirm: () => void;
  onCancel: () => void;
  sending: boolean;
}

function ConfirmModal({
  requestType,
  onConfirm,
  onCancel,
  sending,
}: ConfirmModalProps) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !sending) {
        onCancel();
        return;
      }
      if (e.key === "Tab") {
        const focusable = overlayRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex="0"]',
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [sending, onCancel]);

  const typeLabel =
    requestType === "consulta" ? t("cd_type_consulta") : t("cd_type_denuncia");
  const TypeIcon = requestType === "consulta" ? FileText : Scale;

  return (
    <div
      className="absolute inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !sending) onCancel();
      }}
    >
      <div
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-desc"
        className={`${theme.surface} w-full rounded-t-3xl p-6 pb-8 flex flex-col gap-5`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
              ${requestType === "denuncia" ? "bg-[#FFEBEE]" : "bg-[#EBF0FF]"}`}
            aria-hidden="true"
          >
            <TypeIcon
              size={24}
              className={
                requestType === "denuncia" ? "text-[#C62828]" : "text-[#003087]"
              }
            />
          </div>
          <div>
            <h2
              id="modal-title"
              className={`${theme.text} font-bold ${scale.lg}`}
            >
              {t("cd_confirm_title")}
            </h2>
            <p id="modal-desc" className={`${theme.textMuted} ${scale.sm}`}>
              {typeLabel} — {t("cd_confirm_question")}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            ref={confirmRef}
            onClick={onConfirm}
            disabled={sending}
            aria-busy={sending}
            className={`
              w-full min-h-[52px] rounded-xl font-bold ${scale.base}
              flex items-center justify-center gap-2 transition-all
              focus:outline-none focus:ring-4 focus:ring-[#003087]/30
              ${
                sending
                  ? "bg-[#CBD5E0] text-[#718096] cursor-not-allowed"
                  : requestType === "denuncia"
                    ? "bg-[#C62828] text-white active:scale-[0.98]"
                    : "bg-[#003087] text-white active:scale-[0.98]"
              }
            `}
          >
            {sending ? (
              <>
                <div
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"
                  aria-hidden="true"
                />
                {t("cd_sending")}
              </>
            ) : (
              t("cd_confirm_yes")
            )}
          </button>

          <button
            ref={cancelRef}
            onClick={onCancel}
            disabled={sending}
            className={`
              w-full min-h-[52px] rounded-xl font-bold ${scale.base}
              border-2 ${theme.border} ${theme.text} ${theme.surface}
              flex items-center justify-center transition-all
              focus:outline-none focus:ring-4 focus:ring-[#003087]/20
              disabled:opacity-50 active:scale-[0.98]
            `}
          >
            {t("cd_confirm_no")}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface ConsultaDenunciaScreenProps {
  onBack: () => void;
}

// ─── Dictation Overlay ────────────────────────────────────────────────────────

interface DictationOverlayProps {
  onDone: (text: string, type: RequestType) => void;
  onClose: () => void;
  reduceMotion: boolean;
}

function DictationOverlay({
  onDone,
  onClose,
  reduceMotion,
}: DictationOverlayProps) {
  const { t } = useI18n();
  const { speak } = useSpeech();
  const [phase, setPhase] = useState<
    "prompt" | "listening" | "processing" | "done"
  >("prompt");
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const classifyType = (text: string): RequestType => {
    const n = text.toLowerCase();
    const denunciaKws = [
      "denuncia",
      "queja",
      "reclamo",
      "incumplimiento",
      "maltrato",
      "fraude",
      "ilegal",
      "irregular",
      "abuso",
      "perjuicio",
    ];
    return denunciaKws.some((kw) => n.includes(kw)) ? "denuncia" : "consulta";
  };

  const startRecording = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (recognitionRef.current) recognitionRef.current.abort();

    const recog = new SR();
    recognitionRef.current = recog;
    recog.lang = "es-PE";
    recog.continuous = false;
    recog.interimResults = true;
    recog.maxAlternatives = 1;

    recog.onstart = () => setPhase("listening");
    recog.onend = () => setPhase((p) => (p === "listening" ? "processing" : p));
    recog.onerror = () => setPhase("processing");
    recog.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      const text = result[0].transcript;
      setTranscript(text);
      if (result.isFinal) {
        setPhase("processing");
        setTimeout(() => setPhase("done"), 800);
      }
    };
    recog.start();
  }, []);

  // Guide user with TTS on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      speak(t("cd_dictate_prompt"), 0.9);
      setTimeout(() => setPhase("listening"), 2400);
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "listening") startRecording();
  }, [phase, startRecording]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const handleAccept = () => {
    const type = classifyType(transcript);
    onDone(transcript, type);
  };

  const PHASE_LABELS: Record<string, string> = {
    prompt: t("cd_dictate_hint"),
    listening: t("cd_dictate_listening"),
    processing: t("cd_dictate_processing"),
    done: t("cd_dictate_done"),
  };

  return (
    <motion.div
      className="absolute inset-0 z-50 flex flex-col"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.82)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25 }}
      role="dialog"
      aria-modal="true"
      aria-label={t("cd_dictate_title")}
    >
      <div className="mt-auto flex flex-col items-center pb-24 px-6 gap-5">
        {/* Title */}
        <div className="text-center">
          <p className="text-white font-bold text-lg">
            {t("cd_dictate_title")}
          </p>
          <p
            className="text-white/60 text-sm mt-1"
            role="status"
            aria-live="polite"
          >
            {PHASE_LABELS[phase]}
          </p>
        </div>

        {/* Mic / status indicator */}
        <div className="relative flex items-center justify-center">
          {phase === "listening" && !reduceMotion && (
            <motion.span
              className="absolute w-24 h-24 rounded-full bg-[#C62828]"
              animate={{ scale: [1, 1.5, 1.5], opacity: [0.4, 0, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
              aria-hidden="true"
            />
          )}
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center ${
              phase === "listening"
                ? "bg-[#C62828]"
                : phase === "done"
                  ? "bg-[#00703C]"
                  : "bg-[#003087]"
            }`}
          >
            {phase === "done" ? (
              <CheckCircle2
                size={36}
                className="text-white"
                aria-hidden="true"
              />
            ) : phase === "listening" ? (
              <MicOff size={32} className="text-white" aria-hidden="true" />
            ) : (
              <Mic size={32} className="text-white" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Transcript */}
        {transcript && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-white/10 rounded-2xl p-4 border border-white/20"
          >
            <p className="text-white/60 text-xs mb-1 font-medium">Escuché:</p>
            <p className="text-white text-sm leading-relaxed">{transcript}</p>
          </motion.div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3 w-full">
          {phase === "done" && (
            <button
              onClick={handleAccept}
              className="w-full min-h-[52px] bg-white text-[#003087] font-bold rounded-xl flex items-center justify-center gap-2 focus:outline-none active:scale-[0.98] transition-transform"
            >
              <CheckCircle2 size={18} aria-hidden="true" />
              {t("cd_dictate_done")}
            </button>
          )}
          <button
            onClick={() => {
              recognitionRef.current?.abort();
              onClose();
            }}
            className="w-full min-h-[48px] bg-white/10 border border-white/20 text-white font-semibold rounded-xl focus:outline-none active:scale-[0.98] transition-all"
          >
            Cancelar
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ConsultaDenunciaScreen({
  onBack,
}: ConsultaDenunciaScreenProps) {
  const { theme, scale, settings } = useThemeClasses();
  const { t } = useI18n();

  // Form state
  const [requestType, setRequestType] = useState<RequestType>("");
  const [isSelf, setIsSelf] = useState(false);
  const [personal, setPersonal] = useState<PersonalData>({ ...EMPTY_PERSONAL });
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [responseMethod, setResponseMethod] = useState<ResponseMethod>("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [celular, setCelular] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState<"form" | "confirming" | "success">("form");
  const [sending, setSending] = useState(false);
  const [showDictation, setShowDictation] = useState(false);

  // IDs for ARIA
  const sec1Id = useId();
  const sec2Id = useId();
  const sec3Id = useId();
  const sec4Id = useId();
  const typeGroupId = useId();
  const responseGroupId = useId();
  const switchId = useId();
  const firstErrorRef = useRef<HTMLElement | null>(null);

  // Toggle isSelf
  const handleIsSelfToggle = useCallback(() => {
    const next = !isSelf;
    setIsSelf(next);
    if (next) {
      setPersonal({ ...MOCK_PROFILE });
      if (responseMethod === "email") setEmail(MOCK_PROFILE.email);
    } else {
      setPersonal({ ...EMPTY_PERSONAL });
      if (responseMethod === "email") setEmail("");
    }
    setErrors((prev) => ({ ...prev, personal: undefined }));
  }, [isSelf, responseMethod]);

  // Toggle response method
  const handleResponseMethod = useCallback(
    (method: ResponseMethod) => {
      setResponseMethod(method);
      if (method === "email" && isSelf) setEmail(MOCK_PROFILE.email);
      else if (method === "email" && !isSelf) setEmail("");
      setErrors((prev) => ({
        ...prev,
        response: undefined,
        email: undefined,
        telefono: undefined,
        celular: undefined,
      }));
    },
    [isSelf],
  );

  const updatePersonal = (field: keyof PersonalData) => (value: string) => {
    setPersonal((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, personal: undefined }));
  };

  // Validation
  const validate = useCallback((): FormErrors => {
    const errs: FormErrors = {};

    if (!requestType) errs.type = t("cd_err_type");

    const requiredFields: (keyof PersonalData)[] = [
      "dni",
      "fechaNacimiento",
      "apellidoPaterno",
      "apellidoMaterno",
      "nombres",
      "edad",
      "genero",
      "departamento",
      "provincia",
      "distrito",
      "direccion",
    ];
    const missingPersonal = requiredFields.some((f) => !personal[f].trim());
    if (missingPersonal) errs.personal = t("cd_err_personal");

    if (!description.trim()) errs.description = t("cd_err_description");

    if (!responseMethod) {
      errs.response = t("cd_err_response");
    } else if (responseMethod === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) errs.email = t("cd_err_email");
    } else if (responseMethod === "telefono") {
      if (!telefono.trim()) errs.telefono = t("cd_err_telefono");
      if (!celular.trim()) errs.celular = t("cd_err_celular");
    }

    return errs;
  }, [
    requestType,
    personal,
    description,
    responseMethod,
    email,
    telefono,
    celular,
    t,
  ]);

  const handleSubmit = () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      setStep("confirming");
    }
  };

  const handleConfirm = async () => {
    setSending(true);
    await new Promise((r) => setTimeout(r, 1800));
    setSending(false);
    setStep("success");
  };

  const handleCancelModal = () => {
    if (!sending) setStep("form");
  };

  const descLeft = MAX_CHARS - description.length;

  // ── Success Screen ──────────────────────────────────────────────────────────
  if (step === "success") {
    const displayName =
      [personal.nombres, personal.apellidoPaterno, personal.apellidoMaterno]
        .filter(Boolean)
        .join(" ") || "usuario";
    const dateStr = formatDate(new Date());

    return (
      <div className={`flex flex-col h-full ${theme.bg}`} role="main">
        <div
          className={`${theme.headerBg} px-4 pt-5 pb-5 flex-shrink-0 flex items-center gap-3`}
        >
          <button
            onClick={onBack}
            aria-label="Volver a inicio"
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
          >
            <ChevronLeft size={22} className="text-white" aria-hidden="true" />
          </button>
          <h1 className={`text-white font-bold ${scale.xl}`}>
            {t("cd_title")}
          </h1>
        </div>

        <div
          className="flex-1 flex flex-col items-center justify-center px-6 gap-6"
          role="status"
          aria-live="assertive"
          aria-label={t("cd_success_new_title")}
        >
          <motion.div
            initial={{ scale: settings.reduceMotion ? 1 : 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 16 }}
            className="w-24 h-24 rounded-full bg-[#E8F5E9] flex items-center justify-center"
            aria-hidden="true"
          >
            <CheckCircle2 size={52} className="text-[#00703C]" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: settings.reduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="text-center"
          >
            <h2 className={`${theme.text} font-bold ${scale["2xl"]} mb-5`}>
              {t("cd_success_new_title")}
            </h2>

            <div
              className={`${theme.surface} rounded-2xl p-5 ${theme.cardShadow} text-left`}
            >
              <p className={`${theme.text} ${scale.base} leading-relaxed`}>
                <span className="font-bold">{t("cd_success_estimado")} </span>
                <span className={theme.activeText}>{displayName}</span>
                {", "}
                {t("cd_success_body")}{" "}
                <span className="font-semibold">{dateStr}</span>
                {t("cd_success_body2")}
              </p>
            </div>
          </motion.div>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            onClick={onBack}
            aria-label={t("cd_accept")}
            className={`
              w-full min-h-[56px] rounded-xl font-bold ${scale.base}
              bg-[#003087] text-white flex items-center justify-center gap-2
              focus:outline-none ${theme.ring} focus-visible:ring-4
              active:scale-[0.98] transition-transform
            `}
          >
            {t("cd_accept")}
          </motion.button>
        </div>
      </div>
    );
  }

  // ── Form Screen ─────────────────────────────────────────────────────────────
  return (
    <div
      className={`flex flex-col h-full ${theme.bg} relative`}
      role="main"
      aria-label={t("cd_title")}
    >
      {/* Dictation overlay */}
      <AnimatePresence>
        {showDictation && (
          <DictationOverlay
            reduceMotion={settings.reduceMotion}
            onClose={() => setShowDictation(false)}
            onDone={(text, type) => {
              setDescription(text);
              if (type) setRequestType(type);
              setErrors((p) => ({
                ...p,
                description: undefined,
                type: undefined,
              }));
              setShowDictation(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className={`${theme.headerBg} px-4 pt-15 pb-5 flex-shrink-0`}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Volver a inicio"
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
          >
            <ChevronLeft size={22} className="text-white" aria-hidden="true" />
          </button>
          <div>
            <h1 className={`text-white font-bold ${scale.xl}`}>
              {t("cd_title")}
            </h1>
            <p className={`text-white/75 ${scale.sm}`}>{t("cd_sub")}</p>
          </div>
        </div>
      </div>

      {/* Form scroll area */}
      <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-4">
        {/* ── Section 1: Type ── */}
        <SectionCard>
          <SectionHeader num={1} title={t("cd_section1_title")} id={sec1Id} />

          {errors.type && (
            <p
              role="alert"
              className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1.5 mb-3`}
            >
              <AlertCircle size={14} aria-hidden="true" />
              {errors.type}
            </p>
          )}

          <div
            role="radiogroup"
            aria-labelledby={sec1Id}
            aria-required="true"
            className="flex gap-3"
          >
            {(["consulta", "denuncia"] as const).map((type) => {
              const isSelected = requestType === type;
              const Icon = type === "consulta" ? FileText : Scale;
              const label = t(
                type === "consulta" ? "cd_type_consulta" : "cd_type_denuncia",
              );
              const hint =
                type === "consulta"
                  ? "Preguntas sobre tu seguro o atención"
                  : "Reporta una irregularidad";
              return (
                <button
                  key={type}
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setRequestType(type);
                    setErrors((p) => ({ ...p, type: undefined }));
                  }}
                  className={`
                    flex-1 min-h-[84px] rounded-2xl flex flex-col items-center justify-center gap-2 px-3
                    font-bold ${scale.sm} transition-all focus:outline-none focus:ring-4 focus:ring-offset-1
                    active:scale-[0.97]
                    ${
                      isSelected
                        ? type === "consulta"
                          ? "bg-[#003087] text-white focus:ring-[#003087]/40"
                          : "bg-[#C62828] text-white focus:ring-[#C62828]/40"
                        : `${theme.surfaceAlt} ${theme.text} border-2 ${theme.border} focus:ring-[#003087]/30`
                    }
                  `}
                >
                  <Icon size={22} aria-hidden="true" />
                  <span>{label}</span>
                  {/* <span
                    className={`text-center font-normal leading-tight ${isSelected ? "text-white/80" : theme.textMuted}`}
                    style={{ fontSize: "0.68rem" }}
                  >
                    {hint}
                  </span> */}
                </button>
              );
            })}
          </div>
        </SectionCard>

        {/* ── Section 2: Personal Data ── */}
        <SectionCard>
          <SectionHeader num={2} title={t("cd_section2_title")} id={sec2Id} />

          {/* isSelf toggle */}
          <div
            className={`flex items-start gap-3 p-4 rounded-xl mb-4 ${theme.surfaceAlt}`}
          >
            <div className="flex-1">
              <label
                htmlFor={switchId}
                className={`${theme.text} font-semibold ${scale.sm} block mb-0.5 cursor-pointer`}
              >
                {t("cd_is_self")}
              </label>
              {/* <p
                className={`${theme.textMuted} ${scale.sm} leading-snug`}
                style={{ fontSize: "0.72rem" }}
              >
                {t("cd_is_self_hint")}
              </p> */}
            </div>
            <button
              id={switchId}
              role="switch"
              aria-checked={isSelf}
              onClick={handleIsSelfToggle}
              aria-label={t("cd_is_self")}
              className={`
                relative flex-shrink-0 w-12 h-7 rounded-full transition-colors duration-200
                focus:outline-none focus:ring-4 focus:ring-[#003087]/30 mt-0.5
                ${isSelf ? "bg-[#003087]" : theme.border.replace("border-", "bg-")}
              `}
              style={{ backgroundColor: isSelf ? "#003087" : "#CBD5E0" }}
            >
              <span
                className={`
                  absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-all duration-200
                  ${isSelf ? "left-[calc(100%-1.625rem)]" : "left-0.5"}
                `}
                aria-hidden="true"
              />
            </button>
          </div>

          {errors.personal && (
            <p
              role="alert"
              className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1.5 mb-3`}
            >
              <AlertCircle size={14} aria-hidden="true" />
              {errors.personal}
            </p>
          )}

          <div className="flex flex-col gap-3">
            {/* DNI */}
            <Field
              id={`${sec2Id}-dni`}
              label={t("cd_field_dni")}
              value={personal.dni}
              onChange={updatePersonal("dni")}
              readOnly={isSelf}
              required
              autoFilled={isSelf}
              type="text"
              placeholder="12345678"
            />

            {/* Fecha de nacimiento */}
            <Field
              id={`${sec2Id}-fnac`}
              label={t("cd_field_fecha_nac")}
              value={personal.fechaNacimiento}
              onChange={updatePersonal("fechaNacimiento")}
              readOnly={isSelf}
              required
              autoFilled={isSelf}
              placeholder="DD/MM/AAAA"
            />

            {/* Row: Apellido Paterno + Materno */}
            <div className="grid grid-cols-2 gap-3">
              <Field
                id={`${sec2Id}-apaterno`}
                label={t("cd_field_ap_paterno")}
                value={personal.apellidoPaterno}
                onChange={updatePersonal("apellidoPaterno")}
                readOnly={isSelf}
                required
                autoFilled={isSelf}
              />
              <Field
                id={`${sec2Id}-amaterno`}
                label={t("cd_field_ap_materno")}
                value={personal.apellidoMaterno}
                onChange={updatePersonal("apellidoMaterno")}
                readOnly={isSelf}
                required
                autoFilled={isSelf}
              />
            </div>

            {/* Nombres */}
            <Field
              id={`${sec2Id}-nombres`}
              label={t("cd_field_nombres")}
              value={personal.nombres}
              onChange={updatePersonal("nombres")}
              readOnly={isSelf}
              required
              autoFilled={isSelf}
            />

            {/* Row: Edad + Género */}
            <div className="grid grid-cols-2 gap-3">
              <Field
                id={`${sec2Id}-edad`}
                label={t("cd_field_edad")}
                value={personal.edad}
                onChange={updatePersonal("edad")}
                readOnly={isSelf}
                required
                autoFilled={isSelf}
                placeholder="Ej: 36"
              />
              <SelectField
                id={`${sec2Id}-genero`}
                label={t("cd_field_genero")}
                value={personal.genero}
                onChange={updatePersonal("genero")}
                options={GENDER_OPTIONS}
                required
                readOnly={isSelf}
              />
            </div>

            {/* Row: Departamento + Provincia */}
            <div className="grid grid-cols-2 gap-3">
              <SelectField
                id={`${sec2Id}-departamento`}
                label={t("cd_field_departamento")}
                value={personal.departamento}
                onChange={updatePersonal("departamento")}
                options={DEPT_OPTIONS}
                required
                readOnly={isSelf}
              />
              <Field
                id={`${sec2Id}-provincia`}
                label={t("cd_field_provincia")}
                value={personal.provincia}
                onChange={updatePersonal("provincia")}
                readOnly={isSelf}
                required
                autoFilled={isSelf}
              />
            </div>

            {/* Distrito */}
            <Field
              id={`${sec2Id}-distrito`}
              label={t("cd_field_distrito")}
              value={personal.distrito}
              onChange={updatePersonal("distrito")}
              readOnly={isSelf}
              required
              autoFilled={isSelf}
            />

            {/* Dirección */}
            <Field
              id={`${sec2Id}-direccion`}
              label={t("cd_field_direccion")}
              value={personal.direccion}
              onChange={updatePersonal("direccion")}
              readOnly={isSelf}
              required
              autoFilled={isSelf}
              placeholder="Jr. / Av. / Calle..."
            />
          </div>
        </SectionCard>

        {/* ── Section 3: Details & Attachments ── */}
        <SectionCard>
          <SectionHeader num={3} title={t("cd_section3_title")} id={sec3Id} />

          {/* Description */}
          <div className="flex flex-col gap-2 mb-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`${sec3Id}-desc`}
                className={`${theme.text} font-semibold ${scale.sm} flex items-center gap-1`}
              >
                {t("cd_description")}
                <span className="text-[#C62828]" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="flex items-center gap-2">
                {(window.SpeechRecognition ||
                  window.webkitSpeechRecognition) && (
                  <button
                    type="button"
                    onClick={() => setShowDictation(true)}
                    aria-label={t("cd_dictate_btn")}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#003087] text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#003087] hover:bg-[#002060] transition-colors"
                    style={{ fontSize: "0.7rem" }}
                  >
                    <Mic size={12} aria-hidden="true" />
                    {t("cd_dictate_btn")}
                  </button>
                )}
                <span
                  className={`${descLeft < 100 ? "text-[#C62828]" : theme.textMuted} tabular-nums font-medium`}
                  style={{ fontSize: "0.72rem" }}
                  aria-live="polite"
                  aria-label={`${descLeft} ${t("cd_char_remaining")}`}
                >
                  {descLeft}/{MAX_CHARS}
                </span>
              </div>
            </div>
            <textarea
              id={`${sec3Id}-desc`}
              value={description}
              onChange={(e) => {
                if (e.target.value.length <= MAX_CHARS) {
                  setDescription(e.target.value);
                  if (errors.description)
                    setErrors((p) => ({ ...p, description: undefined }));
                }
              }}
              placeholder={t("cd_description_placeholder")}
              rows={5}
              aria-required="true"
              aria-invalid={errors.description ? true : undefined}
              className={`
                w-full rounded-xl p-4 resize-none ${scale.sm} leading-relaxed transition-colors
                ${theme.surface} ${theme.text} border-2
                focus:outline-none focus:border-[#003087] focus:ring-4 focus:ring-[#003087]/20
                ${errors.description ? "border-[#C62828]" : theme.border}
              `}
            />
            {errors.description && (
              <p
                role="alert"
                className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1`}
              >
                <AlertCircle size={12} aria-hidden="true" />
                {errors.description}
              </p>
            )}
          </div>

          {/* File uploader */}
          <div>
            <p className={`${theme.text} font-semibold ${scale.sm} mb-2`}>
              {t("cd_files_label")}
              <span className={`${theme.textMuted} font-normal ml-1`}>
                {t("cd_files_optional")}
              </span>
            </p>
            <FileUploader
              files={files}
              onAdd={(items) => setFiles((prev) => [...prev, ...items])}
              onRemove={(id) =>
                setFiles((prev) => prev.filter((f) => f.id !== id))
              }
            />
          </div>
        </SectionCard>

        {/* ── Section 4: Response Method ── */}
        <SectionCard>
          <SectionHeader num={4} title={t("cd_section4_title")} id={sec4Id} />

          {errors.response && (
            <p
              role="alert"
              className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1.5 mb-3`}
            >
              <AlertCircle size={14} aria-hidden="true" />
              {errors.response}
            </p>
          )}

          <div
            role="radiogroup"
            aria-labelledby={sec4Id}
            aria-required="true"
            className="flex gap-3 mb-4"
          >
            {(["email", "telefono"] as const).map((method) => {
              const isSelected = responseMethod === method;
              const Icon = method === "email" ? Mail : Phone;
              const label = t(
                method === "email"
                  ? "cd_response_email_opt"
                  : "cd_response_phone_opt",
              );
              return (
                <button
                  key={method}
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleResponseMethod(method)}
                  className={`
                    flex-1 min-h-[64px] rounded-xl flex flex-col items-center justify-center gap-1.5
                    font-semibold ${scale.sm} transition-all border-2
                    focus:outline-none focus:ring-4 focus:ring-[#003087]/30 active:scale-[0.97]
                    ${
                      isSelected
                        ? "bg-[#003087] text-white border-[#003087]"
                        : `${theme.surfaceAlt} ${theme.text} ${theme.border}`
                    }
                  `}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Conditional fields */}
          <AnimatePresence mode="wait">
            {responseMethod === "email" && (
              <motion.div
                key="email-field"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: settings.reduceMotion ? 0 : 0.2 }}
              >
                <Field
                  id={`${sec4Id}-email`}
                  label={t("cd_field_email")}
                  value={email}
                  onChange={(v) => {
                    setEmail(v);
                    setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  readOnly={isSelf}
                  required
                  autoFilled={isSelf}
                  type="email"
                  error={errors.email}
                  placeholder="correo@ejemplo.com"
                />
              </motion.div>
            )}

            {responseMethod === "telefono" && (
              <motion.div
                key="phone-fields"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: settings.reduceMotion ? 0 : 0.2 }}
                className="flex flex-col gap-3"
              >
                <Field
                  id={`${sec4Id}-telefono`}
                  label={t("cd_field_telefono")}
                  value={telefono}
                  onChange={(v) => {
                    setTelefono(v);
                    setErrors((p) => ({ ...p, telefono: undefined }));
                  }}
                  required
                  type="tel"
                  error={errors.telefono}
                  placeholder="01-XXXXXXX"
                />
                <Field
                  id={`${sec4Id}-celular`}
                  label={t("cd_field_celular")}
                  value={celular}
                  onChange={(v) => {
                    setCelular(v);
                    setErrors((p) => ({ ...p, celular: undefined }));
                  }}
                  required
                  type="tel"
                  error={errors.celular}
                  placeholder="9XX-XXX-XXX"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </SectionCard>

        {/* Required fields note */}
        <p
          className={`${theme.textMuted} text-center`}
          style={{ fontSize: "0.72rem" }}
        >
          Los campos marcados con <span className="text-[#C62828]">*</span> son
          obligatorios.
        </p>

        {/* Submit button */}
        <button
          onClick={handleSubmit}
          aria-label={t("cd_submit")}
          className={`
            w-full min-h-[56px] rounded-xl flex items-center justify-center gap-2
            font-bold ${scale.base} transition-all mb-2
            focus:outline-none ${theme.ring} focus-visible:ring-4
            ${
              requestType === "denuncia"
                ? "bg-[#C62828] text-white active:scale-[0.98]"
                : "bg-[#003087] text-white active:scale-[0.98]"
            }
          `}
        >
          <Scale size={20} aria-hidden="true" />
          {t("cd_submit")}
        </button>
      </div>

      {/* Confirmation modal overlay */}
      <AnimatePresence>
        {step === "confirming" && (
          <motion.div
            className="absolute inset-0 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <ConfirmModal
              requestType={requestType}
              onConfirm={handleConfirm}
              onCancel={handleCancelModal}
              sending={sending}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
