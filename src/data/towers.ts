/** 防御塔数值（初始参考值，待试玩校准）。三级线性升级，不做分支。 */
export interface ArcherLevel {
  damage: number;
  range: number;
  fireIntervalMs: number;
  /** 升到下一级费用；最高级为 null */
  upgradeCost: number | null;
}

export interface KnightLevel {
  knightHp: number;
  knightDamage: number;
  /** 骑士被击败后返回时间 */
  respawnMs: number;
  upgradeCost: number | null;
  /** 驻扎点可移动的范围（逻辑像素，以营地为圆心） */
  rallyRange: number;
}

/** 投石塔：攻得慢，落点周围一起受伤 */
export interface CatapultLevel {
  damage: number;
  range: number;
  fireIntervalMs: number;
  /** 落点溅射半径（逻辑像素） */
  splashRadius: number;
  upgradeCost: number | null;
}

/** 法师塔：攻得慢，单发高伤，魔法伤害不受护甲减免 */
export interface MageLevel {
  damage: number;
  range: number;
  fireIntervalMs: number;
  upgradeCost: number | null;
}

export interface TowerDefBase {
  id: 'archer' | 'catapult' | 'mage' | 'knight';
  name: string;
  price: number;
  /** 儿童提示语 */
  hint: string;
  emoji: string;
}

export const ARCHER_TOWER: TowerDefBase & { levels: ArcherLevel[] } = {
  id: 'archer',
  name: '弓箭塔',
  price: 100,
  hint: '打得快',
  emoji: '🏹',
  levels: [
    { damage: 10, range: 150, fireIntervalMs: 600, upgradeCost: 80 },
    { damage: 16, range: 170, fireIntervalMs: 500, upgradeCost: 120 },
    { damage: 24, range: 190, fireIntervalMs: 400, upgradeCost: null },
  ],
};

export const CATAPULT_TOWER: TowerDefBase & { levels: CatapultLevel[] } = {
  id: 'catapult',
  name: '投石塔',
  price: 120,
  hint: '砸一片',
  emoji: '🪨',
  levels: [
    { damage: 16, range: 160, fireIntervalMs: 1600, splashRadius: 80, upgradeCost: 80 },
    { damage: 26, range: 180, fireIntervalMs: 1400, splashRadius: 90, upgradeCost: 120 },
    { damage: 40, range: 200, fireIntervalMs: 1200, splashRadius: 100, upgradeCost: null },
  ],
};

export const MAGE_TOWER: TowerDefBase & { levels: MageLevel[] } = {
  id: 'mage',
  name: '法师塔',
  price: 120,
  hint: '破盔甲',
  emoji: '🔮',
  levels: [
    { damage: 34, range: 150, fireIntervalMs: 1800, upgradeCost: 80 },
    { damage: 52, range: 170, fireIntervalMs: 1600, upgradeCost: 120 },
    { damage: 76, range: 190, fireIntervalMs: 1400, upgradeCost: null },
  ],
};

export const KNIGHT_CAMP: TowerDefBase & { levels: KnightLevel[] } = {
  id: 'knight',
  name: '骑士营地',
  price: 100,
  hint: '拦住怪物',
  emoji: '🛡️',
  levels: [
    { knightHp: 60, knightDamage: 8, respawnMs: 8000, upgradeCost: 80, rallyRange: 200 },
    { knightHp: 90, knightDamage: 12, respawnMs: 7000, upgradeCost: 120, rallyRange: 230 },
    { knightHp: 130, knightDamage: 18, respawnMs: 6000, upgradeCost: null, rallyRange: 260 },
  ],
};

export const TOWER_DEFS = [ARCHER_TOWER, CATAPULT_TOWER, MAGE_TOWER, KNIGHT_CAMP];

/** 卖掉这座塔时退回的金币：建造价加上已经付过的升级费，不多退。 */
export function towerSellRefund(id: TowerDefBase['id'], level: number): number {
  const def = TOWER_DEFS.find((item) => item.id === id);
  if (!def) return 0;
  let spent = def.price;
  for (let i = 0; i < level && i < def.levels.length; i++) {
    const cost = def.levels[i].upgradeCost;
    if (typeof cost === 'number') spent += cost;
  }
  return spent;
}

/** 骑士拦截半径（像素） */
export const KNIGHT_ENGAGE_RADIUS = 70;
/** 骑士攻击间隔（毫秒） */
export const KNIGHT_ATTACK_INTERVAL_MS = 800;
/** 一座兵营同时在场的士兵数 */
export const KNIGHT_SQUAD_SIZE = 2;
/** 两名士兵相对集结点的左右错开（像素），避免模型叠在一起 */
export const KNIGHT_SLOT_OFFSET = 36;
/** 脱离战斗后每秒回复的最大生命比例 */
export const KNIGHT_REGEN_RATIO_PER_SEC = 0.08;
