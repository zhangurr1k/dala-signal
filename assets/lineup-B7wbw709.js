import{A as e,O as t,S as n,T as r,a as i,c as a,f as o,h as s,k as c,n as l,o as u,p as d,r as f,s as p,t as m,u as h,w as g,x as _,y as v}from"./common-D9oH13Gq.js";var y=document.getElementById(`main`),b=n.filter(e=>e.role===`speaker`).length,x=n.length-b,S=new Set(n.map(e=>e.from)).size;y.innerHTML=`
<section class="page-head"><div class="wrap">
  <span class="num">02 / 06</span>
  <h1>${n.length} ${o(n.length,`голос`,`голоса`,`голосов`)}<br><em>большой</em> земли</h1>
  <div class="row">
    <p class="lede">Учёные, мастера и музыканты из ${S} ${o(S,`города`,`городов`,`городов`)}. Отмечайте звёздочкой тех, кого не хотите пропустить: их выступления подсветятся в расписании.</p>
    <div class="meta"><span><b>${b}</b>спикеров</span><span><b>${x}</b>артистов</span><span><b>3</b>трека</span></div>
  </div>
</div></section>

<div class="filters" id="filters"><div class="wrap">
  <div class="f-row">
    <label class="f-search"><span class="sr">Поиск по имени и теме</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="1.7"/></svg>
      <input class="input" id="q" type="search" placeholder="Имя, город, жанр…" autocomplete="off">
    </label>
    <div class="f-group" role="group" aria-label="Роль">
      <button class="chip" data-k="role" data-v="" aria-pressed="true">Все</button>
      <button class="chip" data-k="role" data-v="speaker" aria-pressed="false">Спикеры <small>${b}</small></button>
      <button class="chip" data-k="role" data-v="artist" aria-pressed="false">Артисты <small>${x}</small></button>
    </div>
    <button class="chip f-fav" data-k="fav" data-v="1" aria-pressed="false">${f.star.replace(`<svg`,`<svg width="14" height="14" fill="currentColor"`)} Избранные <small id="favN">0</small></button>
    <button class="f-more chip" type="button" aria-expanded="false" aria-controls="fMore">Ещё фильтры</button>
  </div>
  <div class="f-row f-sub" id="fMore">
    <div class="f-group" role="group" aria-label="Трек">
      <span class="f-lbl mono">Трек</span>
      ${Object.entries(r).map(([e,t])=>`<button class="chip" data-k="track" data-v="${e}" aria-pressed="false" style="--dot:${t.color}"><span class="dot"></span>${t.name}</button>`).join(``)}
    </div>
    <div class="f-group" role="group" aria-label="День">
      <span class="f-lbl mono">День</span>
      ${v.map(e=>`<button class="chip" data-k="day" data-v="${e.id}" aria-pressed="false">${e.short}</button>`).join(``)}
    </div>
    <label class="f-select"><span class="f-lbl mono">Сцена</span>
      <select class="input" id="stage"><option value="">Все сцены</option>${g.map(e=>`<option value="${e.id}">${e.name}</option>`).join(``)}</select>
    </label>
    <label class="f-select"><span class="f-lbl mono">Порядок</span>
      <select class="input" id="sort"><option value="name">По алфавиту</option><option value="time">По времени выступления</option></select>
    </label>
  </div>
</div></div>

<section class="wrap lineup">
  <div class="l-status"><p id="count" aria-live="polite"></p><button class="btn ghost small" id="reset" hidden>Сбросить фильтры</button></div>
  <ul class="grid" id="grid"></ul>
</section>
`;var{watch:C}=h(`lineup.html`),w=new URL(location.href),T={q:w.searchParams.get(`q`)||``,role:w.searchParams.get(`role`)||``,track:(w.searchParams.get(`track`)||``).split(`,`).filter(Boolean),day:(w.searchParams.get(`day`)||``).split(`,`).filter(Boolean).map(Number),stage:w.searchParams.get(`stage`)||``,sort:w.searchParams.get(`sort`)||`name`,fav:w.searchParams.get(`fav`)===`1`},E=n=>{let r=t(n.id).sort((t,n)=>t.day-n.day||e(t.start)-e(n.start))[0];return r?r.day*1e4+e(r.start):1e9};function D(e){let n=t(e.id);if(T.role&&e.role!==T.role||T.track.length&&!T.track.includes(e.track)||T.day.length&&!n.some(e=>T.day.includes(e.day))||T.stage&&!n.some(e=>e.stage===T.stage)||T.fav&&!p.has(`people`,e.id))return!1;if(T.q){let t=`${e.name} ${e.tag} ${e.from} ${n.map(e=>e.title).join(` `)}`.toLowerCase();if(!T.q.toLowerCase().split(/\s+/).every(e=>t.includes(e)))return!1}return!0}function O(n,i){let o=t(n.id).sort((t,n)=>t.day-n.day||e(t.start)-e(n.start)),s=o[0];return`<li class="card reveal" style="--i:${i%8}">
    <button class="card-hit" type="button" data-open="${n.id}" aria-label="Подробнее: ${u(n.name)}"></button>
    <div class="card-art">${d(n,300)}<span class="card-role mono">${n.role===`artist`?`Артист`:`Спикер`}</span></div>
    ${a(`people`,n.id,n.name)}
    <div class="card-body">
      <span class="track" style="--tc:${r[n.track].color}">${u(n.tag)}</span>
      <h3>${u(n.name)}</h3>
      <p class="card-meta mono">${u(n.from)}${s?` · ${v[s.day-1].short} ${s.start} · ${c[s.stage].name}`:``}${o.length>1?` · +${o.length-1}`:``}</p>
    </div>
  </li>`}function k(){let e=n.filter(D);e=T.sort===`time`?e.sort((e,t)=>E(e)-E(t)):e.sort((e,t)=>e.name.localeCompare(t.name,`ru`)),m(`#grid`).innerHTML=e.length?e.map(O).join(``):`<li class="empty" style="grid-column:1/-1"><h3>${T.fav&&!p.all().people.length?`Избранных пока нет`:`Никого не нашли`}</h3><p>${T.fav&&!p.all().people.length?`Нажмите звёздочку на карточке участника — он появится здесь и подсветится в расписании.`:`Попробуйте убрать часть фильтров или изменить запрос.`}</p><button class="btn small" data-reset>Сбросить фильтры</button></li>`,m(`#count`).innerHTML=`<b>${e.length}</b> ${o(e.length,`участник`,`участника`,`участников`)}${e.length<n.length?` из ${n.length}`:``}`;let t=T.q||T.role||T.track.length||T.day.length||T.stage||T.fav;m(`#reset`).hidden=!t,l(`.chip[data-k]`).forEach(e=>{let{k:t,v:n}=e.dataset,r=t===`role`?T.role===n:t===`fav`?T.fav:t===`track`?T.track.includes(n):T.day.includes(Number(n));e.setAttribute(`aria-pressed`,r)}),m(`#favN`).textContent=p.all().people.length,m(`#q`).value!==T.q&&(m(`#q`).value=T.q),m(`#stage`).value=T.stage,m(`#sort`).value=T.sort;let r=T.track.length+T.day.length+ +!!T.stage;m(`.f-more`).textContent=r?`Ещё фильтры · ${r}`:`Ещё фильтры`;let i=new URL(location.href),a=(e,t)=>t?i.searchParams.set(e,t):i.searchParams.delete(e);a(`q`,T.q),a(`role`,T.role),a(`track`,T.track.join(`,`)),a(`day`,T.day.join(`,`)),a(`stage`,T.stage),a(`sort`,T.sort===`name`?``:T.sort),a(`fav`,T.fav?`1`:``),history.replaceState(null,``,i),C()}m(`#filters`).addEventListener(`click`,e=>{let t=e.target.closest(`.chip[data-k]`);if(t){let{k:e,v:n}=t.dataset;if(e===`role`)T.role=n;else if(e===`fav`)T.fav=!T.fav;else if(e===`track`)T.track=T.track.includes(n)?T.track.filter(e=>e!==n):[...T.track,n];else if(e===`day`){let e=Number(n);T.day=T.day.includes(e)?T.day.filter(t=>t!==e):[...T.day,e]}k()}if(e.target.closest(`.f-more`)){let t=document.getElementById(`fMore`).classList.toggle(`open`);e.target.closest(`.f-more`).setAttribute(`aria-expanded`,t)}});var A;m(`#q`).addEventListener(`input`,e=>{clearTimeout(A),A=setTimeout(()=>{T.q=e.target.value.trim(),k()},120)}),m(`#stage`).addEventListener(`change`,e=>{T.stage=e.target.value,k()}),m(`#sort`).addEventListener(`change`,e=>{T.sort=e.target.value,k()});var j=()=>{Object.assign(T,{q:``,role:``,track:[],day:[],stage:``,fav:!1}),m(`#q`).value=``,k()};m(`#reset`).addEventListener(`click`,j),y.addEventListener(`click`,e=>{e.target.closest(`[data-reset]`)&&j()}),i(y,e=>{e===`people`&&T.fav?k():m(`#favN`).textContent=p.all().people.length}),window.addEventListener(`dala:store`,e=>{e.detail===`dala.fav.v1`&&k()});function M(o){let l=n.find(e=>e.id===o);if(!l)return;let p=t(l.id).sort((t,n)=>t.day-n.day||e(t.start)-e(n.start)),m=new URL(location.href);m.searchParams.set(`p`,o),history.replaceState(null,``,m);let{el:h}=s(`
    <div class="person">
      <div class="person-art">${d(l,520)}</div>
      <div class="person-in">
        <div class="person-top">
          <span class="track" style="--tc:${r[l.track].color}">${r[l.track].name} · ${u(l.tag)}</span>
          ${a(`people`,l.id,l.name)}
        </div>
        <h2>${u(l.name)}</h2>
        <p class="mono muted">${l.role===`artist`?`Артист`:`Спикер`} · ${u(l.from)}</p>
        <p class="person-bio">${u(l.bio)}</p>
        <h4 class="mono">Где и когда</h4>
        <ul class="person-ss">
          ${p.map(e=>`<li>
            <div><time class="mono">${v[e.day-1].label} · ${e.start}–${e.end}</time>
            <b>${u(e.title)}</b>
            <span class="muted">${c[e.stage].name} · ${_[e.kind]}</span></div>
            ${a(`sessions`,e.id,e.title)}
          </li>`).join(``)}
        </ul>
        <div class="person-cta">
          <a class="btn" href="./schedule.html?day=${p[0]?.day||1}&focus=${p[0]?.id||``}">${f.cal} В расписании</a>
          <a class="btn ghost" href="./map.html?stage=${p[0]?.stage||``}">${f.pin} Сцена на карте</a>
        </div>
      </div>
    </div>`,{onClose:()=>{let e=new URL(location.href);e.searchParams.delete(`p`),history.replaceState(null,``,e)}});i(h,e=>{e===`people`&&T.fav&&k()})}y.addEventListener(`click`,e=>{let t=e.target.closest(`[data-open]`);t&&M(t.dataset.open)}),k(),w.searchParams.get(`p`)&&M(w.searchParams.get(`p`)),(T.track.length||T.day.length||T.stage)&&document.getElementById(`fMore`).classList.add(`open`);