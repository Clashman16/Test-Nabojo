import type { Point } from "@/lib/graph/GraphLayout";

/**
 * SVG path through the points of an arrow, rounded at each bend:
 * each inner point becomes the control point of a curve that ends halfway to the next point.
 */
export function arrowPath(points: readonly Point[]): string {
  const [first, ...rest] = points;
  if (first === undefined) {
    return "";
  }
  const last = rest.pop();
  if (last === undefined) {
    return `M ${first.x} ${first.y}`;
  }

  const commands = [`M ${first.x} ${first.y}`];
  rest.forEach((bend, index) => {
    const next = rest[index + 1] ?? last;
    const middle = { x: (bend.x + next.x) / 2, y: (bend.y + next.y) / 2 };
    commands.push(`Q ${bend.x} ${bend.y} ${middle.x} ${middle.y}`);
  });
  commands.push(`L ${last.x} ${last.y}`);

  return commands.join(" ");
}
