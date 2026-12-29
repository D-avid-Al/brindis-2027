type Box = { left: number; top: number; width: number; height: number };
type Viewport = { width: number; height: number; scrollY: number; scrollHeight: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

// Anchor coordinates are in document space. Keep the target and the panel separate,
// scrolling the page only when the pair cannot fit at the current position.
export function guideLayout(
  target: Box,
  view: Viewport,
  sheet: Pick<Box, "width" | "height">,
  preferAbove: boolean,
) {
  const pad = 6;
  const edge = 12;
  const gap = 14;
  const maxScroll = Math.max(0, view.scrollHeight - view.height);
  const height = target.height + 2 * pad;
  const needed = sheet.height + edge + gap;
  const y = target.top - pad;
  const minScroll = clamp(y + height + edge - view.height, 0, maxScroll);
  const maxTargetScroll = clamp(y - edge, minScroll, maxScroll);
  const scroll = clamp(view.scrollY, minScroll, maxTargetScroll);
  const above = y - scroll;
  const below = view.height - above - height;
  const bestAbove = y - minScroll;
  const bestBelow = view.height - y + maxTargetScroll - height;
  const up = above >= needed
    ? preferAbove || below < needed
    : below < needed && bestAbove >= bestBelow;
  const adjusted = up
    ? Math.min(scroll, y - needed)
    : Math.max(scroll, y + height + needed - view.height);
  const scrollY = clamp(adjusted, minScroll, maxTargetScroll);
  const top = y - scrollY;
  const left = Math.max(4, target.left - pad);
  const right = Math.min(view.width - 4, target.left + target.width + pad);
  const space = (up ? top : view.height - top - height) - edge - gap;
  // At extreme zoom keep the guide usable even if the target alone fills the screen.
  if (space < 116) return { scrollY, spot: null, panel: null };
  return {
    scrollY,
    spot: { top, left, width: right - left, height },
    panel: {
      left: clamp(target.left + target.width / 2 - sheet.width / 2, edge, view.width - edge - sheet.width),
      top: up ? Math.max(edge, top - gap - sheet.height) : top + height + gap,
      maxHeight: Math.max(0, space),
    },
  };
}
