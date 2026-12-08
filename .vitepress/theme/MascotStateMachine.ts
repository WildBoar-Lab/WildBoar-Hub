import type { State } from "./MascotDialogues";
const priority: Partial<Record<State, number>> = {
  sleeping: 1,
  curious: 2,
  happy: 3,
  wake: 4,
  download: 5,
  update: 5,
  offline: 6,
  error: 6,
  catalog: 7,
};
export class MascotStateMachine {
  state: State;
  private until = 0;
  constructor(public resting: State) {
    this.state = resting;
  }
  reset(resting: State) {
    this.resting = resting;
    this.state = resting;
    this.until = 0;
  }
  receive(state: State, now: number, duration = 3600) {
    if (
      now < this.until &&
      (priority[this.state] ?? 0) > (priority[state] ?? 0)
    )
      return false;
    this.state = state;
    this.until = now + duration;
    return true;
  }
  tick(now: number) {
    if (now >= this.until) this.state = this.resting;
    return this.state;
  }
}
