import { AdventureChecker } from "@/lib/adventure/AdventureChecker";
import { BothEndingsSceneRule } from "@/lib/adventure/rules/BothEndingsSceneRule";
import { ChoiceCountRule } from "@/lib/adventure/rules/ChoiceCountRule";
import { DistinctTargetsRule } from "@/lib/adventure/rules/DistinctTargetsRule";
import { EndingChoicesRule } from "@/lib/adventure/rules/EndingChoicesRule";
import { EndingCountRule } from "@/lib/adventure/rules/EndingCountRule";
import { InkSafeTextsRule } from "@/lib/adventure/rules/InkSafeTextsRule";
import { NoCycleRule } from "@/lib/adventure/rules/NoCycleRule";
import { NonEmptyTextsRule } from "@/lib/adventure/rules/NonEmptyTextsRule";
import { ReachabilityRule } from "@/lib/adventure/rules/ReachabilityRule";
import { SceneCountRule } from "@/lib/adventure/rules/SceneCountRule";
import { SceneReferencesRule } from "@/lib/adventure/rules/SceneReferencesRule";
import { TextLengthsRule } from "@/lib/adventure/rules/TextLengthsRule";

/**
 * Checker of an edited adventure (F5): references, then rules R1 to R12 and R14.
 * R5 and R6 only allow something; R13 (language) is checked by the generation service.
 */
export function createAdventureChecker(): AdventureChecker {
  return new AdventureChecker(
    new SceneReferencesRule(),
    [
      new SceneCountRule(),
      new EndingCountRule(),
      new ChoiceCountRule(),
      new BothEndingsSceneRule(),
      new DistinctTargetsRule(),
      new NoCycleRule(),
      new ReachabilityRule(),
      new EndingChoicesRule(),
      new NonEmptyTextsRule(),
      new InkSafeTextsRule(),
      new TextLengthsRule(),
    ],
    ["R5", "R6"],
  );
}
