const counter = 115186509;
export function reachGoal(goal, params = {}) {
  try { if (typeof window.ym === 'function') window.ym(counter, 'reachGoal', goal, params); } catch { /* Analytics must not interrupt site actions. */ }
}

const pendingLogin = 'hvost-pending-login-goal';
export function queueLoginGoal(role) {
  try { sessionStorage.setItem(pendingLogin, role); } catch { reachGoal('account_login', { role }); reachGoal(role === 'owner' ? 'owner_login' : 'partner_login'); }
}
export function reportLoginGoal(role) {
  try {
    if (sessionStorage.getItem(pendingLogin) !== role) return;
    sessionStorage.removeItem(pendingLogin);
    reachGoal('account_login', { role });
    reachGoal(role === 'owner' ? 'owner_login' : 'partner_login');
  } catch { /* Analytics must not interrupt site actions. */ }
}
