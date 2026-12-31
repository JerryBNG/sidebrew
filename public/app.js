const $=s=>document.querySelector(s)
// 좌판 서브 기사. 게임 id와 제목
const stories=[
 ['pigeon','비둘기에게 미신을<br>가르치는 법'],
 ['column','줄을 바꿨더니<br>사건이 바뀌었다'],
 ['town','걷기 금지법에<br>주민들 춤판 벌여'],
 ['mirror','머리만 남겼더니<br>머리가 두 개'],
 ['stars','별자리에 먹이를<br>줘 보셨나요'],
 ['habit','내 춤을 외운<br>짐승이 나타났다'],
 ['groove','한 바퀴 뒤에<br>돌아오는 연주'],
 ['water','섞인 물감을<br>되감는 방법'],
 ['slime','눈을 달기 전에<br>신경부터 잇자'],
 ['candy','별사탕으로<br>별을 깨는 요령']
]
// 게임별 한 줄 소개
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
const picture=$('#picture .art')
const gameName=key=>games.find(g=>g[2]===key)[0]
$('#other-games').innerHTML=stories.map(([key,headline])=>'<a href="#/stall/'+key+'"><span class="art '+key+'" aria-hidden="true"><span></span><span></span><span></span></span><span class="name"><small>'+gameName(key)+'</small><b>'+headline.replace('<br>',' <br>')+'</b><span>'+blurbs[key]+'</span></span></a>').join('')
const now=new Date()
$('#today').dateTime=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
$('#today').textContent=now.getFullYear()+'년 '+(now.getMonth()+1)+'월 '+now.getDate()+'일 '+'일월화수목금토'[now.getDay()]+'요일'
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
 return '<a href="#/'+id+'"><small>'+String(i+1).padStart(2,'0')+'</small><b>'+title+'</b><span>'+category+'</span></a>'
 }).join('')+'</div>')
}
$('#all').onclick=$('#contents').onclick=$('.return').onclick=showAll
$('#about').onclick=()=>present('만든 사람','사이드브루','<p>이런 게임이 있으면 재밌겠다, 이런 도구가 있으면 내가 쓰겠다 싶을 때 하나씩 만듭니다.</p><p>그렇게 만든 것 중 몇 가지를 골라 이곳에 싣습니다. 첫 면 맨 위에는 문방구 앞에 펼쳐 놓은 놀이 열 가지를 실었어요.</p><button class="cta" id="browse">목차 펼치기<i class="right"></i></button>')
dialog.addEventListener('click',e=>{
 if(e.target.closest('#browse'))showAll()
 if(e.target===dialog){
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }
})
$('#close').onclick=()=>dialog.close()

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
 const [name,desc,id]=deck.pop()
 last=id
 $('#picked').textContent=name
 $('#picked').insertAdjacentHTML('beforeend','<i class="right"></i>')
 $('#picked').href='#/stall/'+id
 $('#hint').textContent=desc
 $('#prize').className='art '+id
}
$('#again').onclick=()=>document.dispatchEvent(new CustomEvent('draw',{detail:drawGame}))
drawGame()
