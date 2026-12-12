export async function savePoster(user,total,peak,title){
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=1080
 c.height=1920
 const cover=new Image()
 cover.src='assets/cover.webp'
 await Promise.all([cover.decode(), document.fonts.load('700 100px Oswald'),document.fonts.load('800 48px Manrope')])
 const red='#ff3528',white='#ffffff'
 ctx.fillStyle='#070707'
 ctx.fillRect(0,0,c.width,c.height)
 ctx.drawImage(cover,-940,0,2020,1137)
 const fade=ctx.createLinearGradient(0,0,0,1140)
 fade.addColorStop(0,'#000a')
 fade.addColorStop(.24,'#0000')
 fade.addColorStop(.7,'#0000')
 fade.addColorStop(1,'#070707')
 ctx.fillStyle=fade
 ctx.fillRect(0,0,1080,1140)
 function text(s,x,y,font,color=white,width=930){
   ctx.fillStyle=color
   ctx.font=font
   ctx.fillText(s,x,y,width)
 }
 text('BLACK EVENT',68,98,'800 52px Manrope')
 text('ИТОГИ 2026',68,1190,'700 170px Oswald',red)
 text(user.name,72,1272,'800 64px Manrope')
 text(title,72,1330,'800 42px Manrope',red)
 ;[['Мероприятия',total],['Активные дни',user.activeDays],['Пик активности',peak],['Место в рейтинге',user.rank+' из '+user.participants]].forEach(([title,value],i)=>{
    const y=1354+i*126
    ctx.fillStyle='#444'
    ctx.fillRect(72,y,936,2)
    ctx.textAlign='left'
    text(title,72,y+83,'800 46px Manrope')
    ctx.textAlign='right'
    text(value.toLocaleString('ru-RU'),1008,y+83,'700 60px Oswald',white,395)
 })
 const link=document.createElement('a')
 link.href=c.toDataURL('image/png')
 link.download='Black-Event-2026.png'
 document.body.append(link)
 link.click()
 link.remove()
}
