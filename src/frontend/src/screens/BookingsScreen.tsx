import { useApp } from "../context/AppContext";
import { useGetBookingsByCustomer, useGetBookingsByWorker } from "../hooks/useQueries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Variant_customer_worker,
  Booking,
  ServiceCategory,
  Variant_active_cancelled_pending_completed,
} from "../backend.d";
import { SERVICE_CATEGORIES, formatCurrency } from "../utils/constants";
import { CalendarDays, IndianRupee } from "lucide-react";

// Mock bookings for demo
const MOCK_BOOKINGS: Booking[] = [
  {
    id: BigInt(101),
    customerId: BigInt(1),
    workerId: BigInt(1),
    serviceCategory: ServiceCategory.acRepair,
    notes: "AC not cooling properly",
    status: Variant_active_cancelled_pending_completed.completed,
    hoursWorked: BigInt(2),
    grossAmount: 300,
    commissionAmount: 30,
    gstAmount: 5.4,
    workerNetPay: 264.6,
  },
  {
    id: BigInt(102),
    customerId: BigInt(1),
    workerId: BigInt(2),
    serviceCategory: ServiceCategory.cleaning,
    notes: "Deep cleaning",
    status: Variant_active_cancelled_pending_completed.pending,
    hoursWorked: BigInt(0),
    grossAmount: 0,
    commissionAmount: 0,
    gstAmount: 0,
    workerNetPay: 0,
  },
];

function BookingCard({
  booking,
  isWorker,
  onLogPayment,
}: {
  booking: Booking;
  isWorker: boolean;
  onLogPayment: (id: bigint) => void;
}) {
  const catInfo = SERVICE_CATEGORIES.find((c) => c.value === booking.serviceCategory);
  const statusColors: Record<Variant_active_cancelled_pending_completed, string> = {
    [Variant_active_cancelled_pending_completed.pending]: "status-pending",
    [Variant_active_cancelled_pending_completed.active]: "status-active",
    [Variant_active_cancelled_pending_completed.completed]: "status-completed",
    [Variant_active_cancelled_pending_completed.cancelled]: "status-cancelled",
  };

  return (
    <div className="bg-card rounded-2xl p-4 shadow-card border border-border space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{catInfo?.emoji}</span>
          <div>
            <p className="font-display font-bold text-sm text-foreground">{catInfo?.telugu}</p>
            <p className="text-xs text-muted-foreground">{catInfo?.english}</p>
          </div>
        </div>
        <Badge className={statusColors[booking.status] || "status-pending"}>
          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
        </Badge>
      </div>

      {booking.notes && (
        <p className="text-sm text-muted-foreground bg-muted rounded-lg px-3 py-2 font-body">
          "{booking.notes}"
        </p>
      )}

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <CalendarDays className="w-3.5 h-3.5" />
        <span>Booking #{booking.id.toString()}</span>
      </div>

      {booking.status === Variant_active_cancelled_pending_completed.completed && booking.grossAmount > 0 && (
        <div className="bg-green-50 rounded-xl p-3 space-y-1.5 border border-green-200">
          <p className="font-display font-bold text-xs text-green-800 mb-2">💰 Payment Breakdown</p>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-foreground">
              <span>Gross Amount</span>
              <span className="font-semibold">{formatCurrency(booking.grossAmount)}</span>
            </div>
            <div className="flex justify-between text-red-600">
              <span>Commission (10%)</span>
              <span>-{formatCurrency(booking.commissionAmount)}</span>
            </div>
            <div className="flex justify-between text-red-600">
              <span>GST (18%)</span>
              <span>-{formatCurrency(booking.gstAmount)}</span>
            </div>
            <div className="flex justify-between text-green-700 font-bold border-t border-green-200 pt-1">
              <span>Worker Net Pay</span>
              <span>{formatCurrency(booking.workerNetPay)}</span>
            </div>
          </div>
        </div>
      )}

      {booking.status === Variant_active_cancelled_pending_completed.pending && !isWorker && (
        <Button
          className="w-full h-12 font-display font-bold rounded-xl"
          style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
          onClick={() => onLogPayment(booking.id)}
        >
          <IndianRupee className="w-4 h-4 mr-1" />
          Payment లాగ్ చేయండి
        </Button>
      )}
    </div>
  );
}

export function BookingsScreen() {
  const { currentUser, setScreen, setSelectedBookingId } = useApp();
  const isWorker = currentUser?.role === Variant_customer_worker.worker;

  const { data: customerBookings, isLoading: loadingCust } = useGetBookingsByCustomer(
    isWorker ? null : currentUser?.id ?? null
  );
  const { data: workerBookings, isLoading: loadingWorker } = useGetBookingsByWorker(
    isWorker ? currentUser?.id ?? null : null
  );

  const myBookings = isWorker ? workerBookings : customerBookings;
  const loading = isWorker ? loadingWorker : loadingCust;
  const displayBookings = myBookings && myBookings.length > 0 ? myBookings : MOCK_BOOKINGS;

  const handleLogPayment = (bookingId: bigint) => {
    setSelectedBookingId(bookingId);
    setScreen("paymentLog");
  };

  const pendingBookings = displayBookings.filter(
    (b) =>
      b.status === Variant_active_cancelled_pending_completed.pending ||
      b.status === Variant_active_cancelled_pending_completed.active
  );
  const completedBookings = displayBookings.filter(
    (b) =>
      b.status === Variant_active_cancelled_pending_completed.completed ||
      b.status === Variant_active_cancelled_pending_completed.cancelled
  );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div
        className="px-4 pt-10 pb-5 text-white"
        style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
      >
        <h2 className="font-display font-bold text-2xl text-white">My Bookings</h2>
        <p className="text-white/80 text-sm">నా Bookings</p>
      </div>

      <div className="flex-1 px-4 py-5 overflow-y-auto pb-24">
        <Tabs defaultValue="active">
          <TabsList className="w-full mb-5 bg-muted rounded-xl h-12">
            <TabsTrigger value="active" className="flex-1 font-display font-semibold rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs">
              Active ({pendingBookings.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="flex-1 font-display font-semibold rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-xs">
              History ({completedBookings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-3 mt-0">
            {loading ? (
              (["x", "y"] as const).map((id) => (
                <div key={id} className="bg-card rounded-2xl p-4 space-y-3">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))
            ) : pendingBookings.length === 0 ? (
              <div className="flex flex-col items-center py-16 gap-3">
                <span className="text-5xl">📋</span>
                <p className="font-display font-bold text-lg text-foreground">Active bookings లేవు</p>
                <Button
                  className="rounded-xl"
                  style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
                  onClick={() => setScreen("home")}
                >
                  Service Book చేయండి
                </Button>
              </div>
            ) : (
              pendingBookings.map((booking) => (
                <BookingCard
                  key={booking.id.toString()}
                  booking={booking}
                  isWorker={isWorker}
                  onLogPayment={handleLogPayment}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-3 mt-0">
            {completedBookings.length === 0 ? (
              <div className="flex flex-col items-center py-16 gap-3">
                <span className="text-5xl">📜</span>
                <p className="font-display font-bold text-lg text-foreground">Completed bookings లేవు</p>
              </div>
            ) : (
              completedBookings.map((booking) => (
                <BookingCard
                  key={booking.id.toString()}
                  booking={booking}
                  isWorker={isWorker}
                  onLogPayment={handleLogPayment}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
