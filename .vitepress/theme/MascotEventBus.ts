import type { State } from "./MascotDialogues";
export const mascotBus = new EventTarget();
export function mascotEvent(state: State) {
  mascotBus.dispatchEvent(new CustomEvent("state", { detail: state }));
}
