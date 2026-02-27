import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Booking {
    id: bigint;
    status: Variant_active_cancelled_pending_completed;
    serviceCategory: ServiceCategory;
    workerId: bigint;
    hoursWorked: bigint;
    grossAmount: number;
    gstAmount: number;
    notes: string;
    commissionAmount: number;
    customerId: bigint;
    workerNetPay: number;
}
export interface WorkerProfile {
    id: bigint;
    serviceCategory: ServiceCategory;
    totalGSTPaid: number;
    name: string;
    totalCommissionPaid: number;
    role: Variant_customer_worker;
    totalEarned: number;
    hourlyRate: bigint;
    available: boolean;
    phone: string;
    aadhar: string;
}
export interface UserProfile {
    id: bigint;
    referralCode: string;
    name: string;
    role: Variant_customer_worker;
    referredBy?: string;
    phone: string;
    aadhar: string;
    walletBalance: number;
}
export enum ServiceCategory {
    groceryDelivery = "groceryDelivery",
    cleaning = "cleaning",
    custom = "custom",
    foodDelivery = "foodDelivery",
    drivers = "drivers",
    droppingPickup = "droppingPickup",
    petrolDelivery = "petrolDelivery",
    contactWorker = "contactWorker",
    medicineDelivery = "medicineDelivery",
    acRepair = "acRepair"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_active_cancelled_pending_completed {
    active = "active",
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed"
}
export enum Variant_customer_worker {
    customer = "customer",
    worker = "worker"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBooking(customerId: bigint, workerId: bigint, serviceCategory: ServiceCategory, notes: string): Promise<bigint>;
    createUserProfile(name: string, aadhar: string, role: Variant_customer_worker, phone: string, referralCode: string, _referredBy: string | null): Promise<bigint>;
    createWorkerProfile(name: string, aadhar: string, phone: string, serviceCategory: ServiceCategory, hourlyRate: bigint): Promise<bigint>;
    getAdminStats(): Promise<{
        totalCommission: number;
        totalGST: number;
        phonePeQRUrl: string;
    }>;
    getAllBookings(): Promise<Array<Booking>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getAllWorkers(): Promise<Array<WorkerProfile>>;
    getBooking(id: bigint): Promise<Booking>;
    getBookingsByCustomer(customerId: bigint): Promise<Array<Booking>>;
    getBookingsByWorker(workerId: bigint): Promise<Array<Booking>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getReferralAmount(code: string): Promise<number>;
    getReferralsByCode(code: string): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWorker(id: bigint): Promise<WorkerProfile>;
    getWorkersByCategory(category: ServiceCategory): Promise<Array<WorkerProfile>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateAdminQR(url: string): Promise<void>;
    updateBooking(id: bigint, status: Variant_active_cancelled_pending_completed, hoursWorked: bigint, grossAmount: number, commissionAmount: number, gstAmount: number, workerNetPay: number): Promise<void>;
    updateUserProfile(id: bigint, walletBalance: number): Promise<void>;
}
