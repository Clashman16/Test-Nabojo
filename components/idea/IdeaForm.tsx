"use client";

import { useId, useState, type FormEvent } from "react";
import { IdeaValidator, MAX_IDEA_LENGTH } from "@/lib/idea/IdeaValidator";
import { formatCount, IDEA_ERROR_MESSAGES } from "./ideaErrorMessages";
import styles from "./IdeaForm.module.css";

const DEFAULT_VALIDATOR = new IdeaValidator();

type IdeaFormProps = {
  /** Called with the normalized idea when the author clicks Generate (or Refine once an adventure exists). */
  onSubmit: (idea: string) => void;
  /** Called with the normalized idea when the author asks for a completely new adventure. */
  onSubmitNew?: (idea: string) => void;
  /** True once an adventure is shown: the main button refines it, a second one starts over. */
  hasAdventure?: boolean;
  /** True while the idea is being processed: the Generate button is disabled. */
  isSubmitting?: boolean;
  /** Validation rules; the default instance allows 1,000 characters. */
  validator?: IdeaValidator;
};

/** Which button started the generation in progress: it shows the waiting label. */
type SubmitAction = "main" | "new";

/** Multi-line idea input with a character counter and the Generate / Refine / New adventure buttons (F1, F2). */
export function IdeaForm({
  onSubmit,
  onSubmitNew,
  hasAdventure = false,
  isSubmitting = false,
  validator = DEFAULT_VALIDATOR,
}: IdeaFormProps) {
  const [idea, setIdea] = useState("");
  const [lastAction, setLastAction] = useState<SubmitAction>("main");
  const fieldId = useId();
  const counterId = useId();
  const errorId = useId();

  // Derived from the current text at each render: no extra state needed
  const validation = validator.validate(idea);
  const errorMessage = validation.isValid
    ? null
    : IDEA_ERROR_MESSAGES[validation.error];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Prevents the browser from reloading the page
    event.preventDefault();
    if (validation.isValid && !isSubmitting) {
      setLastAction("main");
      onSubmit(validator.normalize(idea));
    }
  };

  const handleNewAdventure = () => {
    if (validation.isValid && !isSubmitting && onSubmitNew !== undefined) {
      setLastAction("new");
      onSubmitNew(validator.normalize(idea));
    }
  };

  const isDisabled = !validation.isValid || isSubmitting;
  const waitingLabel = "Génération en cours…";
  const mainLabel = hasAdventure ? "Affiner l'aventure" : "Générer";

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor={fieldId}>
        Votre idée
      </label>
      <textarea
        id={fieldId}
        className={styles.field}
        value={idea}
        onChange={(event) => setIdea(event.target.value)}
        rows={8}
        placeholder="Ex. : Un chat cherche la clé d'un grenier mystérieux…"
        aria-invalid={errorMessage !== null}
        aria-describedby={
          errorMessage !== null ? `${counterId} ${errorId}` : counterId
        }
      />
      <p id={counterId} className={styles.counter}>
        {formatCount(validation.length)} / {formatCount(MAX_IDEA_LENGTH)}{" "}
        caractères
      </p>
      {errorMessage !== null && (
        <p id={errorId} className={styles.error}>
          {errorMessage}
        </p>
      )}
      <div className={styles.actions}>
        <button type="submit" className={styles.submit} disabled={isDisabled}>
          {isSubmitting && lastAction === "main" ? waitingLabel : mainLabel}
        </button>
        {hasAdventure && onSubmitNew !== undefined && (
          <button
            type="button"
            className={styles.secondary}
            disabled={isDisabled}
            onClick={handleNewAdventure}
          >
            {isSubmitting && lastAction === "new"
              ? waitingLabel
              : "Nouvelle aventure"}
          </button>
        )}
      </div>
    </form>
  );
}
