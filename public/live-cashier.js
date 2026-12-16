(()=>{
if(!window.FIREBASE_CONFIG.apiKey)return;
const app=firebase.initializeApp(FIREBASE_CONFIG,'staff'),auth=app.auth(),db=app.firestore();
const gate=document.createElement('div');
gate.style.cssText='position:fixed;inset:0;z-index:20;background:#fff;padding:48px 24px';
gate.innerHTML='<h1>Staff sign in</h1><input type="search" id="em" placeholder="Email" aria-label="Email"><p></p><input type="password" id="pw" placeholder="Password" aria-label="Password" style="width:100%;min-height:49px;padding:0 14px;font:inherit"><button id="in">Sign in</button><p role="status" id="ge"></p>';
document.body.append(gate);
$('demo').hidden=true;
let ready=false,last={};
const key=x=>JSON.stringify([x.n,x.pts,x.st]);
members.length=0;wins.length=0;
api.save=()=>{if(!ready)return;
for(const x of members){if(last[x.code]&&last[x.code].k===key(x))continue;
const old=last[x.code],diff=x.pts-(old?old.pts:0),data={name:x.n,pts:x.pts,st:x.st,joined:x.joined};
if(diff)data.hist=firebase.firestore.FieldValue.arrayUnion({t:diff>0?'Order':'Points used',p:diff,at:Date.now()});
last[x.code]={k:key(x),pts:x.pts};
db.collection('members').doc(x.code).set(data,{merge:true}).catch(fail)}
for(const w of wins){w.id=w.id||db.collection('wins').doc().id;const{id,...d}=w;w.at=w.at||Date.now();db.collection('wins').doc(id).set({...d,at:w.at}).catch(fail)}};
const fail=()=>$('msg').textContent='Not saved. Check the connection and your staff access.';
$('in').onclick=()=>auth.signInWithEmailAndPassword($('em').value.trim(),$('pw').value).catch(()=>$('ge').textContent='Wrong email or password.');
auth.onAuthStateChanged(u=>{if(!u)return;
const no=()=>$('ge').textContent='This account is not a staff account.';
db.collection('members').onSnapshot(s=>{
s.forEach(d=>{const v=d.data();let x=members.find(a=>a.code===d.id);if(!x){x={code:d.id};members.push(x)}Object.assign(x,{n:v.name,pts:v.pts,st:v.st,joined:v.joined});last[d.id]={k:key(x),pts:x.pts}});
gate.hidden=true;const was=ready;ready=false;draw();ready=was||true},no);
db.collection('wins').orderBy('at','desc').onSnapshot(s=>{wins.length=0;s.forEach(d=>wins.push({id:d.id,...d.data()}));const r=ready;ready=false;draw();ready=r},no)});
})();
