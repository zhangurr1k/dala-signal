import{A as e,C as t,D as n,E as r,T as i,_ as a,a as o,c as s,f as c,k as l,n as u,o as d,r as f,s as p,t as m,u as h,w as g,x as _,y as v}from"./common-D9oH13Gq.js";var y=document.getElementById(`main`),b=new URL(location.href),x={day:Math.min(3,Math.max(1,Number(b.searchParams.get(`day`))||1)),only:b.searchParams.get(`only`)===`fav`,kinds:(b.searchParams.get(`kind`)||``).split(`,`).filter(Boolean),view:b.searchParams.get(`view`)||(matchMedia(`(max-width: 899px)`).matches?`list`:`grid`),focus:b.searchParams.get(`focus`)||``};y.innerHTML=`
<section class="page-head"><div class="wrap">
  <span class="num">03 / 06</span>
  <h1>Программа<br><em>трёх</em> дней</h1>
  <div class="row">
    <p class="lede">${t.length} ${c(t.length,`событие`,`события`,`событий`)} на четырёх сценах. Добавляйте в свой план звёздочкой — пересечения по времени подсветятся, а план можно выгрузить в календарь телефона.</p>
    <div class="meta"><span><b>11:00</b>первая лекция</span><span><b>04:30</b>рассветный сет</span></div>
  </div>
</div></section>

<div class="s-bar"><div class="wrap">
  <div class="s-days" role="tablist" aria-label="День фестиваля">
    ${v.map(e=>`<button role="tab" class="s-day" data-day="${e.id}" aria-selected="false" aria-controls="board"><span class="mono">${e.label}</span><b>${e.theme}</b></button>`).join(``)}
  </div>
</div></div>
<div class="wrap">
  <div class="s-tools">
    <div class="f-group" role="group" aria-label="Формат">
      ${Object.entries(_).map(([e,t])=>`<button class="chip" data-kind="${e}" aria-pressed="false">${t}</button>`).join(``)}
    </div>
    <div class="s-right">
      <button class="chip s-only" aria-pressed="false">${f.star.replace(`<svg`,`<svg width="14" height="14" fill="currentColor"`)} Мой план <small id="planN">0</small></button>
      <div class="seg" role="group" aria-label="Вид">
        <button data-view="grid" aria-pressed="false">Сетка</button><button data-view="list" aria-pressed="false">Список</button>
      </div>
      <button class="btn ghost small" id="ics" title="Скачать план в формате .ics" aria-label="Скачать план в календарь">${f.dl}<span class="lbl">В календарь</span></button>
    </div>
  </div>
</div>

<section class="wrap s-main">
  <div class="s-info" id="info"></div>
  <div id="board" role="tabpanel"></div>
</section>
`,h(`schedule.html`);var S=()=>new Set(p.all().people),C=e=>p.has(`sessions`,e.id),w=e=>e.people.some(e=>S().has(e)),T=()=>t.filter(C);function E(e){let t=new Set;for(let r of e)for(let i of e){if(r===i||r.day!==i.day)continue;let[e,a]=n(r),[o,s]=n(i);e<s&&o<a&&(t.add(r.id),t.add(i.id))}return t}function D(){return t.filter(e=>e.day===x.day&&(!x.kinds.length||x.kinds.includes(e.kind))&&(!x.only||C(e)||w(e)))}var O=e=>e.people.map(e=>d(r[e].name)).join(`, `);function k(e,t){let n=l[e.stage],r=[];return t.has(e.id)&&r.push(`<span class="tag tag-x">пересечение</span>`),w(e)&&r.push(`<span class="tag">★ ваш участник</span>`),`<article class="ev k-${e.kind}${C(e)?` on`:``}${x.focus===e.id?` focus`:``}" id="ev-${e.id}" style="--tc:${i[n.track].color}" data-id="${e.id}">
    <div class="ev-top"><time class="mono">${e.start}–${e.end}</time>${s(`sessions`,e.id,e.title)}</div>
    <h3>${d(e.title)}</h3>
    ${O(e)===d(e.title)?``:`<p class="ev-who">${O(e)}</p>`}
    <p class="ev-meta mono"><span class="ev-stage">${n.name}</span> · ${_[e.kind]}</p>
    ${r.length?`<div class="ev-tags">${r.join(``)}</div>`:``}
  </article>`}var A=132;function j(e){let r=t.filter(e=>e.day===x.day),i=Math.floor(Math.min(...r.map(e=>n(e)[0]))/60)*60,a=Math.ceil(Math.max(...r.map(e=>n(e)[1]))/60)*60,o=[];for(let e=i;e<a;e+=60){let t=!r.some(t=>{let[r,i]=n(t);return r<e+60&&i>e})&&e>=1500;t&&o.at(-1)?.gap?o.at(-1).to=e+60:o.push(t?{gap:!0,from:e,to:e+60}:{from:e,to:e+60})}let s=0;for(let e of o)e.y=s,e.h=e.gap?44:A,s+=e.h;return{rows:o,total:s,yOf:e=>{let t=o.find(t=>e>=t.from&&e<=t.to)||o.at(-1);return t.gap?t.y:t.y+(e-t.from)/60*t.h},list:e}}var M=e=>`${String(Math.floor(e/60)%24).padStart(2,`0`)}:${String(e%60).padStart(2,`0`)}`;function N(e,t){let r=j(e);return`<div class="grid-wrap"><div class="sgrid" style="--rows-h:${r.total}px">
    <div class="sg-head"><div></div>${g.map(e=>`<div class="sg-stage" style="--tc:${i[e.track].color}"><b>${e.name}</b><span class="mono">${e.kind}</span></div>`).join(``)}</div>
    <div class="sg-body">
      <div class="sg-axis">${r.rows.map(e=>`<div class="sg-hour${e.gap?` gap`:``}" style="top:${e.y}px;height:${e.h}px"><span class="mono">${e.gap?`···`:M(e.from)}</span></div>`).join(``)}</div>
      ${g.map(i=>`<div class="sg-col" data-stage="${i.id}">
        ${r.rows.map(e=>`<div class="sg-line${e.gap?` gap`:``}" style="top:${e.y}px;height:${e.h}px"></div>`).join(``)}
        ${e.filter(e=>e.stage===i.id).map(e=>{let[i,a]=n(e),o=r.yOf(i),s=Math.max(r.yOf(a)-o,64);return`<div class="sg-slot${s<110?` short`:``}" style="top:${o}px;height:${s}px">${k(e,t)}</div>`}).join(``)}
      </div>`).join(``)}
    </div>
  </div></div>`}function P(t,n){let r=new Map;for(let n of[...t].sort((t,n)=>e(t.start)-e(n.start)||g.findIndex(e=>e.id===t.stage)-g.findIndex(e=>e.id===n.stage))){let e=n.start;(r.get(e)||r.set(e,[]).get(e)).push(n)}return`<div class="slist">${[...r].map(([e,t])=>`
    <div class="sl-row"><div class="sl-time mono">${e}</div><div class="sl-items">${t.map(e=>k(e,n)).join(``)}</div></div>`).join(``)}</div>`}function F(){let e=D(),t=E(T()),n=v[x.day-1],r=T().filter(e=>e.day===x.day),i=r.filter(e=>t.has(e.id)).length;m(`#info`).innerHTML=`
    <div><span class="mono muted">${n.label} · ${n.themeRu}</span><p>${n.lede}</p></div>
    <div class="s-sum mono">
      <span>В плане на день: <b>${r.length}</b></span>
      ${i?`<span class="warn">Пересекаются: <b>${i}</b></span>`:``}
    </div>`,m(`#board`).innerHTML=e.length?x.view===`grid`?N(e,t):P(e,t):`<div class="empty"><h3>${x.only?`В плане на этот день пусто`:`Ничего не подходит`}</h3><p>${x.only?`Нажмите звёздочку у события — или отметьте участников на странице «Участники», их выступления попадут сюда.`:`Снимите фильтр по формату.`}</p>${x.only?`<a class="btn small" href="./lineup.html">Выбрать участников</a>`:``}</div>`,u(`.s-day`).forEach(e=>e.setAttribute(`aria-selected`,Number(e.dataset.day)===x.day)),u(`[data-kind]`).forEach(e=>e.setAttribute(`aria-pressed`,x.kinds.includes(e.dataset.kind))),u(`[data-view]`).forEach(e=>e.setAttribute(`aria-pressed`,e.dataset.view===x.view)),m(`.s-only`).setAttribute(`aria-pressed`,x.only),m(`#planN`).textContent=T().length;let a=new URL(location.href);a.searchParams.set(`day`,x.day),x.only?a.searchParams.set(`only`,`fav`):a.searchParams.delete(`only`),x.kinds.length?a.searchParams.set(`kind`,x.kinds.join(`,`)):a.searchParams.delete(`kind`),a.searchParams.set(`view`,x.view),a.searchParams.delete(`focus`),history.replaceState(null,``,a)}y.addEventListener(`click`,e=>{let t=e.target.closest(`.s-day`);if(t){x.day=Number(t.dataset.day),x.focus=``,F();return}let n=e.target.closest(`[data-kind]`);if(n){let e=n.dataset.kind;x.kinds=x.kinds.includes(e)?x.kinds.filter(t=>t!==e):[...x.kinds,e],F();return}let r=e.target.closest(`[data-view]`);r?(x.view=r.dataset.view,F()):e.target.closest(`.s-only`)?(x.only=!x.only,F()):e.target.closest(`#ics`)&&I()}),m(`.s-days`).addEventListener(`keydown`,e=>{[`ArrowLeft`,`ArrowRight`].includes(e.key)&&(x.day=(x.day-1+(e.key===`ArrowRight`?1:2))%3+1,F(),m(`.s-day[data-day="${x.day}"]`).focus())}),o(y,()=>F()),window.addEventListener(`dala:store`,()=>F());function I(){let e=new Set(T().map(e=>e.id));t.filter(w).forEach(t=>e.add(t.id));let i=t.filter(t=>e.has(t.id));if(!i.length){a(`План пуст — отметьте события звёздочкой`);return}let o=(e,t,n)=>{let r=new Date(`${v[e-1].date}T${t}:00+05:00`);return n&&r.setUTCDate(r.getUTCDate()+1),r.toISOString().replace(/[-:]/g,``).replace(/\.\d{3}/,``)},s=[`BEGIN:VCALENDAR`,`VERSION:2.0`,`PRODID:-//DALA SIGNAL//Plan//RU`,`CALSCALE:GREGORIAN`];for(let e of i){let[t,i]=n(e),a=t>=1440;s.push(`BEGIN:VEVENT`,`UID:${e.id}@dala-signal`,`DTSTAMP:${o(1,`00:00`)}`,`DTSTART:${o(e.day,e.start,a)}`,`DTEND:${o(e.day,e.end,i>=1440)}`,`SUMMARY:${e.title.replace(/[,;]/g,`\\$&`)}`,`LOCATION:DALA SIGNAL\\, сцена ${l[e.stage].name}`,`DESCRIPTION:${e.people.map(e=>r[e].name).join(`\\, `)}`,`END:VEVENT`)}s.push(`END:VCALENDAR`);let u=new Blob([s.join(`\r
`)],{type:`text/calendar`}),d=Object.assign(document.createElement(`a`),{href:URL.createObjectURL(u),download:`dala-signal-plan.ics`});d.click(),setTimeout(()=>URL.revokeObjectURL(d.href),1e3),a(`В календарь: ${i.length} ${c(i.length,`событие`,`события`,`событий`)}`)}F(),x.focus&&requestAnimationFrame(()=>document.getElementById(`ev-${x.focus}`)?.scrollIntoView({block:`center`,behavior:`smooth`}));