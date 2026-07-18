import { useState, useMemo, useRef, useId } from "react";
import {
  ChevronLeft,
  Search,
  Map,
  List,
  Phone,
  Navigation2,
  Clock,
  MapPin,
  X,
  SlidersHorizontal,
  Building2,
} from "lucide-react";
import { useThemeClasses } from "./AccessibilityContext";
import { useI18n } from "./i18nContext";
import { motion, AnimatePresence } from "motion/react";

// ─── Data ─────────────────────────────────────────────────────────────────────

type IpressType =
  | "Hospital"
  | "Centro de Salud"
  | "Puesto de Salud"
  | "Policlínico";

interface Ipress {
  id: number;
  name: string;
  type: IpressType;
  district: string;
  address: string;
  phone: string;
  hours: string;
  distance: number; // km
  open: boolean;
  // Normalized SVG coordinates [0-1]
  mapX: number;
  mapY: number;
}

const IPRESS_DATA: Ipress[] = [
  {
    id: 1,
    name: "Hospital Nacional Arzobispo Loayza",
    type: "Hospital",
    district: "Cercado de Lima",
    address: "Av. Alfonso Ugarte 848",
    phone: "01-411-9800",
    hours: "24 horas",
    distance: 0.8,
    open: true,
    mapX: 0.47,
    mapY: 0.5,
  },
  {
    id: 2,
    name: "C.S. San Martín de Porres",
    type: "Centro de Salud",
    district: "San Martín de Porres",
    address: "Jr. Canta Callao 456",
    phone: "01-538-1200",
    hours: "7am–7pm",
    distance: 1.2,
    open: true,
    mapX: 0.36,
    mapY: 0.26,
  },
  {
    id: 3,
    name: "Hospital de Emergencias Grau",
    type: "Hospital",
    district: "La Victoria",
    address: "Av. Grau 800",
    phone: "01-324-2983",
    hours: "24 horas",
    distance: 2.1,
    open: true,
    mapX: 0.6,
    mapY: 0.54,
  },
  {
    id: 4,
    name: "P.S. Los Olivos",
    type: "Puesto de Salud",
    district: "Los Olivos",
    address: "Jr. Monte Rosa 267",
    phone: "01-523-4100",
    hours: "8am–5pm",
    distance: 3.4,
    open: false,
    mapX: 0.3,
    mapY: 0.17,
  },
  {
    id: 5,
    name: "Policlínico Pablo Bermúdez",
    type: "Policlínico",
    district: "Jesús María",
    address: "Jr. Daniel Olaechea 199",
    phone: "01-265-9000",
    hours: "8am–8pm",
    distance: 1.8,
    open: true,
    mapX: 0.43,
    mapY: 0.44,
  },
  {
    id: 6,
    name: "C.S. Independencia",
    type: "Centro de Salud",
    district: "Independencia",
    address: "Jr. Independencia 534",
    phone: "01-521-3300",
    hours: "7am–7pm",
    distance: 4.2,
    open: true,
    mapX: 0.55,
    mapY: 0.21,
  },
  {
    id: 7,
    name: "Hospital Cayetano Heredia",
    type: "Hospital",
    district: "San Martín de Porres",
    address: "Av. Honorio Delgado 262",
    phone: "01-482-4546",
    hours: "24 horas",
    distance: 5.1,
    open: true,
    mapX: 0.28,
    mapY: 0.23,
  },
  {
    id: 8,
    name: "P.S. Villa María del Triunfo",
    type: "Puesto de Salud",
    district: "Villa María del Triunfo",
    address: "Av. 26 de Noviembre s/n",
    phone: "01-296-0145",
    hours: "7am–2pm",
    distance: 8.3,
    open: false,
    mapX: 0.6,
    mapY: 0.82,
  },
  {
    id: 9,
    name: "C.S. Miraflores",
    type: "Centro de Salud",
    district: "Miraflores",
    address: "Jr. Colón 285",
    phone: "01-444-2600",
    hours: "8am–8pm",
    distance: 6.7,
    open: true,
    mapX: 0.5,
    mapY: 0.74,
  },
  {
    id: 10,
    name: "Hospital Nacional Hipólito Unanue",
    type: "Hospital",
    district: "El Agustino",
    address: "Av. César Vallejo 1390",
    phone: "01-362-0000",
    hours: "24 horas",
    distance: 4.8,
    open: true,
    mapX: 0.72,
    mapY: 0.47,
  },
  {
    id: 11,
    name: "C.S. Comas",
    type: "Centro de Salud",
    district: "Comas",
    address: "Av. Universitaria 7890",
    phone: "01-531-2400",
    hours: "7am–7pm",
    distance: 7.2,
    open: true,
    mapX: 0.24,
    mapY: 0.08,
  },
  {
    id: 12,
    name: "Policlínico Chinchaysuyo",
    type: "Policlínico",
    district: "Rímac",
    address: "Jr. Chinchaysuyo 461",
    phone: "01-481-0100",
    hours: "8am–6pm",
    distance: 1.6,
    open: true,
    mapX: 0.53,
    mapY: 0.38,
  },
];

