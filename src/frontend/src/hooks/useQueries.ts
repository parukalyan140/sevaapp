import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import {
  ServiceCategory,
  Variant_customer_worker,
  Variant_active_cancelled_pending_completed,
  UserProfile,
  WorkerProfile,
  Booking,
} from "../backend.d";

export function useGetCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetWorkersByCategory(category: ServiceCategory | null) {
  const { actor, isFetching } = useActor();
  return useQuery<WorkerProfile[]>({
    queryKey: ["workersByCategory", category],
    queryFn: async () => {
      if (!actor || !category) return [];
      return actor.getWorkersByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useGetAllWorkers() {
  const { actor, isFetching } = useActor();
  return useQuery<WorkerProfile[]>({
    queryKey: ["allWorkers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWorkers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetBookingsByCustomer(customerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["bookingsByCustomer", customerId?.toString()],
    queryFn: async () => {
      if (!actor || !customerId) return [];
      return actor.getBookingsByCustomer(customerId);
    },
    enabled: !!actor && !isFetching && !!customerId,
  });
}

export function useGetBookingsByWorker(workerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["bookingsByWorker", workerId?.toString()],
    queryFn: async () => {
      if (!actor || !workerId) return [];
      return actor.getBookingsByWorker(workerId);
    },
    enabled: !!actor && !isFetching && !!workerId,
  });
}

export function useGetAdminStats() {
  const { actor, isFetching } = useActor();
  return useQuery<{ totalCommission: number; totalGST: number; phonePeQRUrl: string }>({
    queryKey: ["adminStats"],
    queryFn: async () => {
      if (!actor) return { totalCommission: 0, totalGST: 0, phonePeQRUrl: "" };
      return actor.getAdminStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      name: string;
      aadhar: string;
      role: Variant_customer_worker;
      phone: string;
      referralCode: string;
      referredBy: string | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createUserProfile(
        params.name,
        params.aadhar,
        params.role,
        params.phone,
        params.referralCode,
        params.referredBy
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useCreateWorkerProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      name: string;
      aadhar: string;
      phone: string;
      serviceCategory: ServiceCategory;
      hourlyRate: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createWorkerProfile(
        params.name,
        params.aadhar,
        params.phone,
        params.serviceCategory,
        params.hourlyRate
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allWorkers"] });
    },
  });
}

export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      customerId: bigint;
      workerId: bigint;
      serviceCategory: ServiceCategory;
      notes: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createBooking(
        params.customerId,
        params.workerId,
        params.serviceCategory,
        params.notes
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookingsByCustomer"] });
    },
  });
}

export function useUpdateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      status: Variant_active_cancelled_pending_completed;
      hoursWorked: bigint;
      grossAmount: number;
      commissionAmount: number;
      gstAmount: number;
      workerNetPay: number;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateBooking(
        params.id,
        params.status,
        params.hoursWorked,
        params.grossAmount,
        params.commissionAmount,
        params.gstAmount,
        params.workerNetPay
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookingsByCustomer"] });
      queryClient.invalidateQueries({ queryKey: ["bookingsByWorker"] });
    },
  });
}

export function useSaveCallerProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useUpdateUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: bigint; walletBalance: number }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateUserProfile(params.id, params.walletBalance);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useGetReferralsByCode(code: string) {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["referralsByCode", code],
    queryFn: async () => {
      if (!actor || !code) return BigInt(0);
      return actor.getReferralsByCode(code);
    },
    enabled: !!actor && !isFetching && !!code,
  });
}
