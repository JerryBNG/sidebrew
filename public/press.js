// 표제 조판과 인쇄 모션. app.js가 만든 화면 위에서만 동작하고, 없어도 글은 모두 읽힌다.
const root=document.documentElement
const page=$('.page')
const headline=$('#headline')
const heads=[headline,...document.querySelectorAll('#league h3,#rpm h3,#book h3,.briefs h3,#will h3')]
heads.forEach(h=>h.raw=h.innerHTML)

/* ── 조판: 낱말을 몇 줄로 나눌지 고르고, 줄마다 단 폭에 맞춘 뒤 목표 높이에 맞게 세로로 늘이거나 누른다 ── */
const wide=s=>[...s.replace(/<[^>]+>/g,'')].reduce((n,c)=>n+(/\s/.test(c)?.3:/[,?!.]/.test(c)?.4:.88),0)
function split(raw,width,height){
 // 동그라미를 치는 낱말과 &nbsp;로 묶은 낱말은 줄 끝에서 나누지 않는다.
 raw=raw.replace(/&nbsp;/g,'\u00a0').replace(/<em>.*?<\/em>/g,m=>m.replace(/ /g,'\u00a0'))
 const parts=raw.split(/\s*<br>\s*/).map(l=>l.trim().split(' '))
 const words=parts.flat()
 const breaks=new Set();let n=0
 for(const p of parts){n+=p.length;breaks.add(n)}
 let best,score=Infinity
 for(let bits=0;bits<1<<words.length-1;bits++){
  const lines=[[words[0]]];let penalty=0
  for(let i=1;i<words.length;i++){
   const cut=bits>>i-1&1
   if(cut)lines.push([words[i]]);else lines.at(-1).push(words[i])
   if(!cut&&breaks.has(i))penalty+=.45
   if(cut&&!breaks.has(i))penalty+=.06
  }
  const natural=lines.reduce((t,l)=>t+width/wide(l.join(' ')),0)
  const cost=Math.abs(Math.log(height/natural/.86))+penalty
  if(cost<score){score=cost;best=lines.map(l=>l.join(' '))}
 }
 return best
}
function set(h){
 const width=h.clientWidth
 if(!width)return
 const height=parseFloat(getComputedStyle(h).getPropertyValue('--h'))*page.clientWidth/100
 h.setAttribute('aria-label',h.raw.replace(/<br>/g,' ').replace(/<[^>]+>/g,'').replace(/&nbsp;|\s+/g,' '))
 h.innerHTML=split(h.raw,width,height).map(l=>'<span class="ln"><span>'+l+'</span></span>').join(' ')
 const lines=[...h.children].map(l=>[l,l.firstChild])
 for(const [,s] of lines)s.style.fontSize='100px'
 const sizes=lines.map(([,s])=>100*(width-1)/s.offsetWidth)
 const k=Math.min(1.3,Math.max(.6,height/sizes.reduce((a,b)=>a+b)))
 lines.forEach(([l,s],i)=>{
  s.style.fontSize=sizes[i]+'px'
  s.style.transform='scaleY('+k+')'
  l.style.height=sizes[i]*k+'px'
 })
}
const setAll=()=>heads.forEach(set)

/* ── 모션: 인쇄기처럼 뚝뚝 끊어지게(steps) 움직인다 ── */
const still=()=>calm.matches
const go=(el,frames,duration,delay=0,easing='steps(5,end)',extra={})=>still()?null:el?.animate(frames,{duration,delay,easing,fill:'backwards',...extra})
// 활자가 한 줄씩 내리찍힌다.
function stampLines(h,delay=0){
 const lines=[...h.querySelectorAll('.ln')]
 lines.forEach((l,i)=>go(l,[
  {opacity:0,transform:'translateY(-14%) scale(1.09)',easing:'steps(3,end)'},
  {opacity:1,transform:'translateY(2%) scale(.985)',offset:.6,easing:'steps(2,end)'},
  {opacity:1,transform:'none'}
 ],260,delay+i*150,'linear'))
 return delay+lines.length*150+120
}
function circle(delay){
 const em=headline.querySelector('em')
 if(!em)return
 const clip=getComputedStyle(em,'::after').clipPath
 const top=clip==='none'?'0':'24%'
 go(em,[{clipPath:'inset('+top+' 100% 0 0)'},{clipPath:'inset('+top+' 0 0)'}],380,delay,'steps(8,end)',{pseudoElement:'::after'})
}
// 종이, 빨강, 먹 순서로 판이 내려와 자리를 맞춘다.
function plates(art,delay=0){
 const [body,red,key]=art.children
 go(body,[{opacity:0},{opacity:1}],80,delay)
 go(red,[{opacity:0,transform:'translate(5%,-3.5%)'},{opacity:1,transform:'translate(5%,-3.5%)',offset:.15},{opacity:1,transform:'none'}],420,delay+60)
 go(key,[{opacity:0,transform:'translate(-3%,2.5%)'},{opacity:1,transform:'translate(-3%,2.5%)',offset:.15},{opacity:1,transform:'none'}],420,delay+230)
}
const jolt=(el,delay)=>go(el,[{transform:'translateY(5px)'},{transform:'none'}],130,delay,'steps(2,end)',{fill:'none'})

