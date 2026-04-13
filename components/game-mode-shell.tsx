"use client";

import { useState } from "react";
import { GameBoard } from "@/components/game-board";
import { PhysicsBoard } from "@/components/physics-board";

type GameMode = "classic" | "physics";

export function GameModeShell() {
  const [mode, setMode] = useState<GameMode>("classic");

  return (
    <div className="space-y-4">
      <div className="game-card flex items-center justify-between rounded-[1.2rem] border border-black/8 px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.08em] text-[var(--ink-soft)]">플레이 모드</p>
          <p className="text-sm font-semibold text-[var(--ink)]">
            {mode === "classic" ? "클래식 격자" : "물리 베타"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className={`korean-ui-chip rounded-[999px] px-3 py-1.5 text-xs font-semibold ${
              mode === "classic" ? "" : "opacity-70"
            }`}
            onClick={() => setMode("classic")}
            type="button"
          >
            클래식
          </button>
          <button
            className={`korean-ui-chip rounded-[999px] px-3 py-1.5 text-xs font-semibold ${
              mode === "physics" ? "" : "opacity-70"
            }`}
            onClick={() => setMode("physics")}
            type="button"
          >
            물리 베타
          </button>
        </div>
      </div>

      {mode === "classic" ? <GameBoard /> : <PhysicsBoard />}
    </div>
  );
}
