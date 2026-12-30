import {followPointer,enter,slideFilter,revealMessage} from './motion.js'
import {logo,startIntro,finishIntro} from './intro.js'
import {init} from './firebase.js'
import {demoState,localApi} from './demo.js'
import {profile,inbox,auth} from './account.js'
import {tile,pitch,players,renderPlayers,renderSquad} from './squads.js'
const $=s=>document.querySelector(s), main=$('main'),popup=$('#popup')
let lang=localStorage.xilang||(navigator.language.startsWith('tr')?'tr':'en')
let visiblePosts=8
let api,state,demo=false,page='feed',target=null,filter=0,notice,expanded=new Set(),snapshot
const t=(a,b)=>lang==='tr'?b:a
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
document.documentElement.lang=lang
const system=matchMedia('(prefers-color-scheme: dark)')
let theme=localStorage.xiTheme||'dark'
const dark=()=>theme==='auto'?system.matches:theme==='dark'
function setTheme(value){
 theme=value
 if($('[data-actheme]')) $('[data-actheme]').value=value
 localStorage.xiTheme=value
 document.documentElement.dataset.theme=dark()?'dark':'light'
 document.querySelector('meta[name="theme-color"]').content=dark()?'#0b1218':'#f3f6f8'
 $('[data-theme-toggle]')?.setAttribute('aria-pressed',String(dark()))
}
system.addEventListener('change',()=>{if(theme==='auto')setTheme(theme)})
setTheme(theme)
startIntro()
const paths={
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
 forward:'m9 5 7 7-7 7',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
 arrow:'M3 12h18m-7-7 7 7-7 7',

 feed:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 squad:'M3 3h18v18H3zM3 12h18M8 3v4h8V3M8 21v-4h8v4M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 players:'M3 7h17l-4-4M21 17H4l4 4',
 messages:'M21 11a9 9 0 0 1-13 8l-5 2 1-6A9 9 0 1 1 21 11ZM8 10h8M8 14h5',
 profile:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
 add:'M12 4v16M4 12h16',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 like:'M12 21 3.5 12C-2 5 7 0 12 6c5-6 14-1 8.5 6Z',save:'M5 3h14v18l-7-5-7 5Z'}
