import { describe, expect, it } from 'vitest';
import { KnightCamp } from '../src/combat/KnightCamp';
import { Enemy } from '../src/combat/Enemy';
import { Path } from '../src/combat/Path';
import { ARCHER_TOWER, CATAPULT_TOWER, KNIGHT_CAMP, towerSellRefund } from '../src/data/towers';
import { ENEMY_DEFS } from '../src/data/waves';
import { GoldWallet } from '../src/economy/GoldWallet';

describe('出售防御塔退回金币', () => {
  it('没升级的塔退回建造价', () => {
    expect(towerSellRefund('archer', 0)).toBe(ARCHER_TOWER.price);
    expect(towerSellRefund('catapult', 0)).toBe(CATAPULT_TOWER.price);
    expect(towerSellRefund('knight', 0)).toBe(KNIGHT_CAMP.price);
  });

  it('升级过的塔把已付的升级费一并退回', () => {
    const once = ARCHER_TOWER.price + (ARCHER_TOWER.levels[0].upgradeCost ?? 0);
    const twice =
      once + (ARCHER_TOWER.levels[1].upgradeCost ?? 0);
    expect(towerSellRefund('archer', 1)).toBe(once);
    expect(towerSellRefund('archer', 2)).toBe(twice);
    expect(towerSellRefund('mage', 2)).toBe(120 + 80 + 120);
  });

  it('退回的金币可以再买回同级的塔', () => {
    const wallet = new GoldWallet(120);
    expect(wallet.spend(ARCHER_TOWER.price)).toBe(true);
    wallet.earn(towerSellRefund('archer', 0));
    expect(wallet.balance).toBe(120);
    expect(wallet.canAfford(ARCHER_TOWER.price)).toBe(true);
  });

  it('卖掉兵营前放开被拦住的敌人', () => {
    const camp = new KnightCamp(0, 0, 40, 0);
    const path = new Path([
      { x: 40, z: 0 },
      { x: 80, z: 0 },
    ]);
    const enemy = new Enemy(ENEMY_DEFS.goblin, path, 'goal');
    enemy.x = camp.fighters[0].x;
    enemy.z = camp.fighters[0].y;
    camp.updateCamp(16, [enemy]);
    expect(enemy.blockedBy).toBe(camp.fighters[0]);
    camp.releaseBlock();
    expect(enemy.blockedBy).toBeNull();
    expect(camp.fighters[0].target).toBeNull();
  });
});
