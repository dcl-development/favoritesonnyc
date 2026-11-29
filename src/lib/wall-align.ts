/** Rounds each `.wall-region` on the home page to whole block courses. Shared by WallAlign and SignStrips. */

/** Content height of a wall piece without clearing min-height (avoids resize feedback while measuring). */
function wallRegionContentHeight(region: HTMLElement): number {
  const style = getComputedStyle(region);
  const padTop = Number.parseFloat(style.paddingTop) || 0;
  const padBottom = Number.parseFloat(style.paddingBottom) || 0;
  let block = 0;
  for (const child of region.children) {
    if (!(child instanceof HTMLElement)) continue;
    const childStyle = getComputedStyle(child);
    const marginTop = Number.parseFloat(childStyle.marginTop) || 0;
    const marginBottom = Number.parseFloat(childStyle.marginBottom) || 0;
    block += child.getBoundingClientRect().height + marginTop + marginBottom;
  }
  if (block) return padTop + padBottom + block;
  return region.scrollHeight;
}

function snapWholeCourses(natural: number, course: number): number {
  const courses = Math.max(1, Math.ceil(natural / course - 1e-3));
  return courses * course;
}

/** Half-course steps keep the brick grid (course = one row) while avoiding a full extra course of slack. */
function snapStackRegionHeight(natural: number, course: number): number {
  const half = course / 2;
  const steps = Math.max(2, Math.ceil(natural / half - 1e-3));
  return steps * half;
}

export function alignHomeWall(): void {
  const home = document.querySelector<HTMLElement>(".home");
  if (!home) return;
  const course = Number.parseFloat(
    getComputedStyle(document.body).getPropertyValue("--wall-course"),
  );
  if (!course) return;

  const regions = Array.from(home.querySelectorAll<HTMLElement>(".wall-region"));
  for (const region of regions) {
    const natural = wallRegionContentHeight(region);
    const nextPx = region.classList.contains("wall-region-stack")
      ? snapStackRegionHeight(natural, course)
      : snapWholeCourses(natural, course);
    const currentPx = Number.parseFloat(getComputedStyle(region).minHeight);
    if (!Number.isFinite(currentPx) || Math.abs(currentPx - nextPx) > 0.25) {
      region.style.minHeight = `${nextPx}px`;
    }
  }
}