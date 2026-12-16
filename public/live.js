(()=>{
if(!window.FIREBASE_CONFIG.apiKey)return;
firebase.initializeApp(FIREBASE_CONFIG);
const auth=firebase.auth(),db=firebase.firestore();
let stop;
const code=$('code'),hint=$('codeBox').querySelector('p'),label=document.querySelector('label[for=code]');
code.maxLength=6;code.type='password';code.inputMode='numeric';
label.lastChild.textContent='6-digit PIN';
hint.textContent='Choose and remember a 6-digit PIN. You need it to log in.';
$('visit')&&$('visit').remove();
const mail=n=>n+'@bourgi.example';
$('form').onsubmit=async e=>{e.preventDefault();$('err').textContent='';
const n=$('tel').value.replace(/\s/g,'').replace(/^(\+216|00216)/,''),pin=code.value.trim();
if(!/^[2459]\d{7}$/.test(n)){$('err').textContent='Enter an 8-digit Tunisian mobile number.';return}
if(join&&!$('name').value.trim()){$('err').textContent='Enter your full name.';return}
if(!/^\d{6}$/.test(pin)){$('err').textContent='The PIN must be exactly 6 digits.';return}
$('go').disabled=true;
try{
if(join)await auth.createUserWithEmailAndPassword(mail(n),pin);
else await auth.signInWithEmailAndPassword(mail(n),pin);
await open(n,$('name').value.trim())
}catch(x){
const c=x&&x.code||'';
$('err').textContent=c==='auth/email-already-in-use'?'This number already has an account. Please log in.':
(c==='auth/wrong-password'||c==='auth/invalid-credential'||c==='auth/user-not-found')?'Wrong number or PIN.':
'That did not work. Check the connection and try again.'}
$('go').disabled=false};
async function open(n,name){
const ref=db.collection('members').doc(n),s=await ref.get();
if(!s.exists)await ref.set({name:(name||'Member').slice(0,30),pts:0,st:0,hist:[],joined:new Date().toISOString().slice(0,10)});
phone=n;
stop=ref.onSnapshot(d=>{const m=d.data();if(!m)return;fullName=m.name;pts=m.pts;visits=m.st;hist=(m.hist||[]).slice().reverse().map(h=>[h.t,h.p]);draw()});
qr('mine','BOURGI|'+n+'|'+(name||s.data()?.name||'Member').replace(/\|/g,' '));
const link=new URL('./',location.href).href;qr('ref',link);$('link').textContent=link;show('home')}
$('out').addEventListener('click',()=>{stop&&stop();auth.signOut()});
})();
