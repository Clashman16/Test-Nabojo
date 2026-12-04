"use client";

import { useId, type ReactNode } from "react";
import { AdventureGraphView } from "@/components/graph/AdventureGraphView";
import { GenerationStatus } from "@/components/generation/GenerationStatus";
import { IdeaForm } from "@/components/idea/IdeaForm";
import { OverlayPanel } from "@/components/layout/OverlayPanel";
import { useAdventureGeneration } from "@/hooks/useAdventureGeneration";

interface AdventureStudioProps {
  /** Heading and instructions shown at the top of the overlay panel. */
  readonly children: ReactNode;
}

/** Root client component: the graph fills the page, the idea form sits in a side panel above it. */
export function AdventureStudio({ children }: AdventureStudioProps) {
  const { adventure, error, isGenerating, refine, generateNew } =
    useAdventureGeneration();
  const panelId = useId();

  return (
    <>
      {adventure !== null && <AdventureGraphView adventure={adventure} />}
      <OverlayPanel id={panelId} hasAdventure={adventure !== null}>
        {children}
        <IdeaForm
          onSubmit={refine}
          onSubmitNew={generateNew}
          hasAdventure={adventure !== null}
          isSubmitting={isGenerating}
        />
        <GenerationStatus isGenerating={isGenerating} error={error} />
      </OverlayPanel>
    </>
  );
}
