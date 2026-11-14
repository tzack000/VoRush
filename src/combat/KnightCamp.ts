import {
  KNIGHT_CAMP,
  KNIGHT_ATTACK_INTERVAL_MS,
  KNIGHT_ENGAGE_RADIUS,
  KNIGHT_REGEN_RATIO_PER_SEC,
  KNIGHT_SLOT_OFFSET,
  KNIGHT_SQUAD_SIZE,
} from '../data/towers';
import type { Blocker, Enemy } from './Enemy';

/** 骑士（纯逻辑）：站位拦截、交战、脱离战斗后回血、撤退与复活。 */
export class KnightFighter implements Blocker {
  hp: number;
  alive = true;
  target: Enemy | null = null;
  private attackCd = 0;

  constructor(
    readonly x: number,
    readonly y: number,
    private readonly maxHpProvider: () => number,
  ) {
    this.hp = maxHpProvider();
  }

  get maxHp(): number {
    return this.maxHpProvider();
  }

  takeDamage(amount: number): void {
    if (!this.alive) return;
    this.hp -= amount;
    if (this.hp <= 0) {
      this.alive = false;
      if (this.target) {
        this.target.blockedBy = null;
        this.target = null;
      }
    }
  }

  /** 补到当前等级的满血（升级或复活时调用） */
  revive(): void {
    this.hp = this.maxHpProvider();
    this.alive = true;
  }

  updateKnight(dtMs: number, enemies: Enemy[], damage: number): void {
    if (!this.alive) return;

    if (this.target && (!this.target.active || this.target.hp <= 0)) {
      this.target.blockedBy = null;
      this.target = null;
    }
    if (!this.target) {
      this.target =
        enemies.find(
          (e) =>
            e.active &&
            e.hp > 0 &&
            !e.blockedBy &&
            Math.hypot(this.x - e.x, this.y - e.z) <= KNIGHT_ENGAGE_RADIUS,
        ) ?? null;
      if (this.target) this.target.blockedBy = this;
    }
    if (!this.target) {
      const max = this.maxHpProvider();
      if (this.hp < max) {
        this.hp = Math.min(max, this.hp + max * KNIGHT_REGEN_RATIO_PER_SEC * (dtMs / 1000));
      }
      return;
    }

    this.attackCd -= dtMs;
    if (this.attackCd <= 0) {
      this.attackCd = KNIGHT_ATTACK_INTERVAL_MS;
      this.target.takeDamage(damage);
    }
  }
}

/**
 * 骑士营地（纯逻辑）：派出两名骑士在集结点两侧拦截；
 * 骑士被击败后各自撤退，respawnMs 后返回。脱离战斗时缓慢回血。
 */
export class KnightCamp {
  readonly kind = 'knight' as const;
  level = 0;
  readonly fighters: KnightFighter[];
  private respawnTimers: number[];

  constructor(
    readonly x: number,
    readonly y: number,
    rallyX: number,
    rallyY: number,
  ) {
    this.fighters = Array.from({ length: KNIGHT_SQUAD_SIZE }, (_, i) => {
      const sign = i === 0 ? -1 : 1;
      return new KnightFighter(
        rallyX + sign * KNIGHT_SLOT_OFFSET,
        rallyY,
        () => this.stats.knightHp,
      );
    });
    this.respawnTimers = this.fighters.map(() => 0);
  }

  get stats() {
    return KNIGHT_CAMP.levels[this.level];
  }

  get canUpgrade(): boolean {
    return this.stats.upgradeCost !== null;
  }

  get upgradeCost(): number | null {
    return this.stats.upgradeCost;
  }

  upgrade(): void {
    if (!this.canUpgrade) return;
    this.level += 1;
    for (const fighter of this.fighters) {
      if (fighter.alive) fighter.revive();
    }
  }

  updateCamp(dtMs: number, enemies: Enemy[]): void {
    this.fighters.forEach((fighter, i) => {
      if (!fighter.alive) {
        if (this.respawnTimers[i] <= 0) this.respawnTimers[i] = this.stats.respawnMs;
        this.respawnTimers[i] -= dtMs;
        if (this.respawnTimers[i] <= 0) fighter.revive();
        return;
      }
      fighter.updateKnight(dtMs, enemies, this.stats.knightDamage);
    });
  }
}
