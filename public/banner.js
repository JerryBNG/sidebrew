// 첫 화면의 배너 타일. 작업마다 배너 한 장을 붙이고, 누르면 그 줄 바로 아래에 작업 정보를 펼친다.
// 소개 기사와 목차는 story.js와 app.js를 그대로 쓴다. 글자 조판과 인쇄 모션은 press.js에서 가져온다.
const wall=$('#wall')
const drawn=name=>'<span class="art '+name+'"><span></span><span></span><span></span></span>'
// 배너 문구와 그림, 펼쳤을 때 보이는 요약. 줄 순서대로 붙는다. 요약은 content.js와 classic.html의 소개글에서 뽑았다.
const banners={
 stall:{head:'문방구 앞에 <em>좌판</em>을<br>깔았습니다',art:'<span class="view"><span></span><span></span></span>'+drawn('pigeon'),
  made:['물건 하나에 게임 하나씩, 웹게임 열 가지를 좌판에 펼쳐 놓았습니다.','비둘기 관찰, 줄바꿈 퍼즐, 별자리 기르기처럼 게임마다 하는 일이 다릅니다.','무엇을 할지 못 고르겠으면 뽑기로 정할 수 있습니다.']},
 league:{head:'기사와 마녀와 우주비행사,<br>한&nbsp;팀으로 출전하다',art:'<span class="field"></span>'+drawn('team'),
  made:['원작에서는 마주칠 일 없는 캐릭터들을 한 팀으로 묶습니다.','설정이 다른 캐릭터들이 모여 팀마다 썰을 풉니다.','그 이야기로 승부를 겨루는 리그전을 벌입니다.']},
 rpm:{head:'그때 그 약속,<br>아직도 기억해?',art:drawn('type'),
  made:['지나가듯 나눈 약속과 대사를 캐릭터가 기억합니다.','긴 이야기를 이어 가면서 누가 누구와 어떤 일을 겪었는지 챙깁니다.']},
 diary:{head:'회원 수 <strong>1</strong>명<br>오늘도 성업 중!',art:drawn('cat'),
  made:['일기장을 커뮤니티 게시판 모양으로 만들었습니다.','글쓴이도 관리자도 전부 나입니다.','일기장만 열면 할 말이 없어지는 사람에게 맞습니다.']},
 book:{head:'책은 두&nbsp;쪽 읽고<br>검색은 두&nbsp;시간',art:drawn('planet'),
  made:['책에서 더 알고 싶은 대목을 사진으로 찍습니다.','찍은 부분에 관한 정보를 찾아 줍니다.','비문학 책을 읽다가 자꾸 딴길로 새는 사람에게 맞습니다.']},
 note:{head:'원고 옆에<br>그림을',art:drawn('pen'),
  made:['마크다운 노트를 캔버스처럼 펼쳐 씁니다.','글 옆에 그림과 여러 형식의 작업 파일을 모아 둡니다.','같은 자리에서 AI 에이전트도 부를 수 있습니다.']},
 talk:{head:'둘이 무슨<br>얘기 해?',art:drawn('gossip'),
  made:['심들이 처한 상황에 맞춰 대화를 만듭니다.','만든 대화를 머리 위 말풍선에 띄웁니다.']},
 will:{head:'누구는 문을<br>닫는다',art:drawings.will,
  made:['심의 성격을 다음 행동에 더 많이 반영합니다.','같은 상황에서도 심마다 다른 선택을 하도록 만들었습니다.']},
 translate:{head:'이 문단만 잠깐',art:'<span class="lines"></span>',
  made:['웹페이지에서 궁금한 부분을 드래그하면 그 영역만 번역합니다.','읽던 페이지를 떠나지 않아도 됩니다.']},
 cinema:{head:'가운데 자리 있나요?',art:drawings.cinema,
  made:['보고 싶은 영화가 예매창에 뜨는 순간부터 씁니다.','좌석을 잡고 예매를 마칠 때까지 손이 바쁜 단계를 줄였습니다.']}
}
wall.innerHTML='<h2 class="unseen">작업 목록</h2>'+Object.entries(banners).map(([key,b])=>{
 const [,category,name,deck]=project(key)
 return '<article class="tile" id="tile-'+key+'"><button aria-expanded="false" aria-controls="fold" aria-label="'+name+'. '+deck+'">'
 +'<span class="pic">'+b.art+'</span><span class="big">'+b.head+'</span>'
 +'<span class="foot"><b>'+name+'</b><span>'+deck+'</span><i class="plus"></i></span></button></article>'
}).join('')

