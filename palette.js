export const steps = [
  { min: 0, label: "0", color: "#677383" },
  { min: 1, label: "1", color: "#FFB9BD" },
  { min: 2, label: "2–4", color: "#FF686B" },
  { min: 5, label: "5–9", color: "#ED102A" },
  { min: 10, label: "10+", color: "#800E35" },
];

const fills = steps.map(({ color, min }) => [
  ...color
    .slice(1)
    .match(/../g)
    .map((hex) => Number.parseInt(hex, 16)),
  min ? 226 : 0,
]);

export function progression(count) {
  return fills[steps.findLastIndex((step) => count >= step.min)];
}
