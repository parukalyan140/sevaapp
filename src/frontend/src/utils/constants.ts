import { ServiceCategory } from "../backend.d";

export interface ServiceCategoryInfo {
  value: ServiceCategory;
  emoji: string;
  telugu: string;
  english: string;
  gradientClass: string;
}

export const SERVICE_CATEGORIES: ServiceCategoryInfo[] = [
  {
    value: ServiceCategory.acRepair,
    emoji: "❄️",
    telugu: "AC రిపేర్",
    english: "AC Repair",
    gradientClass: "service-card-gradient-1",
  },
  {
    value: ServiceCategory.droppingPickup,
    emoji: "🚗",
    telugu: "డ్రాపింగ్/పికప్",
    english: "Dropping/Pickup",
    gradientClass: "service-card-gradient-2",
  },
  {
    value: ServiceCategory.groceryDelivery,
    emoji: "🛒",
    telugu: "కిరాణా",
    english: "Grocery Delivery",
    gradientClass: "service-card-gradient-3",
  },
  {
    value: ServiceCategory.foodDelivery,
    emoji: "🍱",
    telugu: "ఫుడ్ డెలివరీ",
    english: "Food Delivery",
    gradientClass: "service-card-gradient-4",
  },
  {
    value: ServiceCategory.cleaning,
    emoji: "🧹",
    telugu: "క్లీనింగ్",
    english: "Cleaning",
    gradientClass: "service-card-gradient-5",
  },
  {
    value: ServiceCategory.medicineDelivery,
    emoji: "💊",
    telugu: "మందులు",
    english: "Medicine Delivery",
    gradientClass: "service-card-gradient-6",
  },
  {
    value: ServiceCategory.contactWorker,
    emoji: "👷",
    telugu: "వర్కర్లు",
    english: "Contact Worker",
    gradientClass: "service-card-gradient-7",
  },
  {
    value: ServiceCategory.drivers,
    emoji: "🚌",
    telugu: "డ్రైవర్స్",
    english: "Drivers",
    gradientClass: "service-card-gradient-8",
  },
  {
    value: ServiceCategory.petrolDelivery,
    emoji: "⛽",
    telugu: "పెట్రోల్",
    english: "Petrol Delivery",
    gradientClass: "service-card-gradient-9",
  },
  {
    value: ServiceCategory.custom,
    emoji: "➕",
    telugu: "ఇతరాలు",
    english: "Other",
    gradientClass: "service-card-gradient-10",
  },
];

export const COMMISSION_RATE = 0.10;
export const GST_RATE = 0.18;

export function calculatePayment(hours: number, hourlyRate: number) {
  const gross = hours * hourlyRate;
  const commission = gross * COMMISSION_RATE;
  const gst = commission * GST_RATE;
  const workerNet = gross - commission - gst;
  const adminCommission = commission + gst;
  return { gross, commission, gst, workerNet, adminCommission };
}

export function maskAadhar(aadhar: string): string {
  if (aadhar.length !== 12) return "xxxx xxxx xxxx";
  return `XXXX XXXX ${aadhar.slice(8)}`;
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}
