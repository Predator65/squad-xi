// Run against a local Firestore emulator with firestore.rules and project demo-squadxi.
import assert from 'node:assert/strict'
const path='projects/demo-squadxi/databases/(default)/documents'
const endpoint='http://127.0.0.1:8197/v1/'+path
const encode=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url')
const run=Date.now().toString()
const a='alice'+run,b='bob'+run,c='chris'+run
function value(x){
 if(Array.isArray(x))return {arrayValue:{values:x.map(value)}}
 if(typeof x==='object')return {mapValue:{fields:fields(x)}}
 return typeof x==='number'?{integerValue:String(x)}:{stringValue:x}
}
const fields=obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,value(v)]))
async function check(uid,id,data,expected=200,timed=false){
 const token=encode({alg:'none',typ:'JWT'})+'.'+encode({sub:uid,user_id:uid,aud:'demo-squadxi',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+600,firebase:{sign_in_provider:'password'}})+'.'
 const options={headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'}}
 if(data){
   const write={update:{name:path+'/'+id,fields:fields(data)}}
   if(timed)write.updateTransforms=[{fieldPath:'time',setToServerValue:'REQUEST_TIME'}]
   else write.updateMask={fieldPaths:Object.keys(data)}
   options.method='POST'
   options.body=JSON.stringify({writes:[write]})
 }
 const res=await fetch(endpoint+(data?':commit':'/'+id),options)
 assert.equal(res.status,expected,id+' '+await res.text())
 console.log(id,expected)
}
const squad=Array.from({length:11},(_,i)=>i+22)
const profile={name:'test',bio:'',color:'#fff',avatar:'⚽',friends:[],squad}
await check(a,'users/'+a,profile)
await check(b,'users/'+b,{...profile,friends:[a]})
await check(a,'users/'+a,{squad:squad.slice(1)},403)
await check(a,'users/'+a,{squad:[33,...squad.slice(1)]},403)
await check(b,'users/'+a,{name:'other'},403)
const msg='messages/'+run, body={uid:a,to:b,text:'hi'}
await check(a,msg,body,403,true)
await check(a,'users/'+a,{friends:[b]})
await check(a,msg,body,200,true)
await check(b,msg)
await check(c,msg,null,403)
const post='posts/'+run
await check(a,post,{uid:a,text:'test',squad,likes:[],comments:[]},200,true)
await check(b,post,{likes:[b]})
await check(b,post,{likes:[]})
await check(b,post,{comments:[{uid:a,text:'spoof'}]},403)
await check(b,post,{comments:[{uid:b,text:'OK'}]})
await check(b,'blocks/'+b,{ids:[a]})
await check(a,'blocks/'+b,null,403)
await check(a,msg+'2',body,403,true)
await check(a,'reports/'+run,{uid:a,to:b},200,true)
await check(b,'reports/'+run,null,403)
