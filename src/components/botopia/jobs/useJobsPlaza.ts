"use client";

// The Plaza's side of Dream Jobs City: puts the city gate into the hub engine. It chains onto any
// add-on already hooked in (the Build Lab booth), so call it after useBuildLabPlaza's attach.

import { useCallback } from "react";
import type { BotopiaEngine } from "../engine";
import { addJobsGate } from "./plaza3d";

export function useJobsPlaza() {
  return useCallback((e: BotopiaEngine) => {
    const before = e.onHubBuilt;
    e.onHubBuilt = () => {
      addJobsGate(e);
      before?.();
    };
  }, []);
}
