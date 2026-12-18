import { reachGoal } from './analytics.js';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import logo from './assets/logo.png';
import hero from './assets/hero.webp';
import { currentRole, demoAccounts, signIn, signOut } from './auth.js';
import './style.css';
import './login.css';

function Login() {
  const params = new URLSearchParams(location.search);
  const [role,setRole] = useState(params.get('role') === 'partner' ? 'partner' : 'owner');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [visible,setVisible] = useState(false);
  const [error,setError] = useState('');
  const active = currentRole();
  function choose(next) { setRole(next);setEmail('');setPassword('');setError(''); }
  function submit(event) {
    event.preventDefault();
    try {
      if (!signIn(role,email,password)) { setError('Проверьте роль, электронную почту и пароль.'); return; }
      reachGoal('account_login', { role });
      reachGoal(role === 'owner' ? 'owner_login' : 'partner_login');
      const section = params.get('role') === role ? params.get('section') : '';
      location.assign(demoAccounts[role].page + (section && /^[a-z]+$/.test(section) ? '#' + section : ''));
    } catch { setError('Не удалось начать сеанс в этом браузере.'); }
  }
  return <><header className="top wrap"><a className="brand" href="./"><img src={logo} alt="Хвост рядом"/></a><nav><a href="./">Главная</a><a href="./catalog.html">Каталог</a></nav></header><main className="wrap login-layout"><section className="login-picture"><img src={hero} alt="Собака и кошка"/><div><h1>Забота начинается<br/>рядом.</h1></div></section><section className="login-card"><h2>Вход в аккаунт</h2><p>Выберите, с каким кабинетом хотите работать.</p>{active&&<div className="login-session">Вы вошли как {demoAccounts[active].label.toLowerCase()}. <a href={demoAccounts[active].page}>Открыть кабинет</a> <button onClick={signOut}>Выйти</button></div>}<div className="login-roles" role="group" aria-label="Роль">{Object.entries(demoAccounts).map(([id,account])=><button type="button" key={id} aria-pressed={id===role} onClick={()=>choose(id)}>{account.label}</button>)}</div><form onSubmit={submit}><label>Электронная почта<input type="email" autoComplete="username" value={email} onChange={event=>setEmail(event.target.value)} required/></label><label>Пароль<div className="password-field"><input type={visible?'text':'password'} autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)} required/><button type="button" onClick={()=>setVisible(!visible)}>{visible?'Скрыть':'Показать'}</button></div></label>{error&&<p role="alert" className="login-error">{error}</p>}<button className="login-submit">Войти</button></form><div className="login-demo"><strong>Демонстрационный аккаунт</strong><p>Для проверки функций используйте готовый аккаунт.</p><button type="button" onClick={()=>{setEmail(demoAccounts[role].email);setPassword(demoAccounts[role].password);setError('');}}>Подставить данные для входа</button></div></section></main></>;
}
createRoot(document.getElementById('root')).render(<Login/>);
