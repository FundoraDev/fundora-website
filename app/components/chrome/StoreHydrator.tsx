"use client";
import { useEffect } from "react";
import { useFundoraStore } from "@/lib/store/fundora-store";

/** Restores saved demo state after mount so server and first client render match. */
export default function StoreHydrator() {
  useEffect(() => {
    void useFundoraStore.persist.rehydrate();
  }, []);
  return null;
}
