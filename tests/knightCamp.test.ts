import { describe, expect, it } from 'vitest';
import { KnightCamp } from '../src/combat/KnightCamp';
import { Enemy } from '../src/combat/Enemy';
import { Path } from '../src/combat/Path';
import { ENEMY_DEFS } from '../src/data/waves';
import { KNIGHT_CAMP, KNIGHT_SLOT_OFFSET, KNIGHT_SQUAD_SIZE } from '../src/data/towers';

function enemyAt(x: number, z: number): Enemy {
  const path = new Path([
    { x, z },
    { x: x + 10, z },
  ]);
  const enemy = new Enemy(ENEMY_DEFS.goblin, path, 'goal');
  enemy.x = x;
  enemy.z = z;
  return enemy;
}

describe('骑士营地双兵', () => {
  it('建成时派出两名满血士兵，分站集结点两侧', () => {
    const camp = new KnightCamp(0, 0, 100, 200);
    expect(camp.fighters).toHaveLength(KNIGHT_SQUAD_SIZE);
    expect(camp.fighters[0].x).toBe(100 - KNIGHT_SLOT_OFFSET);
    expect(camp.fighters[1].x).toBe(100 + KNIGHT_SLOT_OFFSET);
    expect(camp.fighters.every((f) => f.alive && f.hp === KNIGHT_CAMP.levels[0].knightHp)).toBe(true);
  });

  it('两名士兵各自拦住范围内不同的敌人', () => {
    const camp = new KnightCamp(0, 0, 100, 200);
    const left = enemyAt(100 - KNIGHT_SLOT_OFFSET, 200);
    const right = enemyAt(100 + KNIGHT_SLOT_OFFSET, 200);
    camp.updateCamp(16, [left, right]);
    const blockers = new Set([left.blockedBy, right.blockedBy]);
    expect(blockers.size).toBe(2);
    expect(blockers.has(camp.fighters[0])).toBe(true);
    expect(blockers.has(camp.fighters[1])).toBe(true);
  });

  it('脱离战斗后缓慢回血，交战中不回血', () => {
    const camp = new KnightCamp(0, 0, 100, 200);
    const fighter = camp.fighters[0];
    fighter.hp = 20;
    camp.updateCamp(1000, []);
    expect(fighter.hp).toBeCloseTo(20 + KNIGHT_CAMP.levels[0].knightHp * 0.08, 5);

    const foe = enemyAt(fighter.x, fighter.y);
    const before = fighter.hp;
    camp.updateCamp(1000, [foe]);
    expect(fighter.target).toBe(foe);
    expect(fighter.hp).toBe(before);
  });

  it('升级后在场士兵立刻变为新等级满血', () => {
    const camp = new KnightCamp(0, 0, 100, 200);
    camp.fighters[0].hp = 12;
    camp.fighters[1].hp = 30;
    camp.upgrade();
    const max = KNIGHT_CAMP.levels[1].knightHp;
    expect(camp.level).toBe(1);
    expect(camp.fighters[0].hp).toBe(max);
    expect(camp.fighters[1].hp).toBe(max);
  });

  it('倒下的士兵不因升级立刻复活，回来时是新等级满血', () => {
    const camp = new KnightCamp(0, 0, 100, 200);
    camp.fighters[1].takeDamage(999);
    expect(camp.fighters[1].alive).toBe(false);
    camp.upgrade();
    expect(camp.fighters[1].alive).toBe(false);
    camp.updateCamp(KNIGHT_CAMP.levels[1].respawnMs, []);
    expect(camp.fighters[1].alive).toBe(true);
    expect(camp.fighters[1].hp).toBe(KNIGHT_CAMP.levels[1].knightHp);
  });
});
