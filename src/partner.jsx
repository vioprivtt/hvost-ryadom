import { reportLoginGoal } from './analytics.js';
import { requireRole, signOut } from './auth.js';
import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import logo from './assets/logo.png';
import grooming from './assets/groom.webp';
import { ownerKey, partnerKey, partnerDefaults, statuses, money, readStore, writeStore, changeOrder, subscriptionCost } from './market.js';
import './style.css';
import './account.css';
import './partner.css';

const sections = { overview: 'Обзор', profile: 'Мой профиль', offers: 'Товары и услуги', orders: 'Заказы', calendar: 'Календарь', clients: 'Клиенты', messages: 'Сообщения', reviews: 'Отзывы', finances: 'Финансы', analytics: 'Аналитика', promos: 'Продвижение', employees: 'Сотрудники', subscription: 'Подписка', settings: 'Настройки' };
const fields = {
  profile: [['name','Название'],['description','Описание'],['district','Район работы'],['experience','Опыт работы']],
  offers: [['title','Название'],['kind','Тип',['Услуга','Товар']],['group','Категория',['Для собак','Для кошек','Услуги']],['description','Описание'],['price','Цена, ₽','number']],
  calendar: [['title','Событие'],['date','Дата','date'],['time','Время','time']],
  promos: [['title','Название акции'],['discount','Скидка, %','number'],['code','Промокод']],
  employees: [['name','Имя'],['role','Должность']],
  settings: [['email','Электронная почта','email'],['phone','Телефон','tel'],['notifications','Уведомления',['Да','Нет']]],
};
function Editor({ group, value, submit, close }) {
  return <form className="account-form" onSubmit={event=>{event.preventDefault();submit(Object.fromEntries(new FormData(event.currentTarget)));}}>{fields[group].map(([name,label,type])=><label key={name}>{label}{Array.isArray(type)?<select name={name} defaultValue={value[name]||type[0]}>{type.map(option=><option key={option}>{option}</option>)}</select>:<input name={name} type={type||'text'} min={type==='number'?0:undefined} max={name==='discount'?100:undefined} defaultValue={value[name]||''} required={!['email','phone'].includes(name)}/>}</label>)}<div className="account-actions"><button className="primary">Сохранить</button>{close&&<button type="button" onClick={close}>Отмена</button>}</div></form>;
}
function Partner() {
  const [partner,setPartner]=useState(()=>readStore(partnerKey,partnerDefaults));
  const [owner,setOwner]=useState(()=>readStore(ownerKey));
  const [page,setPage]=useState(()=>Object.hasOwn(sections,location.hash.slice(1))?location.hash.slice(1):'overview');
  const [edit,setEdit]=useState(null);
  const [filter,setFilter]=useState('Все');
  const [client,setClient]=useState('');
  const [reply,setReply]=useState('');
  const [notice,setNotice]=useState('');
  useEffect(()=>{const refresh=()=>{setOwner(readStore(ownerKey));setPartner(readStore(partnerKey,partnerDefaults));};window.addEventListener('storage',refresh);window.addEventListener('focus',refresh);return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('focus',refresh);};},[]);
  const orders=owner.orders||[];
  const completed=orders.filter(order=>order.status==='Завершён');
  const revenue=completed.reduce((total,order)=>total+Number(order.price||0),0);
  const cost=subscriptionCost(partner.employees.length);
  const reviews=orders.filter(order=>order.review);
  const messages=owner.messages||[];
  const clients=[...new Set(orders.map(order=>order.customer||owner.name||'Марина'))];
  const upcoming=orders.filter(order=>order.type==='Услуга'&&['Подтверждён','В работе'].includes(order.status));
  function go(id){setPage(id);location.hash=id;setEdit(null);setNotice('');}
  function save(next){try{writeStore(partnerKey,next);setPartner(next);setNotice('Изменения сохранены');}catch{setNotice('Не удалось сохранить изменения');}}
  function update(group,values){const rows=partner[group];const item={ ...edit,...values,id:edit?.id||crypto.randomUUID() };save({...partner,[group]:edit?.id?rows.map(row=>row.id===item.id?item:row):[...rows,item]});setEdit(null);}
  function changeStatus(order,status){if(status==='Подтверждён'&&order.type==='Услуга'&&partner.calendar.some(item=>item.date===order.date&&item.time===order.time)){setNotice('В это время есть событие в вашем календаре.');return;}changeOrder(order.id,status);setOwner(readStore(ownerKey));setNotice('Статус обновлён в кабинете владельца');}
  function showEditor(group){return edit&&<Editor key={edit.id||'new'} group={group} value={edit} submit={values=>update(group,values)} close={()=>setEdit(null)}/>;}
  function items(group){return <div className="account-list">{partner[group].length===0&&<p className="muted">Пока нет записей.</p>}{partner[group].map(item=><article key={item.id}><div><strong>{item.title||item.name}</strong><p>{[item.description,item.role,item.date,item.time,item.price!==undefined?money(item.price):'',item.discount?`${item.discount}% · ${item.code}`:'',item.active===false?'Скрыто':''].filter(Boolean).join(' · ')}</p></div><div className="account-actions"><button onClick={()=>setEdit(item)}>Изменить</button>{group==='offers'?<button onClick={()=>save({...partner,offers:partner.offers.map(row=>row.id===item.id?{...row,active:row.active===false}:row)})}>{item.active===false?'Опубликовать':'Скрыть'}</button>:<button disabled={group==='employees'&&partner.employees.length===1} onClick={()=>save({...partner,[group]:partner[group].filter(row=>row.id!==item.id)})}>Удалить</button>}</div></article>)}</div>;}
  function stats(){return <div className="account-grid">{[['orders','Новые заявки',orders.filter(order=>!order.status||order.status==='Новый').length],['finances','Выручка',money(revenue)],['orders','Завершённые заказы',completed.length],['reviews','Средняя оценка',reviews.length?(reviews.reduce((sum,order)=>sum+Number(order.review.rating),0)/reviews.length).toFixed(1):'—']].map(([id,title,value],index)=><button className="metric" key={index} onClick={()=>go(id)}><span>{title}</span><strong>{value}</strong><small>Открыть →</small></button>)}</div>;}
  return <><header className="top wrap"><a className="brand" href="./"><img src={logo} alt="Хвост рядом"/></a><nav><a href="./catalog.html">Каталог</a><a href="./account.html">Кабинет владельца</a></nav><div className="owner-name">Специалист <button className="logout" onClick={signOut}>Выйти</button></div></header><main className="account-shell wrap partner-shell"><aside className="account-sidebar"><div className="sidebar-title">Кабинет специалиста</div>{Object.entries(sections).map(([id,title])=><button key={id} onClick={()=>go(id)} aria-current={page===id?'page':undefined}>{title}<span>›</span></button>)}</aside><section className="account-main"><div className="account-heading"><div><p className="eyebrow">ХВОСТ РЯДОМ / ДЛЯ ПАРТНЁРОВ</p><h1>{sections[page]}</h1></div><span className="outline">Специалист · {money(cost)}/мес.</span></div>
  {page==='overview'&&<><div className="owner-hero"><div><h2>{partner.profile.name}</h2><p>Управляйте предложениями и работайте с клиентами.</p><button className="primary" onClick={()=>go('orders')}>Открыть заявки</button></div><img src={grooming} alt="Уход за питомцем"/></div>{stats()}<div className="account-panel"><h2>Ближайшие записи</h2>{upcoming.length?upcoming.map(order=><p key={order.id}>{order.date} {order.time} · {order.title} · {order.petName}</p>):<p className="muted">Пока нет подтверждённых записей.</p>}<button onClick={()=>go('calendar')}>Календарь</button></div></>}
  {page==='profile'&&<div className="account-panel"><h2>Публичная карточка</h2><Editor group="profile" value={partner.profile} submit={values=>save({...partner,profile:values})}/></div>}
  {['offers','calendar','promos','employees'].includes(page)&&<div className="account-panel"><h2>{{offers:'Моя витрина',calendar:'Расписание',promos:'Акции и промокоды',employees:'Моя команда'}[page]}</h2>{page==='calendar'&&upcoming.map(order=><p key={order.id}>{order.date} {order.time} · {order.title} · {order.petName}</p>)}{page==='employees'&&<p>Стоимость подписки {money(cost)} в месяц.</p>}{page==='promos'&&<p className="muted">Акции сохраняются в демо-кабинете.</p>}{items(page)}<button className="primary" onClick={()=>setEdit({})}>+ Добавить</button>{showEditor(page)}</div>}
  {page==='orders'&&<div className="account-panel"><h2>Заявки владельцев</h2><div className="account-actions">{['Все',...statuses].map(value=><button className={filter===value?'primary':''} key={value} onClick={()=>setFilter(value)}>{value}</button>)}</div><div className="account-list">{orders.filter(order=>filter==='Все'||(order.status||'Новый')===filter).map(order=><article key={order.id}><div><strong>{order.title}</strong><p>{order.customer||owner.name||'Марина'} · {order.petName||'Питомец'} · {order.date} {order.time} · {order.price?money(order.price):order.notes}</p><small>{order.type||'Покупка'}</small></div><label className="pet-select">Статус<select value={order.status||'Новый'} onChange={event=>changeStatus(order,event.target.value)}>{statuses.map(value=><option key={value}>{value}</option>)}</select></label></article>)}</div>{!orders.length&&<p className="muted">Закажите товар или услугу в каталоге, чтобы проверить работу заявок.</p>}</div>}
  {page==='clients'&&<div className="account-panel"><h2>Клиентская база</h2>{clients.length===0&&<p className="muted">Клиенты появятся после первого заказа.</p>}{clients.map(name=><button key={name} onClick={()=>setClient(name)}>{name}</button>)}{client&&<div className="account-list"><h3>{client}</h3>{orders.filter(order=>(order.customer||owner.name||'Марина')===client).map(order=><article key={order.id}><strong>{order.title}</strong><span>{order.status||'Новый'} · {order.petName}</span></article>)}</div>}</div>}
  {page==='messages'&&<div className="account-panel"><h2>Входящие сообщения</h2>{!messages.length&&<p className="muted">Пока нет сообщений от владельцев.</p>}{messages.map(message=><div className="partner-thread" key={message.id}><strong>{owner.name||'Марина'} · {message.title}</strong><p>{message.notes}</p>{partner.replies[message.id]&&<p className="recommendation">Ваш ответ: {partner.replies[message.id]}</p>}<form className="account-form" onSubmit={event=>{event.preventDefault();const value=new FormData(event.currentTarget).get('reply');save({...partner,replies:{...partner.replies,[message.id]:value}});event.currentTarget.reset();}}><label>Ответ<input name="reply" required/></label><button className="primary">Ответить</button></form></div>)}</div>}
  {page==='reviews'&&<div className="account-panel"><h2>Отзывы клиентов</h2>{!reviews.length&&<p className="muted">После завершения заказа владелец сможет оставить отзыв.</p>}{reviews.map(order=><article className="partner-thread" key={order.id}><strong>{order.title} · {'★'.repeat(Number(order.review.rating))}</strong><p>{order.review.text}</p><form className="account-form" onSubmit={event=>{event.preventDefault();save({...partner,replies:{...partner.replies,['review-'+order.id]:new FormData(event.currentTarget).get('reply')}});}}><label>Ваш ответ<input name="reply" defaultValue={partner.replies['review-'+order.id]||''} required/></label><button className="primary">Сохранить ответ</button></form></article>)}</div>}
  {page==='finances'&&<div className="account-panel"><h2>Доходы и расходы</h2>{[['Выручка',revenue],['Комиссия 10%',revenue*.1],['Подписка',cost],['Доход после платежей платформе',revenue*.9-cost]].map(([label,value])=><div className="finance-row" key={label}><span>{label}</span><strong>{money(value)}</strong></div>)}<p className="muted">Демонстрационный расчёт по завершённым заказам.</p></div>}
  {page==='analytics'&&<><div className="account-panel"><h2>Воронка заказов</h2>{statuses.map(status=>{const count=orders.filter(order=>(order.status||'Новый')===status).length;return <div className="bar-row" key={status}><span>{status}</span><div><i style={{width:`${orders.length?count/orders.length*100:0}%`}}/></div><b>{count}</b></div>;})}</div><div className="account-panel"><h2>Средний чек</h2><strong className="large-number">{money(completed.length?revenue/completed.length:0)}</strong><p>Завершённых заказов: {completed.length}</p></div></>}
  {page==='subscription'&&<div className="account-panel"><h2>Тариф «Специалист»</h2><strong className="large-number">{money(cost)} / мес.</strong><p>690 ₽ за первого сотрудника и 500 ₽ за каждого дополнительного.</p><p>Подключено сотрудников: {partner.employees.length}</p><button className="primary" onClick={()=>go('employees')}>Управлять сотрудниками</button></div>}
  {page==='settings'&&<div className="account-panel"><h2>Настройки кабинета</h2><Editor group="settings" value={partner.settings} submit={values=>save({...partner,settings:values})}/></div>}
  <p role="status" className="muted">{notice}</p><p className="muted">Демонстрационный кабинет · изменения сохраняются в браузере.</p></section></main></>;
}
if (requireRole('partner')) {
  createRoot(document.getElementById('root')).render(<Partner/>);
  reportLoginGoal('partner');
};
