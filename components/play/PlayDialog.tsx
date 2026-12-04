"use client";

import { useEffect, useId, useRef } from "react";
import { useStoryPlayer } from "@/hooks/useStoryPlayer";
import type { Adventure } from "@/lib/adventure/Adventure";
import styles from "./PlayDialog.module.css";

interface PlayDialogProps {
  /** The adventure with the author's texts: played as it is now. */
  readonly adventure: Adventure;
  /** True while a rule is broken (F5). */
  readonly isDisabled: boolean;
  /** Id of the message explaining why the button is disabled. */
  readonly describedBy?: string;
}

/**
 * Play button and play screen (F6). The screen covers the whole window: the author
 * sees only the current scene, as a player would, and cannot edit anything.
 */
export function PlayDialog({
  adventure,
  isDisabled,
  describedBy,
}: PlayDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sceneTitleRef = useRef<HTMLHeadingElement>(null);
  const sceneTitleId = useId();
  const { state, start, choose, back, restart, stop } = useStoryPlayer();
  const scene = state.kind === "playing" ? state.scene : null;

  // A new scene: the focus goes to its title, so that a screen reader reads it
  useEffect(() => {
    if (scene !== null) {
      sceneTitleRef.current?.focus();
    }
  }, [scene]);

  const open = () => {
    // showModal: the graph and the side panel can no longer be reached
    dialogRef.current?.showModal();
    void start(adventure);
  };

  const quit = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        className={styles.play}
        disabled={isDisabled}
        aria-describedby={describedBy}
        onClick={open}
      >
        ▶ Jouer
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label={`Lecture : ${adventure.title}`}
        // Escape and Quit both close the dialog: the game is forgotten
        onClose={stop}
      >
        <div className={styles.page}>
          <p className={styles.adventureTitle}>{adventure.title}</p>

          <div className={styles.scene}>
            {state.kind === "preparing" && (
              <p role="status">Préparation de la lecture…</p>
            )}
            {state.kind === "failed" && (
              <div role="alert" className={styles.failure}>
                <p>La lecture n&apos;a pas pu démarrer :</p>
                <ul>
                  {state.errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
            {scene !== null && (
              <article aria-labelledby={sceneTitleId}>
                <h2
                  id={sceneTitleId}
                  ref={sceneTitleRef}
                  tabIndex={-1}
                  className={styles.sceneTitle}
                >
                  {scene.title}
                </h2>
                {scene.paragraphs.map((paragraph, index) => (
                  <p key={index} className={styles.paragraph}>
                    {paragraph}
                  </p>
                ))}
                {scene.isEnding ? (
                  <p className={styles.ending}>⚑ Fin</p>
                ) : (
                  <ul className={styles.choices} aria-label="Choix">
                    {scene.choices.map((choice, index) => (
                      <li key={index}>
                        <button
                          type="button"
                          className={styles.choice}
                          onClick={() => choose(index)}
                        >
                          {choice}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            )}
          </div>

          <nav className={styles.controls} aria-label="Lecture">
            <button
              type="button"
              className={styles.control}
              disabled={state.kind !== "playing" || !state.canGoBack}
              onClick={back}
            >
              ← Précédent
            </button>
            <button
              type="button"
              className={styles.control}
              disabled={state.kind !== "playing" || !state.canGoBack}
              onClick={restart}
            >
              ↺ Recommencer
            </button>
            <button type="button" className={styles.quit} onClick={quit}>
              Quitter
            </button>
          </nav>
        </div>
      </dialog>
    </>
  );
}
