
export function ensureRoot(idNodo:string): HTMLElement {
  let el = document.getElementById(idNodo);
  if (!el) {
    el = document.createElement("div");
    el.id = idNodo;
    document.body.appendChild(el);
  }
  return el;
}