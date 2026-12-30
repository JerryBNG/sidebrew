const $=s=>document.querySelector(s)
const stories=[
 ['pigeon','비둘기에게 <em>미신</em>을<br>가르치는 법','모이를 받기 직전에 하던 짓을<br>다시 하는 비둘기들입니다.'],
 ['column','줄을 바꿨더니<br><em>사건</em>이 바뀌었다','신문 편집자가 할 수 있는 일은 줄바꿈 하나. 고양이 밑에 생선을 놓으면 정정 기사가 나갑니다.'],
 ['town','걷기 금지법에<br>주민들 <em>춤판</em> 벌여','다리에서 걷지 말랬더니 춤을 춥니다. 이런 분들을 모시고 매일 법을 만들어야 퇴근할 수 있어요.'],
 ['mirror','머리만 남겼더니<br>머리가 <em>두 개</em>','반으로 자르면 남긴 쪽이 거울처럼 복사됩니다. 그럼 꼬리 쪽을 남기면요?'],
 ['stars','별자리에 <em>먹이</em>를<br>줘 보셨나요','별을 이으면 밤하늘을 돌아다니며 별가루를 먹습니다. 새벽까지 자개함을 채워 보세요.'],
 ['habit','내 춤을 <em>외운</em><br>짐승이 나타났다','내 춤 버릇을 배운 짐승이 길을 막습니다. 같은 스텝을 반복하다 슬쩍 방향을 바꿔 보세요.'],
 ['groove','한 바퀴 뒤에<br>돌아오는 <em>연주</em>','레코드판에 홈을 파며 연주하세요. 한 바퀴 뒤엔 방금 그어 놓은 선이 장애물로 돌아옵니다.'],
 ['water','섞인 물감을<br>되감는 <em>방법</em>','한 번 섞어 버린 물감도 반대로 저으면 풀릴까요? 물대접 속 물고기 두 마리를 꺼내 보세요.'],
 ['slime','눈을 달기 전에<br><em>신경</em>부터 잇자','무슨 자극을 어디에 잇느냐에 따라 슬라임에게 날개가 돋기도 합니다.'],
 ['candy','별사탕으로<br>별을 깨는 <em>요령</em>','별사탕을 쭉 밀어 바람으로 숫자 별을 깨세요. 많이 남기면 금박 판박이가 나옵니다.']
]
// 게임별 한 줄 소개. 별색은 style.css의 같은 이름 클래스에서 정한다.
const blurbs={
 pigeon:'모이 한 알에 퍼지는 미신',
 column:'줄바꿈으로 사건을 바꾸는 신문',
 town:'걷기를 금지하자 춤추는 주민들',
 mirror:'자르면 남은 반쪽이 두 배로',
 stars:'별가루를 먹고 자라는 별자리',
 habit:'내 춤을 외운 짐승을 따돌려요',
 groove:'한 바퀴 뒤엔 내가 판 홈이 장애물',
 water:'물감을 거꾸로 저어 물고기 구출',
 slime:'신경을 이으면 날개가 돋을지도',
 candy:'별사탕이 일으킨 바람으로 별 깨기'
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const cover=$('.cover')
const picture=$('#picture .art')
const pigeonAlt=picture.getAttribute('aria-label')
let position=0
const rack=$('#other-games')
const gameRows=stories.map(([key],index)=>{
 const button=document.createElement('button')
 button.type='button'
 button.className=key
 button.setAttribute('aria-controls','headline')
 button.setAttribute('aria-pressed',index===0)
 button.innerHTML='<span class="art '+key+'" aria-hidden="true"><span></span><span></span><span></span></span><span class="name"><b></b><small></small></span>'
 button.querySelector('b').textContent=games.find(g=>g[2]===key)[0]
 button.querySelector('small').textContent=blurbs[key]
 button.addEventListener('click',()=>{
  turn(index-position)
  const bounds=cover.getBoundingClientRect()
  $('#headline').focus({preventScroll:true})
  if(bounds.top<0 || bounds.top>=innerHeight || $('#play').getBoundingClientRect().bottom>innerHeight){
   cover.scrollIntoView({block:'start',behavior:calm.matches?'instant':'smooth'})
  }
 })
 rack.append(button)
 return button
})
// 판이 한 장씩 내려와 제자리에 맞춰 찍힌다.
function press(art,field){
 if(calm.matches)return
 const ease='cubic-bezier(.2,.8,.2,1)'
 const [body,red,key]=art.children
 field?.animate({clipPath:['inset(100% 0 0)','inset(0)']},{duration:420,easing:ease})
 body.animate({opacity:[0,1]},{duration:200})
 red.animate({opacity:[0,1],transform:['translate(5%,-3%)','none']},{duration:520,delay:120,fill:'backwards',easing:ease})
 key.animate({opacity:[0,1],transform:['translate(-3%,2%)','none']},{duration:460,delay:240,fill:'backwards',easing:ease})
}
function turn(by){
 gameRows[position].setAttribute('aria-pressed',false)
 position=(position+by+stories.length)%stories.length
 gameRows[position].setAttribute('aria-pressed',true)
 const [key,headline,summary]=stories[position]
 const [name,,,url,alt]=games.find(g=>g[2]===key)
 cover.className='cover '+key+(position?' inside':'')
 picture.className='art '+key
 // 비둘기는 삽화만, 나머지는 삽화와 게임 화면을 함께 싣는다.
 if(position){picture.removeAttribute('role');picture.removeAttribute('aria-label');picture.setAttribute('aria-hidden',true)}
 else{picture.setAttribute('role','img');picture.setAttribute('aria-label',pigeonAlt);picture.removeAttribute('aria-hidden')}
 $('#shot').hidden=!position
 $('#shot').className='shot '+key
 $('#shot').setAttribute('aria-label',alt)
 $('#title').textContent=name
 $('#headline').innerHTML=headline
 $('#summary').innerHTML=summary
 $('#play').href=url
 $('#pageNo').textContent=String(position+1).padStart(2,'0')+' / '+stories.length
 press(picture,$('.cover .field'))
}
const now=new Date()
$('#today').dateTime=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
$('#today').textContent=now.getFullYear()+'년 '+(now.getMonth()+1)+'월 '+now.getDate()+'일 '+'일월화수목금토'[now.getDay()]+'요일'
$('#previous').onclick=()=>turn(-1)
$('#next').onclick=()=>turn(1)
const project=key=>projects.find(p=>p[0]===key)
const order=[...new Set(['stall','league','rpm','book','diary',...projects.map(p=>p[0])])]
const dialog=$('dialog')
function present(label,title,body,back=false){
 $('.return').hidden=!back
 $('#copy').innerHTML='<div class="label">'+label+'</div><h2 id="heading" tabindex="-1">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 $('#heading').focus({preventScroll:true})
 dialog.scrollTop=0
}
function showAll(){
 present('사이드브루','전체 목차','<div class="listing">'+order.map((key,i)=>{
 const [id,category,title]=project(key)
 return '<button data-id="'+id+'"><small>'+String(i+1).padStart(2,'0')+'</small><b>'+title+'</b><span>'+category+'</span></button>'
 }).join('')+'</div>')
}
function detail(key){
 const [,category,title,subtitle,body,href]=project(key)
 let content='<h3>'+subtitle+'</h3><p>'+body+'</p>'
 if(href) content+='<a class="cta" href="'+href+'" target="_blank" rel="noopener">좌판 둘러보기<i class="out"></i></a>'
 if(key==='stall')content+='<div class="listing games">'+stories.map(([slug])=>{
 const [name,,,url]=games.find(g=>g[2]===slug)
 return '<a href="'+url+'" target="_blank" rel="noopener">'+name+'<i class="out"></i></a>'
 }).join('')+'</div>'
 present(category,title,content,true)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-id]')
 if(!button)return
 const key=button.dataset.id
 detail(key)
})
$('#all').onclick=$('#contents').onclick=$('.return').onclick=showAll
$('#about').onclick=()=>present('만든 사람','사이드브루','<p>이런 게임이 있으면 재밌겠다, 이런 도구가 있으면 내가 쓰겠다 싶을 때 하나씩 만듭니다.</p><p>그렇게 만든 것 중 몇 가지를 골라 이곳에 싣습니다. 첫 면은 문방구 앞에 펼쳐 놓은 놀이 열 가지로 꾸렸어요.</p><button class="cta" id="browse">목차 펼치기<i class="right"></i></button>')
dialog.addEventListener('click',e=>{
 if(e.target.closest('#browse'))showAll()
 if(e.target===dialog){
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }
})
$('#close').onclick=()=>dialog.close()
document.addEventListener('keydown',e=>{
 if($('nav').getBoundingClientRect().bottom<0||dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowLeft')turn(-1)
 if(e.key==='ArrowRight')turn(1)
})

// 첫 면에서 소개한 열 편을 맨 아래에서 한 편씩 뽑아 볼 수 있다.
let last = 0
let deck = []
function drawGame(){
 if (!deck.length) {
  deck=games.slice(1)
  for(let i=deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  if (deck.at(-1)[2]===last) deck.unshift(deck.pop())
 }
 const [name,desc,id,href]=deck.pop()
 last=id
 $('#picked').textContent=name
 $('#picked').insertAdjacentHTML('beforeend','<i class="out"></i>')
 $('#picked').href=href
 $('#hint').textContent=desc
 $('#prize').className='art '+id
 $('#stall').className='lottery '+id
}
$('#again').onclick=()=>{drawGame();press($('#prize'))}
drawGame()
