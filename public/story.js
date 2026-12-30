// 작업 소개 기사. 홈에서 작업을 고르면 결과물로 바로 나가지 않고 이 지면을 먼저 편다.
// 주소는 #/작업id 이고, 글은 index.html의 기사와 content.js에서 가져온다.
const articleBox=$('#article')
const sections={league:2,rpm:2,book:3,diary:3,translate:3,note:3,cinema:3,talk:4,will:4}
const sectionName=n=>n===1?'틈새 놀이 좌판':$('main .spread:nth-of-type('+(n-1)+') .rule h2').textContent
const plateOf={league:'team',rpm:'type',book:'planet',diary:'cat',talk:'gossip',note:'pen'}
const artHTML=(name,alt)=>'<div class="art '+name+'"'+(alt?' role="img" aria-label="'+alt+'"':' aria-hidden="true"')+'><span></span><span></span><span></span></div>'

// 삽화가 없는 기사는 도형으로 그린다.
const drawings={
 translate:'<svg viewBox="0 0 1000 520" aria-hidden="true"><path d="M90 78h820v34H90zM90 148h760v34H90zM90 218h270v34H90zM90 358h330v34H90zM790 218h120v34H790zM90 428h640v34H90z"/><path class="red" d="M380 206h390v58H380zM90 276h820v58H90z"/><path class="line" d="M905 318l0 118 30-28 22 48 26-12-22-48 42-3z"/></svg>',
 cinema:'<svg viewBox="0 0 1000 520" aria-hidden="true"><path d="M150 60h700l40 34H110z"/>'+[...Array(5)].map((_,y)=>[...Array(13)].map((_,x)=>'<circle cx="'+(140+x*60)+'" cy="'+(180+y*66)+'" r="21"'+(x===6&&y===2?' class="red mine-seat"':'')+'/>').join('')).join('')+'</svg>',
 will:'<svg viewBox="0 0 1000 520" aria-hidden="true"><path d="M150 60h280v460H150z"/><path class="paper" d="M176 86h228v434H176z"/><path class="red" d="M176 86l-120 40v394h120z"/><circle cx="82" cy="330" r="11"/><path d="M570 60h280v460H570z"/><path class="stroke" d="M596 86h228v434H596zM630 122h160v130H630zM630 288h160v190H630z"/><circle class="red" cx="804" cy="300" r="13"/></svg>'
}
// 지면에 실린 원고를 표제 조판 전에 읽어 둔다.
const printed=Object.fromEntries(Object.keys(sections).map(key=>{
 const home=document.getElementById(key)
 const paragraphs=[...home.querySelectorAll('p:not(.byline,.caption,.bill,.notice)')]
 const saved={headline:home.querySelector('h3').innerHTML,text:paragraphs.map(p=>'<p>'+p.innerHTML+'</p>').join(''),alt:home.querySelector('.art[role=img]')?.getAttribute('aria-label')||''}
 const more=document.createElement('a')
 more.className='more';more.href='#/'+key
 more.innerHTML='작업 소개 읽기<i class="right"></i>'
 more.setAttribute('aria-label',project(key)[2]+' 작업 소개 읽기')
 paragraphs.at(-1).append(more)
 return [key,saved]
}))

