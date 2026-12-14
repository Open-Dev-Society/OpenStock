// The landers-lab builder's motion gate (window.originkitMotion): it holds animations that are out of view. OpenStock
// doesn't load it, so this is undefined here and each caller falls back to an IntersectionObserver.
type MotionGate = { watch?: (el: Element, cb: (state: { active: boolean }) => void) => () => void };
export const motionGate = () => (window as Window & { originkitMotion?: MotionGate }).originkitMotion;
