import {enter} from './motion.js'
const names='Vini Jr.|Mbappé|Salah|Bellingham|Rodri|De Bruyne|Hernández|Van Dijk|Saliba|Hakimi|Courtois|Son|Haaland|Saka|Musiala|Rice|Valverde|Davies|Rüdiger|Dias|Walker|Alisson|Kvaratskhelia|Kane|Yamal|Pedri|Kimmich|Vitinha|Mendes|Bastoni|Gabriel|Trent|Oblak'.split('|')
const positions='LW ST RW CM CDM CM LB CB CB RB GK'.split(' ')
// RenderZ card snapshots. Goalkeepers use DIV REF HAN KIC POS PHY.
const cards=[
[121,"LW",[155,146,140,152,79,117],"24053813-vini-jr"],
[122,"LW",[163,154,142,156,98,138],"24049024-mbappe"],
[120,"RW",[154,149,143,152,91,126],"24048308-salah"],
[120,"CM",[138,137,141,143,128,133],"24051712-bellingham"],
[122,"CDM",[146,143,155,148,154,150],"24049004-rodri"],
[119,"CM",[137,136,151,138,116,116],"24037312-de-bruyne"],
[112,"LB",[127,86,101,113,130,140],"24040162-hernandez"],
[109,"CB",[108,75,99,102,129,128],"24050159-van-dijk"],
[121,"CB",[142,111,123,135,156,149],"24053808-saliba"],
[109,"RB",[127,97,108,113,122,124],"24050245-hakimi"],
[118,"GK",[148,150,149,137,152,135],"24037300-courtois"],
[121,"LW",[153,149,137,148,84,133],"24050956-son-heung-min"],
[123,"ST",[156,157,131,146,97,157],"24053802-haaland"],
[119,"RW",[148,142,138,147,95,116],"24053854-saka"],
[120,"CAM",[146,144,145,151,109,117],"24049620-musiala"],
[122,"CDM",[143,135,153,147,148,143],"24053806-rice"],
[119,"CM",[145,138,142,141,143,142],"24038566-valverde"],
[121,"LB",[158,126,138,146,140,135],"24050946-davies"],
[109,"CB",[110,72,98,102,126,129],"24050389-rudiger"],
[119,"CB",[134,87,118,125,150,146],"24048533-ruben-dias"],
[116,"RB",[136,96,112,122,135,135],"24030731-walker"],
[114,"GK",[141,143,140,140,143,123],"24033098-alisson"],
[122,"LW",[156,150,142,154,102,135],"24053841-kvaratskhelia"],
[121,"ST",[146,150,138,146,92,139],"24055229-kane"],
[121,"RW",[158,150,145,156,81,122],"24049002-lamine-yamal"],
[121,"CM",[142,130,151,150,131,121],"24055315-pedri"],
[119,"CDM",[140,130,147,141,141,133],"24037153-kimmich"],
[122,"CM",[149,138,151,155,141,135],"24053843-vitinha"],
[122,"LB",[155,118,135,145,150,146],"24053904-nuno-mendes"],
[108,"CB",[103,51,93,100,126,121],"24018562-bastoni"],
[122,"CB",[138,110,121,132,159,156],"24053922-gabriel"],
[119,"RB",[147,132,148,143,143,133],"24045901-alexander-arnold"],
[117,"GK",[140,142,144,135,141,130],"24045914-oblak"]
]
export const players=cards.map(([ovr,pos,stats,source],i)=>({name:names[i],ovr,pos,stats,source}))
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const groups=[[0,1,2],[3,4,5],[6,7,8,9],[10]]
// Custom card palettes, shirt colours, piping and squad numbers.
const kits=['f5f0dc 352582','2444a8 f7cd65','cf173b fdd58c','f7f0e4 512e94','62bbef 0d366b','fd6140 4e141a','d5223b 281523','be1435 ffdc96','f9f5f4 b9193f','194d94 e9ecf9','ffa927 251755','f8f9ff 152b54','75c7fa 123873','e62938 f2f5ff','c9223d ffe1b4','f8f4f1 bb1227','faf7f2 34228a','d43558 420b31','f9f6ea 46329c','92deff 1c3678','2345bc ffffff','55e98d 063e3b','264dbd ffb736','d82033 fff7ee','2f4aba db204e','782651 edaf36','f6e8d5 a63139','183098 f7f7f7','132c84 f6cc70','1741a9 131c3f','db2447 ffffff','c82331 fbfcca','ffc32c 312549']
const numbers=[7,10,11,5,16,17,19,4,2,2,1,7,9,7,10,41,8,19,22,3,2,1,7,9,19,8,6,17,25,95,6,66,13]
let serial=0
export function tile(i,attr=''){
 const {name,pos,ovr}=players[i]
 if(i===1)return `<button type="button" class="sx-tile" ${attr} aria-label="Mbappé LW 122"><img class="sx-photo" src="cards/mbappe-122.jpeg" alt="Mbappé · 122 LW · France"></button>`
 const [dark,mid,light]=['#1a120e','#ba8734','#ffe6a1']
 const [kit,trim]=kits[i].split(' ').map(x=>'#'+x)
 const id='kit'+serial++
 const grad=(key,colors)=>`<linearGradient id="${id+key}" x2="90%" y2="70%">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
 const paint=k=>'url(#'+id+k+')'
 const shirt='M53 26L40 30Q35 31 31 39L24 55L36 61L41 53L39 84L84 84L81 52L86 59L96 53L89 36Q87 31 82 30L70 26Q62 31 53 26Z'
 const shield='M9 1H64L93 8L99 14L94 65V119H29L6 105V9Z'
 return `<button type="button" class="sx-tile" ${attr} aria-label="${name} ${pos} ${ovr}">
 <svg viewBox="0 0 100 120" aria-hidden="true" font-family="Arial,sans-serif" text-anchor="middle" font-weight="900">
 <defs>
 ${grad('edge',['#fff6c7','#b26a2e','#fff4c7','#e9af59','#fffbe4','#bd833d','#ffe7a6'])}
 ${grad('gem',[dark,mid,dark,'#071326'])}
 ${grad('cloth',[trim,kit,kit,kit,trim,kit])}
 <clipPath id="${id}cut"><path d="${shirt}"/></clipPath>
 </defs>
 <path d="${shield}" fill="${paint('edge')}"/>
 <path d="${shield}" transform="translate(2.5,3) scale(.95)" fill="${paint('gem')}" stroke="#231837"/>
 <path d="M6 16L50 5L94 16L78 21L50 8L24 20ZM7 60L38 81L8 75ZM94 23L62 56L94 38Z" fill="${light}" opacity=".54"/>
 <path d="M6 18L43 12L6 75ZM41 80L92 17L78 79Z" fill="#00091f" opacity=".55"/>
 <path d="M9 67L28 82M9 72L24 85M76 21L93 17M85 25L93 21" stroke="${light}" stroke-width="1.2"/>
 <path d="${shirt}" fill="${paint('cloth')}" stroke="#12182c" stroke-width="1.6"/>
 <g clip-path="${paint('cut')}">
 <path d="${['M41 38L81 73','M51 30V86M71 30V86','M43 38L62 52L81 38','M40 62H83'][i%4]}" stroke="${trim}" opacity=".39" stroke-width="7" fill="none"/>
 <path d="M41 31L44 47L39 71L35 66ZM81 31L79 49L89 66L88 52ZM39 75L57 69L43 76L77 74L39 81ZM80 72L70 64L83 69Z" fill="#09112b" opacity=".31"/>
 <path d="M34 40L39 34L52 30M72 30L85 35L89 42M44 51L48 39M77 49L74 40M42 67L51 64M80 71L54 77" fill="none" stroke="white" opacity=".45" stroke-width="1.6"/>
 <path d="M21 51L39 60M84 58L99 50M51 25Q61 44 72 25" fill="none" stroke="${trim}" stroke-width="4"/>
 <path d="M69 40L76 40L75 45L72 47L69 45Z" fill="${trim}" stroke="#ffe3a2" stroke-width=".7"/>
 <path d="M71 41L74 44M48 42H54" stroke="#fff6c7" stroke-width="1.4"/>
 <text x="61" y="66" font-size="19" fill="#fff" stroke="#121a30" stroke-width="2.4" paint-order="stroke">${numbers[i]}</text>
 </g>
 <g fill="white" stroke="#091228" stroke-width="2.6" paint-order="stroke">
 <text x="25" y="33" font-size="22" letter-spacing="-.9">${ovr}</text>
 <text x="23" y="47" font-size="12">${pos}</text>
 </g>
 <path d="M7 78L50 81L93 78V117H29L7 104Z" fill="#130e0a" stroke="${paint('edge')}" stroke-width="1.5"/>
 <text x="50" y="95" font-size="13" fill="#fff" ${name.length>7?'textLength="78" lengthAdjust="spacingAndGlyphs"':''}>${name.toUpperCase()}</text>
 <path d="M27 101L45 103L42 105ZM73 101L55 103L58 105ZM50 100L54 104L50 108L46 104Z" fill="${paint('edge')}"/>
 </svg></button>`
}
export function pitch(squad,edit=false){
 return `<div class="sx-field"><div class="sx-lines"><i></i><i></i></div>${groups.map(g=>`<div class="sx-line">${g.map(k=>tile(squad[k],edit?`data-edit="${k}"`:`data-player="${squad[k]}"`)).join('')}</div>`).join('')}</div>`
}
function bars(labels,a,b){
 return labels.map((l,i)=>`<div class="sx-stat"><b class="${a[i]>b[i]?'sx-win':''}">${a[i]}</b>${l}<b class="${b[i]>a[i]?'sx-win':''}">${b[i]}</b><div style="--share:${a[i]/(a[i]+b[i])*100}%"></div></div>`).join('')
}
const avg=(s,g)=>Math.round(g.reduce((n,k)=>n+players[s[k]].ovr,0)/g.length*10)/10
const valid=s=>Array.isArray(s)&&s.length===11&&s.every(i=>players[i])
const team=m=>valid(m.squad)?m.squad:Array.from({length:11},(_,i)=>i+11)
let squadCtx, draft, slot, rival, saving=false
const redrawSquad=()=>{const el=document.querySelector('.sx-squad');if(el)el.outerHTML=squadView()}
export function renderSquad(ctx){
 squadCtx=ctx
 draft=team(ctx.me).slice()
 slot=null
 rival=ctx.opponent
 return squadView()
}
function squadView(){
 const {me,users,t}=squadCtx
 const others=users.filter(u=>u.id!==me.id&&valid(u.squad))
 const opp=others.find(u=>u.id===rival)||others[0]
 const dirty=draft.some((v,i)=>team(me)[i]!==v)
 const label=u=>esc(u.name||u.username||u.id)
 const picker=slot===null?'':`<div class="sx-pick"><div class="row"><b>${positions[slot]} · ${t('Select player','Oyuncu seç')}</b><button data-closepick>×</button></div>${players.map((p,i)=>(p.pos===positions[slot]||i===1&&slot===1||p.pos==='CAM'&&positions[slot]==='CM')&&(!draft.includes(i)||draft[slot]===i)?`<button data-swap="${i}">${draft[slot]===i?'✓ ':''}${p.name} · ${p.ovr}</button>`:'').join('')}</div>`
 return `<div class="sx-squad"><section class="card"><div class="row sx-overview"><b>4-3-3 · ${t('Average','Ortalama')} ${avg(draft,groups.flat())}</b><button class="btn" data-savesquad ${dirty&&!saving?'':'disabled'}>${saving?'…':t('Save','Kaydet')}</button></div><p class="muted">${t('Tap a card to change a player.','Oyuncuyu değiştirmek için karta dokun.')}</p><div class="sx-holder">${pitch(draft,true)}${picker}</div><div role="status"></div></section>
 <section class="card"><h3>${t('Compare squads','Kadroları karşılaştır')}</h3>${!opp?t('No other squads yet.','Henüz başka kadro yok.'):`<div class="row"><b>${t('My XI','Kadrom')}</b><select aria-label="${t('Opponent','Rakip')}" data-rival>${others.map((u,i)=>`<option value="${i}" ${u===opp?'selected':''}>${label(u)}</option>`).join('')}</select></div>
 ${bars(t(['Attack','Midfield','Defence','Goalkeeper'],['Hücum','Orta saha','Savunma','Kaleci']),...[draft,opp.squad].map(s=>groups.map(g=>avg(s,g))))}
 ${draft.map((i,k)=>`<button class="sx-match" data-pair="${i},${opp.squad[k]}"><span>${players[i].name} <small>${players[i].ovr}</small></span><b>${positions[k]}</b><span><small>${players[opp.squad[k]].ovr}</small> ${players[opp.squad[k]].name}</span></button>`).join('')}`}</section></div>`
}
let pair,playerCtx
export function renderPlayers(ctx){
 playerCtx=ctx
 const a=players[ctx.player]?Number(ctx.player):1
 const own=team(ctx.me)[a===1?0:a%11]
 pair=[a,players[ctx.second]&&compatible(a,ctx.second)?Number(ctx.second):own!==a?own:(a+11)%33]
 return playerView()
}
const compatible=(a,b)=>(players[a].pos==='GK')===(players[b].pos==='GK')
function playerView(){
 const {t}=playerCtx
 const keep=players[pair[0]].pos==='GK'
 const labels=keep?t('Diving Reflexes Handling Kicking Positioning Physical','Atlama Refleks Kontrol Vuruş Pozisyon Fizik'):t('Pace Shooting Passing Dribbling Defending Physical','Hız Şut Pas Dribling Savunma Fizik')
 return `<section class="card sx-players"><div class="sx-duo">${pair.map((i,k)=>`<div>${tile(i,`data-focus="${k}"`)}<input type="search" data-find="${k}" placeholder="${t('Search players','Oyuncu ara')}" aria-label="${t('Search players','Oyuncu ara')} ${k+1}"><div class="sx-results"></div></div>`).join('')}</div>
 ${bars([t('OVR','GEN'),...labels.split(' ')],...pair.map(i=>[players[i].ovr,...players[i].stats]))}
 <div class="sx-sources">${pair.map(i=>`<a href="https://renderz.app/player/${players[i].source}" rel="noopener" target="_blank">${players[i].name} · ${players[i].ovr} ${players[i].pos} ↗</a>`).join('')}</div>
 <small class="muted">${t('Card stats from RenderZ · Selected editions, not live.','Kart verileri RenderZ’den alınmıştır. Seçili sürümler canlı güncellenmez.')}</small></section>`
}
function search(input){
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 const q=normalize(input.value.trim())
 input.nextElementSibling.innerHTML=players.map((p,i)=>normalize(p.name+' '+p.pos).includes(q)?`<button data-choose="${input.dataset.find},${i}">${p.name} · ${p.pos} ${p.ovr}</button>`:'').join('')||esc(playerCtx.t('No results','Sonuç yok'))
}
document.addEventListener('input',e=>{if(e.target.matches('[data-find]'))search(e.target)})
document.addEventListener('focusin',e=>{if(e.target.matches('[data-find]'))search(e.target)})
document.addEventListener('change',e=>{
 if(e.target.matches('[data-rival]')){
 rival=squadCtx.users.filter(u=>u.id!==squadCtx.me.id&&valid(u.squad))[+e.target.value].id
 redrawSquad()
 }
})
document.addEventListener('click',async e=>{
 document.querySelectorAll('.sx-results').forEach(el=>{if(!el.contains(e.target)&&el.previousElementSibling!==e.target)el.innerHTML=''})
 const b=e.target.closest('.sx-squad button,.sx-players button')
 if(!b)return
 const d=b.dataset
 if(d.focus!=null){b.nextElementSibling.focus();search(b.nextElementSibling);return}
 if(d.choose){
 const [k,i]=d.choose.split(',').map(Number)
 if(!compatible(i,pair[1-k])||pair[1-k]===i)pair[1-k]=(i+11)%33
 pair[k]=i
 const el=document.querySelector('.sx-players')
 if(el){
 const root=el.parentElement
 el.outerHTML=playerView()
 enter(root.querySelector('[data-focus="'+k+'"]'),0,6,.9)
 }
 return
 }
 if(saving)return
 if(d.edit!=null)slot=+d.edit
 else if(d.closepick!=null)slot=null
 else if(d.swap!=null){
 const changed=slot
 draft[slot]=+d.swap;slot=null
 redrawSquad()
 enter(document.querySelector('[data-edit="'+changed+'"]'),0,-8,.84)
 return
 }
 else if(d.pair){
 const [a,c]=d.pair.split(',').map(Number)
 const box=document.createElement('dialog')
 box.className='sx-modal'
 box.innerHTML=`<button aria-label="${squadCtx.t('Close','Kapat')}">×</button>`+renderPlayers({...squadCtx,player:a,second:c})
 document.body.append(box)
 box.firstChild.onclick=()=>box.close()
 box.onclose=()=>box.remove()
 box.showModal()
 return
 }else if(d.savesquad!=null){
 saving=true
 const ctx=squadCtx
 redrawSquad()
 try{await ctx.save({...ctx.me,squad:draft.slice()});saving=false;ctx.refresh()}
 catch{saving=false;redrawSquad();const status=document.querySelector('.sx-squad [role=status]');if(status)status.textContent=ctx.t('Could not save. Try again.','Kaydedilemedi. Tekrar dene.')}
 return
 }else return
 redrawSquad()
})
