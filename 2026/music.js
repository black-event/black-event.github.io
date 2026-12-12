// Short synthesized loop. Audio starts only on a user gesture.
export function soundtrack(){
 const ac=new AudioContext()
 const beat=.49, loop=ac.createBuffer(1,Math.round(ac.sampleRate*beat*16),ac.sampleRate)
 const data=loop.getChannelData(0)
 for(let i=0;i<data.length;i++){
   const t=i/ac.sampleRate,b=t%beat,n=Math.floor(t/beat),p=t%(beat/2)
   const f=[55,43.65,65.41,49][Math.floor(n/4)%4], tau=Math.PI*2
   const note=f*[4,6,8,12,8,6,4,6][Math.floor(t*2/beat)%8]
   const kick=.31*Math.sin(tau*(49*b+2*(1-Math.exp(-45*b))))*Math.exp(-11*b)
   const hat=b>beat/2?.042*(Math.random()-.5)*Math.exp(-50*p):0
   const bass=.14*Math.sin(tau*f*b)*Math.sin(Math.PI*b/beat)
   const synth=.06*Math.sin(tau*note*p)*Math.exp(-14*p)*(1-Math.exp(-150*p))
   data[i]=kick+hat+bass+synth
 }
 const source=ac.createBufferSource()
 source.buffer=loop
 source.loop=true
 source.connect(ac.destination)
 const epoch=ac.currentTime
 source.start(epoch)
 const step=loop.duration/16
 ac.untilBeat=()=>((step-(ac.currentTime-epoch)%step)%step)*1000
 return ac
}
