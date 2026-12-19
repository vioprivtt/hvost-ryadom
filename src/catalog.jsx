import { reachGoal } from './analytics.js';
import { accountHref, currentRole } from './auth.js';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import logo from './assets/logo.png';
import dog from './assets/dog.webp';
import cat from './assets/cat.webp';
import { services } from './model.js';
import './style.css';
import { readStore, partnerKey, partnerDefaults } from './market.js';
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
const specialistNames = [['Анна Ковалёва','Студия Лапки'],['Мария Волкова','Зооняня рядом'],['Иван Соколов','Команда Добрый выгул'],['Ветцентр Лапа','Клиника Друг'],['Отель Уют','Зоогостиница Домик']];
const offers = services.flatMap(([title, description, photo], index) => specialistNames[index].map((specialist, variant) => ({
  id: `service-${index}-${variant}`, category: title, specialist,
  title, description, photo: photos['./assets/' + photo] ?? dog,
  price: servicePrices[index] + variant * 250, unit: serviceUnits[index], group: 'Услуги',
})));
const filters = ['Всё', 'Товары', 'Для собак', 'Для кошек', 'Услуги'];
const prices = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });

function Catalog() {
  const [status, setStatus] = useState('');
  const partner = readStore(partnerKey, partnerDefaults);
  const owner = readStore('hvost-owner-demo-v1');
  const pets = owner.pets || [{id:'luna',name:'Луна'}];
  const [petId,setPetId] = useState(pets[0]?.id || 'luna');
  const [date,setDate] = useState('');
  const [time,setTime] = useState('10:00');
  function record(item, group) {
    try {
      const data = JSON.parse(localStorage.getItem('hvost-owner-demo-v1') || '{}');
      const records = data[group] || [];
      if (group === 'orders' && item.unit && !date) { setStatus('Выберите дату записи.'); return; }
      if (group === 'orders' && item.unit && records.some(order => order.type === 'Услуга' && order.date === date && order.time === time && order.status !== 'Отменён')) { setStatus('Это время уже занято. Выберите другое.'); return; }
      const entry = { id: crypto.randomUUID(), title: item.title, specialist: item.specialist, notes: prices.format(item.price), price: Number(item.price), petId, status: 'Новый', type: item.unit ? 'Услуга' : 'Товар', date: item.unit ? date : '', time: item.unit ? time : '', customer: data.name || 'Марина', petName: pets.find(pet => pet.id === petId)?.name || 'Луна' };
      localStorage.setItem('hvost-owner-demo-v1', JSON.stringify({ ...data, [group]: [...records, entry] }));
      if (group === 'orders') reachGoal('order_created', { type: item.unit ? 'service' : 'product' });
      setStatus(group === 'orders' ? 'Добавлено в мои заказы (демо).' : 'Добавлено в избранное.');
    } catch { setStatus('Не удалось сохранить предложение.'); }
  }
  const categories = ['Все услуги', ...services.map(([name]) => name)];
  const [category, setCategory] = useState(() => { const value = new URLSearchParams(location.search).get('category'); return categories.includes(value) ? value : 'Все услуги'; });
  const [filter, setFilter] = useState(() => {
    const requested = new URLSearchParams(location.search).get('type');
    return filters.includes(requested) ? requested : 'Всё';
  });
  const customOffers = partner.offers.filter(item => item.active !== false).map(item => ({...item, price:Number(item.price), specialist:partner.profile.name, category:item.category || item.title, group:item.kind==='Услуга'?'Услуги':item.group, unit:item.kind==='Услуга'?'сеанс':undefined, photo:item.group==='Для кошек'?cat:dog}));
  const items = [...products, ...offers, ...customOffers].filter(item => (filter === 'Всё' || filter === item.group || (filter === 'Товары' && !item.unit)) && (filter !== 'Услуги' || category === 'Все услуги' || category === item.category));

  return <>
    <header className="top wrap">
      <a className="brand" href="./" aria-label="Хвост рядом, главная"><img src={logo} alt="Хвост рядом" /></a>
      <nav aria-label="Разделы сайта"><a href="./catalog.html">Каталог</a><a href="./catalog.html?type=Услуги">Услуги</a><a href="./catalog.html?type=Товары">Товары</a><a href="./account.html#pets">Карточка питомца</a><a href="./partner.html">Партнёрам</a></nav>
      <a className="city" href={accountHref()}>{currentRole() ? 'Личный кабинет' : 'Войти'}</a>
    </header>
    <main className="wrap catalog-page">
      <h1>{filter === 'Услуги' ? 'Услуги для питомцев' : 'Товары и услуги для питомцев'}</h1>
      <p className="catalog-intro">Демонстрационный каталог. Цены приведены для примера.</p>
      <div className="catalog-filters" role="group" aria-label="Категории">
        {filters.map(label => <button key={label} type="button" aria-pressed={filter === label}
          onClick={() => {setFilter(label);setCategory('Все услуги');}}>{label}</button>)}
      </div>
      {filter === 'Услуги' && <div className="catalog-filters" role="group" aria-label="Виды услуг">{categories.map(label => <button key={label} aria-pressed={category === label} onClick={() => setCategory(label)}>{label}</button>)}</div>}
      <div className="catalog-booking"><label>Питомец<select value={petId} onChange={event=>setPetId(event.target.value)}>{pets.map(pet=><option key={pet.id} value={pet.id}>{pet.name}</option>)}</select></label><label>Дата услуги<input type="date" min={new Date().toLocaleDateString('en-CA')} value={date} onChange={event=>setDate(event.target.value)}/></label><label>Время<input type="time" value={time} onChange={event=>setTime(event.target.value)}/></label></div><p role="status">{status}</p>
      <ul className="catalog-grid" aria-label="Предложения" aria-live="polite">
        {items.map(item => <li key={item.id || item.title}>
          <article className="catalog-card">
            <img src={item.photo} alt="" loading="lazy" />
            <div className="catalog-card-content">
              <h2>{item.title}</h2>
              {item.specialist && <p><strong>{item.specialist}</strong></p>}<p>{item.description}</p>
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
