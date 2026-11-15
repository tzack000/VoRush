import { unlockAudio } from '../audio/sfx';
import { LEVELS, type LevelDef } from '../data/levels';
import { getLevelMap, type LevelMapDef } from '../data/levelMaps';
import { clearedLevelIds, readClear, starCount } from '../data/progress';
import { inspectReview } from '../learning/ReviewSelector';
import { buildMapLayout, newlyUnlocked, nodeState } from '../data/mapLayout';
import { WordAudio } from '../quiz/WordAudio';
import { el, makeButton } from '../ui/dom';
import { mountFullscreenButton } from '../ui/fullscreen';
import type { MapNodeStatus } from '../ui/WorldMapView';
import { WorldMapView } from '../ui/WorldMapView';
import { toWorld, islandHeight } from '../world/coords';
import { IslandScene, type TerrainSpec } from '../world/IslandScene';
import { RaycastPicker } from '../world/RaycastPicker';
import { WorldMap } from '../world/WorldMap';
import { Tweens } from '../world/Tween';
import { Vector3 } from 'three';
import { LevelController } from './LevelController';
import { ReviewSession } from './ReviewSession';

/**
 * Game：组装渲染层、拾取层与流程编排。
 * 流程：开始界面（解锁音频）→ 3D 大地图 → LevelController(level)
 * 或复习巡逻（ReviewSession）→ 结算后重玩本关或返回大地图（新解锁则播放解锁动画）。
 */
export class Game {
  private controller: LevelController | null = null;
  private review: ReviewSession | null = null;
  private map: WorldMap;
  private mapView: WorldMapView;
  private uiRoot: HTMLElement;
  private layout = buildMapLayout();
  /** 进入单局前的通关集合，用于结算回来时判断新解锁 */
  private clearedBefore: ReadonlySet<string> = new Set();
  private pendingUnlock: number | null = null;
  /** 当前已建好地形的关卡地图（塔位屏幕坐标等调试钩子依赖它） */
  private currentMap: LevelMapDef = getLevelMap(1);

  constructor(container: HTMLElement) {
    // DOM UI 覆盖层
    const uiRoot = el('div', { id: 'ui' });
    this.uiRoot = uiRoot;
    container.append(uiRoot);
    container.append(el('div', { id: 'rotate-tip', text: '请旋转设备，横屏游玩 🔄' }));
    mountFullscreenButton(uiRoot, container);

    // 3D 场景（地形按关卡重建，见 buildTerrainFor）
    const island = new IslandScene(container);

    // 音频预载
    WordAudio.init();

    // 拾取 → 控制器（地图模式下停用，地图自带点击处理）
    const picker = new RaycastPicker(island.camera, island.renderer.domElement, (id) =>
      this.controller?.onPick(id),
    );

    this.mapView = new WorldMapView(
      uiRoot,
      (level) => this.startLevel(island, picker, uiRoot, level),
      () => this.onTapReview(),
    );
    this.map = new WorldMap(island, island.renderer.domElement, this.layout, (index) =>
      this.onTapNode(index),
    );

    // 开始遮罩背后先建好第 1 关地形，避免露出空水面
    island.buildTerrain(this.terrainSpecFor(this.currentMap));

    // 测试辅助：暴露塔位屏幕坐标（自动化冒烟用）
    (window as unknown as Record<string, unknown>).__vorush = {
      spotScreenPos: (index: number) => {
        const [x2d, y2d] = this.currentMap.towerSpots[index];
        const { x, z } = toWorld(x2d, y2d);
        const world = new Vector3(x, islandHeight(x, z), z);
        return island.projectToScreen(world);
      },
      mapLevels: () =>
        this.layout.nodes.map((n) => ({ index: n.index, packId: n.packId, x: n.x, z: n.z })),
      mapCamera: () => ({ x: this.map.targetX, z: this.map.targetZ, zoom: this.map.zoomLevel }),
      mapAnchors: () => this.map.anchors(),
      // 当前已建好地形的关卡地图
      levelMap: () => this.currentMap,
      goalScreenPos: (goalId: string) => {
        const g = this.currentMap.goals.find((x) => x.id === goalId);
        if (!g) return null;
        const { x, z } = toWorld(g.at[0], g.at[1]);
        return island.projectToScreen(new Vector3(x, islandHeight(x, z), z));
      },
      terrainInfo: () => island.terrainDebug(),
      logicScreenPos: (x2d: number, y2d: number) => {
        const { x, z } = toWorld(x2d, y2d);
        return island.projectToScreen(new Vector3(x, islandHeight(x, z), z));
      },
      battleStats: () => this.controller?.debugStats() ?? null,
      reviewInfo: () => inspectReview(),
    };

    this.showStartOverlay(uiRoot, () => this.enterMap(true));

    // 调试面板（?debug=1）：FPS + 单局计时，供真机走查读数
    if (new URLSearchParams(location.search).get('debug') === '1') {
      this.setupDebugHud(island, uiRoot);
    }

    island.start();
    // 地图标签每帧跟随岛屿屏幕坐标
    island.onFrame(() => {
      this.mapView.updateLabels(this.map.anchors());
    });
  }

  private showStartOverlay(uiRoot: HTMLElement, onStart: () => void): void {
    const start = makeButton({
      label: '开始 ▶',
      className: 'btn-green',
      onClick: () => {
        // 首次用户手势内解锁音频（iOS 限制）
        unlockAudio();
        WordAudio.unlock();
        dim.remove();
        onStart();
      },
    });
    const dim = el('div', { className: 'modal-dim' }, [
      el('div', { className: 'modal-panel' }, [
        el('div', { className: 'modal-title', text: 'VoRush' }),
        el('div', { text: '英语单词塔防' }),
        start,
      ]),
    ]);
    uiRoot.append(dim);
  }

