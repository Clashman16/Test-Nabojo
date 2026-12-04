"use client";

import { useId, useMemo } from "react";
import { AdventureGraphView } from "@/components/graph/AdventureGraphView";
import { AdventureActions } from "@/components/play/AdventureActions";
import { GenerationStatus } from "@/components/generation/GenerationStatus";
import { useI18n } from "@/components/i18n/I18nContext";
import { LanguageSelect } from "@/components/i18n/LanguageSelect";
import { IdeaForm } from "@/components/idea/IdeaForm";
import { OverlayPanel } from "@/components/layout/OverlayPanel";
import { useAdventureEditor } from "@/hooks/useAdventureEditor";
import { useAdventureGeneration } from "@/hooks/useAdventureGeneration";
import { useLeaveGuard } from "@/hooks/useLeaveGuard";
import styles from "./AdventureStudio.module.css";

/** Root client component: the editable graph fills the page, the idea form sits in a side panel above it. */
export function AdventureStudio() {
  const { messages } = useI18n();
  const generation = useAdventureGeneration();
  const editor = useAdventureEditor(generation.adventure);
  const panelId = useId();
  const { adventure, issues, report, editText } = editor;
  const editing = useMemo(
    () =>
      adventure === null || report === null
        ? null
        : { adventure, issues, report, editText },
    [adventure, issues, report, editText],
  );
  const hasAdventure = editor.adventure !== null;

  // The adventure is saved nowhere: the browser asks before it is lost
  useLeaveGuard(hasAdventure);

  // Refining keeps the author's texts: they are sent to the model as the current adventure
  const refine = (idea: string) =>
    generation.refine(idea, editor.adventure ?? undefined);

  // A new adventure replaces the edited texts: the author confirms first
  const generateNew = (idea: string) => {
    if (
      !editor.isModified ||
      window.confirm(messages.idea.confirmDiscardEdits)
    ) {
      generation.generateNew(idea);
    }
  };

  return (
    <>
      {editing !== null && editor.loaded !== null && (
        <AdventureGraphView loaded={editor.loaded} editing={editing} />
      )}
      <OverlayPanel
        id={panelId}
        hasAdventure={hasAdventure}
        toolbar={<LanguageSelect />}
      >
        <h1 className={styles.title}>{messages.page.title}</h1>
        <p className={styles.intro}>{messages.page.intro}</p>
        <IdeaForm
          onSubmit={refine}
          onSubmitNew={generateNew}
          hasAdventure={hasAdventure}
          isSubmitting={generation.isGenerating}
          refineBlockedReason={
            editor.hasTextErrors ? messages.idea.refineBlocked : null
          }
        />
        <GenerationStatus
          isGenerating={generation.isGenerating}
          error={generation.error}
        />
        {editor.adventure !== null && (
          <AdventureActions
            adventure={editor.adventure}
            isValid={editor.isValid}
          />
        )}
      </OverlayPanel>
    </>
  );
}
