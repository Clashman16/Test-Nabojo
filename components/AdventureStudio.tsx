"use client";

import { IdeaForm } from "@/components/idea/IdeaForm";

/** Root client component: assembles the steps of the adventure workshop. */
export function AdventureStudio() {
  const handleIdeaSubmit = () => {
    // Wired to generation in F2
  };

  return <IdeaForm onSubmit={handleIdeaSubmit} />;
}
