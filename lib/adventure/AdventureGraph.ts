import type { Adventure } from "@/lib/adventure/Adventure";

/** Visit state of a scene during the depth-first search used to detect loops. */
type VisitState = "visiting" | "done";

/**
 * Directed graph of an adventure: scenes are nodes, choices are edges.
 * Choices targeting unknown scenes are ignored (SceneReferencesRule reports them).
 */
export class AdventureGraph {
  private readonly targetsBySceneId: ReadonlyMap<string, readonly string[]>;

  constructor(adventure: Adventure) {
    const sceneIds = new Set(adventure.scenes.map((scene) => scene.id));
    this.targetsBySceneId = new Map(
      adventure.scenes.map((scene) => [
        scene.id,
        scene.choices
          .map((choice) => choice.targetSceneId)
          .filter((targetId) => sceneIds.has(targetId)),
      ]),
    );
  }

  /** Identifiers of the scenes reachable from `sceneId`, including itself. */
  reachableFrom(sceneId: string): ReadonlySet<string> {
    const reached = new Set<string>();
    const toVisit = [sceneId];

    let current = toVisit.pop();
    for (; current !== undefined; current = toVisit.pop()) {
      if (reached.has(current) || !this.targetsBySceneId.has(current)) {
        continue;
      }
      reached.add(current);
      toVisit.push(...this.targetsOf(current));
    }
    return reached;
  }

  /** True when a path of choices leads back to a scene already met on it. */
  hasCycle(): boolean {
    const states = new Map<string, VisitState>();

    const visit = (sceneId: string): boolean => {
      const state = states.get(sceneId);
      if (state === "visiting") {
        return true;
      }
      if (state === "done") {
        return false;
      }
      states.set(sceneId, "visiting");
      const foundCycle = this.targetsOf(sceneId).some(visit);
      states.set(sceneId, "done");
      return foundCycle;
    };

    return [...this.targetsBySceneId.keys()].some(visit);
  }

  private targetsOf(sceneId: string): readonly string[] {
    return this.targetsBySceneId.get(sceneId) ?? [];
  }
}
