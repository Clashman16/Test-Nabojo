import type { Adventure, Scene } from "@/lib/adventure/Adventure";

/** Tag holding the adventure title, at the top of the file. */
export const TITLE_TAG = "title";

/** Tag holding a scene title, at the top of its knot. */
export const SCENE_TITLE_TAG = "scene_title";

/** A choice and a tag fit on one line in Ink: line breaks (and the spaces around them) become one space. */
const toOneLine = (text: string): string =>
  text
    .trim()
    .split(/\s*\n\s*/)
    .join(" ");

/** Ink ignores spaces at the start and end of a line: they are not written. */
const toLines = (text: string): string[] =>
  text
    .trim()
    .split("\n")
    .map((line) => line.trim());

/**
 * Writes an adventure as an Ink story (technical specifications, section 11):
 * one knot per scene, one choice per line diverting to its target, `-> END` for an ending.
 * Knot names are generated from the order of the scenes, never from the texts.
 */
export class InkWriter {
  write(adventure: Adventure): string {
    const knotNames = this.knotNames(adventure.scenes);
    const knotOf = (sceneId: string) => knotNames.get(sceneId) ?? sceneId;

    const header = [
      `# ${TITLE_TAG}: ${toOneLine(adventure.title)}`,
      `-> ${knotOf(adventure.startSceneId)}`,
    ];
    const knots = adventure.scenes.map((scene) =>
      [
        `=== ${knotOf(scene.id)} ===`,
        `# ${SCENE_TITLE_TAG}: ${toOneLine(scene.title)}`,
        ...toLines(scene.text),
        ...(scene.isEnding
          ? ["-> END"]
          : scene.choices.map(
              (choice) =>
                `* [${toOneLine(choice.text)}] -> ${knotOf(choice.targetSceneId)}`,
            )),
      ].join("\n"),
    );

    return [header.join("\n"), ...knots].join("\n\n") + "\n";
  }

  /**
   * Knot name of each scene, by scene id: scene_1, scene_2… for the scenes,
   * ending_1, ending_2 for the endings, in the adventure order.
   */
  knotNames(scenes: readonly Scene[]): ReadonlyMap<string, string> {
    let sceneCount = 0;
    let endingCount = 0;
    return new Map(
      scenes.map((scene) => [
        scene.id,
        scene.isEnding ? `ending_${++endingCount}` : `scene_${++sceneCount}`,
      ]),
    );
  }
}
