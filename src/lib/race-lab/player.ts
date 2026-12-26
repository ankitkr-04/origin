import { playRace, REAL_RULES } from "@/lib/race-lab/run";
import type { RaceRules, RaceRun } from "@/lib/race-lab/types";

export interface Player {
  rules: RaceRules;
  run: RaceRun;
  /** 0 is before the race, then one for each step, then the verdict. */
  position: number;
  playing: boolean;
}

export type PlayerAction =
  | { type: "play" | "pause" | "step" | "reset" }
  | { type: "toggle"; rule: keyof RaceRules };

export const newPlayer = (rules: RaceRules = REAL_RULES): Player => ({
  rules,
  run: playRace(rules),
  position: 0,
  playing: false,
});

export const atEnd = ({ position, run }: Player) =>
  position === run.steps.length + 1;

export function movePlayer(player: Player, action: PlayerAction): Player {
  switch (action.type) {
    case "play":
      // From the end, "play" starts over. The first step shows at once.
      return {
        ...player,
        position: atEnd(player) ? 1 : player.position + 1,
        playing: true,
      };
    case "pause":
      return { ...player, playing: false };
    case "step": {
      if (atEnd(player)) return { ...player, playing: false };
      const next = { ...player, position: player.position + 1 };
      return atEnd(next) ? { ...next, playing: false } : next;
    }
    case "reset":
      return { ...player, position: 0, playing: false };
    case "toggle":
      // Other rules make another race, so it starts from the beginning.
      return newPlayer({
        ...player.rules,
        [action.rule]: !player.rules[action.rule],
      });
  }
}
