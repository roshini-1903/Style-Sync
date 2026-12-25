(function(){
var mode='login',$=function(i){return document.getElementById(i)};
function ls(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
async function hash(s){
 try{var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('stylesync:'+s));return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
 catch(e){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 'f'+h}
}
if(ls('ss_session',null)){location.replace('app.html');return}
function setMode(m){mode=m;$('tL').classList.toggle('on',m==='login');$('tR').classList.toggle('on',m==='reg');
 $('nameWrap').hidden=m==='login';$('go').innerHTML=(m==='login'?'Sign in':'Create account')+'&nbsp; ↗';$('err').textContent='';
 $('pw').autocomplete=m==='login'?'current-password':'new-password'}
$('tL').onclick=function(){setMode('login')};$('tR').onclick=function(){setMode('reg')};
function start(u){localStorage.setItem('ss_session',JSON.stringify({email:u.email,name:u.name}));var w=document.getElementById('wardrobe');if(w)w.classList.add('open');try{notify('Welcome, '+u.name.split(' ')[0]+'. Opening your wardrobe…')}catch(e){}setTimeout(function(){location.href='app.html'},1300)}
$('form').onsubmit=async function(e){
 e.preventDefault();var em=$('email').value.trim().toLowerCase(),pw=$('pw').value,nm=$('name').value.trim(),users=ls('ss_users',{});
 if(!/^\S+@\S+\.\S+$/.test(em))return $('err').textContent='Enter a valid email address.';
 if(pw.length<6)return $('err').textContent='Password must be at least 6 characters.';
 var h=await hash(pw);
 if(mode==='reg'){
  if(!nm)return $('err').textContent='Please tell us your name.';
  if(users[em])return $('err').textContent='That email is already registered. Sign in instead.';
  users[em]={email:em,name:nm,h:h};localStorage.setItem('ss_users',JSON.stringify(users));start(users[em]);
 }else{
  if(!users[em]||users[em].h!==h)return $('err').textContent='Email or password is incorrect.';
  start(users[em]);
 }
};
$('demo').onclick=async function(){
 var users=ls('ss_users',{});if(!users['demo@stylesync.app'])users['demo@stylesync.app']={email:'demo@stylesync.app',name:'Demo Stylist',h:await hash('demo123')};
 localStorage.setItem('ss_users',JSON.stringify(users));start(users['demo@stylesync.app']);
};
})();
