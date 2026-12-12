import {calendar,countdown,shortDate,percent,animate} from './moments.js'
import {soundtrack} from './music.js'
import {savePoster} from './poster.js'
const $=q=>document.querySelector(q)
const main=$('main')
const activeLabel=n=>forms(n,'активный день','активных дня','активных дней')
const titles=['Обложка','Мероприятия','По месяцам','Календарь','Первое и последнее','Личные рекорды','Сообщество','Рейтинг','Достижения','Афиша']
const months='Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' ')
const days='Понедельник Вторник Среда Четверг Пятница Суббота Воскресенье'.split(' ')
const arrow='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const fmt=n=>n.toLocaleString('ru-RU')
const forms=(n,a,b,c)=>n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c
const events=n=>forms(n,'мероприятие','мероприятия','мероприятий')
const top=a=>a.indexOf(Math.max(...a))
const label=s=>`<div class="label">${s}</div>`
const number=n=>typeof n==='number'?`<span data-number="${n}">${fmt(n)}</span>`:fmt(n)
const stat=(n,s)=>`<div><strong>${number(n)}</strong><span>${s}</span></div>`
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const communityScreen=(data,total)=>{
 const {total:all,peakDate,peakCount}=data.community
 return `${label('Всё сообщество')}<h2 class="collective"><b class="big">${number(all)}</b><br>${events(all)}</h2>
 <div class="stats">${stat(data.participants,forms(data.participants,'организатор','организатора','организаторов'))}
 ${total?stat(percent(total,all),'твой вклад'):''}</div>
 ${peakDate?`<p>Пик сообщества — ${shortDate(peakDate)}.<br>За день — ${fmt(peakCount)} ${events(peakCount)}.</p>`:''}`
}
let user,slide=0,ac,stopTimer
const pad=n=>String(n).padStart(2,'0')
$('#prev').innerHTML=arrow
$('#next').innerHTML=arrow
$('#prev').onclick=()=>go(slide-1)
$('#next').onclick=()=>go(slide+1)
$('#home').onclick=()=>go(0)
titles.forEach((title,i)=>{
 const b=document.createElement('button')
 b.ariaLabel=title
 b.title=title
 b.onclick=()=>go(i)
 $('nav').append(b)
})
function go(i){
 if(!user||i<0)return
 slide=i%titles.length
 document.body.dataset.slide=slide
 $('#count').innerHTML=`${pad(slide+1)} <span>/</span> <em>${pad(titles.length)}</em>`
 $('#prev').disabled=!slide
 $('#next').ariaLabel=slide===titles.length-1?'На обложку':'Далее'
 Array.from($('nav').children).forEach((el,j)=>{
   el.className=j<=slide?'filled':''
   el.ariaCurrent=String(slide===j)
 })
 const {months:m,activeDays,streak,rank,participants,record,weekdays:w}=user
 const total=m.reduce((sum,n)=>sum+n,0),peak=top(m),day=top(w),active=m.filter(Boolean).length
 const name=escape(user.name),first=name.split(' ')[0]
 const {favorite,timeSlot,below}=user
 const period=timeSlot?['Ночь','Утро','День','Вечер'][timeSlot.index]:null
 const entry=(title,event)=>`<div><small>${title} · ${shortDate(event.date)}</small><strong>${escape(event.title)}</strong></div>`
 const title=rank===1&&participants>1?'Лидер года':active===12?'Весь год в деле':
   streak>=7?'Марафонец':timeSlot?.index===0?'Ночной хищник':
   record.count>=5?'Мастер темпа':active>=6?'В ритме года':'Организатор Black Event'
 const comparison=participants<2?'Ты пока единственный организатор с проведёнными событиями.':
  below===participants-1?'У тебя больше мероприятий, чем у всех остальных организаторов.':
  below===0?'У остальных организаторов столько же мероприятий или больше.':
  `У тебя больше мероприятий, чем у <b>${percent(below,participants-1)}</b> других организаторов.`
 const badges=[
   [active===12?'Без пауз':'В ритме года',active===12?'Мероприятия каждый месяц':`Активных месяцев — ${active} из 12`],
   [streak>1?'Без перерыва':'Дни событий',streak>1?`${streak} ${forms(streak,'день','дня','дней')} подряд с мероприятиями`:`${activeDays} ${activeLabel(activeDays)} за год`],
   [m[peak]>=8?'Марафонец':'Личный максимум',`${months[peak]} — ${m[peak]} ${events(m[peak])} за месяц`]
 ]
 const screens=[
  ()=>`<h1><span>ИТОГИ ГОДА</span><b>2026</b></h1>
   <p>${first}, это твой год в Black Event.</p>
   <button class="cta" id="start"><svg viewBox="0 0 18 20" width="17" height="18"><path fill="currentColor" d="M2 3Q2 0 5 2L16 9Q18 10 16 11L5 18Q2 20 2 17Z"/></svg>Смотреть итоги</button>`,
  ()=>`${label('Твой масштаб')}<h2><b class="big">${number(total)}</b><br>${events(total)}</h2>
   <div class="stats">${stat(activeDays,activeLabel(activeDays))}${stat(record.count,'рекорд за день')}</div>`,
  ()=>`${label('Активность по месяцам')}<h2>Ритм года</h2>
  <div class="chart">${m.map((v,j)=>`<button style="--h:${v/m[peak]*80}%;--i:${j}" aria-label="${months[j]} — ${v}"><span>${v}</span><i></i>${months[j].slice(0,3)}</button>`).join('')}</div>
  <p id="month"></p>`,
  ()=>`${label('365 дней · 2026')}<h2>Календарь</h2>
   <div class="heat"></div>
   <div class="legend">Меньше <i></i><i></i><i></i><i></i><i></i> Больше</div>
   <div class="choose"><span id="day-info"></span><input id="pick" type="date" min="2026-01-01" max="2026-12-31" aria-label="Выбрать дату"></div>`,
  ()=>`${label('История года')}<h2>Твоя афиша</h2>
    <div class="entries">${entry(total===1?'Единственное событие':'Первое',user.first)}
    ${total>1?entry('Последнее',user.last):''}
    ${total>1&&favorite?`<div><small>${favorite.count===1?'Без повторов':'Чаще всего · '+favorite.count+' '+forms(favorite.count,'раз','раза','раз')}</small><strong>${favorite.count===1?'Все названия разные':escape(favorite.title)}</strong></div>`:''}</div>`,
  ()=>`${label('Личные рекорды')}<h2>Твой день —<br><b>${days[day]}</b></h2>
   <p>На этот день недели приходится ${w[day]} из ${total}.</p>
   <p>Рекорд за день — ${shortDate(record.date)}.<br>${record.count} ${events(record.count)}.</p>
   <p>${timeSlot?`<b>${period}</b> — любимое время старта.<br>${timeSlot.count} из ${timeSlot.known} с известным временем.`:'Время начала событий не указано.'}</p>`,
  ()=>communityScreen(user,total),
  ()=>`${label('Рейтинг Black Event')}<h2><b class="big">№${number(rank)}</b><br>из ${participants}</h2><p>${comparison}</p>`,
  ()=>`${label('Твои достижения')}<h2>Зал славы</h2>
   <div class="badges">${badges.map(([title,text],j)=>`<div style="--i:${j}"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="${['M14 2 4 14h6l-1 8 11-13h-7z','M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z','M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v7m-5 0h10'][j]}"/></svg><div><strong>${title}</strong>${text}</div></div>`).join('')}</div>`,
  ()=>`${label('Твой титул · 2026')}<h2 class="name award">${title}</h2><p class="winner">${name}</p>
   <div class="stats">${stat(total,events(total))}${stat(activeDays,activeLabel(activeDays))}${stat('№'+rank,'в рейтинге')}</div>
   <button class="cta" id="save"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/></svg>Скачать афишу</button>
   <button id="restart">Смотреть заново</button>`
 ]
 main.innerHTML='<article>'+screens[slide]()+'</article>'
 animate(ac,slide===8)
 if(slide===3)calendar(user.daily,record.date,events)
 if(slide===0)$('#start').onclick=()=>go(1)
 if(slide===2){
  const buttons=document.querySelectorAll('.chart button')
  buttons.forEach((b,j)=>b.onclick=()=>{
    buttons.forEach(btn=>btn.ariaPressed=String(btn===b))
    $('#month').textContent=months[j]+' — '+m[j]+' '+events(m[j])+(m[j]===m[peak]?' · Пик года':'')
  })
  buttons[peak].click()
 }
 if(slide===titles.length-1){
  $('#restart').onclick=()=>go(0)
  $('#save').onclick=async e=>{
   const button=e.currentTarget
   button.disabled=true
   try{await savePoster(user,total,months[peak],title)}
   catch{button.textContent='Ошибка · Повторить'}
   finally{button.disabled=false}
  }
 }
 window.scrollTo(0,0)
}
$('#audio').onclick=async()=>{
 const b=$('#audio')
 try{
  ac??=soundtrack()
  if(b.ariaPressed==='true')await ac.suspend()
  else await ac.resume()
  b.ariaPressed=String(ac.state==='running')
  b.ariaLabel=ac.state==='running'?'Выключить музыку':'Включить музыку'
 }catch{b.textContent='×';b.ariaLabel='Музыка недоступна'}
}
document.onkeydown=e=>{
 if(e.target.matches("input")||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowRight')go(slide+1)
 if(e.key==='ArrowLeft')go(slide-1)
}
let touch
main.ontouchstart=e=>touch=e.touches.length===1?e.touches[0]:null
main.ontouchend=e=>{
 if(!touch)return
 const dx=touch.clientX-e.changedTouches[0].clientX
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(touch.clientY-e.changedTouches[0].clientY)*1.5)go(slide+Math.sign(dx))
 touch=null
}

