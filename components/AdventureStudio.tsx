"use client";

import { useId, useMemo, type ReactNode } from "react";
import { AdventureGraphView } from "@/components/graph/AdventureGraphView";
import { GenerationStatus } from "@/components/generation/GenerationStatus";
import { IdeaForm } from "@/components/idea/IdeaForm";
import { OverlayPanel } from "@/components/layout/OverlayPanel";
import { useAdventureEditor } from "@/hooks/useAdventureEditor";
import { useAdventureGeneration } from "@/hooks/useAdventureGeneration";

interface AdventureStudioProps {
  /** Heading and instructions shown at the top of the overlay panel. */
  readonly children: ReactNode;
}

/** Root client component: the editable graph fills the page, the idea form sits in a side panel above it. */
export function AdventureStudio({ children }: AdventureStudioProps) {
  const generation = useAdventureGeneration();
  const editor = useAdventureEditor(generation.adventure);
  const panelId = useId();
  const { issues, editText } = editor;
  const editing = useMemo(() => ({ issues, editText }), [issues, editText]);
  const hasAdventure = editor.adventure !== null;

  return (
    <>
      {editor.adventure !== null && editor.loaded !== null && (
        <AdventureGraphView
          adventure={editor.adventure}
          loaded={editor.loaded}
          editing={editing}
        />
      )}
      <OverlayPanel id={panelId} hasAdventure={hasAdventure}>
        {children}
        <IdeaForm
          onSubmit={generation.refine}
          onSubmitNew={generation.generateNew}
          hasAdventure={hasAdventure}
          isSubmitting={generation.isGenerating}
        />
        <GenerationStatus
          isGenerating={generation.isGenerating}
          error={generation.error}
        />
      </OverlayPanel>
    </>
  );
}
