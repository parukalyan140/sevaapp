import { useApp } from "../context/AppContext";
import { useGetWorkersByCategory } from "../hooks/useQueries";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Star, Clock } from "lucide-react";
import { SERVICE_CATEGORIES } from "../utils/constants";
import { WorkerProfile, ServiceCategory as SC, Variant_customer_worker as VCW } from "../backend.d";
import { WorkerProfileLocal } from "../context/AppContext";

function toLocalWorker(w: WorkerProfile): WorkerProfileLocal {
  return {
    id: w.id,
    name: w.name,
    phone: w.phone,
    aadhar: w.aadhar,
    role: w.role,
    serviceCategory: w.serviceCategory,
    hourlyRate: w.hourlyRate,
    available: w.available,
    totalEarned: w.totalEarned,
    totalCommissionPaid: w.totalCommissionPaid,
    totalGSTPaid: w.totalGSTPaid,
  };
}

// Mock workers for demo
const MOCK_WORKERS: WorkerProfileLocal[] = [
  {
    id: BigInt(1),
    name: "రాజేష్ కుమార్",
    phone: "+91 9876543210",
    aadhar: "123456789012",
    role: VCW.worker,
    serviceCategory: SC.acRepair,
    hourlyRate: BigInt(150),
    available: true,
    totalEarned: 12500,
    totalCommissionPaid: 1250,
    totalGSTPaid: 225,
  },
  {
    id: BigInt(2),
    name: "సురేష్ రెడ్డి",
    phone: "+91 9123456789",
    aadhar: "234567890123",
    role: VCW.worker,
    serviceCategory: SC.acRepair,
    hourlyRate: BigInt(200),
    available: true,
    totalEarned: 8000,
    totalCommissionPaid: 800,
    totalGSTPaid: 144,
  },
  {
    id: BigInt(3),
    name: "వెంకట రావు",
    phone: "+91 9234567890",
    aadhar: "345678901234",
    role: VCW.worker,
    serviceCategory: SC.acRepair,
    hourlyRate: BigInt(120),
    available: false,
    totalEarned: 5000,
    totalCommissionPaid: 500,
    totalGSTPaid: 90,
  },
];

export function WorkerListScreen() {
  const { selectedCategory, setScreen, setSelectedWorker } = useApp();
  const { data: workers, isLoading } = useGetWorkersByCategory(selectedCategory);

  const categoryInfo = SERVICE_CATEGORIES.find((c) => c.value === selectedCategory);

  const displayWorkers: WorkerProfileLocal[] = workers && workers.length > 0
    ? workers.map(toLocalWorker)
    : MOCK_WORKERS.map((w) => ({
        ...w,
        serviceCategory: selectedCategory ?? w.serviceCategory,
      }));

  const handleBookWorker = (worker: WorkerProfileLocal) => {
    setSelectedWorker(worker);
    setScreen("bookingCreate");
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div
        className="px-4 pt-10 pb-5 text-white"
        style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setScreen("home")}
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.2)" }}
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h2 className="font-display font-bold text-xl text-white">
              {categoryInfo?.emoji} {categoryInfo?.telugu}
            </h2>
            <p className="text-white/80 text-sm">{categoryInfo?.english} Workers</p>
          </div>
        </div>
      </div>

      {/* Workers List */}
      <div className="flex-1 px-4 py-5 space-y-3 overflow-y-auto pb-24">
        {isLoading ? (
          (["a", "b", "c"] as const).map((id) => (
            <div key={`skel-${id}`} className="bg-card rounded-2xl p-4 space-y-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))
        ) : displayWorkers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <span className="text-6xl">😔</span>
            <p className="font-display font-bold text-lg text-foreground">Workers లేరు</p>
            <p className="text-muted-foreground text-sm text-center">ఈ category లో workers ఇంకా register కాలేదు</p>
          </div>
        ) : (
          displayWorkers.map((worker, index) => (
            <div
              key={worker.id.toString()}
              className="bg-card rounded-2xl p-4 shadow-card border border-border animate-fade-in-up opacity-0"
              style={{ animationDelay: `${index * 0.08}s`, animationFillMode: "forwards" }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg"
                    style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
                  >
                    {worker.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-display font-bold text-base text-foreground">{worker.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                      <span className="text-xs text-muted-foreground">4.8 (32 bookings)</span>
                    </div>
                  </div>
                </div>
                <Badge
                  className={worker.available
                    ? "bg-green-100 text-green-700 border-green-200"
                    : "bg-red-100 text-red-700 border-red-200"}
                >
                  {worker.available ? "Available" : "Busy"}
                </Badge>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <Clock className="w-4 h-4 text-primary" />
                <span className="font-display font-bold text-primary text-lg">
                  ₹{worker.hourlyRate.toString()}/hr
                </span>
              </div>

              {worker.available && (
                <Button
                  className="w-full h-12 mt-3 font-display font-bold rounded-xl"
                  style={{ background: "linear-gradient(135deg, oklch(0.63 0.19 47), oklch(0.52 0.2 22))" }}
                  onClick={() => handleBookWorker(worker)}
                >
                  Book చేయండి / Book
                </Button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
