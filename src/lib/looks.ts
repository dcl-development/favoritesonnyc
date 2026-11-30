// Experimental looks for the home page. A look is a lighting mood laid over the same wall,
// sign and neon (nothing is reshaped). It lives on <html data-look="..."> so CSS can read it,
// and is picked with ?look=<id> in the URL (remembered for the browser session).
// No look set = the site as it ships.

export const LOOKS = [
  { id: "", label: "as built" },
  { id: "night", label: "night, lit" },
  { id: "golden", label: "golden hour" },
  { id: "blue", label: "blue hour" },
] as const;

export type LookId = (typeof LOOKS)[number]["id"];

export const LOOK_KEY = "fs-look";

const ids = LOOKS.map((l) => l.id).filter(Boolean) as string[];

/** Runs before paint (inline in the page) so a chosen look never flashes the default first. */
export const lookBootScript = `(()=>{try{var ids=${JSON.stringify(ids)},q=new URLSearchParams(location.search).get("look"),k="${LOOK_KEY}";if(q!==null){if(ids.indexOf(q)>-1)sessionStorage.setItem(k,q);else sessionStorage.removeItem(k);}var v=sessionStorage.getItem(k);if(v&&ids.indexOf(v)>-1)document.documentElement.dataset.look=v;}catch(e){}})();`;

export function currentLook(): LookId {
  const v = document.documentElement.dataset.look ?? "";
  return (ids.includes(v) ? v : "") as LookId;
}

export function setLook(id: LookId) {
  const root = document.documentElement;
  if (id) root.dataset.look = id;
  else delete root.dataset.look;
  try {
    if (id) sessionStorage.setItem(LOOK_KEY, id);
    else sessionStorage.removeItem(LOOK_KEY);
  } catch {
    // Blocked storage: the look just won't survive a reload.
  }
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("look", id);
  else url.searchParams.delete("look");
  window.history.replaceState(window.history.state, "", url);
}
