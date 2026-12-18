import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import logo from './assets/logo.png';
import dog from './assets/dog.webp';
import cat from './assets/cat.webp';
import { services } from './model.js';
import './style.css';
import './catalog.css';

const photos = import.meta.glob('./assets/*.webp', { eager: true, query: '?url', import: 'default' });
const products = [
  { title: 'Сухой корм для собак', description: 'Для взрослых собак, 2 кг', price: 1290, group: 'Для собак', photo: dog },
  { title: 'Поводок для прогулок', description: 'Нейлон, 3 м', price: 690, group: 'Для собак', photo: dog },
  { title: 'Влажный корм для кошек', description: 'Для взрослых кошек, 6 × 85 г', price: 420, group: 'Для кошек', photo: cat },
  { title: 'Комкующийся наполнитель', description: 'Без отдушки, 5 л', price: 560, group: 'Для кошек', photo: cat },
];
const servicePrices = [1600, 900, 600, 1500, 1700];
const serviceUnits = ['сеанс', 'визит', '30 минут', 'приём', 'сутки'];
const offers = services.map(([title, description, photo], index) => ({
  title, description, photo: photos['./assets/' + photo] ?? dog,
  price: servicePrices[index], unit: serviceUnits[index], group: 'Услуги',
}));
const filters = ['Всё', 'Для собак', 'Для кошек', 'Услуги'];
const prices = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });

function Catalog() {
  const [status, setStatus] = useState('');
  function record(item, group) {
    try {
      const data = JSON.parse(localStorage.getItem('hvost-owner-demo-v1') || '{}');
      const records = data[group] || [];
      const entry = { id: crypto.randomUUID(), title: item.title, notes: prices.format(item.price), petId: data.pets?.[0]?.id || 'luna' };
      localStorage.setItem('hvost-owner-demo-v1', JSON.stringify({ ...data, [group]: [...records, entry] }));
      setStatus(group === 'orders' ? 'Добавлено в мои заказы (демо).' : 'Добавлено в избранное.');
    } catch { setStatus('Не удалось сохранить предложение.'); }
  }
  const [filter, setFilter] = useState(() => {
    const requested = new URLSearchParams(location.search).get('type');
    return filters.includes(requested) ? requested : 'Всё';
  });
  const items = [...products, ...offers].filter(item => filter === 'Всё' || filter === item.group);

  return <>
    <header className="top wrap">
      <a className="brand" href="./" aria-label="Хвост рядом, главная"><img src={logo} alt="Хвост рядом" /></a>
      <nav aria-label="Навигация"><a href="./">Главная</a><a href="./#feedback">Обратная связь</a></nav>
      <a className="city" href="./account.html">Личный кабинет</a>
    </header>
    <main className="wrap catalog-page">
      <h1>Товары и услуги для питомцев</h1>
      <p className="catalog-intro">Демонстрационный каталог. Цены приведены для примера.</p>
      <div className="catalog-filters" role="group" aria-label="Категории">
        {filters.map(label => <button key={label} type="button" aria-pressed={filter === label}
          onClick={() => setFilter(label)}>{label}</button>)}
      </div>
      <p role="status">{status}</p>
      <ul className="catalog-grid" aria-label="Предложения" aria-live="polite">
        {items.map(item => <li key={item.title}>
          <article className="catalog-card">
            <img src={item.photo} alt="" loading="lazy" />
            <div className="catalog-card-content">
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <strong>{item.unit ? 'от ' : ''}{prices.format(item.price)}{item.unit ? ' / ' + item.unit : ''}</strong>
              <div className="catalog-actions"><button onClick={() => record(item, 'orders')}>{item.unit ? 'Записаться' : 'Заказать'}</button><button onClick={() => record(item, 'favorites')}>♡</button></div>
            </div>
          </article>
        </li>)}
      </ul>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<Catalog />);
