import { reachGoal } from './analytics.js';
import { accountHref, currentRole } from './auth.js';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { details, draftKey, readDraft, services } from './model.js';
import './style.css';

const images = Object.fromEntries(Object.entries(
  import.meta.glob('./assets/*', { eager: true, query: '?url', import: 'default' }),
).map(([path, url]) => [path.split('/').at(-1), url]));

function App() {
  const [district, setDistrict] = useState('');
  const [service, setService] = useState('');
  const [results, setResults] = useState(null);
  const [dialogTitle, setDialogTitle] = useState('');
  const [draft, setDraft] = useState(readDraft);
  const [feedbackStatus, setFeedbackStatus] = useState('');
  const resultsRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (results) resultsRef.current.scrollIntoView({ block: 'center' });
  }, [results]);

  useEffect(() => {
    if (dialogTitle && !dialogRef.current.open) dialogRef.current.showModal();
  }, [dialogTitle]);

  function submitSearch(event) {
    event.preventDefault();
    setResults({ district, service });
  }

  function findService(selectedService) {
    setService(selectedService);
    setResults({ district, service: selectedService });
  }

  function updateDraft(field, value) {
    setDraft(current => ({ ...current, [field]: value }));
  }

  function saveDraft(event) {
    event.preventDefault();
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft));
      setFeedbackStatus('Черновик сохранён в этом браузере.');
    } catch {
      setFeedbackStatus('Браузер не разрешил сохранять черновики.');
    }
  }

  return (<>
  <header className="top wrap">
    <a className="brand" href="#" aria-label="Хвост рядом, главная"><img src={images["logo.png"]} alt="Хвост рядом" /></a>
    <nav aria-label="Разделы сайта"><a href="./catalog.html">Каталог</a><a href="./catalog.html?type=Услуги">Услуги</a><a href="./catalog.html?type=Товары">Товары</a><a href="./account.html#pets">Карточка питомца</a><a href="./partner.html">Партнёрам</a></nav>
    <a className="city" href={accountHref()}>{currentRole() ? 'Личный кабинет' : 'Войти'}</a>
  </header>
  <main>
    <section className="hero" aria-labelledby="headline">
      <div className="hero-art" aria-hidden="true"></div>
      <span className="hero-lettering" aria-hidden="true">ХВОСТ РЯДОМ</span>
      <div className="hero-art hero-pets" aria-hidden="true"></div>
      <div className="wrap hero-inner">
        <h1 id="headline">Всё для питомца.<br />Рядом.</h1>
        <form id="search" className="search" onSubmit={submitSearch}>
          <label><span className="sr">Район Москвы</span><select name="district" value={district} onChange={event => setDistrict(event.target.value)} aria-label="Район Москвы"><option value="">Район Москвы</option><option>Арбат</option><option>Сокольники</option><option>Хамовники</option></select></label>
          <label><span className="sr">Услуга</span><select name="service" value={service} onChange={event => setService(event.target.value)} aria-label="Выберите услугу"><option value="">Выберите услугу</option><option>Груминг</option><option>Зооняни</option><option>Выгул</option><option>Ветклиники</option><option>Зооотели</option></select></label>
          <button type="submit">Найти</button>
        </form>
      </div>
    </section>
    <section id="services" className="wrap section" aria-label="Услуги для питомцев">
      <div className="tiles">
        <button className="tile" onClick={() => location.assign("./catalog.html?type=Услуги&category=" + encodeURIComponent("Груминг"))}><span>Груминг</span><img src={images["groom.webp"]} alt="" /></button>
        <button className="tile" onClick={() => location.assign("./catalog.html?type=Услуги&category=" + encodeURIComponent("Зооняни"))}><span>Зооняни</span><img src={images["sitter.webp"]} alt="" /></button>
        <button className="tile" onClick={() => location.assign("./catalog.html?type=Услуги&category=" + encodeURIComponent("Выгул"))}><span>Выгул</span><img src={images["walk.webp"]} alt="" /></button>
        <button className="tile" onClick={() => location.assign("./catalog.html?type=Услуги&category=" + encodeURIComponent("Ветклиники"))}><span>Ветклиники</span><img src={images["vet.webp"]} alt="" /></button>
      </div>
      <div id="results" className="results" ref={resultsRef} hidden={!results} aria-live="polite">
        {results && <>
          <h2>{results.service || 'Услуги для питомцев'}</h2>
          <p>Демонстрационные предложения · {results.district || 'Москва'}</p>
          <ul>{services.filter(([name]) => !results.service || name === results.service)
            .map(([name, description]) => <li key={name}>{description}</li>)}</ul>
        </>}
      </div>
    </section>
    <section id="goods" className="wrap goods" aria-label="Товары для питомцев">
      <button className="goods-card dog" onClick={() => setDialogTitle("Для собак")}>Для собак</button>
      <button className="goods-card cat" onClick={() => setDialogTitle("Для кошек")}>Для кошек</button>
    </section>
    <section id="profile" className="wrap section">
      <div className="profile" id="open-profile"><a href="./account.html#pets"><strong>Карточка питомца</strong></a><span>Рацион · Визиты · Напоминания</span><a className="outline" href="./account.html#ai">ИИ-подбор</a></div>
    </section>
    <section id="feedback" className="wrap feedback">
      <div className="feedback-intro"><h2>Обратная связь</h2><p>Задайте вопрос или предложите улучшение.</p><img src={images["feedback.webp"]} alt="" /></div>
      <form id="feedback-form" onSubmit={saveDraft}>
        <label>Тема обращения<select name="topic" value={draft.topic} onChange={event => updateDraft("topic", event.target.value)} required><option value="">Выберите тему</option><option>Вопрос о сервисе</option><option>Предложение</option><option>Партнёрство</option></select></label>
        <div className="fields"><label>Имя<input name="name" value={draft.name} onChange={event => updateDraft("name", event.target.value)} autoComplete="given-name" required maxLength="80" /></label><label>Электронная почта<input type="email" name="email" value={draft.email} onChange={event => updateDraft("email", event.target.value)} autoComplete="email" required maxLength="254" /></label></div>
        <label>Сообщение<textarea name="message" value={draft.message} onChange={event => updateDraft("message", event.target.value)} rows="3" required maxLength="1500"></textarea></label>
        <div className="form-actions"><button type="submit">Сохранить черновик</button><span>Демо-форма. Черновик остаётся в этом браузере.</span></div>
        <p id="feedback-status" role="status">{feedbackStatus}</p>
      </form>
    </section>
  </main>
  <footer><nav className="wrap" aria-label="Ссылки в подвале"><a href="./catalog.html">Каталог</a><a href={import.meta.env.BASE_URL + "presentation.pdf"}>Презентация проекта</a><a href="./partner.html">Партнёрам</a><a href="#feedback">Обратная связь</a><button type="button" id="privacy" onClick={() => setDialogTitle("Данные и конфиденциальность")}>Данные и конфиденциальность</button></nav>
    <div className="wrap footer-project">
      <div><strong>Хвост рядом — учебный проект</strong><p>Демонстрационная версия цифровой платформы товаров и услуг для домашних питомцев. Автор проекта — Привезенцева Виолетта.</p></div>
      <div className="footer-social" aria-label="Наши каналы">
        <a href="https://t.me/+OlJkbEEUQBQ2MTky" onClick={() => reachGoal('telegram_click')} target="_blank" rel="noopener noreferrer" aria-label="Канал Хвост рядом в Telegram" title="Telegram"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.8 3.4 2.9 10.7c-1.3.5-1.3 1.2-.2 1.6l4.8 1.5 11.1-7c.5-.3 1-.1.6.3l-9 8.2-.3 4.7c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.9c.3-1.2-.4-1.8-1-1.7Z"/></svg></a>
        <a href="https://max.ru/join/ucBYukCoxfoU6zfM4wKNc_o3xiwhgyxRm0NUaQIXQH8" onClick={() => reachGoal('max_click')} target="_blank" rel="noopener noreferrer" aria-label="Канал Хвост рядом в MAX" title="MAX"><span className="max-icon" aria-hidden="true">MAX</span></a>
      </div>
    </div>
  </footer>
  <dialog id="details" aria-labelledby="details-title" ref={dialogRef} onClose={() => setDialogTitle("")}><div className="dialog-body"><form method="dialog"><button className="close" aria-label="Закрыть">×</button></form><h2 id="details-title">{dialogTitle}</h2><div id="details-content">{details[dialogTitle]?.map(line => <p key={line}>{line}</p>)}</div></div></dialog>
  </>);
}

createRoot(document.getElementById("root")).render(<App />);
