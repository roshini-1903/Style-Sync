/* Style Sync auth: Supabase Auth (real accounts) + optional local demo account. */
(function(){
'use strict';
var mode='login', $=function(i){return document.getElementById(i)};
var cfg=window.STYLE_SYNC_AUTH||{};
var configured=!!(cfg.url&&cfg.anonKey&&window.supabase&&window.supabase.createClient);
var client=configured?window.supabase.createClient(cfg.url,cfg.anonKey):null;
function show(msg){$('err').textContent=msg||''}
function setMode(m){mode=m;$('tL').classList.toggle('on',m==='login');$('tR').classList.toggle('on',m==='reg');$('nameWrap').hidden=m==='login';$('go').innerHTML=(m==='login'?'Sign in':'Create account')+'&nbsp; ↗';show('');$('pw').autocomplete=m==='login'?'current-password':'new-password'}
$('tL').onclick=function(){setMode('login')};$('tR').onclick=function(){setMode('reg')};
function start(u){var email=u.email||'',name=u.user_metadata&&u.user_metadata.full_name||u.name||email.split('@')[0];localStorage.setItem('ss_session',JSON.stringify({email:email,name:name,provider:configured?'supabase':'local'}));var w=$('wardrobe');if(w)w.classList.add('open');setTimeout(function(){location.href='app.html'},700)}
if(configured){client.auth.getSession().then(function(r){if(r.data&&r.data.session)start(r.data.session.user)}).catch(function(){})}
$('form').onsubmit=async function(e){e.preventDefault();var em=$('email').value.trim().toLowerCase(),pw=$('pw').value,nm=$('name').value.trim();
 if(!/^\S+@\S+\.\S+$/.test(em))return show('Enter a valid email address.');if(pw.length<8)return show('Password must be at least 8 characters.');if(mode==='reg'&&!nm)return show('Please tell us your name.');
 $('go').disabled=true;show(configured?'Connecting securely…':'Authentication is not configured yet.');
 try{
  if(!configured){show('Connect Supabase first. See SETUP.md. Demo mode is available below.');return}
  if(mode==='reg'){
   var s=await client.auth.signUp({email:em,password:pw,options:{data:{full_name:nm}}});
   if(s.error)throw s.error;
   if(s.data.session)start(s.data.session.user);else show('Account created. Check your email to confirm, then return here and sign in.');
  }else{var s=await client.auth.signInWithPassword({email:em,password:pw});if(s.error)throw s.error;start(s.data.user)}
 }catch(err){show(err.message||'Authentication failed. Please try again.')}finally{$('go').disabled=false}
};
$('demo').onclick=function(){var u={email:'demo@stylesync.app',name:'Demo Stylist'};localStorage.setItem('ss_session',JSON.stringify(u));var w=$('wardrobe');if(w)w.classList.add('open');setTimeout(function(){location.href='app.html'},500)};
$('authnote').textContent=configured?'Secure account sign-in powered by Supabase.':'Setup required: add your Supabase project URL and public anon key. See SETUP.md.';
})();