const DISTRICTS = [...new Set(IPRESS_DATA.map((i) => i.district))].sort();

type FilterType = "all" | IpressType;
type SortKey = "distance" | "name" | "open";

const TYPE_COLORS: Record<
  IpressType,
  { pin: string; badge: string; badgeText: string; abbr: string }
> = {
  Hospital: {
    pin: "#C62828",
    badge: "bg-[#FFEBEE]",
    badgeText: "text-[#C62828]",
    abbr: "H",
  },
  "Centro de Salud": {
    pin: "#003087",
    badge: "bg-[#EBF0FF]",
    badgeText: "text-[#003087]",
    abbr: "CS",
  },
  "Puesto de Salud": {
    pin: "#B45309",
    badge: "bg-[#FEF3C7]",
    badgeText: "text-[#B45309]",
    abbr: "PS",
  },
  Policlínico: {
    pin: "#7C3AED",
    badge: "bg-[#F3E8FF]",
    badgeText: "text-[#7C3AED]",
    abbr: "P",
  },
};

// ─── Map Component ─────────────────────────────────────────────────────────────

interface AccessibleMapProps {
  establishments: Ipress[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

function AccessibleMap({
  establishments,
  selectedId,
  onSelect,
}: AccessibleMapProps) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const mapDescId = useId();

  return (
    <div className="relative">
      {/* Accessibility notice */}
      <div
        className={`px-3 py-2 flex items-start gap-2 ${theme.surfaceAlt} border-b ${theme.border}`}
        role="note"
        aria-label={t("est_map_notice")}
      >
        <List
          size={14}
          className={`${theme.iconColor} flex-shrink-0 mt-0.5`}
          aria-hidden="true"
        />
        <p className={`${theme.textMuted} ${scale.sm} leading-snug`}>
          {t("est_map_notice")}
        </p>
      </div>

      {/* SVG Map */}
      <div
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: "4/3" }}
        role="region"
        aria-labelledby={mapDescId}
      >
        <p id={mapDescId} className="sr-only">
          {t("est_map_label")}. {establishments.length} establecimientos
          visibles.
        </p>

        <svg
          viewBox="0 0 320 240"
          width="100%"
          height="100%"
          aria-hidden="true"
          focusable="false"
        >
          {/* Ocean / Pacific */}
          <rect x="0" y="0" width="52" height="240" fill={theme.mapWater} />
          {/* Coastline */}
          <path
            d="M52 0 Q55 40 54 80 Q53 120 56 160 Q55 200 52 240"
            fill="none"
            stroke={theme.mapWater}
            strokeWidth="8"
          />

          {/* Land */}
          <rect x="52" y="0" width="268" height="240" fill={theme.mapBg} />

          {/* Río Rímac */}
          <path
            d="M52 112 Q80 108 110 115 Q140 122 170 118 Q200 114 240 120 Q270 124 320 118"
            fill="none"
            stroke={theme.mapWater}
            strokeWidth="5"
            opacity="0.8"
          />

          {/* Major roads */}
          {/* Av. Panamericana Norte (horizontal, north) */}
          <line
            x1="52"
            y1="70"
            x2="320"
            y2="70"
            stroke={theme.mapRoad}
            strokeWidth="1.5"
            opacity="0.5"
          />
          {/* Av. Colonial/Venezuela */}
          <line
            x1="52"
            y1="100"
            x2="320"
            y2="100"
            stroke={theme.mapRoad}
            strokeWidth="1"
            opacity="0.4"
          />
          {/* Av. Abancay (vertical, center) */}
          <line
            x1="170"
            y1="0"
            x2="170"
            y2="240"
            stroke={theme.mapRoad}
            strokeWidth="1"
            opacity="0.4"
          />
          {/* Av. Arequipa (diagonal) */}
          <line
            x1="160"
            y1="120"
            x2="200"
            y2="240"
            stroke={theme.mapRoad}
            strokeWidth="1"
            opacity="0.4"
          />
          {/* Av. Universitaria */}
          <line
            x1="80"
            y1="0"
            x2="80"
            y2="140"
            stroke={theme.mapRoad}
            strokeWidth="1"
            opacity="0.4"
          />

