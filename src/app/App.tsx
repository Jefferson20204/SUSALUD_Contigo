import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  AccessibilityProvider,
  useThemeClasses,
} from "./components/AccessibilityContext";
import { I18nProvider } from "./components/i18nContext";
import { OfflineProvider, useOffline } from "./components/OfflineContext";

import { BottomNav, Screen } from "./components/BottomNav";
import { LoginScreen } from "./components/LoginScreen";
import { OnboardingScreen } from "./components/OnboardingScreen";
import { HomeScreen } from "./components/HomeScreen";
import { InsuranceStatusScreen } from "./components/InsuranceStatusScreen";
import { ServicesScreen } from "./components/ServicesScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { EstablishmentsScreen } from "./components/EstablishmentsScreen";
import { AffiliatedInsurancesScreen } from "./components/AffiliatedInsurancesScreen";
import { ConsultaDenunciaScreen } from "./components/ConsultaDenunciaScreen";
import { CalificarAtencionScreen } from "./components/CalificarAtencionScreen";
import { VoiceCommandButton } from "./components/VoiceCommand";

import iPhone_17 from "../imports/iphone17.png";

// Sub-screens that render fullscreen (no bottom nav)
const FULLSCREEN_SCREENS: Screen[] = [
  "establishments",
  "insurances",
  "consulta",
  "calificar",
];

interface AppShellProps {
  onLogout: () => void;
  userName: string;
}

function AppShell({ onLogout, userName }: AppShellProps) {
  const [activeScreen, setActiveScreen] = useState<Screen>("home");
  const { theme, settings } = useThemeClasses();

  const isFullscreen = FULLSCREEN_SCREENS.includes(activeScreen);

  const screens: Record<Screen, React.ReactNode> = {
    home: <HomeScreen onNavigate={setActiveScreen} userName={userName} />,
    status: <InsuranceStatusScreen />,
    services: <ServicesScreen />,
    profile: <ProfileScreen userName={userName} onLogout={onLogout} />,
    establishments: (
      <EstablishmentsScreen onBack={() => setActiveScreen("home")} />
    ),
    insurances: (
      <AffiliatedInsurancesScreen onBack={() => setActiveScreen("home")} />
    ),
    consulta: <ConsultaDenunciaScreen onBack={() => setActiveScreen("home")} />,
    calificar: (
      <CalificarAtencionScreen onBack={() => setActiveScreen("home")} />
    ),
  };

  return (
    <div
      className={`${theme.bg} flex flex-col h-full relative`}
      role="application"
      aria-label="SUSALUD Contigo"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-[#003087] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold"
      >
        Saltar al contenido principal
      </a>

      <main
        id="main-content"
        className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none]"
        tabIndex={-1}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeScreen}
            initial={{ opacity: 0, y: settings.reduceMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: settings.reduceMotion ? 0 : -10 }}
            transition={{ duration: settings.reduceMotion ? 0 : 0.18 }}
            className="min-h-full"
            style={{ display: "flex", flexDirection: "column" }}
          >
            {screens[activeScreen]}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Voice commands — hidden on fullscreen sub-screens */}
      {!isFullscreen && <VoiceCommandButton onNavigate={setActiveScreen} />}

      {/* Bottom nav — hidden on fullscreen sub-screens */}
      {!isFullscreen && (
        <BottomNav active={activeScreen} onChange={setActiveScreen} />
      )}
    </div>
  );
}

function AuthGate() {
  const { session, saveSession, clearSession } = useOffline();
  const { settings } = useThemeClasses();
  const [onboardingDone, setOnboardingDone] = useState(
    () => !!localStorage.getItem("susalud_onboarding_done"),
  );

  const isLoggedIn = !!session?.loggedIn;

  return (
    <AnimatePresence mode="wait">
      {!onboardingDone ? (
        <motion.div
          key="onboarding"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: settings.reduceMotion ? 0 : 0.25 }}
          className="h-full"
        >
          <OnboardingScreen onDone={() => setOnboardingDone(true)} />
        </motion.div>
      ) : isLoggedIn && session ? (
        <motion.div
          key="app"
          initial={{ opacity: 0, scale: settings.reduceMotion ? 1 : 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: settings.reduceMotion ? 0 : 0.25 }}
          className="h-full"
        >
          <AppShell onLogout={clearSession} userName={session.nombre} />
        </motion.div>
      ) : (
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: settings.reduceMotion ? 0 : 0.2 }}
          className="h-full"
        >
          <LoginScreen
            onLogin={(dni, nombre) =>
              saveSession({ dni, nombre, loggedIn: true })
            }
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AccessibilityProvider>
        <OfflineProvider>
          <div className="flex items-center justify-center w-full h-full bg-[#0D1117]">
            <div
              className="relative overflow-hidden shadow-2xl"
              style={{
                width: "min(390px, 100vw)",
                height: "min(857px, 100vh)",
                // borderRadius: "clamp(0px, (100vw - 390px) * 999, 4rem)",
                // border: "clamp(0px, (100vw - 390px) * 999, 8px) solid #2D2D3E",
              }}
            >
              <img
                src={iPhone_17}
                className="pointer-events-none absolute w-full h-full z-10"
              />

              <div
                className="absolute inset-0 overflow-hidden"
                // style={{ borderRadius: "inherit" }}
                style={{
                  // width: "min(390px, 100vw)",
                  // height: "min(857px, 100vh)",
                  borderRadius: "clamp(0px, (100vw - 390px) * 999, 3rem)",
                  // border: "clamp(0px, (100vw - 390px) * 999, 8px) solid #2D2D3E",
                  marginLeft: "15px",
                  marginRight: "15px",
                  marginTop: "40px",
                  marginBottom: "40px",
                }}
              >
                <AuthGate />
              </div>
            </div>
          </div>
        </OfflineProvider>
      </AccessibilityProvider>
    </I18nProvider>
  );
}
