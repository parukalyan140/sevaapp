import { useApp } from "../context/AppContext";
import { ServiceCategory } from "../backend.d";
import { SERVICE_CATEGORIES } from "../utils/constants";
import { Wallet, Bell, ChevronRight } from "lucide-react";

export function HomeScreen() {
  const { currentUser, setScreen, setSelectedCategory } = useApp();

  const handleCategorySelect = (cat: ServiceCategory) => {
    setSelectedCategory(cat);
    setScreen("workerList");
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "శుభోదయం 🌅";
    if (h < 17) return "శుభ మధ్యాహ్నం ☀️";
    return "శుభ సాయంత్రం 🌆";
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Header */}
      <div
        className="px-5 pt-10 pb-6 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47) 0%, oklch(0.52 0.2 22) 100%)" }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-20"
          style={{ background: "oklch(0.85 0.1 60)" }} />
        <div className="absolute top-4 right-12 w-16 h-16 rounded-full opacity-15"
          style={{ background: "oklch(0.9 0.05 60)" }} />

        <div className="flex items-start justify-between relative z-10">
          <div>
            <p className="text-white/80 text-sm font-body">{getGreeting()}</p>
            <h1 className="font-display font-bold text-2xl text-white mt-1">
              {currentUser?.name || "Guest"} 👋
            </h1>
            <p className="text-white/70 text-sm mt-1 font-body">{currentUser?.phone}</p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-white"
              style={{ background: "rgba(255,255,255,0.2)" }}
            >
              <Wallet className="w-4 h-4" />
              <span className="font-display font-bold text-sm">
                ₹{(currentUser?.walletBalance ?? 0).toFixed(0)}
              </span>
            </div>
          </div>
        </div>

        {/* Role badge */}
        <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
          style={{ background: "rgba(255,255,255,0.25)" }}>
          <span>{currentUser?.role === "worker" ? "👷 Worker" : "🛒 Customer"}</span>
        </div>
      </div>

      {/* Service Categories */}
      <div className="flex-1 px-4 py-5 overflow-y-auto pb-24">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-bold text-xl text-foreground">Services</h2>
            <p className="text-muted-foreground text-sm">ఏ service కావాలి?</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {SERVICE_CATEGORIES.map((sc, index) => (
            <button
              key={sc.value}
              type="button"
              onClick={() => handleCategorySelect(sc.value)}
              className={`${sc.gradientClass} rounded-2xl p-4 text-white flex flex-col items-center gap-2 shadow-card hover:shadow-card-hover active:scale-95 transition-all animate-fade-in-up opacity-0`}
              style={{ animationDelay: `${index * 0.06}s`, animationFillMode: "forwards" }}
            >
              <span className="text-3xl drop-shadow-sm">{sc.emoji}</span>
              <div className="text-center">
                <p className="font-display font-bold text-sm leading-tight">{sc.telugu}</p>
                <p className="text-white/80 text-xs mt-0.5 font-body">{sc.english}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/60 mt-auto" />
            </button>
          ))}
        </div>

        {/* Referral Banner */}
        <div
          className="mt-5 rounded-2xl p-4 text-white flex items-center gap-3"
          style={{ background: "linear-gradient(135deg, oklch(0.52 0.12 185), oklch(0.45 0.14 200))" }}
        >
          <span className="text-3xl">🎁</span>
          <div className="flex-1">
            <p className="font-display font-bold text-sm">ప్రతి రెఫరల్ కి ₹30!</p>
            <p className="text-white/80 text-xs">మీ friend ని invite చేయండి</p>
          </div>
          <button
            type="button"
            onClick={() => setScreen("wallet")}
            className="px-3 py-1.5 rounded-lg text-xs font-bold"
            style={{ background: "rgba(255,255,255,0.25)" }}
          >
            Share →
          </button>
        </div>
      </div>
    </div>
  );
}
