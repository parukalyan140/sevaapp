import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { UserProfile, Variant_customer_worker, ServiceCategory } from "../backend.d";

export type Screen =
  | "welcome"
  | "otp"
  | "register"
  | "workerSetup"
  | "home"
  | "workerList"
  | "bookingCreate"
  | "bookings"
  | "paymentLog"
  | "wallet"
  | "profile"
  | "adminQR";

export interface WorkerProfileLocal {
  id: bigint;
  name: string;
  phone: string;
  aadhar: string;
  role: Variant_customer_worker;
  serviceCategory: ServiceCategory;
  hourlyRate: bigint;
  available: boolean;
  totalEarned: number;
  totalCommissionPaid: number;
  totalGSTPaid: number;
}

export interface BookingLocal {
  id: bigint;
  customerId: bigint;
  workerId: bigint;
  serviceCategory: ServiceCategory;
  notes: string;
  status: "pending" | "active" | "completed" | "cancelled";
  hoursWorked: bigint;
  grossAmount: number;
  commissionAmount: number;
  gstAmount: number;
  workerNetPay: number;
}

interface AppContextType {
  screen: Screen;
  setScreen: (s: Screen) => void;
  currentUser: UserProfile | null;
  setCurrentUser: (u: UserProfile | null) => void;
  pendingPhone: string;
  setPendingPhone: (p: string) => void;
  selectedCategory: ServiceCategory | null;
  setSelectedCategory: (c: ServiceCategory | null) => void;
  selectedWorker: WorkerProfileLocal | null;
  setSelectedWorker: (w: WorkerProfileLocal | null) => void;
  selectedBookingId: bigint | null;
  setSelectedBookingId: (id: bigint | null) => void;
  isLoggedIn: boolean;
  logout: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = "sevaapp_user";

export function AppProvider({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [currentUser, setCurrentUserState] = useState<UserProfile | null>(null);
  const [pendingPhone, setPendingPhone] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);
  const [selectedWorker, setSelectedWorker] = useState<WorkerProfileLocal | null>(null);
  const [selectedBookingId, setSelectedBookingId] = useState<bigint | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Convert bigint fields
        const user: UserProfile = {
          ...parsed,
          id: BigInt(parsed.id || 0),
          walletBalance: Number(parsed.walletBalance || 0),
        };
        setCurrentUserState(user);
        setScreen("home");
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const setCurrentUser = (u: UserProfile | null) => {
    setCurrentUserState(u);
    if (u) {
      const serializable = { ...u, id: u.id.toString() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setScreen("welcome");
  };

  return (
    <AppContext.Provider
      value={{
        screen,
        setScreen,
        currentUser,
        setCurrentUser,
        pendingPhone,
        setPendingPhone,
        selectedCategory,
        setSelectedCategory,
        selectedWorker,
        setSelectedWorker,
        selectedBookingId,
        setSelectedBookingId,
        isLoggedIn: !!currentUser,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
