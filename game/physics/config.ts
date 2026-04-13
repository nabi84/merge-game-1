export const PHYSICS_WIDTH = 748;
export const PHYSICS_HEIGHT = 860;
export const PHYSICS_FAIL_LINE_Y = 118;
export const PHYSICS_WALL_THICKNESS = 44;
export const PHYSICS_FLOOR_HEIGHT = 56;
export const PHYSICS_SPAWN_Y = 64;

export const PHYSICS_GRAVITY_Y = 0.82;
export const PHYSICS_RESTITUTION = 0.035;
export const PHYSICS_FRICTION = 0.056;
export const PHYSICS_AIR_FRICTION = 0.021;
export const PHYSICS_FRICTION_STATIC = 0.32;
export const PHYSICS_WALL_DAMPING = 0.74;
export const PHYSICS_FLOOR_DAMPING = 0.86;
export const PHYSICS_SETTLE_ASSIST_MIN_Y = PHYSICS_HEIGHT - 170;
export const PHYSICS_SETTLE_ASSIST_MAX_SPEED = 1.4;
export const PHYSICS_SETTLE_ASSIST_FACTOR = 0.68;
export const PHYSICS_SETTLED_SPEED_THRESHOLD = 0.35;
export const PHYSICS_SETTLED_ANGULAR_THRESHOLD = 0.02;
export const PHYSICS_DROP_COOLDOWN_MS = 220;

export const PHYSICS_FAIL_GRACE_MS = 1450;
export const PHYSICS_MERGE_MIN_AGE_MS = 155;
export const PHYSICS_MERGE_MAX_RELATIVE_SPEED = 1.75;
export const PHYSICS_MERGE_OVERLAP_RATIO = 0.93;

export const PHYSICS_RADIUS_BY_TIER = [30, 34, 38, 42, 46, 50, 54, 58, 62, 66, 70, 74] as const;

export function radiusForTier(tier: number) {
  return PHYSICS_RADIUS_BY_TIER[Math.min(tier, PHYSICS_RADIUS_BY_TIER.length - 1)];
}
