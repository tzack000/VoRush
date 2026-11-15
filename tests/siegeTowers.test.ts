import { describe, expect, it } from 'vitest';
import { CatapultTower, enemiesInRadius } from '../src/combat/CatapultTower';
import { Enemy } from '../src/combat/Enemy';
import { MageTower } from '../src/combat/MageTower';
import { Path } from '../src/combat/Path';
import { ECONOMY } from '../src/data/economy';
import { ARCHER_TOWER, CATAPULT_TOWER, MAGE_TOWER, TOWER_DEFS } from '../src/data/towers';
import { ENEMY_DEFS } from '../src/data/waves';

function enemyAt(id: 'goblin' | 'captain', x: number, z: number, dist = 0): Enemy {
  const path = new Path([
    { x, z },
    { x: x + 400, z },
  ]);
  const enemy = new Enemy(ENEMY_DEFS[id], path, 'goal');
  enemy.x = x;
  enemy.z = z;
  enemy.dist = dist;
  return enemy;
}

describe('投石塔与法师塔', () => {
  it('两种新塔都比同级弓箭塔射得慢，法师单发更高', () => {
    for (let i = 0; i < 3; i++) {
      expect(CATAPULT_TOWER.levels[i].fireIntervalMs).toBeGreaterThan(
        ARCHER_TOWER.levels[i].fireIntervalMs,
      );
      expect(MAGE_TOWER.levels[i].fireIntervalMs).toBeGreaterThan(
        ARCHER_TOWER.levels[i].fireIntervalMs,
      );
      expect(MAGE_TOWER.levels[i].damage).toBeGreaterThan(ARCHER_TOWER.levels[i].damage);
    }
  });

  it('初始金币买得起任意一座基础塔', () => {
    for (const def of TOWER_DEFS) {
      expect(def.price).toBeLessThanOrEqual(ECONOMY.startingGold);
      expect(def.levels).toHaveLength(3);
    }
  });

  it('投石落点溅射打中半径内的每一只，打不中外面的', () => {
    const primary = enemyAt('goblin', 100, 200);
    const near = enemyAt('goblin', 150, 200);
    const far = enemyAt('goblin', 100, 400);
    const catapult = new CatapultTower(100, 200);
    const shot = catapult.updateTower(16, [primary, near, far]);
    expect(shot?.target).toBe(primary);
    expect(shot?.splashRadius).toBe(CATAPULT_TOWER.levels[0].splashRadius);
    const hit = enemiesInRadius(
      [primary, near, far],
      primary.x,
      primary.z,
      shot!.splashRadius,
    );
    expect(hit).toEqual([primary, near]);
    for (const enemy of hit) enemy.takeDamage(shot!.damage, 'physical');
    expect(primary.hp).toBe(ENEMY_DEFS.goblin.hp - shot!.damage);
    expect(near.hp).toBe(ENEMY_DEFS.goblin.hp - shot!.damage);
    expect(far.hp).toBe(ENEMY_DEFS.goblin.hp);
  });

  it('投石打出一发后要等完整间隔', () => {
    const catapult = new CatapultTower(0, 0);
    const foe = enemyAt('goblin', 10, 0);
    expect(catapult.updateTower(16, [foe])).not.toBeNull();
    expect(catapult.updateTower(CATAPULT_TOWER.levels[0].fireIntervalMs - 1, [foe])).toBeNull();
    expect(catapult.updateTower(1, [foe])).not.toBeNull();
  });

  it('同样的数字，魔法打高甲队长比物理疼，无甲哥布林两种一样', () => {
    const raw = 20;
    const armored = enemyAt('captain', 0, 0);
    const armoredMagic = enemyAt('captain', 0, 0);
    armored.takeDamage(raw, 'physical');
    armoredMagic.takeDamage(raw, 'magic');
    expect(ENEMY_DEFS.captain.armor).toBeGreaterThan(ENEMY_DEFS.goblin.armor);
    expect(armored.hp).toBe(ENEMY_DEFS.captain.hp - raw * (1 - ENEMY_DEFS.captain.armor));
    expect(armoredMagic.hp).toBe(ENEMY_DEFS.captain.hp - raw);
    expect(armoredMagic.hp).toBeLessThan(armored.hp);

    const plain = enemyAt('goblin', 0, 0);
    plain.takeDamage(raw, 'physical');
    expect(plain.hp).toBe(ENEMY_DEFS.goblin.hp - raw);
  });

  it('法师只打一只，而且单发就是自己的伤害', () => {
    const farFromGoal = enemyAt('captain', 40, 0, 0);
    const closeToGoal = enemyAt('goblin', 80, 0, 300);
    const mage = new MageTower(0, 0);
    const shot = mage.updateTower(16, [farFromGoal, closeToGoal]);
    expect(shot?.target).toBe(closeToGoal);
    expect(shot?.damage).toBe(MAGE_TOWER.levels[0].damage);
    shot!.target.takeDamage(shot!.damage, 'magic');
    expect(closeToGoal.hp).toBe(ENEMY_DEFS.goblin.hp - shot!.damage);
    expect(farFromGoal.hp).toBe(ENEMY_DEFS.captain.hp);
  });
});
