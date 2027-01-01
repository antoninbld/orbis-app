const thresholds = [
  1, 2, 3, 4, 5, 7, 10, 15, 20, 30, 40, 60, 80, 100, 150, 200,
];
export const steps = [
  "#ffd4d2",
  "#ffbdbb",
  "#ffa6a3",
  "#ff8e88",
  "#ff766f",
  "#ff5e58",
  "#ff4645",
  "#fc2f37",
  "#f4172e",
  "#e20b2b",
  "#cf082e",
  "#ba072f",
  "#a50632",
  "#900636",
  "#790736",
  "#62062f",
].map((color, i) => ({ color, min: thresholds[i] }));
const dots = [
  { min: 1, color: "#F5DEB3", radius: 3.5 },
  { min: 2, color: "#EBC07D", radius: 4.5 },
  { min: 5, color: "#E69B45", radius: 5.5 },
  { min: 10, color: "#CF6A32", radius: 6.5 },
  { min: 25, color: "#A63D28", radius: 8 },
];
export const marker = (n) => dots.findLast((s) => n >= s.min);
export function progression(n) {
  const step = steps.findLast((s) => n >= s.min);
  if (!step) return [0, 0, 0, 0];
  return [
    ...step.color
      .slice(1)
      .match(/../g)
      .map((h) => Number.parseInt(h, 16)),
    255,
  ];
}
