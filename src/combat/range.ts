/** 把点限制在圆心为 (originX, originY)、半径为 radius 的圆内。已在圆内则原样返回。 */
export function clampToCircle(
  originX: number,
  originY: number,
  x: number,
  y: number,
  radius: number,
): { x: number; y: number } {
  const dx = x - originX;
  const dy = y - originY;
  const dist = Math.hypot(dx, dy);
  if (dist <= radius || dist === 0) return { x, y };
  const scale = radius / dist;
  return { x: originX + dx * scale, y: originY + dy * scale };
}
