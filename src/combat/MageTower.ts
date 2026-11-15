import { MAGE_TOWER } from '../data/towers';
import type { Enemy } from './Enemy';

/**
 * 法师塔（纯逻辑）：攻击比弓箭塔慢，单发伤害更高。
 * 伤害种类为魔法，不受护甲减免。索敌与弓箭塔相同。
 */
export class MageTower {
  readonly kind = 'mage' as const;
  level = 0;
  private cooldown = 0;

  constructor(
    readonly x: number,
    readonly y: number,
  ) {}

  get stats() {
    return MAGE_TOWER.levels[this.level];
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

  updateTower(dtMs: number, enemies: Enemy[]): { target: Enemy; damage: number } | null {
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
    return { target: best, damage: this.stats.damage };
  }
}
