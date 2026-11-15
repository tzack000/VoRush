import * as THREE from 'three';
import { Ease, Tweens } from './Tween';

/** 臂上装着石头、向后靠的休息角（弧度，绕局部 Z） */
export const CATAPULT_ARM_REST = -0.7;
/** 发射前再向后拉满 */
export const CATAPULT_ARM_COCKED = -1.25;
/** 向前甩出的角度。这个角度下石头在臂的局部 -X 一侧 */
export const CATAPULT_ARM_THROWN = 1.05;

/**
 * 把车身转向目标。甩出方向是臂的局部 -X，所以让 -X 指向目标。
 */
export function aimCatapult(group: THREE.Object3D, targetX: number, targetZ: number): void {
  const dx = targetX - group.position.x;
  const dz = targetZ - group.position.z;
  if (dx * dx + dz * dz < 1e-4) return;
  group.rotation.y = Math.atan2(dz, -dx);
}

/**
 * 拉满、甩出、再慢慢回到休息角。石头在甩到尽头时才离开臂端。
 * onRelease 收到石头离臂那一刻的世界坐标。
 */
export function playCatapultThrow(
  arm: THREE.Object3D,
  stone: THREE.Object3D | null,
  onRelease: (origin: THREE.Vector3) => void,
): void {
  Tweens.add({
    duration: 200,
    ease: Ease.outQuad,
    onUpdate: (t) => {
      arm.rotation.z = CATAPULT_ARM_REST + (CATAPULT_ARM_COCKED - CATAPULT_ARM_REST) * t;
    },
    onComplete: () => {
      Tweens.add({
        duration: 150,
        ease: Ease.inQuad,
        onUpdate: (t) => {
          arm.rotation.z = CATAPULT_ARM_COCKED + (CATAPULT_ARM_THROWN - CATAPULT_ARM_COCKED) * t;
        },
        onComplete: () => {
          const origin = new THREE.Vector3();
          (stone ?? arm).getWorldPosition(origin);
          if (stone) stone.visible = false;
          onRelease(origin);
          Tweens.add({
            duration: 420,
            delay: 90,
            ease: Ease.outQuad,
            onUpdate: (t) => {
              arm.rotation.z = CATAPULT_ARM_THROWN + (CATAPULT_ARM_REST - CATAPULT_ARM_THROWN) * t;
            },
            onComplete: () => {
              arm.rotation.z = CATAPULT_ARM_REST;
              if (stone) stone.visible = true;
            },
          });
        },
      });
    },
  });
}