  // ---------- 大地图 ----------

  /**
   * 进入大地图；focus=true 时把相机取景到"现在能玩的全部关卡"，
   * 让玩家直接看到每一个已解锁的岛屿并任选一个开始。
   */
  private enterMap(focus: boolean): void {
    this.controller?.dispose();
    this.controller = null;
    this.review?.dispose();
    this.review = null;
    const cleared = clearedLevelIds();
    this.mapView.mount();
    this.map.show(cleared);
    if (focus) this.map.frameProgressReveal(cleared);
    this.refreshLabels(cleared);
    this.refreshReview();
    // 结算遮罩可能仍开着，保险起见关掉
    if (this.pendingUnlock !== null) {
      const index = this.pendingUnlock;
      this.pendingUnlock = null;
      this.map.playUnlock(index);
      this.mapView.popStars(index - 1);
      this.mapView.toast('新关卡解锁！');
    }
  }

  private refreshLabels(cleared: ReadonlySet<string>): void {
    const statuses: MapNodeStatus[] = this.layout.nodes.map((node) => ({
      index: node.index,
      state: nodeState(this.layout.nodes, node.index, cleared),
      stars: starCount(readClear(node.levelId)),
    }));
    this.mapView.refreshStates(statuses);
  }

  private onTapNode(index: number): void {
    const levelDef = this.levelDef(index);
    const cleared = clearedLevelIds();
    const state = nodeState(this.layout.nodes, index, cleared);
    if (state === 'locked') {
      this.map.shakeLock(index);
      this.mapView.toast(`先通过第 ${index - 1} 关吧！`);
    } else {
      this.map.bounce(index, 0.35, 320);
    }
    this.mapView.showCard(levelDef, state, starCount(readClear(levelDef.id)));
  }

  private refreshReview(): void {
    const info = inspectReview();
    this.mapView.setReview({ unlocked: info.unlocked, dueCount: info.dueCount });
  }

  private onTapReview(): void {
    const info = inspectReview();
    if (!info.unlocked) return;
    this.mapView.showReviewCard(info.dueCount, () => this.startReview());
  }

  private startReview(): void {
    this.mapView.hideCard();
    this.review?.dispose();
    this.review = new ReviewSession(this.uiRoot, {
      onDone: () => {
        this.review = null;
        this.refreshReview();
      },
    });
    if (!this.review.begin()) {
      this.review.dispose();
      this.review = null;
      this.mapView.toast('先去打一关认识单词吧！');
    }
  }

  /** 地图节点序号 → 关卡定义（词包与难度缩放都在里面） */
  private levelDef(index: number): LevelDef {
    const level = LEVELS[index - 1];
    if (!level) throw new Error(`unknown level: ${index}`);
    return level;
  }

  // ---------- 单局 ----------

  /** 关卡地图 → 建地形所需的世界坐标数据 */
  private terrainSpecFor(map: LevelMapDef): TerrainSpec {
    return {
      levelIndex: map.levelIndex,
      shape: map.shape,
      pathsWorld: map.paths.map((p) => p.points.map(([x, y]) => toWorld(x, y))),
      spotsWorld: map.towerSpots.map(([x, y]) => toWorld(x, y)),
      bushSeed: map.bushSeed,
      bushCount: map.bushCount,
    };
  }

  private startLevel(
    island: IslandScene,
    picker: RaycastPicker,
    uiRoot: HTMLElement,
    level: LevelDef,
  ): void {
    this.clearedBefore = clearedLevelIds();
    this.review?.dispose();
    this.review = null;
    this.mapView.hideCard();
    this.map.hide();
    this.mapView.destroy();
    picker.enabled = true;
    picker.clear();
    Tweens.killAll();
    island.setView(null, null);
    this.controller?.dispose();
    // 顺序要紧：先换地形，再建关卡实体（实体的落地高度取自 islandHeight）
    this.currentMap = level.map;
    island.buildTerrain(this.terrainSpecFor(level.map));
    this.controller = new LevelController(island, picker, uiRoot, level, {
      onReplay: () => this.startLevel(island, picker, uiRoot, level),
      onExit: () => this.onLevelExit(level),
    });
    this.controller.begin();
  }

  private onLevelExit(level: LevelDef): void {
    const after = clearedLevelIds();
    const justCleared = after.has(level.id) && !this.clearedBefore.has(level.id);
    const unlocked = justCleared ? newlyUnlocked(this.layout.nodes, this.clearedBefore, after) : [];
    this.pendingUnlock = unlocked.length > 0 ? unlocked[0] : null;
    this.controller?.dispose();
    this.controller = null;
    this.enterMap(false);
  }

  private setupDebugHud(island: IslandScene, uiRoot: HTMLElement): void {
    const hud = el('div', { id: 'debug-hud', text: 'FPS --' });
    uiRoot.append(hud);

    let sessionStart: number | null = null;
    let sessionEnd: number | null = null;
    window.addEventListener('vorush-session-start', () => {
      sessionStart = performance.now();
      sessionEnd = null;
    });
    window.addEventListener('vorush-session-end', () => {
      sessionEnd = performance.now();
    });

    let acc = 0;
    let frames = 0;
    let fps = 0;
    island.onFrame((dtMs) => {
      acc += dtMs;
      frames += 1;
      if (acc >= 500) {
        fps = Math.round((frames * 1000) / acc);
        acc = 0;
        frames = 0;
        let text = `FPS ${fps}`;
        if (sessionStart !== null) {
          const end = sessionEnd ?? performance.now();
          const sec = Math.round((end - sessionStart) / 1000);
          text += `\n单局 ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}${sessionEnd ? ' (完)' : ''}`;
        }
        hud.textContent = text;
      }
    });
  }
}
