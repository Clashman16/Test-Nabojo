import { AdventureValidator } from "@/lib/adventure/AdventureValidator";
import { BothEndingsSceneRule } from "@/lib/adventure/rules/BothEndingsSceneRule";
import { ChoiceCountRule } from "@/lib/adventure/rules/ChoiceCountRule";
import { DistinctTargetsRule } from "@/lib/adventure/rules/DistinctTargetsRule";
import { EndingChoicesRule } from "@/lib/adventure/rules/EndingChoicesRule";
import { EndingCountRule } from "@/lib/adventure/rules/EndingCountRule";
import { NoCycleRule } from "@/lib/adventure/rules/NoCycleRule";
import { NonEmptyTextsRule } from "@/lib/adventure/rules/NonEmptyTextsRule";
import { ReachabilityRule } from "@/lib/adventure/rules/ReachabilityRule";
import { SceneCountRule } from "@/lib/adventure/rules/SceneCountRule";
import { SceneReferencesRule } from "@/lib/adventure/rules/SceneReferencesRule";
import { TextLengthsRule } from "@/lib/adventure/rules/TextLengthsRule";

/**
 * Validator of a generated adventure: references, then rules R1 to R11 and R14.
 * R12 (Ink characters) is left to the author, who sees it on the fields;
 * R13 (language) is checked by the generation service.
 */
export function createAdventureValidator(): AdventureValidator {
  return new AdventureValidator(new SceneReferencesRule(), [
    new SceneCountRule(),
    new EndingCountRule(),
    new ChoiceCountRule(),
    new BothEndingsSceneRule(),
    new DistinctTargetsRule(),
    new NoCycleRule(),
    new ReachabilityRule(),
    new EndingChoicesRule(),
    new NonEmptyTextsRule(),
    new TextLengthsRule(),
  ]);
}
