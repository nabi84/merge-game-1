"use client";

import {
  Engine,
  Events,
  Bodies,
  Composite,
  World,
  Body,
  type IEventCollision,
} from "matter-js";
import {
  startTransition,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { SnackIcon } from "@/components/snack-icon";
import { PIECE_DEFS } from "@/game/content/theme";
import { PREVIEW_SIZE, SPAWN_BAG } from "@/game/core/config";
import { randomFrom } from "@/game/core/random";
import { loadBestScore, saveBestScore } from "@/lib/storage";
import {
  PHYSICS_AIR_FRICTION,
  PHYSICS_DROP_COOLDOWN_MS,
  PHYSICS_FAIL_GRACE_MS,
  PHYSICS_FAIL_LINE_Y,
  PHYSICS_FLOOR_HEIGHT,
  PHYSICS_FRICTION,
  PHYSICS_FRICTION_STATIC,
  PHYSICS_GRAVITY_Y,
  PHYSICS_HEIGHT,
  PHYSICS_MERGE_MAX_RELATIVE_SPEED,
  PHYSICS_MERGE_MIN_AGE_MS,
  PHYSICS_MERGE_OVERLAP_RATIO,
  PHYSICS_RESTITUTION,
  PHYSICS_SETTLE_ASSIST_FACTOR,
  PHYSICS_SETTLED_ANGULAR_THRESHOLD,
  PHYSICS_SETTLED_SPEED_THRESHOLD,
  PHYSICS_SETTLE_ASSIST_MAX_SPEED,
  PHYSICS_SETTLE_ASSIST_MIN_Y,
  PHYSICS_SPAWN_Y,
  PHYSICS_WALL_DAMPING,
  PHYSICS_WALL_THICKNESS,
  PHYSICS_WIDTH,
  radiusForTier,
} from "@/game/physics/config";

type PieceView = {
  angle: number;
  id: string;
  settled: boolean;
  tier: number;
  x: number;
  y: number;
};

type PieceMeta = {
  bornAt: number;
  id: string;
  tier: number;
};

type PhysicsTuning = {
  bounce: number;
  dropCooldownMs: number;
  friction: number;
  gravity: number;
  mergeSpeed: number;
};

type MergeDebugState = {
  allowedSpeed: number;
  overlapRatio: number;
  reason: string;
  relativeSpeed: number;
  timestamp: number;
};

function formatScore(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function drawPiece() {
  return randomFrom(SPAWN_BAG);
}

export function PhysicsBoard() {
  const [bestScore, setBestScore] = useState(0);
  const [currentPiece, setCurrentPiece] = useState(() => drawPiece());
  const [queue, setQueue] = useState(() => Array.from({ length: PREVIEW_SIZE }, () => drawPiece()));
  const [isGameOver, setIsGameOver] = useState(false);
  const [microwaveUsed, setMicrowaveUsed] = useState(false);
  const [pieces, setPieces] = useState<PieceView[]>([]);
  const [score, setScore] = useState(0);
  const [spawnX, setSpawnX] = useState(PHYSICS_WIDTH / 2);
  const [turn, setTurn] = useState(0);
  const [dropCooldownUntil, setDropCooldownUntil] = useState(0);
  const [mergeDebug, setMergeDebug] = useState<MergeDebugState | null>(null);
  const [tuning, setTuning] = useState<PhysicsTuning>({
    bounce: PHYSICS_RESTITUTION,
    dropCooldownMs: PHYSICS_DROP_COOLDOWN_MS,
    friction: PHYSICS_FRICTION,
    gravity: PHYSICS_GRAVITY_Y,
    mergeSpeed: PHYSICS_MERGE_MAX_RELATIVE_SPEED,
  });

  const boardRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const rafRef = useRef<number | null>(null);
  const gameOverRef = useRef(false);
  const failSinceRef = useRef<number | null>(null);
  const idCounterRef = useRef(1);
  const lastDropAtRef = useRef(0);
  const tuningRef = useRef(tuning);
  const metaByBodyIdRef = useRef(new Map<number, PieceMeta>());
  const recentlyMergedRef = useRef(new Set<number>());

  useEffect(() => {
    tuningRef.current = tuning;
  }, [tuning]);

  useEffect(() => {
    setBestScore(loadBestScore());
  }, []);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      saveBestScore(score);
    }
  }, [bestScore, score]);

  useEffect(() => {
    const engine = Engine.create({
      constraintIterations: 4,
      positionIterations: 8,
      velocityIterations: 6,
    });
    engine.gravity.y = tuningRef.current.gravity;
    engineRef.current = engine;

    const floor = Bodies.rectangle(
      PHYSICS_WIDTH / 2,
      PHYSICS_HEIGHT + PHYSICS_FLOOR_HEIGHT / 2,
      PHYSICS_WIDTH + PHYSICS_WALL_THICKNESS * 2,
      PHYSICS_FLOOR_HEIGHT,
      { isStatic: true, label: "floor" },
    );
    const leftWall = Bodies.rectangle(
      -PHYSICS_WALL_THICKNESS / 2,
      PHYSICS_HEIGHT / 2,
      PHYSICS_WALL_THICKNESS,
      PHYSICS_HEIGHT + PHYSICS_FLOOR_HEIGHT * 2,
      { isStatic: true, label: "left-wall" },
    );
    const rightWall = Bodies.rectangle(
      PHYSICS_WIDTH + PHYSICS_WALL_THICKNESS / 2,
      PHYSICS_HEIGHT / 2,
      PHYSICS_WALL_THICKNESS,
      PHYSICS_HEIGHT + PHYSICS_FLOOR_HEIGHT * 2,
      { isStatic: true, label: "right-wall" },
    );

    World.add(engine.world, [floor, leftWall, rightWall]);

    const handleCollisionActive = (event: IEventCollision<Engine>) => {
      for (const pair of event.pairs) {
        applyBoundaryDamping(pair.bodyA, pair.bodyB);
        tryMerge(pair.bodyA, pair.bodyB);
      }
    };

    Events.on(engine, "collisionActive", handleCollisionActive);

    const step = () => {
      const liveEngine = engineRef.current;
      if (!liveEngine) {
        return;
      }

      liveEngine.gravity.y = tuningRef.current.gravity;
      Engine.update(liveEngine, 1000 / 60);
      applySettleAssist(liveEngine.world);
      const nextPieces = collectPieceViews(liveEngine.world);

      if (!gameOverRef.current) {
        if (hasCrossedFailLine(nextPieces)) {
          if (failSinceRef.current === null) {
            failSinceRef.current = performance.now();
          } else if (performance.now() - failSinceRef.current > PHYSICS_FAIL_GRACE_MS) {
            gameOverRef.current = true;
            setIsGameOver(true);
          }
        } else {
          failSinceRef.current = null;
        }
      }

      startTransition(() => {
        setPieces(nextPieces);
      });

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      Events.off(engine, "collisionActive", handleCollisionActive);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      Composite.clear(engine.world, false, true);
      engineRef.current = null;
    };
  }, []);

  const queuePreview = useMemo(() => queue.map((pieceId) => PIECE_DEFS[pieceId]), [queue]);

  const handleRestart = () => {
    const engine = engineRef.current;
    if (engine) {
      const bodies = Composite.allBodies(engine.world).filter((body) => !body.isStatic);
      World.remove(engine.world, bodies);
    }

    metaByBodyIdRef.current.clear();
    recentlyMergedRef.current.clear();
    idCounterRef.current = 1;
    gameOverRef.current = false;
    failSinceRef.current = null;
    setPieces([]);
    setScore(0);
    setTurn(0);
    setIsGameOver(false);
    setMicrowaveUsed(false);
    setCurrentPiece(drawPiece());
    setQueue(Array.from({ length: PREVIEW_SIZE }, () => drawPiece()));
    setSpawnX(PHYSICS_WIDTH / 2);
    setDropCooldownUntil(0);
    lastDropAtRef.current = 0;
  };

  const applyBoundaryDamping = (bodyA: Body, bodyB: Body) => {
    const dampDynamic = (dynamicBody: Body, surface: "wall" | "floor") => {
      if (dynamicBody.isStatic) {
        return;
      }

      const velocity = dynamicBody.velocity;
      if (surface === "wall") {
        Body.setVelocity(dynamicBody, {
          x: velocity.x * PHYSICS_WALL_DAMPING,
          y: velocity.y,
        });
      } else {
        const floorDamping = clamp(1 - tuningRef.current.friction * 2, 0.72, 0.92);
        Body.setVelocity(dynamicBody, {
          x: velocity.x * floorDamping,
          y: velocity.y * floorDamping,
        });
      }
    };

    if (bodyA.label === "left-wall" || bodyA.label === "right-wall") {
      dampDynamic(bodyB, "wall");
    } else if (bodyB.label === "left-wall" || bodyB.label === "right-wall") {
      dampDynamic(bodyA, "wall");
    }

    if (bodyA.label === "floor") {
      dampDynamic(bodyB, "floor");
    } else if (bodyB.label === "floor") {
      dampDynamic(bodyA, "floor");
    }
  };

  const applySettleAssist = (world: Composite) => {
    for (const body of Composite.allBodies(world)) {
      if (body.isStatic) {
        continue;
      }

      const meta = body.plugin?.pieceMeta as PieceMeta | undefined;
      if (!meta) {
        continue;
      }

      if (body.position.y < PHYSICS_SETTLE_ASSIST_MIN_Y) {
        continue;
      }

      const speed = Math.hypot(body.velocity.x, body.velocity.y);
      if (speed > PHYSICS_SETTLE_ASSIST_MAX_SPEED) {
        continue;
      }

      Body.setVelocity(body, {
        x: body.velocity.x * PHYSICS_SETTLE_ASSIST_FACTOR,
        y: body.velocity.y * PHYSICS_SETTLE_ASSIST_FACTOR,
      });
      Body.setAngularVelocity(body, body.angularVelocity * PHYSICS_SETTLE_ASSIST_FACTOR);
    }
  };

  const handleMicrowave = () => {
    if (isGameOver || microwaveUsed) {
      return;
    }

    let nextPiece = drawPiece();
    for (let attempt = 0; attempt < 4 && nextPiece === currentPiece; attempt += 1) {
      nextPiece = drawPiece();
    }

    setCurrentPiece(nextPiece);
    setMicrowaveUsed(true);
  };

  const dropCurrentPiece = () => {
    if (isGameOver || !engineRef.current) {
      return;
    }

    const now = performance.now();
    if (now - lastDropAtRef.current < tuningRef.current.dropCooldownMs) {
      return;
    }
    lastDropAtRef.current = now;
    setDropCooldownUntil(now + tuningRef.current.dropCooldownMs);

    const tier = currentPiece;
    const radius = radiusForTier(tier);
    const body = Bodies.circle(
      clamp(spawnX, radius + 6, PHYSICS_WIDTH - radius - 6),
      PHYSICS_SPAWN_Y,
      radius,
      {
        friction: tuningRef.current.friction,
        frictionStatic: PHYSICS_FRICTION_STATIC,
        frictionAir: PHYSICS_AIR_FRICTION,
        restitution: tuningRef.current.bounce,
      },
    );
    (body.plugin as { pieceMeta?: PieceMeta }).pieceMeta = { id: "", tier, bornAt: performance.now() };

    World.add(engineRef.current.world, body);
    const id = `p-${idCounterRef.current}`;
    idCounterRef.current += 1;
    const meta = { id, tier, bornAt: performance.now() };
    metaByBodyIdRef.current.set(body.id, meta);
    (body.plugin as { pieceMeta?: PieceMeta }).pieceMeta = meta;

    setTurn((value) => value + 1);
    const nextQueue = [...queue];
    const nextCurrent = nextQueue.shift() ?? drawPiece();
    nextQueue.push(drawPiece());
    setCurrentPiece(nextCurrent);
    setQueue(nextQueue);
  };

  const updateSpawnFromClientX = (clientX: number) => {
    const bounds = boardRef.current?.getBoundingClientRect();
    if (!bounds) {
      return;
    }

    const relativeX = clamp((clientX - bounds.left) / bounds.width, 0, 1);
    setSpawnX(relativeX * PHYSICS_WIDTH);
  };

  const handleBoardMouseMove = (event: ReactMouseEvent<HTMLDivElement>) => {
    updateSpawnFromClientX(event.clientX);
  };

  const handleBoardMouseLeave = () => {};

  const handleBoardClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    updateSpawnFromClientX(event.clientX);
    dropCurrentPiece();
  };

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch) {
      updateSpawnFromClientX(touch.clientX);
    }
  };

  const handleTouchMove = (event: ReactTouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch) {
      event.preventDefault();
      updateSpawnFromClientX(touch.clientX);
    }
  };

  const handleTouchEnd = () => {
    dropCurrentPiece();
  };

  const tryMerge = (bodyA: Body, bodyB: Body) => {
    if (!engineRef.current || bodyA.isStatic || bodyB.isStatic) {
      return;
    }

    const metaA = metaByBodyIdRef.current.get(bodyA.id);
    const metaB = metaByBodyIdRef.current.get(bodyB.id);
    if (!metaA || !metaB || metaA.tier !== metaB.tier) {
      return;
    }

    if (recentlyMergedRef.current.has(bodyA.id) || recentlyMergedRef.current.has(bodyB.id)) {
      return;
    }

    const now = performance.now();
    if (now - metaA.bornAt < PHYSICS_MERGE_MIN_AGE_MS || now - metaB.bornAt < PHYSICS_MERGE_MIN_AGE_MS) {
      return;
    }

    const radiusA = radiusForTier(metaA.tier);
    const radiusB = radiusForTier(metaB.tier);
    const centerDistance = Math.hypot(
      bodyA.position.x - bodyB.position.x,
      bodyA.position.y - bodyB.position.y,
    );

    const combinedRadius = radiusA + radiusB;
    const mergeOverlapThreshold = Math.max(1.02, PHYSICS_MERGE_OVERLAP_RATIO + 0.16);
    const overlapRatio = combinedRadius > 0 ? centerDistance / combinedRadius : 1;
    if (centerDistance > combinedRadius * mergeOverlapThreshold) {
      setMergeDebug({
        allowedSpeed: tuningRef.current.mergeSpeed,
        overlapRatio,
        reason: "거리 부족",
        relativeSpeed: 0,
        timestamp: performance.now(),
      });
      return;
    }

    const relativeSpeed = Math.hypot(bodyA.velocity.x - bodyB.velocity.x, bodyA.velocity.y - bodyB.velocity.y);
    const allowedMergeSpeed = tuningRef.current.mergeSpeed * 3.25;
    if (relativeSpeed > allowedMergeSpeed) {
      setMergeDebug({
        allowedSpeed: allowedMergeSpeed,
        overlapRatio,
        reason: "속도 초과",
        relativeSpeed,
        timestamp: performance.now(),
      });
      return;
    }

    recentlyMergedRef.current.add(bodyA.id);
    recentlyMergedRef.current.add(bodyB.id);

    const mergeTier = Math.min(metaA.tier + 1, PIECE_DEFS.length - 1);
    const mergeRadius = radiusForTier(mergeTier);
    const mergeX = (bodyA.position.x + bodyB.position.x) / 2;
    const mergeY = (bodyA.position.y + bodyB.position.y) / 2;

    World.remove(engineRef.current.world, [bodyA, bodyB]);
    metaByBodyIdRef.current.delete(bodyA.id);
    metaByBodyIdRef.current.delete(bodyB.id);

    const mergedBody = Bodies.circle(mergeX, mergeY - 4, mergeRadius, {
      friction: tuningRef.current.friction,
      frictionStatic: PHYSICS_FRICTION_STATIC,
      frictionAir: PHYSICS_AIR_FRICTION,
      restitution: tuningRef.current.bounce,
    });
    Body.setVelocity(mergedBody, {
      x: (bodyA.velocity.x + bodyB.velocity.x) * 0.35,
      y: -1.25,
    });

    World.add(engineRef.current.world, mergedBody);
    const id = `p-${idCounterRef.current}`;
    idCounterRef.current += 1;
    const meta = { id, tier: mergeTier, bornAt: performance.now() };
    metaByBodyIdRef.current.set(mergedBody.id, meta);
    (mergedBody.plugin as { pieceMeta?: PieceMeta }).pieceMeta = meta;

    setScore((value) => value + (mergeTier + 1) * 24);
    setMergeDebug({
      allowedSpeed: allowedMergeSpeed,
      overlapRatio,
      reason: "합체 성공",
      relativeSpeed,
      timestamp: performance.now(),
    });

    window.setTimeout(() => {
      recentlyMergedRef.current.delete(bodyA.id);
      recentlyMergedRef.current.delete(bodyB.id);
    }, 180);
  };

  const isDropCooling = dropCooldownUntil > performance.now();

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)]">
      <div className="game-card min-w-0 rounded-[1.5rem] border border-black/8 p-3 sm:p-4">
        <div className="seoul-storefront-shell mt-2">
          <div className="seoul-sign-row" aria-hidden="true">
            <span className="seoul-sign-chip seoul-sign-chip-mint">물리실험</span>
            <span className="seoul-sign-chip seoul-sign-chip-coral">낙하모드</span>
            <span className="seoul-sign-chip seoul-sign-chip-sky">수이카 베타</span>
          </div>
          <div className="seoul-storefront board-surface w-full overflow-hidden rounded-[1.35rem] border border-[rgba(198,139,89,0.4)] p-3">
            <div className="board-grid-shell">
              <div
                ref={boardRef}
                className="relative mx-auto w-full max-w-[748px] touch-none select-none"
                onClick={handleBoardClick}
                onMouseLeave={handleBoardMouseLeave}
                onMouseMove={handleBoardMouseMove}
                onTouchEnd={handleTouchEnd}
                onTouchMove={handleTouchMove}
                onTouchStart={handleTouchStart}
                style={{ aspectRatio: `${PHYSICS_WIDTH}/${PHYSICS_HEIGHT}` }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 border-t-2 border-dashed border-[rgba(183,106,106,0.55)]"
                  style={{ top: `${(PHYSICS_FAIL_LINE_Y / PHYSICS_HEIGHT) * 100}%` }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 right-0 h-[8%] bg-[linear-gradient(180deg,rgba(130,96,70,0.08)_0%,rgba(130,96,70,0.28)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 z-20 -translate-x-1/2"
                  style={{ left: `${(spawnX / PHYSICS_WIDTH) * 100}%` }}
                >
                  <div
                    className="h-[18px] w-[2px] rounded-full"
                    style={{ background: isDropCooling ? "rgba(34,34,34,0.08)" : "rgba(34,34,34,0.16)" }}
                  />
                  <SnackIcon
                    alt={PIECE_DEFS[currentPiece].name}
                    className={`mt-1 h-[58px] w-[58px] drop-shadow-[0_10px_16px_rgba(0,0,0,0.2)] ${
                      isDropCooling ? "opacity-70" : "opacity-100"
                    }`}
                    src={PIECE_DEFS[currentPiece].iconSrc}
                  />
                </div>

                {pieces.map((piece) => {
                  const radius = radiusForTier(piece.tier);
                  const size = (radius * 2 * 100) / PHYSICS_WIDTH;
                  return (
                    <div
                      key={piece.id}
                      aria-hidden="true"
                      className={`pointer-events-none absolute ${piece.settled ? "physics-settled-piece" : ""}`}
                      style={{
                        left: `${(piece.x / PHYSICS_WIDTH) * 100}%`,
                        top: `${(piece.y / PHYSICS_HEIGHT) * 100}%`,
                        width: `${size}%`,
                        transform: `translate(-50%, -50%) rotate(${piece.angle}rad)`,
                      }}
                    >
                      <SnackIcon
                        alt={PIECE_DEFS[piece.tier].name}
                        className="h-full w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.18)]"
                        src={PIECE_DEFS[piece.tier].iconSrc}
                      />
                    </div>
                  );
                })}

                {isGameOver ? (
                  <div className="absolute inset-0 z-30 grid place-items-center bg-[rgba(18,14,12,0.38)]">
                    <div className="korean-card rounded-[1rem] bg-[#fff4e8] px-5 py-3 text-center">
                      <p className="text-sm font-semibold text-[#5a3e36]">베타 라운드 종료</p>
                      <p className="mt-1 text-xl font-semibold text-[#2b221d]">점수 {formatScore(score)}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside className="game-card korean-ui-panel min-w-0 flex flex-col gap-4 rounded-[1.5rem] border border-black/8 p-4">
        <div className="korean-card rounded-[1rem] border border-black/8 bg-[var(--panel-strong)] p-3">
          <p className="text-[12px] font-semibold tracking-[0.03em] text-[var(--ink-soft)]">물리 베타</p>
          <p className="mt-2 text-[14px] text-[var(--ink-soft)]">
            충돌과 구르기를 이용해 더 큰 간식을 만들어 보세요.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <StatBadge label="점수" value={formatScore(score)} />
          <StatBadge label="최고" value={formatScore(bestScore)} />
          <StatBadge label="턴수" value={`${turn}`} />
          <StatBadge label="상태" value={isGameOver ? "종료" : "진행"} />
        </div>

        <div className="korean-card rounded-[1rem] border border-black/8 bg-[var(--panel-strong)] p-3">
          <p className="text-[12px] font-semibold tracking-[0.03em] text-[var(--ink-soft)]">다음 간식</p>
          <div className="mt-2 flex items-center gap-2">
            {queuePreview.map((piece, index) => (
              <div
                key={`${piece.id}-${index}`}
                className="flex h-[52px] w-[52px] items-center justify-center rounded-[0.8rem] border border-black/8 bg-[rgba(34,34,34,0.03)]"
              >
                <SnackIcon
                  alt={piece.name}
                  className="h-[42px] w-[42px] drop-shadow-[0_6px_10px_rgba(0,0,0,0.14)]"
                  src={piece.iconSrc}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="korean-card rounded-[1rem] border border-black/8 bg-[var(--panel-strong)] p-3">
          <p className="text-[12px] font-semibold tracking-[0.03em] text-[var(--ink-soft)]">물리 튜닝</p>
          <div className="mt-2 grid gap-2.5">
            <TuneRow
              label="중력"
              max={1.08}
              min={0.82}
              onChange={(value) => setTuning((prev) => ({ ...prev, gravity: value }))}
              step={0.01}
              value={tuning.gravity}
            />
            <TuneRow
              label="탄성"
              max={0.18}
              min={0.01}
              onChange={(value) => setTuning((prev) => ({ ...prev, bounce: value }))}
              step={0.01}
              value={tuning.bounce}
            />
            <TuneRow
              label="마찰"
              max={0.16}
              min={0.02}
              onChange={(value) => setTuning((prev) => ({ ...prev, friction: value }))}
              step={0.01}
              value={tuning.friction}
            />
            <TuneRow
              label="합체 속도"
              max={2.35}
              min={1.15}
              onChange={(value) => setTuning((prev) => ({ ...prev, mergeSpeed: value }))}
              step={0.05}
              value={tuning.mergeSpeed}
            />
            <TuneRow
              label="드롭 간격(ms)"
              max={420}
              min={120}
              onChange={(value) => setTuning((prev) => ({ ...prev, dropCooldownMs: value }))}
              step={10}
              value={tuning.dropCooldownMs}
            />
          </div>
        </div>

        <div className="korean-card rounded-[1rem] border border-black/8 bg-[var(--panel-strong)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-semibold tracking-[0.03em] text-[var(--ink-soft)]">합체 디버그</p>
            <span className="text-[10px] font-semibold text-[var(--ink-soft)]">
              {mergeDebug ? `${Math.max(0, (performance.now() - mergeDebug.timestamp) / 1000).toFixed(1)}s 전` : "기록 없음"}
            </span>
          </div>
          {mergeDebug ? (
            <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-[var(--ink)]">
              <span className="text-[var(--ink-soft)]">상태</span>
              <span className="font-semibold">{mergeDebug.reason}</span>
              <span className="text-[var(--ink-soft)]">상대 속도</span>
              <span>{mergeDebug.relativeSpeed.toFixed(2)}</span>
              <span className="text-[var(--ink-soft)]">허용 속도</span>
              <span>{mergeDebug.allowedSpeed.toFixed(2)}</span>
              <span className="text-[var(--ink-soft)]">겹침 비율</span>
              <span>{mergeDebug.overlapRatio.toFixed(2)}</span>
            </div>
          ) : (
            <p className="mt-2 text-[11px] text-[var(--ink-soft)]">같은 티어가 닿으면 최근 판정값이 표시됩니다.</p>
          )}
        </div>

        <button
          className="korean-action-button korean-action-primary rounded-[10px] px-4 py-2.5 text-sm font-semibold transition-colors"
          onClick={handleRestart}
          type="button"
        >
          베타 새 판 시작
        </button>

        <button
          className="korean-action-button korean-action-secondary rounded-[10px] px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55"
          disabled={isGameOver || microwaveUsed}
          onClick={handleMicrowave}
          type="button"
        >
          {microwaveUsed ? "전자레인지 사용 완료" : "전자레인지 찬스"}
        </button>
      </aside>
    </section>
  );
}

function TuneRow({
  label,
  max,
  min,
  onChange,
  step,
  value,
}: {
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  step: number;
  value: number;
}) {
  const display = Number.isInteger(step) ? `${Math.round(value)}` : value.toFixed(2);
  return (
    <label className="grid gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-[0.03em] text-[var(--ink-soft)]">{label}</span>
        <span className="text-[11px] font-semibold text-[var(--ink)]">{display}</span>
      </div>
      <input
        className="h-1.5 w-full cursor-pointer accent-[var(--accent-coral)]"
        max={max}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
        step={step}
        type="range"
        value={value}
      />
    </label>
  );
}

function StatBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="korean-card rounded-[0.85rem] border border-black/8 bg-[var(--panel-strong)] px-2.5 py-2">
      <p className="text-[11px] font-semibold tracking-[0.03em] text-[var(--ink-soft)]">{label}</p>
      <p className="mt-1.5 text-[18px] font-semibold tracking-[-0.03em] text-[var(--ink)]">{value}</p>
    </div>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function collectPieceViews(world: Composite): PieceView[] {
  const dynamicBodies = Composite.allBodies(world).filter((body) => !body.isStatic);
  const views: PieceView[] = [];
  for (const body of dynamicBodies) {
    const meta = body.plugin?.pieceMeta as PieceMeta | undefined;
    if (!meta) {
      continue;
    }

    views.push({
      id: meta.id,
      tier: meta.tier,
      x: body.position.x,
      y: body.position.y,
      angle: body.angle,
      settled:
        Math.hypot(body.velocity.x, body.velocity.y) < PHYSICS_SETTLED_SPEED_THRESHOLD &&
        Math.abs(body.angularVelocity) < PHYSICS_SETTLED_ANGULAR_THRESHOLD,
    });
  }

  return views;
}

function hasCrossedFailLine(pieces: PieceView[]) {
  return pieces.some((piece) => {
    const radius = radiusForTier(piece.tier);
    return piece.y - radius < PHYSICS_FAIL_LINE_Y;
  });
}
