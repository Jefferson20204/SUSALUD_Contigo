import {
  useState,
  useRef,
  useEffect,
  useId,
  useMemo,
  useCallback,
} from "react";
import {
  ChevronLeft,
  Star,
  AlertCircle,
  ThumbsUp,
  Search,
  X,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useThemeClasses } from "./AccessibilityContext";
import { useI18n } from "./i18nContext";

// ─── Data ─────────────────────────────────────────────────────────────────────

interface SearchItem {
  id: string;
  name: string;
  ruc?: string;
  code?: string;
  address?: string;
}

const ASEGURADORAS: SearchItem[] = [
  { id: "sis", name: "SIS - Seguro Integral de Salud", ruc: "20131369994" },
  {
    id: "essalud",
    name: "EsSalud - Seguro Social de Salud",
    ruc: "20131387396",
  },
  { id: "rimac", name: "Rímac Seguros y Reaseguros S.A.", ruc: "20100042619" },
  {
    id: "positiva",
    name: "La Positiva Vida Seguros y Reaseguros",
    ruc: "20100230988",
  },
  { id: "pacifico", name: "Pacífico Salud EPS S.A.", ruc: "20100017491" },
  { id: "mapfre", name: "Mapfre Perú Salud EPS S.A.", ruc: "20100273161" },
  { id: "sanitas", name: "Sanitas Perú EPS S.A.", ruc: "20293847659" },
];

const ESTABLECIMIENTOS: SearchItem[] = [
  {
    id: "loayza",
    name: "Hospital Nacional Arzobispo Loayza",
    ruc: "20131370645",
    code: "00-002",
    address: "Av. Alfonso Ugarte 848, Breña",
  },
  {
    id: "cayetano",
    name: "Hospital Nacional Cayetano Heredia",
    ruc: "20131370658",
    code: "00-003",
    address: "Av. Honorio Delgado 262, SMP",
  },
  {
    id: "grau",
    name: "Hospital de Emergencias Grau",
    ruc: "20131370671",
    code: "00-010",
    address: "Av. Grau 800, La Victoria",
  },
  {
    id: "bermudez",
    name: "Policlínico Pablo Bermúdez",
    ruc: "20131370684",
    code: "00-015",
    address: "Jr. Cuzco 753, Jesús María",
  },
  {
    id: "smporres",
    name: "C.S. San Martín de Porres",
    ruc: "20131370697",
    code: "00-020",
    address: "Av. Perú 1234, SMP",
  },
  {
    id: "indep",
    name: "C.S. Independencia",
    ruc: "20131370700",
    code: "00-021",
    address: "Av. Independencia 567, Independencia",
  },
  {
    id: "miraf",
    name: "C.S. Miraflores",
    ruc: "20131370713",
    code: "00-025",
    address: "Av. Larco 234, Miraflores",
  },
  {
    id: "unanue",
    name: "Hospital Nacional Hipólito Unanue",
    ruc: "20131370726",
    code: "00-005",
    address: "Av. César Vallejo 1390, El Agustino",
  },
  {
    id: "rimac_cs",
    name: "C.S. Rímac",
    ruc: "20131370739",
    code: "00-030",
    address: "Jr. Trujillo 234, Rímac",
  },
  {
    id: "sjl",
    name: "Hospital San Juan de Lurigancho",
    ruc: "20131370752",
    code: "00-012",
    address: "Av. Las Flores 1245, SJL",
  },
  {
    id: "ves",
    name: "Hospital de Villa El Salvador",
    ruc: "20131370765",
    code: "00-018",
    address: "Av. Revolución 2000, VES",
  },
  {
    id: "comas",
    name: "C.S. Comas",
    ruc: "20131370778",
    code: "00-035",
    address: "Av. Túpac Amaru 567, Comas",
  },
];

const ASEGURADORA_PROCESSES = [
  "cal_process_afiliacion",
  "cal_process_acreditacion",
] as const;

const IPRESS_PROCESSES = [
  "cal_process_consulta",
  "cal_process_emergencia",
  "cal_process_hospitalizacion",
  "cal_process_farmacia",
  "cal_process_diagnostico",
  "cal_process_admision",
  "cal_process_seguros",
  "cal_process_admin",
  "cal_process_otros",
] as const;

const IMPROVEMENT_TAGS = [
  "cal_improve_espera",
  "cal_improve_trato",
  "cal_improve_instalaciones",
  "cal_improve_limpieza",
  "cal_improve_informacion",
  "cal_improve_medicamentos",
  "cal_improve_comunicacion",
  "cal_improve_equipos",
] as const;

