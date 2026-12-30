import {enter} from './motion.js'
const glyphs={
 chat:'M4 4h16v13H9l-5 4Z M8 9h8M8 12h5',
 send:'M21 3 3 10l8 3 3 8Z M11 13 21 3',
 shirt:'M8 3Q12 9 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5Z',
 tune:'M3 7h8m4 0h6M3 17h3m4 0h11 M11 5h4v4h-4Z M6 15h4v4H6Z',
 globe:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0h18M12 3q-8 9 0 18 8-9 0-18',
 logout:'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',
 theme:'M20 14A9 9 0 0 1 10 4a9 9 0 1 0 10 10Z',
 mail:'M3 5h18v14H3ZM3 6l9 7 9-7',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 plus:'M3 20q0-7 7-7t7 7M6 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0 M19 8v6m-3-3h6'
}
const glyph=k=>`<svg class="ac-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="${glyphs[k]}"/></svg>`
const cover=`<div class="ac-cover" aria-hidden="true"><svg viewBox="0 0 610 150" preserveAspectRatio="xMaxYMid slice">
 <g fill="none" stroke="white" stroke-opacity=".27" stroke-width="1.8" transform="translate(330 95) rotate(-24)">
 <rect x="-265" y="-160" width="530" height="320"/><path d="M0 -160V160M265 -90h-88V90H265M265 -45h-33V45H265M-265 -90h88V90H-265M-265 -45h33V45H-265"/>
 <circle r="52"/><circle r="4" fill="white"/><path d="M-140-86Q-96 48 100-31m-15-5 15 5-6 15" stroke-dasharray="6 6" stroke-opacity=".72"/>
 <g fill="#fff"><circle cx="-140" cy="-86" r="7"/><circle cx="120" cy="-38" r="7"/><circle cx="-65" cy="25" r="7"/></g></g>
 <path d="M493 109 539 40M532 109 578 40M497 40l46 69" stroke="white" opacity=".82" stroke-width="15" fill="none"/>
 </svg></div>`
const preferences=c=>`<div class="ac-prefs">
 <label>${glyph('theme')}${c.t('Theme','Tema')}<select data-actheme>${['auto','light','dark'].map((value,i)=>`<option value="${value}" ${c.theme===value?'selected':''}>${c.t(['System','Light','Dark'][i],['Sistem','Açık','Koyu'][i])}</option>`).join('')}</select></label>
 ${button('lang',glyph('globe')+(c.lang==='en'?'Türkçe':'English'))}
 ${button('logout',glyph('logout')+(c.demo?c.t('Exit demo','Demodan çık'):c.t('Sign out','Çıkış yap')))}
 </div>`
