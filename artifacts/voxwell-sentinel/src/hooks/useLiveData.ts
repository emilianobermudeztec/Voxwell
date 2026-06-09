import {
  useGetPatients,
  useGetPatientHistory,
  useGetPatientTriage,
  getGetPatientsQueryKey,
  getGetPatientHistoryQueryKey,
  getGetPatientTriageQueryKey,
} from "@workspace/api-client-react";

const REFETCH_INTERVAL = 60_000;
const STALE_TIME = 30_000;

export function usePatients() {
  return useGetPatients({
    query: {
      queryKey: getGetPatientsQueryKey(),
      refetchInterval: REFETCH_INTERVAL,
      staleTime: STALE_TIME,
    },
  });
}

export function usePatientHistory(id: string) {
  return useGetPatientHistory(id, {
    query: {
      queryKey: getGetPatientHistoryQueryKey(id),
      refetchInterval: REFETCH_INTERVAL,
      staleTime: STALE_TIME,
      enabled: Boolean(id),
    },
  });
}

export function usePatientTriage() {
  return useGetPatientTriage({
    query: {
      queryKey: getGetPatientTriageQueryKey(),
      refetchInterval: REFETCH_INTERVAL,
      staleTime: STALE_TIME,
    },
  });
}
