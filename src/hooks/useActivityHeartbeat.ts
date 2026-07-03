import { useEffect } from "react";
import { recordActivityMinutes } from "@/lib/activity";

const PING_MS = 30000;
const MINUTES_PER_PING = PING_MS / 60000;

export function useActivityHeartbeat(profileId: string | null) {
  useEffect(() => {
    if (!profileId) return;
    const interval = setInterval(() => {
      recordActivityMinutes(profileId, MINUTES_PER_PING);
    }, PING_MS);
    return () => clearInterval(interval);
  }, [profileId]);
}