function clearRecap(){
 stopTimer?.()
 stopTimer=null
 document.body.classList.remove('waiting')
 main.setAttribute('aria-live','polite')
 user=null
 main.replaceChildren()
 $('footer').hidden=true
 $('#profile').textContent='Бот VK ↗'
 document.body.dataset.slide=0
}
const BOT_URL='https://vk.me/club235351758'
function message(text,retry=false){
 clearRecap()
 main.innerHTML='<article><p></p><button class="cta"></button></article>'
 $('article p').textContent=text
 $('.cta').textContent=retry?'Повторить':'Открыть бота в VK'
 $('.cta').onclick=()=>retry?location.reload():location.assign(BOT_URL)
}
function valid(data){
 const series=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(k=>Number.isSafeInteger(k)&&k>=0)
 if(typeof data?.name!=='string'||!data.name.trim()||!series(data.months,12)||!series(data.weekdays,7))return false
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const total=sum(data.months)
 if(total!==sum(data.weekdays)||!data.community||!data.daily||sum(Object.values(data.daily))!==total)return false
 if(!series([data.community.total,data.participants],2)||data.community.total<total)return false
 if(total&&(!data.first||!data.last||!series([data.below],1)))return false
 if(!total)return data.rank===null&&data.activeDays===0
 return series([data.activeDays,data.streak,data.rank,data.participants,data.record?.count],5)&&
   data.rank>0&&data.rank<=data.participants&&data.streak>0&&data.streak<=data.activeDays&&
   data.activeDays<=total&&data.record.count>0&&data.record.count<=total&&
   /^2026-\d{2}-\d{2}$/.test(data.record.date)&&Number.isFinite(Date.parse(data.record.date))
}
function login(expired=false){
 clearRecap()
 main.innerHTML=`<article>${label('Black Event · 2026')}<h1>${expired?'Ссылка устарела':'Персональные итоги 2026'}</h1><p>${expired?'Сессия истекла — запроси новую персональную ссылку у бота командой <b>/итоги</b>.':'Напиши боту команду <b>/итоги</b> в VK, чтобы получить свою персональную ссылку.'}</p><a class="cta" href="${BOT_URL}" target="_blank" rel="noopener">Открыть бота в VK</a></article>`
}
window.logout=()=>{
 LS.removeItem('be_token')
 LS.removeItem('be_user')
 login(true)
}
window.addEventListener('storage',e=>{
 if(!e.key||['be_token','be_base'].includes(e.key)){clearRecap();location.reload()}
})
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&stopTimer)load()
})
window.addEventListener('pagehide',clearRecap)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
async function load(){
 clearRecap()
 if(typeof token!=='function')return message('Не удалось загрузить приложение.',true)
 if(!token())return login()
 const session=token()
 main.innerHTML='<article><p>Загружаем твои итоги…</p></article>'
 try{
  const data=await api('/me/recap/2026',{cache:'no-store'})
  if(token()!==session)return location.reload()
  if(data.locked===true){
    main.setAttribute('aria-live','off')
    stopTimer=countdown(data,load)
    return
  }
  if(!valid(data))throw Error()
  if(!data.activeDays){
    document.body.dataset.slide=6
    main.innerHTML='<article>'+communityScreen(data,0)+'<p>У тебя пока нет мероприятий со статусом «Проведено» за 2026 год.</p><a class="cta" href="'+BOT_URL+'" target="_blank" rel="noopener">Открыть бота в VK</a></article>'
    return
  }
  user=data
  $('#profile').textContent=user.name
  $('footer').hidden=false
  go(0)
 }catch(err){
  if(token()===session)message((err&&err.message)?('Не удалось загрузить итоги: '+err.message):'Не удалось загрузить итоги.',true)
 }
}
load()
