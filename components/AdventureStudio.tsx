"use client";

import { useId, useMemo, type ReactNode } from "react";
import { confirmDiscardEdits } from "@/components/editor/confirmDiscardEdits";
import { AdventureGraphView } from "@/components/graph/AdventureGraphView";
import { AdventureActions } from "@/components/play/AdventureActions";
import { GenerationStatus } from "@/components/generation/GenerationStatus";
import { IdeaForm } from "@/components/idea/IdeaForm";
import { OverlayPanel } from "@/components/layout/OverlayPanel";
import { useAdventureEditor } from "@/hooks/useAdventureEditor";
import { useAdventureGeneration } from "@/hooks/useAdventureGeneration";
import { useLeaveGuard } from "@/hooks/useLeaveGuard";

interface AdventureStudioProps {
  /** Heading and instructions shown at the top of the overlay panel. */
  readonly children: ReactNode;
}

/** Root client component: the editable graph fills the page, the idea form sits in a side panel above it. */
export function AdventureStudio({ children }: AdventureStudioProps) {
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
    if (!editor.isModified || confirmDiscardEdits()) {
      generation.generateNew(idea);
    }
  };

  return (
    <>
      {editing !== null && editor.loaded !== null && (
        <AdventureGraphView loaded={editor.loaded} editing={editing} />
      )}
      <OverlayPanel id={panelId} hasAdventure={hasAdventure}>
        {children}
        <IdeaForm
          onSubmit={refine}
          onSubmitNew={generateNew}
          hasAdventure={hasAdventure}
          isSubmitting={generation.isGenerating}
          refineBlockedReason={
            editor.hasTextErrors
              ? "Corrigez les textes signalés pour affiner l'aventure."
              : null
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