function opening(){
 go($('h1'),[{clipPath:'inset(-10% 100% -10% -5%)'},{clipPath:'inset(-10% -5%)'}],360,0,'steps(8,end)')
 const end=stampLines(headline,240)
 headline.querySelectorAll('.ln').forEach((_,i)=>jolt($('.dateline'),240+i*150+150))
 go($('.cover .field'),[{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0)'}],320,end-120,'steps(7,end)')
 plates(picture,end)
 circle(end+420)
 go($('.stamp'),[{opacity:0,transform:'rotate(8deg) scale(1.7)'},{opacity:1,transform:'rotate(-6deg) scale(.94)',offset:.7},{opacity:1,transform:'rotate(-6deg)'}],280,end+620)
}
// 기사를 넘기면 잉크 롤러가 지나가면서 새 지면을 찍는다.
let running=[],ghost
document.addEventListener('turning',()=>{
 ghost?.remove();ghost=null
 if(still())return
 // 롤러가 닿기 전까지 남아 있을 앞 지면의 사본
 const section=$('.cover section')
 const old=getComputedStyle($('#picture'))
 ghost=section.cloneNode(true)
 ghost.className='ghost'
 ghost.inert=true
 ghost.removeAttribute('aria-live');ghost.setAttribute('aria-hidden',true)
 Object.assign(ghost.querySelector('#picture').style,{width:old.width,height:old.height,margin:old.margin})
})
function roll(by){
 running.forEach(a=>a?.cancel())
 if(still())return
 const roller=$('.roller')
 if(ghost)roller.before(ghost)
 const back=by<0
 const w=cover.clientWidth,r=roller.offsetWidth
 const path=[{visibility:'visible',transform:'translateX('+-r+'px)'},{visibility:'visible',transform:'translateX('+w+'px)'}]
 const wipe=[{clipPath:back?'inset(-5% -3% -5% 100%)':'inset(-5% 100% -5% -3%)'},{clipPath:'inset(-5% -3%)'}]
 running=[go(roller,back?path.reverse():path,460,0,'steps(12,end)',{fill:'none'}),go($('.cover section'),wipe,460,0,'steps(12,end)'),ghost?.animate([{clipPath:'inset(-5% -3%)'},{clipPath:back?'inset(-5% 100% -5% -3%)':'inset(-5% -3% -5% 100%)'}],{duration:460,easing:'steps(12,end)',fill:'forwards'})]
 const gone=ghost
 setTimeout(()=>gone?.remove(),470)
 plates(picture,300)
 circle(520)
 go($('#shot'),[{opacity:0,transform:'translateY(-18%) rotate(9deg)'},{opacity:1,transform:'none'}],260,620,'steps(4,end)')
}
document.addEventListener('turned',e=>{headline.raw=headline.innerHTML;set(headline);roll(e.detail)})

// 휴대폰에서는 표지를 옆으로 밀어서 넘긴다.
let from
cover.addEventListener('touchstart',e=>{from=e.touches.length===1?e.touches[0]:null},{passive:true})
cover.addEventListener('touchend',e=>{
 if(!from)return
 const dx=e.changedTouches[0].clientX-from.clientX,dy=e.changedTouches[0].clientY-from.clientY
 if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)*1.8)turn(dx<0?1:-1)
 from=null
},{passive:true})

