const $=q=>document.querySelector(q)
const pad=n=>String(n).padStart(2,'0')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const dateFormat=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'})
export const shortDate=date=>dateFormat.format(new Date(date))
export const percent=(n,total)=>{
 const value=n/total*100
 if(value>0&&value<0.1)return '<0,1%'
 if(value<100&&value>99.9)return '>99,9%'
 return value.toLocaleString('ru-RU',{maximumFractionDigits:1})+'%'
}

export function countdown(payload,onOpen){
 const remaining=Date.parse(payload.opensAt)-Date.parse(payload.serverNow)
 if(!Number.isFinite(remaining)||remaining<=0)throw Error()
 const end=performance.now()+remaining
 document.body.classList.add('waiting')
 $('main').innerHTML=`<article>
  <div class="label">До открытия итогов</div>
  <h1><span>ИТОГИ ГОДА</span><b>2026</b></h1>
  <div class="clock" role="timer">${['дни','часы','минуты','секунды'].map(unit=>`<div><strong>00</strong>${unit}</div>`).join('')}</div>
  <p>20 декабря · 12:00 МСК</p></article>`
 const digits=document.querySelectorAll('.clock strong')
 let timer
 function tick(){
  const s=Math.ceil((end-performance.now())/1000)
  if(s<=0){onOpen();return}
  const values=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60]
  values.forEach((v,i)=>{if(digits[i].textContent!==pad(v))digits[i].textContent=pad(v)})
  timer=setTimeout(tick,Math.min(1000,end-performance.now()+10))
 }
 tick()
 return ()=>clearTimeout(timer)
}

export function calendar(daily,peak,events){
 const grid=$('.heat')
 const buttons=[]
 const max=Math.max(...Object.values(daily))
 const output=$('#day-info')
 const picker=$('#pick')
 let selected
 function show(i,focus=false){
  const button=buttons[i]
  if(!button)return
  if(selected){selected.tabIndex=-1;selected.ariaPressed='false'}
  selected=button
  button.tabIndex=0
  button.ariaPressed='true'
  if(focus)button.focus({preventScroll:true})
  picker.value=button.dataset.day
  output.textContent=button.ariaLabel
 }
 const groups=[0,26].map((first,g)=>{
  const part=document.createElement('div')
  part.className='half'
  const labels=document.createElement('div')
  labels.className='months'
  const cells=document.createElement('div')
  cells.className='cells'
  part.append(labels,cells)
  grid.append(part)
  return {first,labels,cells}
 })
 // 1 January 2026 is Thursday. Two strips keep day targets larger on phones.
 for(let i=0;i<365;i++){
  const key=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10)
  const week=Math.floor((i+3)/7),weekday=(i+3)%7
  const {first,cells,labels}=groups[Number(week>=26)]
  const col=week-first+1
  if(key.endsWith('-01')){
   const l=document.createElement('span')
   l.textContent=shortDate(key).split(' ')[1].slice(0,3).toUpperCase()
   l.style.gridColumn=col+' / span 3'
   labels.append(l)
  }
  const b=document.createElement('button')
  b.style.gridArea=(weekday+1)+' / '+col
  b.tabIndex=-1
  b.dataset.day=key
  const count=daily[key]||0
  b.dataset.level=count?Math.ceil(Math.sqrt(count/max)*4):0
  b.ariaLabel=shortDate(key)+' — '+count+' '+events(count)
  b.title=b.ariaLabel
  b.onclick=()=>show(i)
  b.onkeydown=e=>{
   const offset={ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7}[e.key]
   if(offset){e.stopPropagation();e.preventDefault();show(i+offset,true)}
  }
  buttons.push(b)
  cells.append(b)
 }
 picker.onchange=()=>show(buttons.findIndex(b=>b.dataset.day===picker.value))
 show(buttons.findIndex(b=>b.dataset.day===peak))
}

let frame
export function animate(ac,award=false){
 cancelAnimationFrame(frame)
 if(reduced.matches)return
 const nodes=Array.from(document.querySelectorAll('[data-number]'))
 const start=performance.now()
 if(nodes.length){
  const render=t=>{
   const x=Math.min(1,Math.max(0,(t-start)/750))
   for(const node of nodes){
    node.textContent=Math.round(Number(node.dataset.number)*(1-(1-x)**3)).toLocaleString('ru-RU')
   }
   if(x<1)frame=requestAnimationFrame(render)
  }
  render(start)
 }
 // Align the visual accent with the next kick. Navigation itself is immediate.
 const delay=ac?.state==='running'?ac.untilBeat():0
 const accent=award?$('.badges'):$('nav [aria-current="true"]')
 if(accent?.animate){
  const shadow=award?'0 0 42px #ff321e55':'0 0 12px #ff321e77'
  accent.animate([{boxShadow:'none'},{boxShadow:shadow},{boxShadow:'none'}],{duration:award?690:300,delay})
 }
 if(award&&navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate([22,55,30])
}
