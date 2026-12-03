import type { Adventure } from "@/lib/adventure/Adventure";
import styles from "./AdventureOutline.module.css";

interface AdventureOutlineProps {
  readonly adventure: Adventure;
}

/**
 * Temporary read-only outline of the generated adventure.
 * Replaced by the graph in F3.
 */
export function AdventureOutline({ adventure }: AdventureOutlineProps) {
  const titleById = new Map(
    adventure.scenes.map((scene) => [scene.id, scene.title]),
  );

  return (
    <section className={styles.outline} aria-labelledby="adventure-title">
      <h2 id="adventure-title" className={styles.title}>
        {adventure.title}
      </h2>
      <ol className={styles.scenes}>
        {adventure.scenes.map((scene) => (
          <li key={scene.id} className={styles.scene}>
            <h3 className={styles.sceneTitle}>
              {scene.title}
              {scene.id === adventure.startSceneId && (
                <span className={styles.badge}>Départ</span>
              )}
              {scene.isEnding && <span className={styles.badge}>Fin</span>}
            </h3>
            <p className={styles.text}>{scene.text}</p>
            {scene.choices.length > 0 && (
              <ul className={styles.choices}>
                {scene.choices.map((choice) => (
                  <li key={choice.id}>
                    {choice.text} →{" "}
                    <em>{titleById.get(choice.targetSceneId)}</em>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