// 뽑기: 물건이 빠르게 지나가다가 하나가 찍혀 나온다.
let spinning=false
document.addEventListener('draw',e=>{
 const draw=e.detail,prize=$('#prize')
 if(still())return draw()
 if(spinning)return
 spinning=true
 const keys=stories.map(s=>s[0]).sort(()=>Math.random()-.5).slice(0,7)
 keys.forEach((k,i)=>setTimeout(()=>{prize.className='art '+k},i*75))
 setTimeout(()=>{draw();plates(prize);go($('.pick>div:last-child'),[{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],220,240,'steps(3,end)');spinning=false},keys.length*75)
})

// 아래 지면은 화면에 들어올 때 한 번씩만 찍는다.
const scenes=new Map()
const scene=(el,run,hide=[el])=>{if(el)scenes.set(el,{run,hide})}
document.querySelectorAll('.rule').forEach(r=>scene(r,()=>go(r,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],340,0,'steps(9,end)')))
heads.slice(1).forEach(h=>scene(h,()=>stampLines(h)))
document.querySelectorAll('.spread .art:not(#prize)').forEach(a=>scene(a,()=>plates(a)))
scene($('#talk h3'),()=>go($('#talk h3'),[{transform:'scale(0)'},{transform:'scale(1.12)',offset:.7},{transform:'none'}],300,380,'steps(4,end)',{composite:'replace'}))
scene($('mark'),()=>go($('mark'),[{backgroundSize:'0 100%',color:'#181512'},{backgroundSize:'100% 100%',color:'#f3eddf'}],900,350,'steps(18,end)'),[])
scene($('.seats'),()=>go($('.mine'),[[-120,-18],[60,18],[-40,-18],[100,0],[-80,18],[20,-18],[0,0]].map(([x,y])=>({transform:'translate('+x+'px,'+y+'px)',easing:'steps(1,end)'})),1300,200,'linear'),[])
scene($('#diary h3'),()=>{
 const count=$('#diary strong')
 ;[7,4,9,3,2,1].forEach((n,i)=>setTimeout(()=>{count.textContent=n;if(n===1)go(count,[{transform:'scale(1.5)'},{transform:'none'}],180,0,'steps(3,end)')},i*110))
},[])
$('#diary strong').style.display='inline-block'

function watch(){
 if(still()||!('IntersectionObserver' in window))return
 const seen=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting,boundingClientRect})=>{
  const passed=boundingClientRect.bottom<0
  if(!isIntersecting&&!passed)return
  seen.unobserve(target)
  const {run,hide}=scenes.get(target)
  hide.forEach(el=>el.classList.remove('wait'))
  if(!passed)run()
 }),{rootMargin:'0px 0px -14% 0px'})
 for(const [el,{hide}] of scenes){
  if(el.getBoundingClientRect().top>innerHeight)hide.forEach(e=>e.classList.add('wait'))
  seen.observe(el)
 }
 // 움직임을 끄거나 인쇄하면 기다리던 것을 모두 보여 준다.
 const show=()=>document.querySelectorAll('.wait').forEach(el=>el.classList.remove('wait'))
 calm.addEventListener('change',()=>still()&&show())
 addEventListener('beforeprint',show)
}

// 스크롤하는 동안 빨강판이 살짝 밀렸다가 멈추면 제자리로 돌아온다.
const visible=new Set()
const near=new IntersectionObserver(list=>list.forEach(({target,isIntersecting})=>{
 if(isIntersecting)visible.add(target);else{visible.delete(target);target.style.removeProperty('--slip')}
}))
document.querySelectorAll('#picture .art,.spread .art').forEach(a=>near.observe(a))
let lastScroll=scrollY,slip=0,shown=0,ticking=false
function drift(){
 const dy=scrollY-lastScroll;lastScroll=scrollY
 slip=slip*.8+Math.max(-9,Math.min(9,dy*.16))*.35
 const value=Math.round(slip/1.5)*1.5
 if(value!==shown){shown=value;visible.forEach(a=>a.style.setProperty('--slip',-value+'px'))}
 if(Math.abs(slip)>.2||dy)requestAnimationFrame(drift);else{slip=0;ticking=false}
}
addEventListener('scroll',()=>{if(!ticking&&!still()){ticking=true;requestAnimationFrame(drift)}},{passive:true})

// 표제 서체가 도착한 뒤에 크기를 재고 첫 장을 찍는다. 서체가 늦어도 기다리지 않고 먼저 보여 준다.
setAll()
const font=document.fonts.load('20px Gasoek','가').catch(()=>{})
let late=false
Promise.race([font,new Promise(r=>setTimeout(r,1800)).then(()=>{late=true})]).then(()=>{
 setAll();root.classList.remove('press');opening();watch()
 if(late)font.then(setAll)
})
let seenWidth=innerWidth
addEventListener('resize',()=>{if(innerWidth!==seenWidth){seenWidth=innerWidth;setAll()}})
