export const ownerKey = 'hvost-owner-demo-v1';
export const partnerKey = 'hvost-partner-demo-v1';
export const statuses = ['Новый', 'Подтверждён', 'В работе', 'Завершён', 'Отменён'];
export const money = value => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value || 0);
export function readStore(key, defaults = {}) {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return defaults; }
}
export function writeStore(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
export function changeOrder(id, status) {
  const owner = readStore(ownerKey);
  const orders = (owner.orders || []).map(order => order.id === id ? { ...order, status } : order);
  writeStore(ownerKey, { ...owner, orders });
  return orders;
}
export function subscriptionCost(count) { return 690 + Math.max(0, count - 1) * 500; }
export const partnerDefaults = { profile: { name: 'Анна — специалист по уходу', description: 'Уход за домашними питомцами', district: 'Сокольники', experience: '4 года' }, offers: [], employees: [{ id: 'anna', name: 'Анна', role: 'Специалист' }], calendar: [], promos: [], replies: {}, settings: { email: '', phone: '', notifications: 'Да' } };