const STAR_COLORS = { filled: "#F59E0B" };

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionCard({ children }: { children: React.ReactNode }) {
  const { theme } = useThemeClasses();
  return (
    <div className={`${theme.surface} rounded-2xl p-5 ${theme.cardShadow}`}>
      {children}
    </div>
  );
}

function SectionHeader({
  num,
  title,
  id,
}: {
  num: number;
  title: string;
  id: string;
}) {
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

// ── Search Autocomplete ──────────────────────────────────────────────────────

interface SearchFieldProps {
  institutionType: "aseguradora" | "establecimiento";
  selected: SearchItem | null;
  onSelect: (item: SearchItem | null) => void;
  error?: string;
}

function SearchField({
  institutionType,
  selected,
  onSelect,
  error,
}: SearchFieldProps) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const [query, setQuery] = useState(selected?.name ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const data =
    institutionType === "aseguradora" ? ASEGURADORAS : ESTABLECIMIENTOS;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.slice(0, 6);
    return data
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (item.ruc && item.ruc.includes(q)) ||
          (item.code && item.code.toLowerCase().includes(q)) ||
          (item.address && item.address.toLowerCase().includes(q)),
      )
      .slice(0, 8);
  }, [query, data]);

  // Reset when institution type switches
  useEffect(() => {
    setQuery("");
    onSelect(null);
    setOpen(false);
    setActiveIndex(-1);
  }, [institutionType]); // eslint-disable-line react-hooks/exhaustive-deps

  // Click-outside to close
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, []);

  const handleSelect = (item: SearchItem) => {
    setQuery(item.name);
    onSelect(item);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
        setActiveIndex(0);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && filtered[activeIndex])
        handleSelect(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const placeholder =
    institutionType === "aseguradora"
      ? t("cal_search_aseg_placeholder")
      : t("cal_search_ipress_placeholder");

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search
          size={18}
          className={`absolute left-3 top-1/2 -translate-y-1/2 ${theme.textMuted} pointer-events-none`}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-activedescendant={
            activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
          }
          aria-invalid={error ? true : undefined}
          aria-required="true"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onSelect(null);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`
            w-full min-h-[48px] pl-10 pr-10 rounded-xl border-2 ${scale.sm} transition-colors
            ${theme.surface} ${theme.text}
            focus:outline-none focus:border-[#003087] focus:ring-4 focus:ring-[#003087]/20
            ${error ? "border-[#C62828]" : selected ? "border-[#003087]" : theme.border}
          `}
        />
        {query && (
          <button
            tabIndex={-1}
            onClick={() => {
              setQuery("");
              onSelect(null);
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label="Borrar búsqueda"
            className={`absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full ${theme.surfaceAlt} flex items-center justify-center`}
          >
            <X size={12} aria-hidden="true" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className={`absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl ${theme.surface} shadow-xl border ${theme.border} overflow-hidden`}
          >
            <ul
              id={listboxId}
              role="listbox"
              className="max-h-56 overflow-y-auto py-1"
              aria-label="Resultados de búsqueda"
            >
              {filtered.length === 0 ? (
                <li
                  className={`px-4 py-3 text-center ${theme.textMuted} ${scale.sm}`}
                  role="option"
                  aria-selected="false"
                >
                  {t("cal_search_no_results")}
                </li>
              ) : (
                filtered.map((item, idx) => (
                  <li
                    key={item.id}
                    id={`${listboxId}-opt-${idx}`}
                    role="option"
                    aria-selected={selected?.id === item.id}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`
                      px-4 py-3 cursor-pointer transition-colors border-b last:border-0 ${theme.border}
                      ${idx === activeIndex || selected?.id === item.id ? "bg-[#003087]/10" : ""}
                    `}
                  >
                    <p
                      className={`${theme.text} font-semibold ${scale.sm} leading-tight`}
                    >
                      {item.name}
                    </p>
                    {(item.ruc || item.code || item.address) && (
                      <p
                        className={`${theme.textMuted} mt-0.5 flex flex-wrap gap-x-3`}
                        style={{ fontSize: "0.7rem" }}
                      >
                        {item.ruc && <span>RUC: {item.ruc}</span>}
                        {item.code && <span>IPRESS: {item.code}</span>}
                        {item.address && <span>{item.address}</span>}
                      </p>
                    )}
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p
          role="alert"
          className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1 mt-1.5`}
        >
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

// ── Process Chips ────────────────────────────────────────────────────────────

function ProcessChips({
  processes,
  selected,
  onSelect,
  error,
  groupId,
}: {
  processes: readonly string[];
  selected: string;
  onSelect: (p: string) => void;
  error?: string;
  groupId: string;
}) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  return (
    <div>
      <div
        role="radiogroup"
        aria-labelledby={groupId}
        className="flex flex-wrap gap-2"
      >
        {processes.map((key) => {
          const label = t(key as Parameters<typeof t>[0]);
          const isSelected = selected === key;
          return (
            <button
              key={key}
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(isSelected ? "" : key)}
              className={`
                min-h-[40px] px-4 rounded-full border-2 font-semibold transition-all
                focus:outline-none focus:ring-4 focus:ring-[#003087]/30 active:scale-[0.97]
                ${
                  isSelected
                    ? "bg-[#003087] text-white border-[#003087]"
                    : `${theme.surfaceAlt} ${theme.text} ${theme.border}`
                }
              `}
              style={{ fontSize: "0.8rem" }}
            >
              {label}
            </button>
          );
        })}
      </div>
      {error && (
        <p
          role="alert"
          className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1 mt-2`}
        >
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

// ── Improvement Tags (multi-select) ──────────────────────────────────────────

function ImprovementTags({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (tag: string) => void;
}) {
  const { theme } = useThemeClasses();
  const { t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t("cal_improve_label")}
      className="flex flex-wrap gap-2"
    >
      {IMPROVEMENT_TAGS.map((key) => {
        const isSelected = selected.includes(key);
        return (
          <button
            key={key}
            role="checkbox"
            aria-checked={isSelected}
            onClick={() => onToggle(key)}
            className={`
              min-h-[38px] px-3 rounded-full border-2 font-medium transition-all
              focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/30 active:scale-[0.97]
              ${
                isSelected
                  ? "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]"
                  : `${theme.surfaceAlt} ${theme.textMuted} ${theme.border}`
              }
            `}
            style={{ fontSize: "0.78rem" }}
          >
            {t(key)}
          </button>
        );
      })}
    </div>
  );
}

// ── Star Rating ──────────────────────────────────────────────────────────────

function StarRating({
  value,
  onChange,
  error,
  groupLabelId,
}: {
  value: number;
  onChange: (v: number) => void;
  error: boolean;
  groupLabelId: string;
}) {
  const { theme } = useThemeClasses();
  const { t } = useI18n();
  const [hover, setHover] = useState(0);
  const starsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const ariaKeys = [
    "cal_star_1",
    "cal_star_2",
    "cal_star_3",
    "cal_star_4",
    "cal_star_5",
  ] as const;
  const labelKeys = [
    "cal_star_label_1",
    "cal_star_label_2",
    "cal_star_label_3",
    "cal_star_label_4",
    "cal_star_label_5",
  ] as const;
  const active = hover || value;

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight" && idx < 4) {
      e.preventDefault();
      starsRef.current[idx + 1]?.focus();
    }
    if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      starsRef.current[idx - 1]?.focus();
    }
  };

  return (
    <div>
      <div
        role="radiogroup"
        aria-labelledby={groupLabelId}
        aria-required="true"
        className="flex gap-2 justify-center py-1"
      >
        {([1, 2, 3, 4, 5] as const).map((n, idx) => {
          const isFilled = n <= active;
          return (
            <button
              key={n}
              ref={(el) => {
                starsRef.current[idx] = el;
              }}
              role="radio"
              aria-checked={n === value}
              aria-label={t(ariaKeys[idx])}
              onClick={() => onChange(n)}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`
                w-14 h-14 rounded-xl flex items-center justify-center transition-all
                focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/40 active:scale-90
                ${isFilled ? "bg-[#FEF3C7]" : theme.surfaceAlt}
              `}
            >
              <Star
                size={32}
                fill={isFilled ? STAR_COLORS.filled : "none"}
                color={isFilled ? STAR_COLORS.filled : "#9CA3AF"}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {value > 0 && (
          <motion.p
            key={value}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-center font-bold text-[#F59E0B] mt-1"
            style={{ fontSize: "0.9rem" }}
            aria-live="polite"
          >
            {t(labelKeys[value - 1])}
          </motion.p>
        )}
      </AnimatePresence>

      {error && (
        <p
          className="text-[#C62828] font-semibold text-center mt-2 flex items-center justify-center gap-1"
          role="alert"
        >
          <AlertCircle size={14} aria-hidden="true" />
          <span style={{ fontSize: "0.8rem" }}>{t("cal_required")}</span>
        </p>
      )}
    </div>
  );
}

// ── Confirm Modal ────────────────────────────────────────────────────────────

function ConfirmModal({
  institutionType,
  institutionName,
  onConfirm,
  onCancel,
  sending,
}: {
  institutionType: "aseguradora" | "establecimiento";
  institutionName: string;
  onConfirm: () => void;
  onCancel: () => void;
  sending: boolean;
}) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const cancelRef = useRef<HTMLButtonElement>(null);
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
          "button:not([disabled])",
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
    institutionType === "aseguradora" ? "Aseguradora" : "IPRESS";
  const Icon = institutionType === "aseguradora" ? ShieldCheck : Building2;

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
        aria-labelledby="cal-modal-title"
        aria-describedby="cal-modal-desc"
        className={`${theme.surface} w-full rounded-t-3xl p-6 pb-8 flex flex-col gap-5`}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-12 h-12 rounded-xl bg-[#FEF3C7] flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            <Icon size={24} className="text-[#F59E0B]" />
          </div>
          <div className="flex-1">
            <h2
              id="cal-modal-title"
              className={`${theme.text} font-bold ${scale.lg}`}
            >
              {t("cal_confirm_title")}
            </h2>
            <p
              id="cal-modal-desc"
              className={`${theme.text} ${scale.sm} mt-1 leading-snug`}
            >
              {`¿Desea enviar su calificación de atención de la ${typeLabel}: `}
              <span className="font-bold">{institutionName}</span>
              {"?"}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={onConfirm}
            disabled={sending}
            aria-busy={sending}
            className={`
              w-full min-h-[52px] rounded-xl font-bold ${scale.base}
              flex items-center justify-center gap-2 transition-all
              focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/40
              ${sending ? "bg-[#CBD5E0] text-[#718096] cursor-not-allowed" : "bg-[#F59E0B] text-white active:scale-[0.98]"}
            `}
          >
            {sending ? (
              <>
                <div
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"
                  aria-hidden="true"
                />
                {t("cal_sending")}
              </>
            ) : (
              t("cal_confirm_accept")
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
            {t("cal_confirm_cancel")}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

interface CalificarAtencionScreenProps {
  onBack: () => void;
}

export function CalificarAtencionScreen({
  onBack,
}: CalificarAtencionScreenProps) {
  const { theme, scale, settings } = useThemeClasses();
  const { t } = useI18n();

  type InstitutionType = "aseguradora" | "establecimiento" | "";
  interface FormErrors {
    institution?: string;
    search?: string;
    process?: string;
    rating?: string;
  }

  const [institutionType, setInstitutionType] = useState<InstitutionType>("");
  const [selectedInstitution, setSelectedInstitution] =
    useState<SearchItem | null>(null);
  const [processType, setProcessType] = useState("");
  const [rating, setRating] = useState(0);
  const [improvements, setImprovements] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState<"form" | "confirming" | "success">("form");
  const [sending, setSending] = useState(false);

  const sec1Id = useId();
  const sec2Id = useId();
  const sec3Id = useId();
  const sec4Id = useId();
  const ratingLabelId = useId();

  const handleInstitutionType = useCallback((type: InstitutionType) => {
    setInstitutionType(type);
    setSelectedInstitution(null);
    setProcessType("");
    setErrors({});
  }, []);

  const toggleImprovement = useCallback((tag: string) => {
    setImprovements((prev) =>
      prev.includes(tag) ? prev.filter((k) => k !== tag) : [...prev, tag],
    );
  }, []);

  const processOptions =
    institutionType === "aseguradora"
      ? ASEGURADORA_PROCESSES
      : institutionType === "establecimiento"
        ? IPRESS_PROCESSES
        : null;

  const validate = useCallback((): FormErrors => {
    const errs: FormErrors = {};
    if (!institutionType) errs.institution = t("cal_err_institution");
    if (!selectedInstitution) errs.search = t("cal_err_search");
    if (!processType) errs.process = t("cal_err_process");
    if (rating === 0) errs.rating = t("cal_required");
    return errs;
  }, [institutionType, selectedInstitution, processType, rating, t]);

  const handleSubmit = () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length === 0) setStep("confirming");
  };

  const handleConfirm = async () => {
    setSending(true);
    await new Promise((r) => setTimeout(r, 1800));
    setSending(false);
    setStep("success");
  };

  // ── Success ───────────────────────────────────────────────────────────────
  if (step === "success") {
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
            {t("cal_title")}
          </h1>
        </div>

        <div
          className="flex-1 flex flex-col items-center justify-center px-6 gap-6 text-center"
          role="status"
          aria-live="assertive"
          aria-label={t("cal_success_new_title")}
        >
          <motion.div
            initial={{ scale: settings.reduceMotion ? 1 : 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 16 }}
            className="w-24 h-24 rounded-full bg-[#FEF3C7] flex items-center justify-center"
            aria-hidden="true"
          >
            <ThumbsUp size={48} className="text-[#F59E0B]" />
          </motion.div>

          <div className="flex gap-1.5 justify-center" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={28}
                fill={n <= rating ? STAR_COLORS.filled : "none"}
                color={n <= rating ? STAR_COLORS.filled : "#D1D5DB"}
                strokeWidth={1.5}
              />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: settings.reduceMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            <h2 className={`${theme.text} font-bold ${scale["2xl"]} mb-2`}>
              {t("cal_success_new_title")}
            </h2>
            {selectedInstitution && (
              <p
                className={`${theme.activeText} font-semibold ${scale.base} mb-3`}
              >
                {selectedInstitution.name}
              </p>
            )}
            <p className={`${theme.textMuted} ${scale.base} leading-relaxed`}>
              {t("cal_success_new_sub")}
            </p>
          </motion.div>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            onClick={onBack}
            aria-label="Aceptar y volver a inicio"
            className={`
              w-full min-h-[56px] rounded-xl font-bold ${scale.base}
              bg-[#F59E0B] text-white flex items-center justify-center
              focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/40
              active:scale-[0.98] transition-transform
            `}
          >
            {t("cal_confirm_accept")}
          </motion.button>
        </div>
      </div>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────────────
  return (
    <div
      className={`flex flex-col h-full ${theme.bg} relative`}
      role="main"
      aria-label={t("cal_title")}
    >
      {/* Header */}
      <div className={`${theme.headerBg} px-4 pt-16 pb-5 flex-shrink-0`}>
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
              {t("cal_title")}
            </h1>
            <p className={`text-white/75 ${scale.sm}`}>{t("cal_sub")}</p>
          </div>
        </div>
      </div>

      {/* Scrollable form */}
      <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-4">
        {/* ── Section 1: Institution Type ── */}
        <SectionCard>
          <SectionHeader num={1} title={t("cal_section1_title")} id={sec1Id} />

          {errors.institution && (
            <p
              role="alert"
              className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1.5 mb-3`}
            >
              <AlertCircle size={14} aria-hidden="true" />
              {errors.institution}
            </p>
          )}

          <div
            role="radiogroup"
            aria-labelledby={sec1Id}
            aria-required="true"
            className="flex gap-3"
          >
            {(["aseguradora", "establecimiento"] as const).map((type) => {
              const isSelected = institutionType === type;
              const Icon = type === "aseguradora" ? ShieldCheck : Building2;
              const label = t(
                type === "aseguradora"
                  ? "cal_institution_aseguradora"
                  : "cal_institution_establecimiento",
              );
              const hint =
                type === "aseguradora"
                  ? "SIS, EsSalud, EPS…"
                  : "Hospitales, Centros…";
              return (
                <button
                  key={type}
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleInstitutionType(type)}
                  className={`
                    flex-1 min-h-[88px] rounded-2xl flex flex-col items-center justify-center gap-1.5 px-3
                    font-bold ${scale.sm} border-2 transition-all
                    focus:outline-none focus:ring-4 active:scale-[0.97]
                    ${
                      isSelected
                        ? "bg-[#003087] text-white border-[#003087] focus:ring-[#003087]/40"
                        : `${theme.surfaceAlt} ${theme.text} ${theme.border} focus:ring-[#003087]/30`
                    }
                  `}
                >
                  <Icon size={24} aria-hidden="true" />
                  <span>{label}</span>
                  {/* <span
                    className={`font-normal text-center leading-tight ${isSelected ? "text-white/70" : theme.textMuted}`}
                    style={{ fontSize: "0.68rem" }}
                  >
                    {hint}
                  </span> */}
                </button>
              );
            })}
          </div>
        </SectionCard>

        {/* ── Section 2: Search ── */}
        <AnimatePresence>
          {institutionType && (
            <motion.div
              key="section2"
              initial={{ opacity: 0, y: settings.reduceMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <SectionCard>
                <SectionHeader
                  num={2}
                  title={t("cal_section2_title")}
                  id={sec2Id}
                />
                <SearchField
                  institutionType={institutionType}
                  selected={selectedInstitution}
                  onSelect={(item) => {
                    setSelectedInstitution(item);
                    if (item) setErrors((p) => ({ ...p, search: undefined }));
                  }}
                  error={errors.search}
                />
              </SectionCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Section 3: Process Type ── */}
        <AnimatePresence>
          {selectedInstitution && processOptions && (
            <motion.div
              key="section3"
              initial={{ opacity: 0, y: settings.reduceMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <SectionCard>
                <SectionHeader
                  num={3}
                  title={t("cal_section3_title")}
                  id={sec3Id}
                />
                {errors.process && (
                  <p
                    role="alert"
                    className={`text-[#C62828] font-medium ${scale.sm} flex items-center gap-1.5 mb-3`}
                  >
                    <AlertCircle size={14} aria-hidden="true" />
                    {errors.process}
                  </p>
                )}
                <ProcessChips
                  processes={processOptions}
                  selected={processType}
                  onSelect={(p) => {
                    setProcessType(p);
                    setErrors((prev) => ({ ...prev, process: undefined }));
                  }}
                  error={undefined}
                  groupId={sec3Id}
                />
              </SectionCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Section 4: Rating & Feedback ── */}
        <SectionCard>
          <SectionHeader num={4} title={t("cal_section4_title")} id={sec4Id} />

          {/* Star Rating */}
          <div className="mb-5">
            <p
              id={ratingLabelId}
              className={`${theme.text} font-semibold ${scale.sm} text-center mb-0.5`}
            >
              {t("cal_rating_label")}
              <span className="text-[#C62828] ml-0.5" aria-hidden="true">
                *
              </span>
            </p>
            <p
              className={`${theme.textMuted} text-center mb-3`}
              style={{ fontSize: "0.72rem" }}
            >
              Toca una estrella para calificar
            </p>
            <StarRating
              value={rating}
              onChange={(v) => {
                setRating(v);
                setErrors((p) => ({ ...p, rating: undefined }));
              }}
              error={!!errors.rating}
              groupLabelId={ratingLabelId}
            />
          </div>

          {/* Improvement tags */}
          <div className="mb-4">
            <p className={`${theme.text} font-semibold ${scale.sm} mb-2`}>
              {t("cal_improve_label")}
              <span className={`${theme.textMuted} font-normal ml-1`}>
                (opcional)
              </span>
            </p>
            <ImprovementTags
              selected={improvements}
              onToggle={toggleImprovement}
            />
          </div>

          {/* Comment */}
          <div>
            <label
              htmlFor={`${sec4Id}-comment`}
              className={`${theme.text} font-semibold ${scale.sm} block mb-1.5`}
            >
              {t("cal_comment_label")}
            </label>
            <textarea
              id={`${sec4Id}-comment`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("cal_comment_new_placeholder")}
              rows={4}
              maxLength={500}
              className={`
                w-full rounded-xl p-4 resize-none ${scale.sm} leading-relaxed transition-colors
                ${theme.surface} ${theme.text} border-2 ${theme.border}
                focus:outline-none focus:border-[#003087] focus:ring-4 focus:ring-[#003087]/20
              `}
            />
          </div>
        </SectionCard>

        <p
          className={`${theme.textMuted} text-center`}
          style={{ fontSize: "0.72rem" }}
        >
          Los campos marcados con <span className="text-[#C62828]">*</span> son
          obligatorios.
        </p>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          aria-label={t("cal_submit")}
          className={`
            w-full min-h-[56px] rounded-xl flex items-center justify-center gap-2
            font-bold ${scale.base} transition-all mb-2
            bg-[#F59E0B] text-white
            focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/40 active:scale-[0.98]
          `}
        >
          <Star size={20} fill="white" aria-hidden="true" />
          {t("cal_submit")}
        </button>
      </div>

      {/* Confirmation modal */}
      <AnimatePresence>
        {step === "confirming" && selectedInstitution && institutionType && (
          <motion.div
            className="absolute inset-0 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <ConfirmModal
              institutionType={institutionType}
              institutionName={selectedInstitution.name}
              onConfirm={handleConfirm}
              onCancel={() => {
                if (!sending) setStep("form");
              }}
              sending={sending}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
