export function demoState(lang){
 const saved=localStorage.getItem('xi-demo')
 if(saved)return JSON.parse(saved)
 const users=['Alex','Lina Costa','Kenji Ito','Sam Rivera','Maya Ellis'].map((name,i)=>({
 id:'d'+i,name,avatar:['⚡','🦊','🐼','🦁','🌊'][i],color:['#d3f6da','#ffe0be','#ddd9ff','#fff1bc','#c9eaff'][i],
 bio:['FC Mobile · 4-3-3','Madrid · 4-3-3','Tokyo · FC Mobile','London · 4-3-3','Lisbon · FC Mobile'][i],
 squad:i===0?[1,23,2,3,4,5,6,7,8,9,10]:Array.from({length:11},(_,j)=>j+(i===1||i>1&&j%i?11:0)),friends:i===0?['d1','d2']:i<=3?['d0']:[],blocked:[]
 }))
 const tr=lang==='tr',time=Date.now()
 const posts=users.slice(1).map((u,i)=>({id:'post'+i,uid:u.id,squad:u.squad,time:time-(i*65+12)*60000,
 text:(tr?['Bu orta sahada ilk kimi değiştirirdiniz? ⚽','Hızlı kanatlarla oynamayı seviyorum. Sizce savunma nasıl?','Yeni 11’im hazır 🔥','Siz olsanız forvette kimi oynatırsınız?']:['Who would you replace first in this midfield? ⚽','Love fast wingers. How does the back line look?','My new starting XI 🔥','Who would you start up front?'])[i],
 likes:['d3','d4'],comments:[{uid:'d2',text:tr?'Bence hücum çok iyi!':'Love the attack!'}]}))
 return {uid:'d0',users,posts,messages:[{id:'m1',uid:'d1',to:'d0',text:tr?'Yeni kadroma baktın mı? ⚽':'Seen my new squad? ⚽',time:time-60000}],reports:[]}
}
export function localApi(s,refresh){
 const me=s.users[0],uid=me.id
 function toggle(a,x){if(a.includes(x))a.splice(a.indexOf(x),1);else a.push(x)}
 function commit(){localStorage.setItem('xi-demo',JSON.stringify(s));refresh()}
 return Object.fromEntries(Object.entries({
 save:p=>Object.assign(me,p),friend:id=>toggle(me.friends,id),
 block:id=>{toggle(me.blocked,id);me.friends=me.friends.filter(x=>x!==id)},
 post:p=>s.posts.unshift({...p,uid,id:crypto.randomUUID(),likes:[],comments:[],time:Date.now()}),
 like:id=>toggle(s.posts.find(p=>p.id===id).likes,uid),
 comment:(id,text)=>s.posts.find(p=>p.id===id).comments.push({uid,text}),
 message:(to,text)=>{if(me.friends.includes(to)&&s.users.find(u=>u.id===to)?.friends.includes(uid))s.messages.push({uid,to,text,id:crypto.randomUUID(),time:Date.now()})},
 report:id=>s.reports.push(id),logout:()=>{}
 }).map(([k,f])=>[k,async(...a)=>{f(...a);commit()}]))
}
