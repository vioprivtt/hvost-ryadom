import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import logo from './assets/logo.png';
import dog from './assets/dog.webp';
import cat from './assets/cat.webp';
import './style.css';
import './account.css';

const sections = { overview: 'Обзор', pets: 'Мои питомцы', health: 'Здоровье', food: 'Питание', calendar: 'Календарь', orders: 'Мои заказы', ai: 'AI-помощник', favorites: 'Избранное', messages: 'Сообщения', settings: 'Настройки' };
const initial = { name: 'Марина', email: '', address: '', pets: [{ id: 'luna', name: 'Луна', type: 'Собака', breed: 'Корги', weight: '12', birthday: '2023-05-12', notes: 'Активная, общительная' }], health: [], food: [], calendar: [], orders: [], favorites: [], messages: [] };
const key = 'hvost-owner-demo-v1';
function read() { try { return { ...initial, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return initial; } }
const schemas = {
  health: [['title','Процедура или осмотр'],['date','Дата','date'],['notes','Комментарий']],
  food: [['title','Корм или рацион'],['date','Дата','date'],['notes','Количество и особенности']],
  calendar: [['title','Событие'],['date','Дата','date'],['notes','Время и комментарий']],
  messages: [['title','Специалист'],['notes','Сообщение']],
};
function Account() {
  const [data,setData] = useState(read);
  const [page,setPage] = useState(() => Object.hasOwn(sections,location.hash.slice(1)) ? location.hash.slice(1) : 'overview');
  const [petId,setPetId] = useState(data.pets[0]?.id || '');
  const [editing,setEditing] = useState(null);
  const [notice,setNotice] = useState('');
  const [question,setQuestion] = useState('');
  const [answer,setAnswer] = useState('');
  const pet = data.pets.find(item=>item.id===petId) || data.pets[0];
  function save(next) { setData(next); try { localStorage.setItem(key,JSON.stringify(next)); setNotice('Сохранено в этом браузере'); } catch { setNotice('Не удалось сохранить данные'); } }
  function go(next) { setPage(next); location.hash=next; setEditing(null); setNotice(''); }
  function add(event,group) { event.preventDefault(); const values=Object.fromEntries(new FormData(event.currentTarget)); const item={ ...values,id:editing?.id || crypto.randomUUID(),petId:pet?.id }; const rows=data[group]; save({...data,[group]:editing?.id ? rows.map(row=>row.id===item.id?item:row):[...rows,item]}); setEditing(null); if(group==='pets')setPetId(item.id); }
  function remove(group,id) { save({...data,[group]:data[group].filter(row=>row.id!==id)}); }
  function records(group) { return data[group].filter(row=>!row.petId || row.petId===pet?.id); }
  function form(group,fields) { return <form className="account-form" onSubmit={event=>add(event,group)}>{fields.map(([name,label,type])=><label key={name}>{label}{name==='type'?<select name={name} defaultValue={editing?.[name]||'Собака'}>{['Собака','Кошка','Другое'].map(value=><option key={value}>{value}</option>)}</select>:<input name={name} type={type||'text'} defaultValue={editing?.[name]||''} required={name==='name'||name==='title'||name==='date'||group==='messages'}/>}</label>)}<div className="account-actions"><button className="primary">Сохранить</button><button type="button" onClick={()=>setEditing(null)}>Отмена</button></div></form>; }
  function list(group) { return <div className="account-list">{records(group).length===0?<p className="muted">Пока здесь нет записей.</p>:records(group).map(row=><article key={row.id}><div><strong>{row.title}</strong><p>{row.date} {row.notes}</p></div><div className="account-actions">{schemas[group]&&<button onClick={()=>setEditing({ ...row })}>Изменить</button>}<button onClick={()=>remove(group,row.id)}>Удалить</button></div></article>)}</div>; }
  return <><header className="top wrap"><a className="brand" href="./"><img src={logo} alt="Хвост рядом"/></a><nav><a href="./">Главная</a><a href="./catalog.html">Каталог</a></nav><span className="owner-name">{data.name}</span></header><main className="account-shell wrap"><aside className="account-sidebar"><div className="sidebar-title">Личный кабинет</div>{Object.entries(sections).map(([id,title])=><button key={id} onClick={()=>go(id)} aria-current={page===id?'page':undefined}>{title}<span>›</span></button>)}</aside><section className="account-main"><div className="account-heading"><div><p className="eyebrow">ХВОСТ РЯДОМ / ЛИЧНЫЙ КАБИНЕТ</p><h1>{page==='overview'?`Привет, ${data.name}!`:sections[page]}</h1></div>{data.pets.length>0&&<label className="pet-select">Питомец<select value={pet?.id} onChange={event=>{setPetId(event.target.value);setEditing(null);}}>{data.pets.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}</div>
  {page==='overview'&&<><div className="owner-hero"><div><h2>{pet?`Забота о ${pet.name}`:'Добавьте питомца'}</h2><p>Все покупки, записи и забота о питомце в одном месте.</p><button className="primary" onClick={()=>go('pets')}>Мои питомцы</button></div><img src={pet?.type==='Кошка'?cat:dog} alt="Питомец"/></div><div className="account-grid">{[['calendar','Ближайшие события',records('calendar').length],['orders','Заказы',records('orders').length],['health','Записи о здоровье',records('health').length],['food','Записи о питании',records('food').length]].map(([id,title,count])=><button className="metric" key={id} onClick={()=>go(id)}><span>{title}</span><strong>{count}</strong><small>Открыть →</small></button>)}</div><div className="account-panel"><h2>Подбор для питомца</h2><p>Найдите товары и услуги с учётом особенностей вашего питомца.</p><button className="primary" onClick={()=>go('ai')}>Спросить AI-помощника</button></div></>}
  {page==='pets'&&<><div className="account-grid">{data.pets.map(item=><article className="pet-card" key={item.id}><img src={item.type==='Кошка'?cat:dog} alt=""/><div><h2>{item.name}</h2><p>{item.type} · {item.breed} · {item.weight||'—'} кг</p><p>{item.notes}</p><button onClick={()=>setEditing(item)}>Редактировать</button></div></article>)}</div><button className="primary" onClick={()=>setEditing({})}>+ Добавить питомца</button>{editing&&form('pets',[['name','Кличка'],['type','Вид'],['breed','Порода'],['birthday','Дата рождения','date'],['weight','Вес, кг','number'],['notes','Особенности и аллергии']])}</>}
  {schemas[page]&&<div className="account-panel"><h2>{page==='messages'?'Переписка':page==='calendar'?'События питомца':page==='health'?'Медицинская история':'Дневник питания'}</h2>{page==='messages'&&<p className="muted">Демонстрационные сообщения сохраняются локально.</p>}{list(page)}<button className="primary" onClick={()=>setEditing({})}>{page==='messages'?'Новое сообщение':'+ Добавить запись'}</button>{editing&&form(page,schemas[page])}</div>}
  {['orders','favorites'].includes(page)&&<div className="account-panel"><h2>{page==='orders'?'Покупки и бронирования':'Сохранённые предложения'}</h2>{list(page)}<a className="primary" href="./catalog.html">Перейти в каталог</a></div>}
  {page==='ai'&&<div className="account-panel"><h2>Что подобрать для {pet?.name||'питомца'}?</h2><p>Демонстрационный подбор по каталогу и карточке питомца.</p><div className="account-actions">{['Подобрать корм','Найти грумера','Найти зооняню'].map(value=><button key={value} onClick={()=>{setQuestion(value);setAnswer('');}}>{value}</button>)}</div><form className="account-form" onSubmit={event=>{event.preventDefault();setAnswer(question.toLowerCase().includes('корм')?`Посмотрите корма для ${pet?.type==='Кошка'?'кошек':'собак'} в каталоге. Учитывайте возраст и ограничения: ${pet?.notes||'не указаны'}.`:'В каталоге доступны услуги груминга, зоонянь, выгула и ветеринарии. Сравните предложения по вашим потребностям.');}}><label>Ваш запрос<input value={question} onChange={event=>setQuestion(event.target.value)} required/></label><button className="primary">Получить рекомендацию</button></form>{answer&&<div className="recommendation"><p>{answer}</p><a href="./catalog.html">Открыть каталог →</a></div>}</div>}
  {page==='settings'&&<div className="account-panel"><h2>Мои данные</h2><form className="account-form" onSubmit={event=>{event.preventDefault();save({...data,...Object.fromEntries(new FormData(event.currentTarget))});}}>{[['name','Имя'],['email','Электронная почта'],['address','Адрес']].map(([name,label])=><label key={name}>{label}<input name={name} type={name==='email'?'email':'text'} defaultValue={data[name]} required={name==='name'}/></label>)}<button className="primary">Сохранить настройки</button></form></div>}
  <p role="status" className="muted">{notice}</p></section></main></>;
}
createRoot(document.getElementById('root')).render(<Account/>);
