import config from './firebase-config.js'

export async function init(onChange) {
  if (!config.apiKey || !config.projectId) return null
  const sdk = name => import(`https://www.gstatic.com/firebasejs/11.9.1/firebase-${name}.js`)
  const [{initializeApp}, authSdk, fs] = await Promise.all(['app','auth','firestore'].map(sdk))
  const app = initializeApp(config)
  const auth = authSdk.getAuth(app)
  const db = fs.getFirestore(app)
  const col = name => fs.collection(db, name)
  const ref = (name,id) => fs.doc(db,name,id)
  const me = () => auth.currentUser.uid
  let subscriptions = []
  function observeUser(user) {
    subscriptions.forEach(off => off())
    subscriptions = []
    const uid = user?.uid ?? null
    const state = {users:[], posts:[], incoming:[], outgoing:[], blocked:[]}
    const emit = () => onChange({
      uid,
      users:state.users.map(u => ({...u, blocked:u.id === uid ? state.blocked : []})),
      posts:state.posts,
      messages:[...state.incoming,...state.outgoing].sort((a,b)=>a.time-b.time)
    })
    if (!uid) return emit()
    const ready = new Set()
    function watch(key, source) {
      subscriptions.push(fs.onSnapshot(source, snapshot => {
        if (auth.currentUser?.uid !== uid) return
        state[key] = key === 'blocked' ? snapshot.data()?.ids || [] : snapshot.docs.map(doc => {
          const data = doc.data({serverTimestamps:'estimate'})
          if (data.time) data.time = data.time.toMillis()
          return {...data,id:doc.id}
        })
        ready.add(key)
        if (ready.size === 5) emit()
      }, error => {
        if (auth.currentUser?.uid === uid) onChange({error})
      }))
    }
    watch('blocked',ref('blocks',uid))
    watch('users',col('users'))
    watch('posts',fs.query(col('posts'),fs.orderBy('time','desc'),fs.limit(100)))
    watch('incoming',fs.query(col('messages'),fs.where('to','==',uid)))
    watch('outgoing',fs.query(col('messages'),fs.where('uid','==',uid)))
  }
  // Start observing in a new task, after the caller receives the API.
  setTimeout(() => authSdk.onAuthStateChanged(auth, observeUser, error => onChange({error})), 0)
  function toggle(target,key,id,extra) {
    return fs.runTransaction(db,async tx => {
      const values = (await tx.get(target)).data()?.[key] || []
      const adding = !values.includes(id)
      tx.set(target,{[key]:adding ? [...values,id] : values.filter(x=>x!==id)}, {merge:true})
      if (adding) extra?.(tx)
    })
  }
  function add(name,fields) {
    return fs.addDoc(col(name),{...fields,uid:me(),time:fs.serverTimestamp()})
  }
  return {
    async login(email,password,register) {
      const login = register ? authSdk.createUserWithEmailAndPassword : authSdk.signInWithEmailAndPassword
      return (await login(auth,email.trim(),password)).user.uid
    },
    logout:()=>authSdk.signOut(auth),
    save({name,bio='',avatar='⚽',color='#116655',squad=Array.from({length:11},(_,i)=>i)}) {
      const target = ref('users',me())
      return fs.runTransaction(db,async tx => {
        const exists = (await tx.get(target)).exists()
        tx.set(target,{name:name.trim(),bio,avatar,color,squad,...(exists?{}:{friends:[]})},{merge:true})
      })
    },
    post:({text,squad})=>add('posts',{text:text.trim(),squad,likes:[],comments:[]}),
    like:id=>toggle(ref('posts',id),'likes',me()),
    comment:(id,text)=>fs.updateDoc(ref('posts',id),{comments:fs.arrayUnion({uid:me(),text:text.trim()})}),
    message:(to,text)=>add('messages',{to,text:text.trim()}),
    friend:id=>toggle(ref('users',me()),'friends',id),
    block:id=>toggle(ref('blocks',me()),'ids',id,tx=>{
      tx.update(ref('users',me()),{friends:fs.arrayRemove(id)})
    }),
    report:to=>add('reports',{to})
  }
}