const icon=k=>`<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
function toast(x){$('#notice').textContent=x;clearTimeout(notice);notice=setTimeout(()=>$('#notice').textContent='',3200)}
const me=()=>state.users.find(u=>u.id===state.uid)
const user=id=>state.users.find(u=>u.id===id)
const bookmarks=()=>JSON.parse(localStorage['saved-'+state.uid]||'[]')
const face=u=>`<span class="face" style="background:${/^#[0-9a-f]{6}$/i.test(u.color)?u.color:'#dcf6eb'}">${esc(u.avatar)}</span>`
const who=(u,sub)=>`<button class="who" data-person="${esc(u.id)}">${face(u)}<span>${esc(u.name)}<small>${esc(sub)}</small></span></button>`
const valid=s=>Array.isArray(s)&&s.length===11&&s.every(i=>Number.isInteger(i)&&players[i])
const initial=[1,23,2,3,4,5,6,7,8,9,10]
const pages=['feed','squad','players','messages','profile']
followPointer($("#dock"))
function go(p,id=null,shared=null){
 const direction=Math.sign(pages.indexOf(p)-pages.indexOf(page))
 const same=page===p && target===id && !snapshot && !shared
 popup.close()
 const thread=page==='messages' && p==='messages'
 page=p
 target=id
 snapshot=shared
 refresh()
 scrollTo(0,0)
 if(!same)enter(thread?$('.ac-inbox .card:last-child'):main,direction*24,direction?0:9,1)
}
function updateDock(u){
 const dock=$('#dock')
 if(!u){dock.replaceChildren();return}
 const labels=t(['Home','Squads','Players','Messages','Profile'],['Ana sayfa','Kadrolar','Oyuncular','Mesajlar','Profil'])
 if(!dock.children.length || dock.lang!==lang){
   dock.lang=lang
   dock.innerHTML=pages.map((k,i)=>`<button data-go="${k}">${icon(k)}${labels[i]}</button>`).join('')
 }
 dock.style.setProperty('--slot',pages.indexOf(page))
 for(const button of dock.children){
   const active=button.dataset.go===page
   button.classList.toggle('on',active)
   if(active)button.setAttribute('aria-current','page')
   else button.removeAttribute('aria-current')
 }
}
function setLang(l){localStorage.xilang=lang=l;refresh()}
function post(p){
 const u=user(p.uid),id=esc(p.id),liked=p.likes.includes(state.uid),open=expanded.has(p.id)
 const mins=Math.max(0,Math.floor((Date.now()-p.time)/60000))
 const ago=new Intl.RelativeTimeFormat(lang,{style:'short'}).format(-Math.floor(mins/(mins<60?1:mins<1440?60:1440)),mins<60?'minute':mins<1440?'hour':'day')
 const squad=valid(p.squad)?p.squad:initial
 const comments=p.comments.filter(c=>user(c.uid)&&!me().blocked.includes(c.uid))
 return `<article class="card post" data-post="${id}"><div class="row">${who(u,'4-3-3 · '+ago)}<span class="push badge rating">${Math.round(squad.reduce((n,i)=>n+players[i].ovr,0)/11)} ${t('OVR','GEN')}</span></div>
 <p class="caption">${esc(p.text)}</p>${pitch(squad)}
 <div class="row actions"><button aria-label="${t('Like','Beğen')}" data-like class="${liked?'red':''}">${icon('like')}${p.likes.length}</button><button aria-label="${t('Comments','Yorumlar')}" data-replies>${icon('messages')}${comments.length}</button><button data-mark aria-label="${t('Save','Kaydet')}" class="${bookmarks().includes(p.id)?'marked':''}">${icon('save')}</button><button class="push soft" data-compare>${icon('players')}${t('Compare XI','Karşılaştır')}</button></div>
 ${(open?comments:comments.slice(-1)).map(c=>`<div class="reply"><b>${esc(user(c.uid).name)}</b> ${esc(c.text)}</div>`).join('')}
 ${open?`<form class="row reply" data-comment><input style="flex:1" name="text" required maxlength="500" placeholder="${t('Add a comment','Yorum yaz')}"><button>${t('Send','Gönder')}</button></form>`:''}</article>`
}
// Selected completed matches from the UEFA EURO 2024 archive.
const teams={
 TR:['Türkiye','Türkiye','#eb253d','☾★'], ES:['Spain','İspanya','#dc293d','ES'], EN:['England','İngiltere','#f6f6f6','EN'],
 NL:['Netherlands','Hollanda','#ff7d20','NL'], FR:['France','Fransa','#2357bb','FR'], AT:['Austria','Avusturya','#d62444','AT'],
 PT:['Portugal','Portekiz','#087553','PT'], GE:['Georgia','Gürcistan','#f6f6f6','GE'], CZ:['Czechia','Çekya','#294688','CZ']
}
const archive=[
 ['07-14','ES','EN','2 – 1','Berlin','Final','Final'],
 ['07-10','NL','EN','1 – 2','Dortmund','Semi-final','Yarı final'],
 ['07-09','ES','FR','2 – 1','Munich','Semi-final','Yarı final'],
 ['07-06','NL','TR','2 – 1','Berlin','Quarter-final','Çeyrek final'],
 ['07-02','AT','TR','1 – 2','Leipzig','Round of 16','Son 16'],
 ['06-26','CZ','TR','1 – 2','Hamburg','Group F','F Grubu'],
 ['06-22','TR','PT','0 – 3','Dortmund','Group F','F Grubu'],
 ['06-18','TR','GE','3 – 1','Dortmund','Group F','F Grubu']
]
const country=k=>t(teams[k][0],teams[k][1])
const crest=k=>`<span class="crest" style="--country:${teams[k][2]};color:${teams[k][2]==='#f6f6f6'?'#cb183a':'white'}">${teams[k][3]}</span>`
function resultRow([date,a,b,score,city,en,tr]){
 const day=new Date('2024-'+date+'T12:00:00Z').toLocaleDateString(lang,{day:'numeric',month:'short',timeZone:'UTC'})
 return `<div class="result"><small>${day} · ${t(en,tr)} · ${city==='Munich'?t(city,'Münih'):city}</small><div><span>${country(a)} ${crest(a)}</span><b>${score}</b><span>${crest(b)} ${country(b)}</span></div></div>`
}
function resultStrip(){
 return `<section class="matchday"><div class="row"><strong>EURO 2024</strong><button class="push" data-results="">${t('Match archive','Maç arşivi')} ${icon('forward')}</button></div>
 <div class="countries">${Object.keys(teams).map(k=>`<button data-results="${k}">${crest(k)}${country(k)}</button>`).join('')}</div>
 <button class="feature" data-results="">${resultRow(archive[0])}</button></section>`
}
function showResults(key){
 show(key?country(key)+' · EURO 2024':t('EURO 2024 · Selected results','EURO 2024 · Seçili sonuçlar'),
 `<div class="history">${archive.filter(m=>!key||m[1]===key||m[2]===key).map(resultRow).join('')}</div>
 <div class="row">${key?`<button class="soft" data-results="">${t('All results','Tüm sonuçlar')}</button>`:''}<a class="push" href="https://www.uefa.com/news/0275-151eb1c333ea-d30deec67b13-1000--euro-2024-match-schedule/" target="_blank" rel="noopener">${t('Source','Kaynak')} · UEFA ↗</a></div>`)
 popup.scrollTop=0
}

const leagues=[
 ['TR','Süper Lig','Türkiye','Türkiye','SuperLig'],
 ['GB-ENG','Premier League','England','İngiltere','PremierLeague'],
 ['ES','La Liga','Spain','İspanya','LaLiga'],
 ['IT','Serie A','Italy','İtalya','SerieA'],
 ['DE','Bundesliga','Germany','Almanya','Bundesliga'],
 ['FR','Ligue 1','France','Fransa','Ligue1'],
 ['NL','Eredivisie','Netherlands','Hollanda','Eredivisie'],
 ['PT','Primeira Liga','Portugal','Portekiz','PrimeiraLiga'],
 ['BE','Pro League','Belgium','Belçika','BelgianProLeague'],
 ['GB-SCT','Premiership','Scotland','İskoçya','ScottishPremiership'],
 ['GR','Super League','Greece','Yunanistan','GreekSuperLeague']
]
let league=''
function leagueOptions(){
 return `<option value="">${t('All leagues','Tüm ligler')}</option>`+leagues.map(([code,name,en,tr,tag])=>`<option value="${tag}" ${tag===league?'selected':''}>${name} · ${t(en,tr)}</option>`).join('')
}
function leagueBar(){
 return `<div class="league-bar row">${icon('squad')}<select aria-label="${t('League communities','Lig toplulukları')}" data-league>${leagueOptions()}</select><button class="btn" data-new>${icon('add')}${t('Share XI','Kadro paylaş')}</button></div>`
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-league]'))return
 league=e.target.value
 visiblePosts=8
 refresh()
 enter($('.tabs').nextElementSibling)
})

function feed(c){
 const community=c.users.filter(u=>u!==c.me&&!c.me.blocked.includes(u.id))

 const list=c.posts.filter(p=>(!league||p.text.split(/\s+/).includes("#"+league))&&user(p.uid)&&!c.me.blocked.includes(p.uid)&&(!filter||(filter===1?c.me.friends.includes(p.uid)&&user(p.uid).friends.includes(c.me.id):bookmarks().includes(p.id))))
 return `<div id="stream"><section>${resultStrip()}${leagueBar()}<div class="tabs">${t(['For you','Friends','Saved'],['Senin için','Arkadaşlar','Kaydedilenler']).map((l,i)=>`<button data-filter="${i}" class="${filter===i?'chosen':''}">${l}</button>`).join('')}</div>
 ${list.slice(0,visiblePosts).map(post).join('')||`<div class="card">${league?t('No posts here yet. Share a squad with #','Henüz gönderi yok. Kadronu paylaşırken şu etiketi kullanabilirsin #')+esc(league):t('No posts here yet.','Burada henüz gönderi yok.')}</div>`}${list.length>visiblePosts?`<button class="btn" data-more>${t('More posts','Daha fazla gönderi')}</button>`:''}</section>
 <aside id="rail"><section class="card duel"><div class="row">${icon('bolt')}<small>${t('PLAYER DUEL','OYUNCU DÜELLOSU')}</small></div>
 <div class="row versus">${tile(1,'data-player="1"')}<i>VS</i>${tile(12,'data-player="12"')}</div>
 <button class="btn" data-duel>${t('Compare players','Oyuncuları karşılaştır')}${icon('arrow')}</button></section>
 <section class="card community"><div class="row"><h3>${t('Community','Topluluk')}</h3><button class="push" data-global>${t('See all','Tümünü gör')}</button></div>
 ${community.slice(0,4).map(u=>'<div class="row">'+who(u,u.bio||'FC Mobile')+'<button class="push" aria-label="'+esc(u.name)+'" data-person="'+esc(u.id)+'">'+icon('forward')+'</button></div>').join('')||who(c.me,t('Edit profile','Profili düzenle'))}</section>
  <footer class="muted">Squad XI · FC Mobile Community<br>${t('Independent fan project. Card stats via RenderZ.','Bağımsız taraftar projesi. Kart verileri RenderZ’den.')} ${demo?t('Demo data stays in this browser.','Demo verileri bu tarayıcıda saklanır.'):''}</footer></aside></div>`
}
function refresh(){
 document.documentElement.lang=lang
 const u=state?.uid&&me()
 finishIntro()
 const ctx={...state,theme,setTheme,second:page==='players'&&target===1?12:undefined,api,t,lang,toast,setLang,go,refresh,demo,target,me:u,save:api.save,opponent:target,player:target??1}
 $('header').innerHTML=`<div id="top" class="row"><button class="logo" data-go="feed">${logo()}<span>Squad <b>XI</b></span></button>${demo?'<span class="badge demo">Demo</span>':''}
 ${u?`<button class="global" data-global aria-label="${t('Search','Ara')}">${icon('search')}<span class="wide">${t('Search players or people','Oyuncu veya kişi ara')}</span></button>`:''}
 <button class="push" data-lang>${lang.toUpperCase()}</button>
 <button data-theme-toggle aria-label="${t('Dark mode','Karanlık tema')}" aria-pressed="${dark()}">${icon('moon')}${icon('sun')}</button>
 ${u?`<button data-new class="btn" aria-label="${t('Post','Paylaş')}">${icon('add')}<span class="wide">${t('New post','Gönderi oluştur')}</span></button><button data-go="profile" aria-label="${t('Profile','Profil')}">${face(u)}</button>`:''}</div>`
 updateDock(u)
 if(!u){main.innerHTML=demo?`<button class="btn" data-resume>${t('Open demo','Demoyu aç')}</button>`:auth(ctx);return}
 if(page==='squad')ctx.users=ctx.users.filter(x=>!u.blocked.includes(x.id)).map(x=>snapshot&&x.id===target?{...x,squad:snapshot}:x)
 const previousMessage=$('.ac-bubble:last-child')?.dataset.key
 main.innerHTML=({feed,profile,messages:inbox,squad:renderSquad,players:renderPlayers})[page](ctx)
 if(page==='messages')revealMessage(previousMessage)
}
function show(label,html){
 popup.innerHTML=`<div class="row"><b>${label}</b><button class="push" data-dismiss>✕</button></div>${html}`
 popup.showModal()
}
function search(q=''){
 const matches=x=>x.toLowerCase().includes(q.trim().toLowerCase())
 $('#hits').innerHTML=state.users.filter(u=>matches(u.name)&&!me().blocked.includes(u.id)).map(u=>who(u,u.bio)).join('')+'<hr>'+players.map((p,i)=>matches([p.name,p.pos,p.ovr,p.edition,p.id].join(" "))?`<button data-player="${i}">${esc(p.name)} · ${p.ovr} ${esc(p.edition)}</button>`:'').filter(Boolean).slice(0,8).join('')
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset,id=b.closest('[data-post]')?.dataset.post
 try{
 if('themeToggle'in d){setTheme(dark()?'light':'dark');return}
 if('duel'in d)return go('players',1)
 if('results'in d)return showResults(d.results)
 if(d.go===page && target===null && b.closest('#dock')){
   scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   return
 }
 if(d.go)return go(d.go)
 if(d.person)return go('profile',d.person)
 if('player'in d)return go('players',+d.player)
 if('lang'in d)return setLang(t('tr','en'))
 if('resume'in d){state.uid='d0';return go('feed')}
 if('dismiss'in d)return popup.close()
 if('new'in d)return show(t('Share your XI','Kadronu paylaş'),`<form data-create><label class="league-label">${t('League community','Lig topluluğu')}<select name="league">${leagueOptions()}</select></label><textarea required maxlength="970"  rows="4" placeholder="${t('Ask about your squad…','Kadron hakkında bir soru sor…')}"></textarea><button class="btn">${t('Publish with current squad','Mevcut kadromla paylaş')}</button></form>`)
 if('global'in d){show(t('Search','Ara'),'<input autofocus><div id="hits" style="display:grid;gap:6px"></div>');search();popup.querySelector('input').oninput=e=>search(e.target.value)}
 if('filter'in d && filter!==+d.filter){
   const previous=$('.tabs .chosen').getBoundingClientRect()
   filter=+d.filter;visiblePosts=8;refresh();slideFilter(previous)
 }
 if('more'in d){visiblePosts+=8;refresh()}
 if(!id)return
 if('compare'in d){const p=state.posts.find(p=>p.id===id);go('squad',p.uid,p.squad)}
 if('like'in d){await api.like(id);enter($('[data-post="'+CSS.escape(id)+'"] [data-like] svg'),0,0,.66)}
 if('mark'in d){const a=bookmarks();localStorage['saved-'+state.uid]=JSON.stringify(a.includes(id)?a.filter(x=>x!==id):[...a,id]);refresh();enter($('[data-post="'+CSS.escape(id)+'"] [data-mark] svg'),0,-4,.86)}
 if('replies'in d){if(expanded.has(id))expanded.delete(id);else expanded.add(id);refresh();if(expanded.has(id))document.querySelector('[data-post="'+CSS.escape(id)+'"] input')?.focus()}
 }catch(err){toast(err.message)}
})
document.addEventListener('submit',async e=>{
 const f=e.target
 if(!f.matches('[data-create],[data-comment]'))return
 e.preventDefault()
 const text=f.querySelector('input,textarea').value.trim()
 if(!text)return
 const b=f.querySelector('button');b.disabled=true
 try{
 if(f.hasAttribute('data-create')){const tag=f.elements.league.value;await api.post({text:tag?text+'\n#'+tag:text,squad:me().squad});filter=0;league=tag;go('feed')}
 else await api.comment(f.closest('[data-post]').dataset.post,text)
 }catch(err){popup.close();toast(err.message)}finally{b.disabled=false}
})
async function sync(next){
 if(next.error){finishIntro();main.textContent=next.error.message||String(next.error);return}
 if(state?.uid!==next.uid){page='feed';target=null;popup.close()}
 state=next
 if(next.uid&&!me()){
 try{await api.save({name:'Rookie',squad:initial})}catch(err){toast(err.message)}
 return
 }
 if(me()&&!valid(me().squad))me().squad=initial
 const input=main.querySelector('[data-acform=message] input')
 const draft=input?.value,focus=input===document.activeElement
 if(main.querySelector('[data-acform=save]')?.closest('details')?.open&&next.uid)return
 refresh()
 const current=main.querySelector('[data-acform=message] input')
 if(current&&draft){current.value=draft;if(focus)current.focus()}
}
try{
 api=new URLSearchParams(location.search).has('demo')?null:await init(sync)
 if(!api){demo=true;state=demoState(lang);api=localApi(state,refresh);api.logout=async()=>{state.uid=null;go('feed')};refresh()}
}catch(err){finishIntro();main.textContent=err.message}