// 게임 화면은 2도로 찍어 싣고, 누르면 원래 색으로 바뀐다.
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
const paragraphs=text=>text.split(/\n{2,}/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('')
const shots=key=>gameStories[key].photos.map((caption,i)=>'<button type="button" class="shot photo-'+key+'-'+(i+1)+'" aria-pressed="false" aria-label="원래 색으로 보기: '+esc(caption)+'"><span></span><span></span><small aria-hidden="true">원래 색</small></button><figcaption>'+esc(caption)+'</figcaption>')

function read(key){
 const story=stories.find(s=>s[0]===key)
 if(story){
  const [name,,,url]=games.find(g=>g[2]===key)
  return {name,category:'웹게임',page:1,headline:story[1],deck:blurbs[key],text:paragraphs(gameStories[key].text),about:'',facts:{...gameFacts,...facts[key]},link:url,go:'직접 해보기',shots:shots(key),photo:shots(key)[0]+artHTML(key)}
 }
 const found=project(key)
 if(!found)return
 const [,category,name,deck,about]=found
 if(key==='stall')return {name,category,page:1,headline:'틈새 놀이 좌판',deck,text:paragraphs(gameStories.stall.text),about,facts:facts.stall,link:facts.stall.link,go:'좌판 놀러 가기',shots:shots(key),photo:shots(key)[0]}
 const {headline,text,alt}=printed[key]
 return {name,category,page:sections[key],headline,deck,text,about,facts:facts[key],link:facts[key].link,go:'직접 써보기',photo:plateOf[key]?artHTML(plateOf[key],alt):drawings[key]}
}
const button=s=>s.link?'<a class="cta" href="'+s.link+'" target="_blank" rel="noopener">'+s.go+'<i class="out"></i></a>':''
// 이어 읽을 기사: 게임은 게임끼리, 나머지는 목차 순서대로 돈다.
function neighbours(key){
 const list=stories.some(s=>s[0]===key)?stories.map(s=>s[0]):order
 const at=list.indexOf(key)
 return [list.at(at-1),list[(at+1)%list.length]]
}
function render(key,s){
 const rows=Object.entries(s.facts).filter(([k,v])=>v&&k!=='link')
 const inStall=stories.some(g=>g[0]===key)
 const [before,after]=neighbours(key)
 articleBox.innerHTML='<div class="rule"><b>'+s.page+'면</b><span class="section">'+sectionName(s.page)+'</span><a class="back" href="#top" data-back><i class="left"></i>지면으로 돌아가기</a></div>'
 +'<p class="byline">'+s.category+'　/　'+s.name+'</p>'
 +'<h2 id="article-title" tabindex="-1">'+s.headline+'</h2>'
 +'<div class="sheet"><figure class="photo tint of-'+key+(s.shots?' has-shot':'')+'">'+s.photo+'</figure>'
 +'<div class="prose"><p class="deck">'+s.deck+'</p><div class="words">'+s.text+button(s)+'</div></div>'
 +(s.shots?.length>1?'<div class="strip n'+(s.shots.length-1)+'">'+s.shots.slice(1).map(x=>'<figure>'+x+'</figure>').join('')+'</div>':'')
 +'<aside class="info" aria-labelledby="info-title"><h3 id="info-title">작업 정보</h3><p class="name">'+s.name+'</p>'+(s.about?'<p>'+s.about+'</p>':'')
 +'<dl>'+rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+(inStall?'<div><dt>묶음</dt><dd><a href="#/stall">틈새 놀이 좌판</a></dd></div>':'')+'</dl>'
 +(s.link?'<a class="cta" href="'+s.link+'" target="_blank" rel="noopener">바로가기<i class="out"></i></a>':'')+'</aside></div>'
 +(key==='stall'?'<section class="shelf" aria-labelledby="shelf-title"><h3 id="shelf-title">좌판에 놓인 놀이 열 가지</h3><ul>'+stories.map(([k])=>'<li><a href="#/'+k+'">'+artHTML(k)+'<b>'+games.find(g=>g[2]===k)[0]+'</b><small>'+blurbs[k]+'</small></a></li>').join('')+'</ul></section>':'')
 +'<nav class="turns" aria-label="다른 작업 기사">'+[[before,'이전 기사','left'],[after,'다음 기사','right']].map(([k,label,icon])=>{
  const n=read(k)
  return '<a class="'+icon+'-turn" href="#/'+k+'"><small><i class="'+icon+'"></i>'+label+'</small><b>'+n.name+'</b><span>'+n.deck+'</span></a>'
 }).join('')+'</nav>'
}

const homeTitle=document.title
let current=null,homeScroll=0
function show(key,{top=false,focus=true}={}){
 const s=key&&read(key)
 const next=s?key:null
 if(next===current){if(top)scrollTo(0,0);return}
 if(dialog.open)dialog.close()
 if(!current)homeScroll=scrollY
 current=next
 $('main').hidden=!!s
 articleBox.hidden=!s
 $('.dateline b').textContent=(s?s.page:1)+'면'
 document.title=s?s.name+' · '+homeTitle:homeTitle
 if(s){
  render(key,s)
  scrollTo({top:0,behavior:'instant'})
  if(focus)$('#article-title').focus({preventScroll:true})
  document.dispatchEvent(new Event('opened'))
 }else{
  articleBox.innerHTML=''
  document.dispatchEvent(new Event('closed'))
  scrollTo({top:top?0:homeScroll,behavior:'instant'})
 }
}
const keyIn=hash=>hash.match(/^#\/([a-z]+)$/)?.[1]||null
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 const hash=link.getAttribute('href'),key=keyIn(hash)
 if(!key&&!current)return
 e.preventDefault()
 // 주소를 바꿀 수 없는 미리보기 안에서도 지면은 넘어간다.
 try{history.pushState(null,'',hash)}catch{}
 show(key,{top:!link.hasAttribute('data-back')})
})
articleBox.addEventListener('click',e=>{
 const shot=e.target.closest('button.shot')
 if(!shot)return
 const on=shot.getAttribute('aria-pressed')!=='true'
 shot.setAttribute('aria-pressed',on)
 shot.setAttribute('aria-label',shot.getAttribute('aria-label').replace(/^.*?:/,(on?'2도 인쇄로 보기':'원래 색으로 보기')+':'))
 shot.querySelector('small').textContent=on?'2도 인쇄':'원래 색'
})
addEventListener('popstate',()=>show(keyIn(location.hash)))
// 지면의 표제와 그림을 눌러도 소개 기사가 열린다.
Object.keys(sections).forEach(key=>document.getElementById(key).querySelectorAll('h3,.art').forEach(el=>{
 el.classList.add('opens')
 el.addEventListener('click',()=>{if(!String(getSelection()))document.querySelector('#'+key+' .more').click()})
}))
if(keyIn(location.hash))show(keyIn(location.hash),{focus:false})
