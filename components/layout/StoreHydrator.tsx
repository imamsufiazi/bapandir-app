"use client";

import { useRef } from "react";
import { useUserProgressStore } from "@/stores/userProgressStore";
import { UserProgressData } from "@/lib/db/user";

interface StoreHydratorProps {
  initialData: UserProgressData;
}

/**
 * Komponen pembantu untuk menghidrasi store Zustand (userProgressStore) 
 * dengan data yang diambil dari server agar langsung tersedia tanpa jeda/loading di sisi klien.
 */
export default function StoreHydrator({ initialData }: StoreHydratorProps) {
  const setProgress = useUserProgressStore((state) => state.setProgress);
  const isHydrated = useRef(false);

  // Hidrasi dijalankan sekali sebelum render selesai untuk mencegah 'flash' state kosong
  if (!isHydrated.current) {
    setProgress(initialData);
    isHydrated.current = true;
  }

  return null;
}
