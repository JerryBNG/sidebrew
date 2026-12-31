// 작업 소개 기사. 홈에서 작업을 고르면 결과물로 바로 나가지 않고 이 지면을 먼저 편다.
// 주소는 #/작업id 이고, 좌판 기사 속 게임은 #/stall/게임id 로 바로 찾아간다. 글은 classic.html의 기사와 content.js에서 가져온다.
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

// 홈에서 크게 짜던 표제를 한 줄 제목으로 푼다.
const plain=html=>html.replace(/\s*<br>\s*/g,' ').replace(/<\/?(?:em|strong)>/g,'')

// 게임 화면은 원래 색 그대로 싣는다.
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
const paragraphs=text=>text.split(/\n{2,}/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('')
const shots=key=>gameStories[key].photos.map((caption,i)=>{
 const name='photo-'+key+'-'+(i+1),[w,h]=gameStories[key].size||[1180,757]
 return '<figure><img src="'+(window.embedded?.[name]||'images/'+name+'.webp')+'" width="'+w+'" height="'+h+'" alt="'+esc(caption)+'"'+(key==='stall'?'':' loading="lazy"')+'><figcaption aria-hidden="true">'+esc(caption)+'</figcaption></figure>'
})

// 좌판 기사 안에 싣는 게임 소개. 화면은 gameStories의 pick번째 한 장을 쓴다.
const gameItem=([key,headline])=>{
 const url=games.find(g=>g[2]===key)[3]
 return '<section class="item" id="item-'+key+'" tabindex="-1">'+shots(key)[gameStories[key].pick-1]+'<div><p class="which">'+gameName(key)+'</p><h4>'+plain(headline)+'</h4>'+paragraphs(gameStories[key].text)+'<a class="link" href="'+url+'" target="_blank" rel="noopener" aria-label="'+gameName(key)+' 직접 해보기">직접 해보기<i class="out"></i></a></div></section>'
}

function read(key){
 const found=project(key)
 if(!found)return
 const [,category,name,deck,about]=found
 if(key==='stall')return {name,category,page:1,headline:$('#headline').raw||$('#headline').innerHTML,deck,text:paragraphs(gameStories.stall.text),about,facts:facts.stall,link:facts.stall.link,go:'좌판 놀러 가기',shots:shots(key),more:stories.map(gameItem).join('')}
 const {headline,text,alt}=printed[key]
 return {name,category,page:sections[key],headline,deck,text,about,facts:facts[key],link:facts[key].link,go:'직접 써보기',photo:plateOf[key]?artHTML(plateOf[key],alt):drawings[key]}
}
// 옆 단에 싣는 짧은 소식 두 편. 아래의 이전, 다음 기사와 겹치지 않게 고른다.
const shorts=key=>[2,3].map(n=>order[(order.indexOf(key)+n)%order.length])
const button=s=>s.link?'<a class="cta" href="'+s.link+'" target="_blank" rel="noopener">'+s.go+'<i class="out"></i></a>':''
// 이어 읽을 기사는 목차 순서대로 돈다.
function neighbours(key){
 const at=order.indexOf(key)
 return [order.at(at-1),order[(at+1)%order.length]]
}
function render(key,s){
 const rows=Object.entries(s.facts).filter(([k,v])=>v&&k!=='link')
 const [before,after]=neighbours(key)
 articleBox.innerHTML='<div class="rule"><b>'+s.page+'면</b><span class="section">'+sectionName(s.page)+'</span><a class="back" href="#top" data-back><i class="left"></i>지면으로 돌아가기</a></div>'
 +'<div class="sheet"><div class="report"><p class="slug"><span>'+s.category+'</span><span>'+s.name+'</span></p>'
 +'<h2 id="article-title" tabindex="-1">'+plain(s.headline)+'</h2><p class="deck">'+s.deck+'</p>'
 +(s.shots?s.shots[0]:'<div class="photo tint of-'+key+'">'+s.photo+'</div>')
 +'<div class="words">'+s.text+button(s)+'</div>'+(s.more?'<section class="items" aria-labelledby="items-title"><h3 id="items-title">좌판에 놓인 놀이 열 가지</h3>'+s.more+'</section>':'')+'</div>'
 +'<aside class="sidecol" aria-label="작업 정보와 다른 기사"><div><section class="info" aria-labelledby="info-title"><p class="slug">작업 정보</p><h3 id="info-title">'+s.name+'</h3>'+(s.about?'<p>'+s.about+'</p>':'')
 +'<dl>'+rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'
 +(s.link?'<a class="link" href="'+s.link+'" target="_blank" rel="noopener">바로가기<i class="out"></i></a>':'')+'</section>'
 +'<section class="shorts" aria-labelledby="shorts-title"><h3 class="slug" id="shorts-title">다른 소식</h3>'+shorts(key).map(k=>{
  const n=read(k)
  return '<a href="#/'+k+'">'+(plateOf[k]?artHTML(plateOf[k]):'')+'<b>'+plain(n.headline)+'</b><span>'+n.name+'. '+n.deck+'</span></a>'
 }).join('')+'</section></div></aside></div>'
 +'<nav class="turns" aria-label="다른 작업 기사">'+[[before,'이전 기사','left'],[after,'다음 기사','right']].map(([k,label,icon])=>{
  const n=read(k)
  return '<a class="'+icon+'-turn" href="#/'+k+'"><small><i class="'+icon+'"></i>'+label+'</small><b>'+n.name+'</b><span>'+n.deck+'</span></a>'
 }).join('')+'</nav>'
}

const homeTitle=document.title
let current=null,homeScroll=0
// 뒤로 갈 때 읽던 자리는 직접 되돌린다.
history.scrollRestoration='manual'
function show(key,{part=null,top=false,focus=true}={}){
 const s=key&&read(key)
 const next=s?key:null
 const item=()=>part&&document.getElementById('item-'+part)
 const reach=el=>{el.scrollIntoView({block:'start',behavior:'instant'});el.focus({preventScroll:true})}
 if(next===current){if(item())reach(item());else if(top)scrollTo(0,0);return}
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
  if(item())reach(item())
  else if(focus)$('#article-title').focus({preventScroll:true})
  document.dispatchEvent(new Event('opened'))
 }else{
  articleBox.innerHTML=''
  document.dispatchEvent(new Event('closed'))
  scrollTo({top:top?0:homeScroll,behavior:'instant'})
 }
}
const placeIn=hash=>hash.match(/^#\/([a-z]+)(?:\/([a-z]+))?$/)?.slice(1)||[null]
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 const hash=link.getAttribute('href'),[key,part]=placeIn(hash)
 if(!key&&!current)return
 e.preventDefault()
 // 주소를 바꿀 수 없는 미리보기 안에서도 지면은 넘어간다.
 try{history.pushState(null,'',hash)}catch{}
 show(key,{part,top:!link.hasAttribute('data-back')})
})
addEventListener('popstate',()=>{const [key,part]=placeIn(location.hash);show(key,{part})})
// 지면의 표제와 그림을 눌러도 소개 기사가 열린다.
Object.keys(sections).forEach(key=>document.getElementById(key).querySelectorAll('h3,.art').forEach(el=>{
 el.classList.add('opens')
 el.addEventListener('click',()=>{if(!String(getSelection()))document.querySelector('#'+key+' .more').click()})
}))
const [startKey,startPart]=placeIn(location.hash)
if(startKey)show(startKey,{part:startPart,focus:false})
