import { Toaster } from "@/components/ui/sonner";
import { AppProvider, useApp } from "./context/AppContext";
import { BottomNav } from "./components/BottomNav";
import { WelcomeScreen } from "./screens/WelcomeScreen";
import { OTPScreen } from "./screens/OTPScreen";
import { RegisterScreen } from "./screens/RegisterScreen";
import { WorkerSetupScreen } from "./screens/WorkerSetupScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { WorkerListScreen } from "./screens/WorkerListScreen";
import { BookingCreateScreen } from "./screens/BookingCreateScreen";
import { BookingsScreen } from "./screens/BookingsScreen";
import { PaymentLogScreen } from "./screens/PaymentLogScreen";
import { WalletScreen } from "./screens/WalletScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { AdminQRScreen } from "./screens/AdminQRScreen";

function AppRouter() {
  const { screen } = useApp();

  return (
    <div className="seva-app-wrapper">
      {screen === "welcome" && <WelcomeScreen />}
      {screen === "otp" && <OTPScreen />}
      {screen === "register" && <RegisterScreen />}
      {screen === "workerSetup" && <WorkerSetupScreen />}
      {screen === "home" && <HomeScreen />}
      {screen === "workerList" && <WorkerListScreen />}
      {screen === "bookingCreate" && <BookingCreateScreen />}
      {screen === "bookings" && <BookingsScreen />}
      {screen === "paymentLog" && <PaymentLogScreen />}
      {screen === "wallet" && <WalletScreen />}
      {screen === "profile" && <ProfileScreen />}
      {screen === "adminQR" && <AdminQRScreen />}
      <BottomNav />
      <Toaster richColors position="top-center" />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
