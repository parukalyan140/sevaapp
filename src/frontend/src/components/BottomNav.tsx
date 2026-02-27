import { useApp, Screen } from "../context/AppContext";
import { Home, CalendarDays, Wallet, User } from "lucide-react";

interface NavItem {
  screen: Screen;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  teluguLabel: string;
}

const NAV_ITEMS: NavItem[] = [
  { screen: "home", icon: Home, label: "Home", teluguLabel: "హోమ్" },
  { screen: "bookings", icon: CalendarDays, label: "Bookings", teluguLabel: "బుకింగ్స్" },
  { screen: "wallet", icon: Wallet, label: "Wallet", teluguLabel: "వ్యాలెట్" },
  { screen: "profile", icon: User, label: "Profile", teluguLabel: "ప్రొఫైల్" },
];

const MAIN_SCREENS: Screen[] = ["home", "bookings", "wallet", "profile"];

export function BottomNav() {
  const { screen, setScreen } = useApp();

  // Only show on main screens
  if (!MAIN_SCREENS.includes(screen)) return null;

  return (
    <div
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-50"
      style={{
        background: "oklch(1 0 0)",
        borderTop: "1px solid oklch(0.9 0.015 80)",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.08)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <div className="flex items-center justify-around px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const isActive = screen === item.screen;
          return (
            <button
              key={item.screen}
              type="button"
              onClick={() => setScreen(item.screen)}
              className="flex flex-col items-center gap-1 py-1 px-4 rounded-xl transition-all active:scale-95"
              style={{
                background: isActive ? "oklch(0.96 0.04 60)" : "transparent",
                minWidth: "64px",
              }}
            >
              <item.icon
                className="w-5 h-5 transition-colors"
                style={{
                  color: isActive ? "oklch(0.63 0.19 47)" : "oklch(0.5 0.03 60)",
                }}
              />
              <span
                className="text-xs font-display font-semibold transition-colors"
                style={{
                  color: isActive ? "oklch(0.63 0.19 47)" : "oklch(0.5 0.03 60)",
                }}
              >
                {item.teluguLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