          {/* District labels */}
          {[
            { label: "Comas", x: 52, y: 14 },
            { label: "S.M.P.", x: 86, y: 38 },
            { label: "Los Olivos", x: 52, y: 28 },
            { label: "Ind.", x: 148, y: 28 },
            { label: "Rímac", x: 152, y: 52 },
            { label: "C. Lima", x: 136, y: 74 },
            { label: "La Victoria", x: 170, y: 78 },
            { label: "J. María", x: 112, y: 68 },
            { label: "El Agustino", x: 198, y: 68 },
            { label: "Miraflores", x: 140, y: 168 },
            { label: "V.M.T.", x: 170, y: 198 },
          ].map(({ label, x, y }) => (
            <text
              key={label}
              x={x}
              y={y}
              fill={theme.mapLabel}
              fontSize="7"
              opacity="0.6"
              fontFamily="sans-serif"
            >
              {label}
            </text>
          ))}

          {/* "Pacífico" label */}
          <text
            x="4"
            y="125"
            fill={theme.mapWater === "#B3D9F2" ? "#5B9BD5" : "#4A80A8"}
            fontSize="7"
            fontFamily="sans-serif"
            transform="rotate(-90, 4, 125)"
            opacity="0.8"
          >
            Océano Pacífico
          </text>

