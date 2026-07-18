import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

const CACHE_KEY = "susalud_insurance_cache";
const CACHE_TS_KEY = "susalud_cache_timestamp";
const SESSION_KEY = "susalud_session";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface InsuranceCache {
  nombre: string;
  dni: string;
  tipo: string;
  estado: string;
  vigencia: string;
  establecimiento: string;
  codigo: string;
  beneficios: string[];
}

export interface UserSession {
  dni: string;
  nombre: string;
  loggedIn: boolean;
}

interface OfflineContextType {
  isOnline: boolean;
  insuranceCache: InsuranceCache | null;
  saveInsuranceCache: (data: InsuranceCache) => void;
  clearInsuranceCache: () => void;
  cacheAge: string | null;
  session: UserSession | null;
  saveSession: (s: UserSession) => void;
  clearSession: () => void;
}

const OfflineContext = createContext<OfflineContextType>({
  isOnline: true,
  insuranceCache: null,
  saveInsuranceCache: () => {},
  clearInsuranceCache: () => {},
  cacheAge: null,
  session: null,
  saveSession: () => {},
  clearSession: () => {},
});

function loadCache(): InsuranceCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const ts = localStorage.getItem(CACHE_TS_KEY);
    if (!raw || !ts) return null;
    const age = Date.now() - Number(ts);
    if (age > CACHE_TTL_MS) return null;
    return JSON.parse(raw) as InsuranceCache;
  } catch {
    return null;
  }
}

function formatCacheAge(ts: string | null): string | null {
  if (!ts) return null;
  const ms = Date.now() - Number(ts);
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(ms / 3600000);
  const days = Math.floor(ms / 86400000);
  if (minutes < 1) return "hace un momento";
  if (minutes < 60) return `hace ${minutes} min`;
  if (hours < 24) return `hace ${hours}h`;
  return `hace ${days} día${days > 1 ? "s" : ""}`;
}

function loadSession(): UserSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserSession) : null;
  } catch {
    return null;
  }
}

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [insuranceCache, setInsuranceCache] = useState<InsuranceCache | null>(loadCache);
  const [cacheTs, setCacheTs] = useState<string | null>(localStorage.getItem(CACHE_TS_KEY));
  const [session, setSession] = useState<UserSession | null>(loadSession);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const saveInsuranceCache = useCallback((data: InsuranceCache) => {
    const ts = String(Date.now());
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    localStorage.setItem(CACHE_TS_KEY, ts);
    setInsuranceCache(data);
    setCacheTs(ts);
  }, []);

  const clearInsuranceCache = useCallback(() => {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(CACHE_TS_KEY);
    setInsuranceCache(null);
    setCacheTs(null);
  }, []);

  const saveSession = useCallback((s: UserSession) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSession(s);
  }, []);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  return (
    <OfflineContext.Provider
      value={{
        isOnline,
        insuranceCache,
        saveInsuranceCache,
        clearInsuranceCache,
        cacheAge: formatCacheAge(cacheTs),
        session,
        saveSession,
        clearSession,
      }}
    >
      {children}
    </OfflineContext.Provider>
  );
}

export const useOffline = () => useContext(OfflineContext);
