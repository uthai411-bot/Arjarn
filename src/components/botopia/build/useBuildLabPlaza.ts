"use client";

// The Plaza's side of the Build Lab: puts the booth and crates into the hub engine and turns a
// picked-up crate into items in the save (with a little toast). HubScreen only calls attach().

import { useCallback, useEffect, useRef } from "react";
import type { BotopiaEngine } from "../engine";
import type { BotopiaSave, Reward } from "@/lib/botopia/save";
import { itemDef } from "@/lib/botopia/build/items";
import { takeCrate, cleanBuild } from "@/lib/botopia/build/state";
import { buildChecks, buildOf } from "@/lib/botopia/build/rewards";
import { sfx } from "@/lib/botopia/sound";
import { tx } from "@/lib/botopia/lang";
import { levelLang } from "@/lib/botopia/world";
import { bt } from "@/lib/botopia/build/th";
import { addBuildLab } from "./plaza3d";

type Update = <T>(fn: (s: BotopiaSave) => T) => T | undefined;

export function useBuildLabPlaza(save: BotopiaSave | null, update: Update, onReward: (r: Reward[]) => void) {
  const saveRef = useRef(save);
  const rewardRef = useRef(onReward);
  useEffect(() => {
    saveRef.current = save;
    rewardRef.current = onReward;
  });
  /** Call right after creating the engine, before loadHub. */
  return useCallback(
    (e: BotopiaEngine) => {
      e.onHubBuilt = () =>
        addBuildLab(e, {
          taken: () => {
            const b = cleanBuild(saveRef.current?.build);
            return { wave: b.wave, ids: b.taken };
          },
          onTake: (c, wave) => {
            sfx("gear");
            const out = update((s) => {
              const r: Reward[] = [];
              if (!takeCrate(buildOf(s), c, wave)) return r;
              const d = itemDef(c.item);
              const lg = levelLang();
              r.push({ kind: "star", text: tx(lg, `+${c.count} ${d?.icon ?? ""} ${d ? bt(lg, d.name) : c.item} สำหรับห้องแล็บสร้าง`, `+${c.count} ${d?.icon ?? ""} ${d?.name ?? c.item} for the Build Lab`) });
              buildChecks(s, r);
              return r;
            });
            if (out?.length) rewardRef.current(out);
          },
        });
    },
    [update],
  );
}
