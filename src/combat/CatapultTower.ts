import { CATAPULT_TOWER } from '../data/towers';
import type { Enemy } from './Enemy';

/** 落点半径内仍活着的敌人（含主目标）。半径用逻辑像素。 */
export function enemiesInRadius(
  enemies: readonly Enemy[],
  x: number,
  z: number,
  radius: number,
): Enemy[] {
  return enemies.filter(
    (e) => e.active && e.hp > 0 && Math.hypot(x - e.x, z - e.z) <= radius,
  );
}

/**
 * 投石塔（纯逻辑）：攻击比弓箭塔慢，命中后对落点周围的敌人一起造成物理伤害。
 * 索敌与弓箭塔相同：射程内离哨站最近的一只。
 */
export class CatapultTower {
  readonly kind = 'catapult' as const;
  level = 0;
  private cooldown = 0;

  constructor(
    readonly x: number,
    readonly y: number,
  ) {}

  get stats() {
    return CATAPULT_TOWER.levels[this.level];
  }

  get canUpgrade(): boolean {
    return this.stats.upgradeCost !== null;
  }

  get upgradeCost(): number | null {
    return this.stats.upgradeCost;
  }

  upgrade(): void {
    if (this.canUpgrade) this.level += 1;
  }

  updateTower(
    dtMs: number,
    enemies: Enemy[],
  ): { target: Enemy; damage: number; splashRadius: number } | null {
    this.cooldown -= dtMs;
    if (this.cooldown > 0) return null;

    let best: Enemy | null = null;
    for (const e of enemies) {
      if (!e.active) continue;
      const d = Math.hypot(this.x - e.x, this.y - e.z);
      if (d <= this.stats.range && (!best || e.remaining < best.remaining)) best = e;
    }
    if (!best) return null;

    this.cooldown = this.stats.fireIntervalMs;
    return { target: best, damage: this.stats.damage, splashRadius: this.stats.splashRadius };
  }
}
