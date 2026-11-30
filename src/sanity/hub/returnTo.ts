// Which hub page Danny left from, so the top bar and Publish can take him back there.
// Kept for the browser tab only. Cleared when he's back on the hub.

const KEY = "fs-hub-return";

const LABELS: Record<string, string> = {
  food: "Back to food menu",
  drinks: "Back to wine & drinks",
  tonight: "Back to hide or show",
};

/** Call right before leaving the hub for an edit screen. `screen` is the hub page, or "" for Home. */
export function leaveHub(screen = "") {
  sessionStorage.setItem(KEY, screen);
}

/** Call when the hub shows, so a later Publish elsewhere doesn't jump to it. */
export function backOnHub() {
  sessionStorage.removeItem(KEY);
}

/** Where "back" goes: null if he didn't come from the hub. */
export function hubReturn(basePath: string) {
  const screen = sessionStorage.getItem(KEY);
  if (screen === null) return null;
  return {
    path: screen ? `${basePath}/home/${screen}` : `${basePath}/home`,
    label: LABELS[screen] ?? "Back to home",
  };
}
