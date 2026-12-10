/** Rounds each `.wall-region` on the home page to whole block courses. Shared by WallAlign and SignStrips. */

/** Content height of a wall piece without clearing min-height (avoids resize feedback while measuring). */
function wallRegionContentHeight(region: HTMLElement): number {
  const style = getComputedStyle(region);
  const padTop = Number.parseFloat(style.paddingTop) || 0;
  const padBottom = Number.parseFloat(style.paddingBottom) || 0;
  let block = 0;
  for (const child of region.children) {
    if (!(child instanceof HTMLElement)) continue;
    if (
      child.classList.contains("wall-records") ||
      child.classList.contains("wall-records-layer") ||
      child.classList.contains("wall-no-slices-sign")
    ) {
      continue;
    }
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

/** Match ledge→nav text and last line→ledge (text boxes, not link min-heights). */
function balanceStackRegionPadding(region: HTMLElement): void {
  const firstLabel = region.querySelector<HTMLElement>(".home-label");
  const lastLine = region.querySelector<HTMLElement>(".home-copy p:last-child");
  if (!firstLabel || !lastLine) return;

  region.style.removeProperty("padding-top");
  region.style.removeProperty("padding-bottom");
  const cssBase = Number.parseFloat(getComputedStyle(region).paddingTop) || 0;
  let padTop = cssBase;
  let padBottom = cssBase;
  const floor = cssBase * 0.88;

  for (let pass = 0; pass < 6; pass++) {
    region.style.paddingTop = `${padTop}px`;
    region.style.paddingBottom = `${padBottom}px`;

    const regionRect = region.getBoundingClientRect();
    const gapTop = firstLabel.getBoundingClientRect().top - regionRect.top;
    const gapBottom = regionRect.bottom - lastLine.getBoundingClientRect().bottom;
    const delta = gapTop - gapBottom;
    if (Math.abs(delta) < 0.35) break;

    padTop = Math.max(floor, padTop - delta / 2);
    padBottom = Math.max(floor, padBottom + delta / 2);
  }

  region.style.paddingTop = `${padTop}px`;
  region.style.paddingBottom = `${padBottom}px`;
}

function mobileKitchenTight(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

export function alignHomeWall(): void {
  const home = document.querySelector<HTMLElement>(".wall-page");
  if (!home) return;
  const course = Number.parseFloat(
    getComputedStyle(document.body).getPropertyValue("--wall-course"),
  );
  if (!course) return;

  const tightKitchen = mobileKitchenTight();
  const regions = Array.from(home.querySelectorAll<HTMLElement>(".wall-region"));
  for (const region of regions) {
    const natural = wallRegionContentHeight(region);
    const halfCourse =
      region.classList.contains("wall-region-stack") ||
      region.classList.contains("wall-region-photos");
    const kitchenMobile = tightKitchen && region.classList.contains("kitchen-region");
    const footMobile = tightKitchen && region.classList.contains("wall-region-foot");
    const nextPx = kitchenMobile
      ? natural + 6
      : footMobile
        ? natural + 4
        : halfCourse
          ? snapStackRegionHeight(natural, course)
          : snapWholeCourses(natural, course);
    const currentPx = Number.parseFloat(getComputedStyle(region).minHeight);
    if (!Number.isFinite(currentPx) || Math.abs(currentPx - nextPx) > 0.25) {
      region.style.minHeight = `${nextPx}px`;
    }
    if (region.classList.contains("wall-region-stack")) {
      balanceStackRegionPadding(region);
    }
  }
}