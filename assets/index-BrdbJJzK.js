import{A as e,C as t,E as n,S as r,T as i,b as a,d as o,f as s,g as c,k as l,m as u,o as d,p as f,r as p,u as m,w as h,x as g,y as _}from"./common-D9oH13Gq.js";import{t as v}from"./pricing-DR3AL0rw.js";import{o as y}from"./venue-C3sj9jfV.js";var b=`#0b0c10`;function x(e,t,n,r,i){let a=i()<.38,o=i()<.5,s=a&&i()<.6,c=o?-16:16;return`<g class="fan" style="--d:${(i()*1.2).toFixed(2)}s;--a:${(.55+i()*.5).toFixed(2)}s" transform="translate(${e} ${t}) scale(${n})">
    <g class="fan-b">
      ${a?`<g class="arm${o?` l`:``}"><path d="M${c*.6} -40 L${c} -92" stroke="${b}" stroke-width="9" stroke-linecap="round"/>${s?`<rect x="${c-4}" y="-104" width="8" height="13" rx="2" fill="#ede4d3"/><circle class="flash" cx="${c}" cy="-104" r="9" fill="#fff6d8"/>`:``}</g>`:``}
      <circle cy="-62" r="15" fill="${b}"/>
      <path d="M-30 0 C -30 -34 -18 -46 0 -46 C 18 -46 30 -34 30 0 Z" fill="${b}"/>
    </g>
  </g>`}function S(){let e=u(2027),t=[[300,.62,16],[345,.8,13],[400,1,11]],n=``;t.forEach(([t,r,i],a)=>{for(let o=0;o<i;o++){let s=40+1120/(i-1)*o+(a%2?30:0)+(e()-.5)*30;n+=x(s.toFixed(0),t+(e()-.5)*10,r,o,e)}});let r=[`♪`,`♫`,`♪`,`♬`,`♪`,`♫`].map((e,t)=>`<text class="note" style="--d:${(t*.7).toFixed(1)}s;--x:${(t%2?1:-1)*(30+t*12)}px" x="612" y="150">${e}</text>`).join(``),i=Array.from({length:13},(e,t)=>{let n=Math.PI+Math.PI*t/12;return`<path d="M600 262 L${(600+Math.cos(n)*380).toFixed(0)} ${(262+Math.sin(n)*210).toFixed(0)}"/>`}).join(``);return`<svg class="concert-svg" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Рисованный концерт: певица у микрофона, домбрист и барабанщик на сцене, толпа машет руками">
  <defs>
    <radialGradient id="cGlow" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#ff5b23" stop-opacity=".9"/><stop offset=".45" stop-color="#ff5b23" stop-opacity=".35"/><stop offset="1" stop-color="#ff5b23" stop-opacity="0"/></radialGradient>
    <linearGradient id="cBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff2d6" stop-opacity="0"/></linearGradient>
    <clipPath id="cDome"><path d="M220 262 A380 210 0 0 1 980 262 Z"/></clipPath>
  </defs>

  <!-- Небо и звёзды -->
  <rect width="1200" height="460" fill="#0c0e13"/>
  ${Array.from({length:40},()=>`<circle class="star" style="--d:${(e()*3).toFixed(2)}s" cx="${(e()*1200).toFixed(0)}" cy="${(e()*200).toFixed(0)}" r="${(.6+e()*1.3).toFixed(1)}" fill="#ede4d3"/>`).join(``)}

  <!-- Купол-юрта: свечение и решётка -->
  <g class="dome">
    <path d="M220 262 A380 210 0 0 1 980 262 Z" fill="url(#cGlow)"/>
    <g clip-path="url(#cDome)" stroke="#ffb08c" stroke-opacity=".28" stroke-width="2" fill="none">${i}
      ${[120,210,300].map(e=>`<path d="M${600-e} 262 A${e} ${e*.55} 0 0 1 ${600+e} 262"/>`).join(``)}
    </g>
    <path d="M220 262 A380 210 0 0 1 980 262" fill="none" stroke="#ff8a5c" stroke-width="3"/>
    <circle cx="600" cy="52" r="20" fill="none" stroke="#ff8a5c" stroke-width="3"/>
  </g>

  <!-- Лучи прожекторов -->
  <g class="beams">
    <path class="beam b1" d="M330 40 L270 300 L420 300 Z" fill="url(#cBeam)"/>
    <path class="beam b2" d="M870 40 L780 300 L930 300 Z" fill="url(#cBeam)"/>
    <path class="beam b3" d="M600 40 L530 300 L670 300 Z" fill="url(#cBeam)"/>
  </g>

  <!-- Сцена -->
  <path d="M170 262 H1030 L1070 300 H130 Z" fill="#1a1e27" stroke="#ede4d3" stroke-opacity=".4"/>
  ${Array.from({length:7},(e,t)=>`<circle class="bulb" style="--d:${(t*.25).toFixed(2)}s" cx="${220+t*126}" cy="281" r="4" fill="#ffd27a"/>`).join(``)}

  <!-- Домбрист (слева) -->
  <g class="player" transform="translate(430 262)">
    <g class="sway" style="--d:.2s">
      <path d="M-26 0 L-20 -70 C -18 -84 18 -84 20 -70 L26 0 Z" fill="${b}"/>
      <circle cy="-98" r="16" fill="${b}"/>
      <path d="M-18 -104 C -14 -124 14 -124 18 -104 L26 -100 L-26 -100 Z" fill="${b}"/>
      <!-- домбра: длинный гриф и корпус-капля -->
      <g transform="rotate(-28)">
        <path d="M-4 -40 L-4 -150" stroke="#ede4d3" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="-4" cy="-32" rx="17" ry="24" fill="#ede4d3"/>
        <circle cx="-4" cy="-30" r="4" fill="${b}"/>
      </g>
      <g class="strum"><path d="M14 -58 L-2 -40" stroke="${b}" stroke-width="10" stroke-linecap="round"/></g>
    </g>
  </g>

  <!-- Певица с микрофоном (в центре) -->
  <g class="singer" transform="translate(600 262)">
    <path d="M40 0 L40 -96" stroke="#ede4d3" stroke-width="3"/>
    <path d="M20 0 H60" stroke="#ede4d3" stroke-width="3"/>
    <g class="sway" style="--d:0s">
      <path d="M-34 0 L-24 -76 C -20 -92 20 -92 24 -76 L34 0 Z" fill="${b}"/>
      <path d="M-30 0 C -40 -30 -36 -40 -26 -52" stroke="${b}" stroke-width="10" fill="none"/>
      <g class="head">
        <circle cy="-108" r="19" fill="${b}"/>
        <path d="M-20 -112 C -24 -136 20 -140 22 -112 C 30 -96 26 -80 18 -74 L-18 -74 C -28 -86 -26 -100 -20 -112Z" fill="${b}"/>
        <ellipse class="mouth" cx="12" cy="-100" rx="4" ry="5" fill="#ff5b23"/>
      </g>
      <path d="M18 -70 L36 -92" stroke="${b}" stroke-width="10" stroke-linecap="round"/>
      <rect x="32" y="-108" width="9" height="16" rx="4" fill="#ede4d3"/>
    </g>
    ${r.replace(/x="612" y="150"/g,`x="20" y="-130"`)}
  </g>

  <!-- Барабанщик (справа) -->
  <g class="drummer" transform="translate(775 262)">
    <g class="sway" style="--d:.4s">
      <path d="M-22 -10 L-18 -66 C -16 -80 16 -80 18 -66 L22 -10 Z" fill="${b}"/>
      <circle cy="-92" r="15" fill="${b}"/>
    </g>
    <ellipse cx="-44" cy="-36" rx="22" ry="7" fill="#ede4d3" fill-opacity=".85"/>
    <ellipse cx="46" cy="-44" rx="24" ry="7" fill="#d9c27a"/>
    <path d="M46 -44 L46 -10" stroke="#ede4d3" stroke-width="2"/>
    <rect x="-24" y="-30" width="48" height="30" rx="6" fill="#1a1e27" stroke="#ede4d3" stroke-opacity=".7"/>
    <g class="stick s1"><path d="M-12 -62 L-44 -40" stroke="#ede4d3" stroke-width="4" stroke-linecap="round"/></g>
    <g class="stick s2"><path d="M12 -62 L44 -48" stroke="#ede4d3" stroke-width="4" stroke-linecap="round"/></g>
  </g>

  <!-- Толпа -->
  <g class="crowd">${n}</g>
  <rect y="400" width="1200" height="60" fill="${b}"/>
</svg>`}var C=document.getElementById(`main`),w=[`qoshqar`,`kozhakhmetova`,`lonn`,`akzhelken`,`bekmurat`,`qyzyltas`,`saryarka`,`mendes`].map(e=>n[e]),T=e=>t.find(t=>t.people.includes(e)),E=n=>{let r=t.filter(e=>e.day===n),i=r.filter(e=>e.kind===`talk`||e.kind===`panel`).sort((t,n)=>e(t.start)-e(n.start)).slice(0,2),a=r.filter(t=>t.stage===`kokzhiek`&&e(t.start)<1380).sort((t,n)=>e(t.start)-e(n.start)).slice(-2);return[...i,...a].sort((t,n)=>e(t.start)-e(n.start))};C.innerHTML=`
<section class="hero">
  <canvas class="hero-canvas" aria-hidden="true"></canvas>
  <div class="wrap hero-in">
    <p class="eyebrow"><b>№ 01</b> Фестиваль идей, звука и ремёсел</p>
    <h1 class="hero-title" aria-label="DALA SIGNAL">
      <span class="ln ln1">DALA</span>
      <span class="ln ln2"><span class="sig">SIGNAL</span><span class="yr">’27</span></span>
    </h1>
    <div class="hero-foot">
      <dl class="hero-facts">
        <div><dt>Когда</dt><dd>18–20 июня 2027</dd></div>
        <div><dt>Где</dt><dd>Остров Жасыл, Астана</dd></div>
        <div class="cd" aria-live="off"><dt>До открытия</dt><dd id="countdown">—</dd></div>
      </dl>
      <div class="hero-cta">
        <a class="btn" href="./seats.html">${p.ticket} Выбрать места</a>
        <a class="btn ghost" href="./schedule.html">Программа ${p.arrow}</a>
      </div>
    </div>
  </div>
</section>

<div class="ticker" aria-hidden="true"><div class="ticker-in">
  ${[0,1].map(()=>`<span>${r.map(e=>`${d(e.name)} <i>✳</i>`).join(` `)}</span>`).join(``)}
</div></div>

<section class="manifest wrap">
  <div class="manifest-nums reveal">
    <div><b>${_.length}</b><span>${s(_.length,`день`,`дня`,`дней`)}</span></div>
    <div><b>${h.length}</b><span>${s(h.length,`сцена`,`сцены`,`сцен`)}</span></div>
    <div><b>${r.length}</b><span>${s(r.length,`участник`,`участника`,`участников`)}</span></div>
    <div><b>${t.length}</b><span>${s(t.length,`событие`,`события`,`событий`)}</span></div>
  </div>
  <div class="manifest-text reveal">
    <p class="eyebrow">Зачем это всё</p>
    <p class="big">Степь кажется пустой, пока не начнёшь <em>слушать</em>. Мы собираем на одном острове людей, которые умеют слышать: <span class="u-ideas">учёных</span>, <span class="u-craft">мастеров</span> и <span class="u-sound">музыкантов</span>. Днём они рассказывают, как устроена большая земля, ночью — играют до рассвета.</p>
    <div class="legend">
      ${Object.entries(i).map(([e,t])=>`<span class="track" style="--tc:${t.color}">${t.name}</span>`).join(``)}
    </div>
  </div>
</section>

<section class="days wrap" aria-labelledby="days-h">
  <div class="sec-head reveal">
    <p class="eyebrow"><b>02</b> Три дня — три стихии</p>
    <h2 id="days-h">Каждый день<br>со своей темой</h2>
  </div>
  <div class="days-grid">
    ${_.map(e=>`
      <article class="day reveal" style="--d:${e.id}">
        <header>
          <span class="mono">${e.label}</span>
          <span class="mono muted">${e.themeRu}</span>
        </header>
        <h3 class="day-word">${e.theme}</h3>
        <p>${e.lede}</p>
        <ul>
          ${E(e.id).map(e=>`<li><time>${e.start}</time><span>${d(e.title)}<small>${l[e.stage].name} · ${g[e.kind]}</small></span></li>`).join(``)}
        </ul>
        <a class="day-link" href="./schedule.html?day=${e.id}">Вся программа дня ${p.arrow}</a>
      </article>`).join(``)}
  </div>
</section>

<section class="heads wrap" aria-labelledby="heads-h">
  <div class="sec-head reveal">
    <p class="eyebrow"><b>03</b> Среди участников</p>
    <h2 id="heads-h">Кого слушать</h2>
    <a class="btn ghost small" href="./lineup.html">Все ${r.length} ${s(r.length,`участник`,`участника`,`участников`)} ${p.arrow}</a>
  </div>
  <ol class="heads-list">
    ${w.map((e,t)=>{let n=T(e.id);return`<li class="reveal"><a href="./lineup.html?p=${e.id}" data-pid="${e.id}">
        <span class="hl-n mono">${String(t+1).padStart(2,`0`)}</span>
        <span class="hl-name">${d(e.name)}</span>
        <span class="hl-tag"><span class="track" style="--tc:${i[e.track].color}">${d(e.tag)}</span></span>
        <span class="hl-when mono">${_[n.day-1].short} · ${n.start} · ${l[n.stage].name}</span>
      </a></li>`}).join(``)}
  </ol>
  <div class="hl-float" aria-hidden="true"></div>
</section>

<section class="live wrap" aria-labelledby="live-h">
  <div class="sec-head reveal">
    <p class="eyebrow"><b>★</b> Каждый вечер с 17:00</p>
    <h2 id="live-h">А вечером —<br>концерты у воды</h2>
  </div>
  <div class="concert reveal" id="concert">
    ${S()}
    <div class="concert-cap">
      <span class="mono"><i class="rec"></i> Көкжиек · 21:45</span>
      <b>QOSHQAR, Ақ Желкен, Qyzyl Tas и ещё 13 артистов</b>
      <a class="btn small" href="./schedule.html?day=1&view=grid">Вечерняя программа ${p.arrow}</a>
    </div>
  </div>
</section>

<section class="venue wrap" aria-labelledby="venue-h">
  <div class="venue-text reveal">
    <p class="eyebrow"><b>04</b> Площадка</p>
    <h2 id="venue-h">Остров,<br>четыре сцены<br>и один мост</h2>
    <p class="lede">Попасть на остров можно только пешком — по мосту от набережной. Внутри: крытый зал «Шаңырақ», большая сцена у воды, шатёр в ивняке и очаг, у которого готовят и играют до утра.</p>
    <ul class="venue-list">
      ${h.map(e=>`<li><b>${e.name}</b><span>${e.kind}</span></li>`).join(``)}
    </ul>
    <a class="btn" href="./map.html">${p.pin} Открыть карту</a>
  </div>
  <a class="venue-art reveal" href="./map.html" aria-label="Открыть интерактивную карту">
    <svg class="venue-map" viewBox="160 110 1320 830" aria-hidden="true" focusable="false">${y({labels:`stages`})}</svg>
    <span class="venue-cta mono">Интерактивная карта ${p.arrow}</span>
  </a>
</section>

<section class="prices wrap" aria-labelledby="prices-h">
  <div class="sec-head reveal">
    <p class="eyebrow"><b>05</b> Билеты</p>
    <h2 id="prices-h">Место в зале<br>выбираете сами</h2>
    <p class="lede">Open-air сцены, шатёр и мастерские входят в любой билет. Места в зале «Шаңырақ» — с рассадкой: выбирайте ряд на схеме.</p>
  </div>
  <div class="price-grid">
    ${v.zones.map((e,t)=>`
      <a class="price reveal" href="./seats.html?zone=${e.id}" style="--zc:${e.color}">
        <span class="mono muted">Зона ${String(t+1).padStart(2,`0`)} · ряды ${e.rows[0]}–${e.rows[e.rows.length-1]}</span>
        <h3>${e.name}</h3>
        <p>${e.note}</p>
        <div class="price-foot"><b>${o(e.price)}</b><span>за день</span></div>
      </a>`).join(``)}
    <div class="price price-pass reveal">
      <span class="mono">Абонемент</span>
      <h3>Все три дня</h3>
      <p>Одно и то же место на все три вечера и скидка ${Math.round(v.passDiscount*100)}%.</p>
      <a class="btn" href="./seats.html?days=pass">Выбрать места ${p.arrow}</a>
    </div>
  </div>
</section>

<section class="faq wrap" aria-labelledby="faq-h">
  <div class="sec-head reveal"><p class="eyebrow"><b>06</b> Вопросы</p><h2 id="faq-h">Коротко о важном</h2></div>
  <div class="faq-list reveal">
    ${[[`Нужен ли билет на open-air сцену?`,`Да, любой билет фестиваля открывает вход на остров на свой день. Места с рассадкой есть только в зале «Шаңырақ», остальные площадки — свободный вход по билету.`],[`Где хранится мой билет?`,`В разделе «Мои билеты» этого браузера. На входе покажите QR-код с экрана или распечатайте билет. Можно скачать картинку.`],[`Можно ли вернуть билет?`,`Да, в «Моих билетах» у каждого билета есть кнопка «Вернуть». Место сразу освобождается на схеме зала.`],[`Можно ли с детьми?`,`Да. Детям до 12 лет — скидка 50% на место в зале, вход на open-air бесплатный со взрослым. Мастерские у очага рассчитаны на возраст от 8 лет.`],[`Что, если пойдёт дождь?`,`Лекции в зале и шатре идут по плану. Концерты на Көкжиек сдвигаются, следите за обновлениями в расписании.`]].map(([e,t])=>`<details><summary>${e}<span aria-hidden="true">+</span></summary><p>${t}</p></details>`).join(``)}
  </div>
</section>
`,m(`index.html`);var D=document.querySelector(`.manifest-nums`);if(!matchMedia(`(prefers-reduced-motion: reduce)`).matches){let e=[...D.querySelectorAll(`b`)],t=e.map(e=>Number(e.textContent));e.forEach(e=>{e.textContent=`0`}),new IntersectionObserver(([n],r)=>{if(!n.isIntersecting)return;r.disconnect();let i=performance.now(),a=n=>{let r=Math.min(1,(n-i)/1400),o=1-(1-r)**4;e.forEach((e,n)=>{e.textContent=Math.round(t[n]*o)}),r<1&&requestAnimationFrame(a)};requestAnimationFrame(a)},{threshold:.4}).observe(D)}var O=document.getElementById(`concert`);new IntersectionObserver(([e])=>O.classList.toggle(`playing`,e.isIntersecting),{threshold:.15}).observe(O);var k=document.getElementById(`countdown`),A=new Date(a.start).getTime(),j=()=>{let e=Math.max(0,Math.floor((A-Date.now())/1e3));if(e===0){k.textContent=`Фестиваль идёт!`;return}let t=Math.floor(e/86400);e%=86400;let n=Math.floor(e/3600);e%=3600;let r=Math.floor(e/60);e%=60;let i=e=>String(e).padStart(2,`0`);k.innerHTML=`${t}<small> ${s(t,`день`,`дня`,`дней`)}</small> ${i(n)}:${i(r)}:${i(e)}`};j(),setInterval(j,1e3);var M=document.querySelector(`.hl-float`),N=document.querySelector(`.heads-list`);matchMedia(`(hover: hover)`).matches&&(N.addEventListener(`mouseover`,e=>{let t=e.target.closest(`a[data-pid]`);t&&(M.innerHTML=f(n[t.dataset.pid],260),M.classList.add(`on`))}),N.addEventListener(`mouseleave`,()=>M.classList.remove(`on`)),N.addEventListener(`mousemove`,e=>{let t=N.getBoundingClientRect();M.style.transform=`translate(${e.clientX-t.left+28}px, ${e.clientY-t.top-120}px) rotate(-3deg)`}));var P=document.querySelector(`.hero-canvas`),F=P.getContext(`2d`),I=matchMedia(`(prefers-reduced-motion: reduce)`).matches,L=0,R=0,z=!0;function B(){let e=P.clientWidth,t=P.clientHeight;if(e===L&&t===R)return;let n=Math.min(devicePixelRatio||1,2);L=P.clientWidth,R=P.clientHeight,P.width=L*n,P.height=R*n,F.setTransform(n,0,0,n,0,0)}function V(e,t){return Math.sin(e*1.7+t*.9)*.5+Math.sin(e*3.1-t*1.3)*.25+Math.sin(e*7.3+t*2.1)*.08}var H={night:{skyA:[`#0c0e13`,`#0c0e13`],skyB:[`#07080c`,`#3a1410`],sunA:[255,91,35],sunB:[214,40,30],glow:.32,ground:`#0c0e13`,line:`237,228,211`,lineA:.08,stars:!0},day:{skyA:[`#a7cde2`,`#eadfbf`],skyB:[`#4f5f9c`,`#f3a25a`],sunA:[246,190,40],sunB:[236,98,34],glow:.45,ground:`#efe3c4`,line:`23,19,13`,lineA:.1,stars:!1}},U=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),W=(e,t,n)=>e.map((e,r)=>Math.round(e+(t[r]-e)*n)),G=(e,t=1)=>`rgba(${e[0]},${e[1]},${e[2]},${t})`,K=Array.from({length:90},(e,t)=>{let n=u(t*7919+13);return[n(),n()*.9,.4+n()*1.2,n()*6.28]}),q=0;function J(e){F.clearRect(0,0,L,R);let t=R*.56,n=H[c.get()],r=q,i=F.createLinearGradient(0,0,0,t);if(i.addColorStop(0,G(W(U(n.skyA[0]),U(n.skyB[0]),r))),i.addColorStop(1,G(W(U(n.skyA[1]),U(n.skyB[1]),r))),F.fillStyle=i,F.fillRect(0,0,L,t),n.stars)for(let[n,i,a,o]of K)F.fillStyle=`rgba(237,228,211,${((.12+r*.75)*(.6+.4*Math.sin(e/900+o))).toFixed(3)})`,F.beginPath(),F.arc(n*L,i*t,a,0,6.28),F.fill();let a=Math.min(L,R)*.13,o=W(n.sunA,n.sunB,r),s=L*.72,l=t-a*.32+r*a*1.5,u=F.createRadialGradient(s,t,a*.2,s,t,a*(3.2+r*1.5));u.addColorStop(0,G(o,n.glow*(1-r*.3))),u.addColorStop(1,G(o,0)),F.fillStyle=u,F.fillRect(0,0,L,t),F.save(),F.beginPath(),F.rect(0,0,L,t),F.clip(),F.fillStyle=G(o),F.beginPath(),F.arc(s,l,a,0,6.28),F.fill();for(let t=1;t<=4;t++){let n=(e/4e3+t/4)%1;F.strokeStyle=G(o,.4*(1-n)*(1-r*.6)),F.lineWidth=1,F.beginPath(),F.arc(s,l,a+n*a*2.6,0,6.28),F.stroke()}F.restore(),F.fillStyle=n.ground,F.fillRect(0,t,L,R-t);let d=F.createRadialGradient(s,t,0,s,t,a*2.4);d.addColorStop(0,G(o,.22*(1-r))),d.addColorStop(1,G(o,0)),F.fillStyle=d,F.fillRect(0,t,L,R-t);for(let r=0;r<34;r++){let i=r/34,a=t+i**2.1*(R-t)*1.05,o=2+i*i*34;F.beginPath();for(let t=0;t<=L;t+=8){let n=a-Math.abs(V(t/L*6,r*.35+e/9e3))*o;t===0?F.moveTo(t,n):F.lineTo(t,n)}F.strokeStyle=r===0?`rgba(${n.line},0.9)`:`rgba(${n.line},${n.lineA+i*.3})`,F.lineWidth=r===0?1.2:1,F.stroke()}}function Y(e){z&&J(e),requestAnimationFrame(Y)}B(),new ResizeObserver(()=>{B(),J(performance.now())}).observe(P),I?J(0):requestAnimationFrame(Y),new IntersectionObserver(([e])=>{z=e.isIntersecting}).observe(P),window.addEventListener(`dala:theme`,()=>J(performance.now()));var X=document.querySelector(`.hero`);function Z(){I||(q=Math.min(1,Math.max(0,scrollY/(X.offsetHeight*.85))),X.style.setProperty(`--p`,q.toFixed(3)))}addEventListener(`scroll`,Z,{passive:!0}),Z();