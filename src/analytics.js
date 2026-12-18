const counter = 115186509;
export function reachGoal(goal, params = {}) {
  try { if (typeof window.ym === 'function') window.ym(counter, 'reachGoal', goal, params); } catch { /* Analytics must not interrupt site actions. */ }
}