/* ── 펼친 지면 ── */
const fold=document.createElement('section')
fold.id='fold';fold.tabIndex=-1;fold.setAttribute('aria-labelledby','fold-title')
function fill(key){
 const [,category,name,deck]=project(key)
 const rows=Object.entries(facts[key]).filter(([k,v])=>v&&k!=='link'),link=facts[key].link
 fold.innerHTML='<div class="inside"><div class="who"><p class="slug">'+category+'</p><h3 id="fold-title">'+name+'</h3><p class="say">'+deck+'.</p>'
 +'<p class="ways">'+(link?'<a class="cta" href="'+link+'" target="_blank" rel="noopener">바로가기<i class="out"></i></a>':'')+'<a class="link" href="#/'+key+'">소개 기사 읽기<i class="right"></i></a></p></div>'
 +'<div class="made"><h4 class="slug">무엇을 만들었나</h4><ul>'+banners[key].made.map(m=>'<li>'+m+'</li>').join('')+'</ul></div>'
 +'<div class="data"><h4 class="slug">작업 정보</h4><dl>'+rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><button class="shut">접기<i class="x"></i></button></div>'
 +(key==='stall'?'<div class="goods"><h4 class="slug">좌판에 놓인 놀이 열 가지</h4><ul>'+stories.map(([id])=>'<li><a href="#/stall/'+id+'">'+drawn(id)+'<b>'+gameName(id)+'</b></a></li>').join('')+'</ul></div>':'')
 +'</div>'
}
let opened=null
const tileOf=key=>document.getElementById('tile-'+key)
const knob=key=>tileOf(key).firstChild
// 누른 배너와 같은 줄에 있는 마지막 배너 뒤에 끼운다.
function seat(key){
 const tile=tileOf(key),tiles=[...wall.querySelectorAll('.tile')],top=tile.offsetTop
 const end=tiles.filter(t=>Math.abs(t.offsetTop-top)<4).at(-1)
 if(end.nextSibling!==fold)end.after(fold)
 fold.style.setProperty('--x',tile.offsetLeft-fold.offsetLeft+tile.offsetWidth/2+'px')
}
function unfold(key){
 const from=opened&&fold.offsetTop,before=opened?fold.offsetHeight:0,y=tileOf(key).getBoundingClientRect().top
 if(opened)knob(opened).setAttribute('aria-expanded',false)
 fold.remove()
 opened=key
 knob(key).setAttribute('aria-expanded',true)
 fill(key);seat(key)
 // 위쪽에서 펼쳐 둔 지면이 접혀도 누른 배너는 제자리에 둔다.
 scrollBy({top:tileOf(key).getBoundingClientRect().top-y,behavior:'instant'})
 const height=fold.offsetHeight,start=from===fold.offsetTop?before:0
 go(fold,[{height:start+'px'},{height:height+'px'}],start?220:420,0,'cubic-bezier(.3,0,.1,1)')
 fold.querySelectorAll('.inside>*').forEach((el,i)=>go(el,[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0 0 0)'}],300,(start?40:150)+i*70,'steps(8,end)'))
 // 펼친 지면이 화면 밖에 있으면 배너와 함께 보이는 만큼만 올린다.
 const box=fold.getBoundingClientRect(),tile=tileOf(key).getBoundingClientRect()
 const over=box.top+height+20-innerHeight
 if(over>0)scrollBy({top:Math.min(over,Math.max(tile.top-12,box.top-innerHeight*.45)),behavior:still()?'instant':'smooth'})
}
function refold(focus=true){
 const key=opened
 if(!key)return
 opened=null
 knob(key).setAttribute('aria-expanded',false)
 if(focus)knob(key).focus({preventScroll:true})
 const done=()=>{if(!opened)fold.remove()}
 const move=go(fold,[{height:fold.offsetHeight+'px'},{height:0}],260,0,'cubic-bezier(.4,0,.2,1)')
 if(move)move.onfinish=done;else done()
}
wall.addEventListener('click',e=>{
 if(e.target.closest('.shut'))return refold()
 const tile=e.target.closest('.tile')
 if(!tile)return
 const key=tile.id.slice(5)
 key===opened?refold():unfold(key)
})
wall.addEventListener('keydown',e=>{if(e.key==='Escape')refold()})
addEventListener('resize',()=>{if(opened)seat(opened)})

/* ── 조판과 인쇄 ── */
const fitted=[...wall.querySelectorAll('.big')].filter(h=>!h.closest('#tile-diary,#tile-talk'))
fitted.forEach(h=>{h.raw=h.innerHTML;heads.push(h);scene(h,()=>{print(h);if(h.querySelector('em'))go(h.querySelector('em'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],380,1500,'steps(8,end)',{pseudoElement:'::after'})})})
wall.querySelectorAll('.art').forEach(a=>{scene(a,()=>plates(a,200));near.observe(a)})
wall.querySelectorAll('.view,.pic>svg').forEach(v=>scene(v,()=>go(v,[{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0)'}],420,200,'steps(9,end)')))
scene($('#tile-talk .big'),()=>go($('#tile-talk .big'),[{transform:'scale(0)'},{transform:'scale(1.12)',offset:.7},{transform:'none'}],300,560,'steps(4,end)'))
setAll()