          {/* Establishment pins — rendered last so they're on top */}
          {establishments.map((est) => {
            const cx = est.mapX * 320;
            const cy = est.mapY * 240;
            const color = TYPE_COLORS[est.type].pin;
            const isSelected = est.id === selectedId;
            const r = isSelected ? 14 : 10;
            return (
              <g key={est.id}>
                {/* Selection pulse ring */}
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={20}
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    opacity="0.35"
                  />
                )}
                {/* Drop shadow */}
                <circle
                  cx={cx + 1}
                  cy={cy + 1.5}
                  r={r}
                  fill="rgba(0,0,0,0.25)"
                />
                {/* Pin body */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={est.open ? color : "#9E9E9E"}
                  stroke="white"
                  strokeWidth={isSelected ? 2.5 : 1.5}
                />
                {/* Abbreviation text */}
                <text
                  x={cx}
                  y={cy + 3}
                  textAnchor="middle"
                  fill="white"
                  fontSize={isSelected ? "7" : "6"}
                  fontWeight="bold"
                  fontFamily="sans-serif"
                >
                  {TYPE_COLORS[est.type].abbr}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Invisible, keyboard-focusable overlay buttons on each pin */}
        <div className="absolute inset-0 pointer-events-none">
          {establishments.map((est) => {
            const leftPct = est.mapX * 100;
            const topPct = est.mapY * 100;
            const isSelected = est.id === selectedId;
            return (
              <button
                key={est.id}
                onClick={() => onSelect(est.id)}
                aria-pressed={isSelected}
                aria-label={`${est.name}, ${est.type}, ${est.district}. ${est.open ? t("est_open") : t("est_closed")}. ${est.distance} km. ${t("est_hours")}: ${est.hours}`}
                className={`
                  pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2
                  w-10 h-10 rounded-full
                  focus:outline-none focus-visible:ring-4 ${theme.ring}
                  focus-visible:ring-offset-2
                  transition-transform active:scale-110
                `}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              />
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div
        className={`px-3 py-2.5 flex flex-wrap gap-x-4 gap-y-1.5 border-t ${theme.border} ${theme.surface}`}
        role="list"
        aria-label="Leyenda del mapa"
      >
        {(
          Object.entries(TYPE_COLORS) as [
            IpressType,
            (typeof TYPE_COLORS)[IpressType],
          ][]
        ).map(([type, cfg]) => (
          <div key={type} className="flex items-center gap-1.5" role="listitem">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: cfg.pin }}
              aria-hidden="true"
            />
            <span className={`${theme.textMuted} ${scale.sm}`}>{type}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5" role="listitem">
          <div
            className="w-3 h-3 rounded-full bg-[#9E9E9E] flex-shrink-0"
            aria-hidden="true"
          />
          <span className={`${theme.textMuted} ${scale.sm}`}>Cerrado</span>
        </div>
      </div>
    </div>
  );
}

// ─── Card Component ─────────────────────────────────────────────────────────────

interface EstCardProps {
  est: Ipress;
  selected: boolean;
  onSelect: () => void;
}

function EstCard({ est, selected, onSelect }: EstCardProps) {
  const { theme, scale } = useThemeClasses();
  const { t } = useI18n();
  const cfg = TYPE_COLORS[est.type];

  return (
    <article
      aria-label={`${est.name}. ${est.type}. Distrito: ${est.district}. ${est.open ? "Abierto" : "Cerrado"}. Distancia: ${est.distance} km.`}
      className={`
        ${theme.surface} rounded-2xl overflow-hidden ${theme.cardShadow}
        border-2 transition-colors
        ${selected ? `border-[#003087]` : theme.border.replace("border-", "border-")}
      `}
    >
      {/* Card header — clickable to select/expand */}
      <button
        onClick={onSelect}
        aria-expanded={selected}
        aria-controls={`est-detail-${est.id}`}
        className={`
          w-full text-left p-4 flex items-start gap-3
          focus:outline-none ${theme.ring} focus-visible:ring-2 focus-visible:ring-inset
        `}
      >
        {/* Type icon / badge */}
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${scale.sm} ${cfg.badge} ${cfg.badgeText}`}
          aria-hidden="true"
        >
          {cfg.abbr}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className={`${theme.text} font-bold ${scale.base} leading-snug`}>
              {est.name}
            </p>
            <div
              className={`flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full ${scale.sm} font-semibold ${est.open ? "bg-[#E8F5E9] text-[#00703C]" : "bg-[#F5F5F5] text-[#9E9E9E]"}`}
              aria-hidden="true"
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${est.open ? "bg-[#00703C]" : "bg-[#9E9E9E]"}`}
              />
              {est.open ? t("est_open") : t("est_closed")}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span
              className={`${cfg.badge} ${cfg.badgeText} px-2 py-0.5 rounded-full ${scale.sm} font-medium`}
            >
              {est.type}
            </span>
            <span
              className={`${theme.textMuted} ${scale.sm} flex items-center gap-1`}
            >
              <MapPin size={12} aria-hidden="true" />
              {est.district}
            </span>
            <span className={`${theme.textMuted} ${scale.sm} font-medium`}>
              {est.distance} km
            </span>
          </div>
        </div>
      </button>

      {/* Expandable detail */}
      <AnimatePresence>
        {selected && (
          <motion.div
            id={`est-detail-${est.id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div
              className={`px-4 pb-4 border-t ${theme.border} pt-3 flex flex-col gap-3`}
            >
              {/* Info rows */}
              <dl className="flex flex-col gap-2">
                {[
                  { icon: MapPin, term: t("est_distance"), def: est.address },
                  { icon: Clock, term: t("est_hours"), def: est.hours },
                  { icon: Phone, term: t("est_phone"), def: est.phone },
                ].map(({ icon: Icon, term, def }) => (
                  <div key={term} className="flex items-start gap-2.5">
                    <Icon
                      size={15}
                      className={`${theme.iconColor} flex-shrink-0 mt-0.5`}
                      aria-hidden="true"
                    />
                    <div>
                      <dt className={`${theme.textMuted} ${scale.sm}`}>
                        {term}
                      </dt>
                      <dd className={`${theme.text} font-medium ${scale.base}`}>
                        {def}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>

              {/* Action buttons */}
              <div className="flex gap-2">
                <a
                  href={`tel:${est.phone.replace(/-/g, "")}`}
                  aria-label={`${t("est_call")} ${est.name} al ${est.phone}`}
                  className={`
                    flex-1 min-h-[44px] rounded-xl flex items-center justify-center gap-1.5
                    bg-[#003087] text-white font-semibold ${scale.sm}
                    focus:outline-none ${theme.ring} focus-visible:ring-2
                    active:scale-[0.97] transition-transform
                  `}
                >
                  <Phone size={16} aria-hidden="true" />
                  {t("est_call")}
                </a>
                <button
                  aria-label={`${t("est_directions")} a ${est.name}`}
                  className={`
                    flex-1 min-h-[44px] rounded-xl flex items-center justify-center gap-1.5
                    border-2 border-[#003087] font-semibold ${scale.sm}
                    ${theme.activeText} ${theme.surface}
                    focus:outline-none ${theme.ring} focus-visible:ring-2
                    active:scale-[0.97] transition-transform
                  `}
                >
                  <Navigation2 size={16} aria-hidden="true" />
                  {t("est_directions")}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

// ─── Main Screen ────────────────────────────────────────────────────────────────

interface EstablishmentsScreenProps {
  onBack: () => void;
}

export function EstablishmentsScreen({ onBack }: EstablishmentsScreenProps) {
  const { theme, scale, settings } = useThemeClasses();
  const { t } = useI18n();

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<FilterType>("all");
  const [districtFilter, setDistrict] = useState("all");
  const [sort, setSort] = useState<SortKey>("distance");
  const [viewMode, setViewMode] = useState<"map" | "list">(
    settings.simplifiedMode ? "list" : "map",
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const listRegionId = useId();
  const searchId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    let items = IPRESS_DATA;

    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.district.toLowerCase().includes(q),
      );
    }

    if (typeFilter !== "all") {
      items = items.filter((e) => e.type === typeFilter);
    }

    if (districtFilter !== "all") {
      items = items.filter((e) => e.district === districtFilter);
    }

    return [...items].sort((a, b) => {
      if (sort === "distance") return a.distance - b.distance;
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "open") return Number(b.open) - Number(a.open);
      return 0;
    });
  }, [query, typeFilter, districtFilter, sort]);

  const typeFilters: { key: FilterType; label: string }[] = [
    { key: "all", label: t("est_filter_all") },
    { key: "Hospital", label: t("est_filter_hospital") },
    { key: "Centro de Salud", label: t("est_filter_cs") },
    { key: "Puesto de Salud", label: t("est_filter_ps") },
    { key: "Policlínico", label: t("est_filter_poli") },
  ];

  const handleSelect = (id: number) => {
    setSelectedId((prev) => (prev === id ? null : id));
    if (viewMode === "map") {
      // Switch to list if screen reader/keyboard user selects from map
      // (optional: can stay on map and show detail below)
    }
  };

  const handleSkipToList = () => {
    setViewMode("list");
    setTimeout(() => listRef.current?.focus(), 80);
  };

  return (
    <div
      className={`flex flex-col h-full ${theme.bg}`}
      role="main"
      aria-label={t("est_title")}
    >
      {/* ── Header ── */}
      <div className={`${theme.headerBg} px-4 pt-15 pb-4 flex-shrink-0`}>
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={onBack}
            aria-label="Volver a inicio"
            className={`
              w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0
              focus:outline-none focus-visible:ring-4 focus-visible:ring-white
            `}
          >
            <ChevronLeft size={22} className="text-white" aria-hidden="true" />
          </button>
          <div>
            <h1 className={`text-white font-bold ${scale.xl}`}>
              {t("est_title")}
            </h1>
            <p className={`text-white/75 ${scale.sm}`}>{t("est_sub")}</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4A5568]"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedId(null);
            }}
            placeholder={t("est_search_placeholder")}
            aria-label={t("est_search_placeholder")}
            aria-controls={listRegionId}
            className={`
              w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white text-[#1A1A2E]
              ${scale.base} focus:outline-none focus:ring-2 focus:ring-[#003087]
              placeholder:text-[#9E9E9E]
            `}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#CBD5E0] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#003087]"
            >
              <X size={12} className="text-[#4A5568]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* ── Controls bar ── */}
      <div
        className={`${theme.surface} border-b ${theme.border} flex-shrink-0`}
      >
        {/* Type filter chips */}
        <div
          className="flex gap-2 px-4 pt-3 pb-2 overflow-x-auto scrollbar-none"
          role="group"
          aria-label="Filtrar por tipo de establecimiento"
        >
          {typeFilters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => {
                setTypeFilter(key);
                setSelectedId(null);
              }}
              aria-pressed={typeFilter === key}
              className={`
                flex-shrink-0 px-3 py-1.5 rounded-full ${scale.sm} font-semibold
                min-h-[36px] whitespace-nowrap transition-colors
                focus:outline-none ${theme.ring} focus-visible:ring-2
                ${typeFilter === key ? theme.chipActive : theme.chipInactive}
              `}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Second row: district + sort + view toggle */}
        <div className="flex items-center gap-2 px-4 pb-3">
          {/* District select */}
          <div className="relative flex-1">
            <select
              value={districtFilter}
              onChange={(e) => {
                setDistrict(e.target.value);
                setSelectedId(null);
              }}
              aria-label="Filtrar por distrito"
              className={`
                w-full min-h-[36px] pl-3 pr-8 rounded-xl ${scale.sm}
                ${theme.surface} ${theme.text} border ${theme.border}
                focus:outline-none ${theme.ring} focus-visible:ring-2
                appearance-none
              `}
            >
              <option value="all">{t("est_district_all")}</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <SlidersHorizontal
              size={14}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${theme.textMuted} pointer-events-none`}
              aria-hidden="true"
            />
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Ordenar resultados"
            className={`
              min-h-[36px] pl-2 pr-6 rounded-xl ${scale.sm}
              ${theme.surface} ${theme.text} border ${theme.border}
              focus:outline-none ${theme.ring} focus-visible:ring-2
              appearance-none
            `}
          >
            <option value="distance">{t("est_sort_distance")}</option>
            <option value="name">{t("est_sort_name")}</option>
            <option value="open">{t("est_sort_open")}</option>
          </select>

          {/* Map / List toggle */}
          <div
            role="group"
            aria-label="Cambiar vista"
            className={`flex rounded-xl overflow-hidden border ${theme.border} flex-shrink-0`}
          >
            {(["map", "list"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                aria-pressed={viewMode === v}
                aria-label={
                  v === "map" ? t("est_view_map") : t("est_view_list")
                }
                className={`
                  flex items-center justify-center w-9 h-9
                  focus:outline-none ${theme.ring} focus-visible:ring-2 focus-visible:ring-inset
                  transition-colors
                  ${viewMode === v ? theme.chipActive : `${theme.surface} ${theme.textMuted}`}
                `}
              >
                {v === "map" ? (
                  <Map size={16} aria-hidden="true" />
                ) : (
                  <List size={16} aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto">
        {/* Results count */}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={`px-4 py-2 flex items-center justify-between ${theme.surfaceAlt} border-b ${theme.border}`}
        >
          <p className={`${theme.textMuted} ${scale.sm}`}>
            <strong className={theme.text}>{filtered.length}</strong>{" "}
            {t("est_results_count")}
          </p>
          {viewMode === "map" && (
            <button
              onClick={handleSkipToList}
              className={`${theme.activeText} ${scale.sm} font-semibold underline focus:outline-none ${theme.ring} focus-visible:ring-2 rounded`}
            >
              {t("est_map_skip")}
            </button>
          )}
        </div>

        {viewMode === "map" ? (
          <>
            <AccessibleMap
              establishments={filtered}
              selectedId={selectedId}
              onSelect={handleSelect}
            />

            {/* Selected establishment detail below map */}
            <AnimatePresence>
              {selectedId &&
                (() => {
                  const est = filtered.find((e) => e.id === selectedId);
                  if (!est) return null;
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ duration: settings.reduceMotion ? 0 : 0.2 }}
                      className="px-4 py-3"
                      role="region"
                      aria-label={`${t("est_selected")} ${est.name}`}
                      aria-live="polite"
                    >
                      <EstCard
                        est={est}
                        selected={true}
                        onSelect={() => setSelectedId(null)}
                      />
                    </motion.div>
                  );
                })()}
            </AnimatePresence>
          </>
        ) : (
          <div
            ref={listRef}
            id={listRegionId}
            tabIndex={-1}
            role="region"
            aria-label={`Lista de ${filtered.length} establecimientos`}
            aria-live="polite"
            aria-atomic="false"
            className="px-4 py-3 flex flex-col gap-3 outline-none"
          >
            {filtered.length === 0 ? (
              <div
                className="py-16 flex flex-col items-center gap-3 text-center"
                role="status"
              >
                <Building2
                  size={40}
                  className={theme.textMuted}
                  aria-hidden="true"
                />
                <p className={`${theme.text} font-semibold ${scale.lg}`}>
                  {t("est_no_results")}
                </p>
                <button
                  onClick={() => {
                    setQuery("");
                    setTypeFilter("all");
                    setDistrict("all");
                  }}
                  className={`${theme.activeText} ${scale.base} underline focus:outline-none ${theme.ring} focus-visible:ring-2 rounded`}
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              filtered.map((est) => (
                <EstCard
                  key={est.id}
                  est={est}
                  selected={selectedId === est.id}
                  onSelect={() => handleSelect(est.id)}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
