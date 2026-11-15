import { afterEach, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  CATAPULT_ARM_COCKED,
  CATAPULT_ARM_REST,
  CATAPULT_ARM_THROWN,
  aimCatapult,
  playCatapultThrow,
} from '../src/world/catapultThrow';
import { makeCatapultTower } from '../src/world/models';
import { Tweens } from '../src/world/Tween';

afterEach(() => {
  Tweens.killAll();
});

describe('投石臂', () => {
  it('石头装在臂端，休息时臂向后靠', () => {
    const tower = makeCatapultTower(1);
    const arm = tower.getObjectByName('catapult-arm');
    const stone = tower.getObjectByName('catapult-stone');
    expect(arm).toBeTruthy();
    expect(stone?.parent).toBe(arm);
    expect(arm?.rotation.z).toBeCloseTo(CATAPULT_ARM_REST);
  });

  it('先向后拉满再向前甩，石头甩到尽头才离开', () => {
    const tower = makeCatapultTower(1);
    const arm = tower.getObjectByName('catapult-arm')!;
    const stone = tower.getObjectByName('catapult-stone')!;
    let released = 0;
    playCatapultThrow(arm, stone, () => {
      released += 1;
    });

    Tweens.update(200);
    expect(arm.rotation.z).toBeCloseTo(CATAPULT_ARM_COCKED, 2);
    expect(stone.visible).toBe(true);
    expect(released).toBe(0);

    Tweens.update(150);
    expect(arm.rotation.z).toBeCloseTo(CATAPULT_ARM_THROWN, 2);
    expect(stone.visible).toBe(false);
    expect(released).toBe(1);

    Tweens.update(90);
    Tweens.update(420);
    expect(stone.visible).toBe(true);
    expect(arm.rotation.z).toBeCloseTo(CATAPULT_ARM_REST, 2);
  });

  it('甩出方向转向目标', () => {
    const tower = makeCatapultTower(1);
    tower.position.set(10, 0, 20);
    const arm = tower.getObjectByName('catapult-arm')!;
    const stone = tower.getObjectByName('catapult-stone')!;
    arm.rotation.z = CATAPULT_ARM_THROWN;
    aimCatapult(tower, 15, 20);
    tower.updateWorldMatrix(true, true);
    const at = new THREE.Vector3();
    stone.getWorldPosition(at);
    expect(at.x).toBeGreaterThan(tower.position.x + 0.3);
    expect(Math.abs(at.z - tower.position.z)).toBeLessThan(0.4);
  });
});
