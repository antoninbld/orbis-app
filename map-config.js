export const tokenKey = "orbis.mapbox.public";
export const validToken = (value) =>
  typeof value === "string" &&
  /^pk\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value);
export function mapColor(id, props, steps) {
  if (props.selected?.includes(id))
    return props.camps?.[id] === 2 ? "#6ec4f1" : "#ff9d30";
  const count = props.counts?.[id] || 0;
  return props.progress && count
    ? steps.findLast((step) => count >= step.min)?.color
    : null;
}
