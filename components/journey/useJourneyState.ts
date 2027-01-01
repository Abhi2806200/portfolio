"use client";

import { useSyncExternalStore } from "react";
import { journeyStore, type JourneyState } from "@/lib/journey/store";

export function useJourneyState(): JourneyState {
  return useSyncExternalStore(journeyStore.subscribe, journeyStore.getState, journeyStore.getServerState);
}
