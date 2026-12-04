"use client";

import { FilePlus, Sparkles, WandSparkles } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { useI18n } from "@/components/i18n/I18nContext";
import { IdeaValidator, MAX_IDEA_LENGTH } from "@/lib/idea/IdeaValidator";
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
  /** Message explaining why the adventure cannot be refined (e.g. texts with errors); null if it can. */
  refineBlockedReason?: string | null;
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
  refineBlockedReason = null,
  validator = DEFAULT_VALIDATOR,
}: IdeaFormProps) {
  const { messages, formatNumber } = useI18n();
  const [idea, setIdea] = useState("");
  const [lastAction, setLastAction] = useState<SubmitAction>("main");
  const fieldId = useId();
  const counterId = useId();
  const errorId = useId();
  const blockedId = useId();
  const isRefineBlocked = hasAdventure && refineBlockedReason !== null;

  // Derived from the current text at each render: no extra state needed
  const validation = validator.validate(idea);
  // An empty idea only disables the buttons: no message
  const errorMessage =
    validation.isValid || validation.error === "EMPTY"
      ? null
      : messages.idea.tooLong(formatNumber(MAX_IDEA_LENGTH));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Prevents the browser from reloading the page
    event.preventDefault();
    if (validation.isValid && !isSubmitting && !isRefineBlocked) {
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
  const waitingLabel = messages.idea.generating;
  const mainLabel = hasAdventure
    ? messages.idea.refine
    : messages.idea.generate;
  const MainIcon = hasAdventure ? WandSparkles : Sparkles;

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor={fieldId}>
        {messages.idea.label}
      </label>
      <textarea
        id={fieldId}
        className={styles.field}
        value={idea}
        onChange={(event) => setIdea(event.target.value)}
        rows={8}
        placeholder={messages.idea.placeholder}
        aria-invalid={errorMessage !== null}
        aria-describedby={
          errorMessage !== null ? `${counterId} ${errorId}` : counterId
        }
      />
      <p id={counterId} className={styles.counter}>
        {messages.idea.counter(
          formatNumber(validation.length),
          formatNumber(MAX_IDEA_LENGTH),
        )}
      </p>
      {errorMessage !== null && (
        <p id={errorId} className={styles.error}>
          {errorMessage}
        </p>
      )}
      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.submit}
          disabled={isDisabled || isRefineBlocked}
          aria-describedby={isRefineBlocked ? blockedId : undefined}
        >
          <MainIcon aria-hidden="true" size={18} />
          {isSubmitting && lastAction === "main" ? waitingLabel : mainLabel}
        </button>
        {hasAdventure && onSubmitNew !== undefined && (
          <button
            type="button"
            className={styles.secondary}
            disabled={isDisabled}
            onClick={handleNewAdventure}
          >
            <FilePlus aria-hidden="true" size={18} />
            {isSubmitting && lastAction === "new"
              ? waitingLabel
              : messages.idea.newAdventure}
          </button>
        )}
      </div>
      {isRefineBlocked && (
        <p id={blockedId} className={styles.error}>
          {refineBlockedReason}
        </p>
      )}
    </form>
  );
}
