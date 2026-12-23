"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";

export function useCompanyItems<T extends { companyId: string }>(
  items: T[],
  companyId?: string,
) {
  return useMemo(
    () => items.filter((item) => item.companyId === companyId),
    [companyId, items],
  );
}

export function useAppItems() {
  return {
    plans: useAppStore((state) => state.plans),
    classes: useAppStore((state) => state.classes),
    students: useAppStore((state) => state.students),
    leads: useAppStore((state) => state.leads),
    charges: useAppStore((state) => state.charges),
    threads: useAppStore((state) => state.threads),
    campaigns: useAppStore((state) => state.campaigns),
    events: useAppStore((state) => state.events),
    orders: useAppStore((state) => state.orders),
    workoutPlans: useAppStore((state) => state.workoutPlans),
    workouts: useAppStore((state) => state.workouts),
    users: useAppStore((state) => state.users),
  };
}
