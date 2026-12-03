"use client";

import { AdventureOutline } from "@/components/adventure/AdventureOutline";
import { GenerationStatus } from "@/components/generation/GenerationStatus";
import { IdeaForm } from "@/components/idea/IdeaForm";
import { useAdventureGeneration } from "@/hooks/useAdventureGeneration";

/** Root client component: assembles the steps of the adventure workshop. */
export function AdventureStudio() {
  const { adventure, error, isGenerating, generate } = useAdventureGeneration();

  return (
    <>
      <IdeaForm onSubmit={generate} isSubmitting={isGenerating} />
      <GenerationStatus isGenerating={isGenerating} error={error} />
      {adventure !== null && <AdventureOutline adventure={adventure} />}
    </>
  );
}
