const sessionKey = 'hvost-demo-session';
export const demoAccounts = {
  owner: { email: 'owner@hvost-ryadom.site', password: 'Hvost2027!', label: 'Владелец питомца', page: './account.html' },
  partner: { email: 'partner@hvost-ryadom.site', password: 'Partner2027!', label: 'Специалист', page: './partner.html' },
};
export function currentRole() {
  try { const role = sessionStorage.getItem(sessionKey); return Object.hasOwn(demoAccounts, role) ? role : null; } catch { return null; }
}
export function signIn(role, email, password) {
  const account = demoAccounts[role];
  if (!account || account.email !== email.trim().toLowerCase() || account.password !== password) return false;
  sessionStorage.setItem(sessionKey, role);
  return true;
}
export function signOut() { sessionStorage.removeItem(sessionKey); location.assign('./login.html'); }
export function accountHref() { const role = currentRole(); return role ? demoAccounts[role].page : './login.html'; }
export function requireRole(role) {
  if (currentRole() === role) return true;
  location.replace('./login.html?role=' + role + (location.hash ? '&section=' + encodeURIComponent(location.hash.slice(1)) : ''));
  return false;
}