document.addEventListener('change',e=>{
 if(e.target.matches('[data-actheme]'))context.setTheme(e.target.value)
})
let context, register=false, selected, owner
const colors=['#127565','#25478f','#7b4aa1','#b14427','#375a31','#313c50']
const icons=['⚽','🦁','🦅','🐯','🐺','🐉','⚡','🏆']
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const color=u=>/^#[0-9a-f]{6}$/i.test(u.color)?u.color:colors[0]
const avatar=u=>`<span class="ac-avatar" style="background:${color(u)}">${esc(u.avatar||icons[0])}</span>`
const has=(u,v)=>u.friends?.includes(v.id)
const blocked=(u,v)=>u.blocked?.includes(v.id)||v.blocked?.includes(u.id)
const mutual=(u,v)=>has(u,v)&&has(v,u)&&!blocked(u,v)
const button=(action,text,id='',style='')=>`<button type="button" class="${style}" data-ac="${action}" data-id="${esc(id)}">${text}</button>`
const person=u=>button('profile',avatar(u)+esc(u.name),u.id,'ac-person row')
function relation(u,{me,t}){
 if(me.blocked?.includes(u.id))return button('block',t('Unblock','Engeli kaldır'),u.id)
 if(blocked(me,u))return ''
 return button('friend',mutual(me,u)?t('Remove friend','Arkadaşlıktan çıkar'):has(me,u)?t('Cancel request','İsteği geri çek'):has(u,me)?t('Accept','Kabul et'):glyph('plus')+t('Add friend','Arkadaş ekle'),u.id,has(me,u)?'':'btn')
}
function directory(c){
 const {users,me,t}=c
 const peers=users.filter(u=>u.id!==me.id&&!blocked(me,u))
 const incoming=peers.filter(u=>has(u,me)&&!has(me,u))
 const group=(label,list)=>list.length?`<div class="card"><h3>${label}<small class="ac-count">${list.length}</small></h3>${list.map(u=>`<div class="row ac-between">${person(u)}${mutual(me,u)?button('chat',glyph('chat')+t('Chat','Sohbet'),u.id):relation(u,c)}</div>`).join('')}</div>`:''
 return group(t('Friend requests','Arkadaşlık istekleri'),incoming)+group(t('Friends','Arkadaşlar'),peers.filter(u=>mutual(me,u)))+group(t('Community','Topluluk'),peers.filter(u=>!has(u,me)))+group(t('Blocked','Engellenenler'),users.filter(u=>me.blocked?.includes(u.id)))
}
export function profile(c){
 context=c
 const {me,target,t,users,posts}=c
 const u=!target||target===me.id?me:users.find(v=>v.id===target)
 if(!u)return `<div class="card">${t('Profile unavailable','Profil bulunamadı')}</div>`
 const mine=u.id===me.id
 const entries=posts.filter(p=>p.uid===u.id)
 const edit=`<details class="card"><summary>${glyph("tune")}${t('Edit profile & settings','Profili düzenle ve ayarlar')}</summary>
 <form data-acform="save">
 <label>${t('Display name','Görünen ad')}<input name="name" required maxlength="32" value="${esc(me.name)}"></label>
 <label>${t('Bio','Hakkımda')}<textarea name="bio" maxlength="200" rows="3">${esc(me.bio)}</textarea></label>
 ${[...new Set([me.avatar||icons[0],...icons])].map((v,i)=>`<label class="ac-choice"><input type="radio" name="avatar" value="${esc(v)}" ${i?'':'checked'}><span>${esc(v)}</span></label>`).join('')}
 <div>${[...new Set([color(me),...colors])].map((v,i)=>`<label class="ac-choice"><input type="radio" name="color" aria-label="${v}" value="${v}" ${i?'':'checked'}><span style="background:${v}"></span></label>`).join('')}</div>
 <button class="btn">${t('Save changes','Kaydet')}</button></form>
 </details><div class="card">${preferences(c)}</div>`
 return `<div class="ac ac-grid"><div><div class="card ac-hero" style="--ac:${color(u)}">${cover}${avatar(u)}<h2>${esc(u.name)}</h2>
 <p>${esc(u.bio)}</p><p class="ac-stats"><b>${entries.length}</b> ${t('posts','gönderi')} <b>${users.filter(v=>mutual(v,u)).length}</b> ${t('friends','arkadaş')}</p>
 <div class="row">${mine?button('squad',glyph('shirt')+t('My squad','Kadrom'),me.id,'btn'):(!blocked(me,u)?button('squad',glyph('shirt')+t('Compare squads','Kadroları karşılaştır'),u.id,'btn'):'')+relation(u,c)+(mutual(me,u)?button('chat',glyph('chat')+t('Message','Mesaj gönder'),u.id,'btn'):'')+(!me.blocked?.includes(u.id)?button('block',t('Block','Engelle'),u.id):'')+button('report',t('Report','Bildir'),u.id)}</div></div>
 ${mine?edit:''}
 ${!blocked(me,u)?entries.map(p=>`<div class="card"><p>${esc(p.text||t('Shared a squad','Kadro paylaştı'))}</p><small>♥ ${p.likes?.length||0} · ${p.comments?.length||0} ${t('comments','yorum')}</small></div>`).join(''):''}</div><div>${directory(c)}</div></div>`
}
export function inbox(c){
 context=c
 const {me,users,messages,t}=c
 if(owner!==me.id){selected=null;owner=me.id}
 const friends=users.filter(u=>mutual(me,u))
 const thread=u=>messages.filter(m=>m.uid===me.id&&m.to===u.id||m.to===me.id&&m.uid===u.id).sort((a,b)=>a.time-b.time)
 friends.sort((a,b)=>(thread(b).at(-1)?.time||0)-(thread(a).at(-1)?.time||0))
 const u=friends.find(u=>u.id===(c.target||selected))||friends[0]
 selected=u?.id
 if(!u)return `<div class="ac ac-grid"><div class="card"><h2>${t('Messages','Mesajlar')}</h2><p>${t('You can chat once you both accept a friend request.','Arkadaşlık isteği kabul edildiğinde sohbet edebilirsiniz.')}</p></div><div>${directory(c)}</div></div>`
 requestAnimationFrame(()=>{const box=document.querySelector('.ac-log');if(box)box.scrollTop=box.scrollHeight})
 return `<div class="ac ac-grid ac-inbox"><div class="card ac-list"><h3>${glyph("chat")}${t("Messages","Mesajlar")}</h3>${friends.map(v=>button('chat',avatar(v)+`<span>${esc(v.name)}<small>${esc(thread(v).at(-1)?.text.slice(0,40))}</small></span>`,v.id,'row '+(u===v?'ac-current':''))).join('')}</div>
 <div class="card">${person(u)}<div class="ac-log" role="log">${thread(u).map(m=>`<div data-key="${esc(m.id)}" class="ac-bubble ${m.uid===me.id?'ac-out':''}">${esc(m.text)}<small>${new Date(m.time).toLocaleString(c.lang,{dateStyle:'short',timeStyle:'short'})}</small></div>`).join('')||`<p class="muted">${t('Start the conversation','Sohbeti başlat')}</p>`}</div>
 <form class="row" data-acform="message"><input name="text" required maxlength="1000" placeholder="${t('Write a message','Mesaj yaz')}" autocomplete="off"><button class="btn">${glyph("send")}${t('Send','Gönder')}</button></form></div></div>`
}
export function auth(c){
 context=c
 const {t}=c
 return `<div class="ac card ac-auth" style="--ac:#37ad91">${cover}<h2>${register?t('Create account','Hesap oluştur'):t('Welcome to Squad XI','Squad XI’e hoş geldin')}</h2><p class="muted">${t('Share your FC Mobile squad, compare players and meet friends.','FC Mobile kadronu paylaş, oyuncuları karşılaştır ve arkadaş edin.')}</p><form data-acform="login">
 <label>${glyph('mail')}${t('Email','E-posta')}<input type="email" name="email" required autocomplete="username"></label>
 <label>${glyph('lock')}${t('Password','Şifre')}<input type="password" name="password" minlength="6" autocomplete="${register?'new':'current'}-password" required></label>
 <button class="btn">${register?t('Register','Kayıt ol'):t('Sign in','Giriş yap')}</button></form>${button('register',register?t('Already registered? Sign in','Hesabın var mı? Giriş yap'):t('Create account','Hesap oluştur'))}<a class="ac-preview" href="?demo">${t('Explore the demo','Demoyu keşfet')} →</a></div>`
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-ac]')
 if(!b||b.disabled)return
 const {ac,id}=b.dataset,{api,go,t,refresh,toast,setLang,lang}=context
 b.disabled=true
 try{
 if(ac==='register'){register=!register;refresh();enter(document.querySelector('.ac-auth'),register?16:-16,0,1)}
 else if(ac==='lang')setLang(lang==='en'?'tr':'en')
 else if(ac==='chat')go('messages',id)
 else if(ac==='profile'||ac==='squad')go(ac,id)
 else if(ac==='logout'){await api.logout();register=false;refresh()}
 else if(['friend','block','report'].includes(ac)){
 if(ac==='report'&&!confirm(t('Report this user?','Bu kullanıcıyı bildirmek istiyor musun?')))return
 await api[ac](id)
 if(ac==='report')toast(t('Report sent','Bildirim gönderildi'))
 refresh()
 }
 }catch(error){toast(error.message)}finally{b.disabled=false}
})
document.addEventListener('submit',async e=>{
 const form=e.target,action=form.dataset.acform
 if(!action)return
 e.preventDefault()
 const {api,t,me,toast,refresh}=context, data=Object.fromEntries(new FormData(form)),btn=form.querySelector('button')
 if(btn.disabled)return
 btn.disabled=true
 try{
 if(action==='login'){await api.login(data.email.trim(),data.password,register);register=false}
 if(action==='save'){
 if(!data.name.trim())return toast(t('Enter a name','Bir ad gir'))
 await api.save({...me,...data,name:data.name.trim()})
 toast(t('Profile saved','Profil kaydedildi'))
 }
 if(action==='message'){
 if(!data.text.trim())return
 const recipient=selected
 await api.message(recipient,data.text.trim())
 if(selected===recipient){
   const field=document.querySelector('.ac-log + form input')
   if(field?.value===data.text)field.value=''
   field?.focus()
 }
 return
 }
 refresh()

 }catch(error){toast(error.message)}finally{btn.disabled=false}
})
