/* Style Sync core: state, colour science, scoring, outfit builder */
var $=function(s,e){return (e||document).querySelector(s)},$$=function(s,e){return Array.prototype.slice.call((e||document).querySelectorAll(s))};
var SESSION=null;try{SESSION=JSON.parse(localStorage.getItem('ss_session'))}catch(e){}
if(!SESSION){location.replace('index.html')}
var K=function(k){return 'ss_'+(SESSION&&SESSION.email)+'_'+k};
function load(k,d){try{var v=JSON.parse(localStorage.getItem(K(k)));return v==null?d:v}catch(e){return d}}
function save(k,v){try{localStorage.setItem(K(k),JSON.stringify(v))}catch(e){toast('Storage is full. Remove some photos.')}}
var DB={items:load('items',[]),outfits:load('outfits',[]),plan:load('plan',{}),profile:load('profile',{}),skin:load('skin',null)};
function persist(){['items','outfits','plan','profile','skin'].forEach(function(k){save(k,DB[k])})}
var tT;function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tT);tT=setTimeout(function(){t.classList.remove('show')},2400)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
var CATS={top:'Top',bottom:'Bottom',dress:'Dress / One-piece',outer:'Outerwear',shoes:'Shoes',bag:'Bag',acc:'Accessory'};
var MATS={cotton:{eco:60,warm:1},linen:{eco:90,warm:0},wool:{eco:65,warm:3},silk:{eco:55,warm:1},denim:{eco:45,warm:2},leather:{eco:40,warm:2},synthetic:{eco:20,warm:1},cashmere:{eco:50,warm:3},down:{eco:35,warm:4}};
/* ---- colour ---- */
function hex2rgb(h){h=h.replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function rgb2hex(r,g,b){return '#'+[r,g,b].map(function(x){return Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')}).join('')}
function hsl(hex){var c=hex2rgb(hex),r=c[0]/255,g=c[1]/255,b=c[2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
 if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return{h:h,s:s,l:l}}
function colorName(hex){var o=hsl(hex),h=o.h,s=o.s,l=o.l;
 if(l<.12)return'black';if(l>.9&&s<.25)return'white';
 if(s<.12)return l<.35?'charcoal':l<.7?'grey':'silver';
 if(h>=20&&h<55&&s<.6&&l>.5)return l>.8?'cream':'beige';
 if(h>=10&&h<50&&l<.38)return'brown';
 if(h<15||h>=345)return l<.3?'burgundy':'red';if(h<40)return'orange';if(h<65)return l<.6?'mustard':'yellow';
 if(h<165)return l<.35?'forest green':'green';if(h<200)return'teal';if(h<255)return l<.28?'navy':'blue';
 if(h<290)return l<.3?'aubergine':'purple';return'pink'}
var NEUT=['black','white','grey','silver','charcoal','beige','cream','brown','navy'];
function isNeutral(it){return NEUT.indexOf(colorName(it.color))>-1}
function hueDiff(a,b){var d=Math.abs(a-b);return Math.min(d,360-d)}
function pairScore(a,b){var na=isNeutral(a),nb=isNeutral(b);if(na||nb)return .8;
 var d=hueDiff(hsl(a.color).h,hsl(b.color).h);if(d<30)return .85;if(d>150)return .9;if(d>105&&d<135)return .7;return .3}
function warmth(it){var w=(MATS[it.material]||{warm:1}).warm;return it.cat==='outer'?Math.min(4,w+1):w}
/* ---- garment art ---- */
var SHAPES={top:'M30 10 L42 6 Q50 16 58 6 L70 10 L92 32 L80 44 L70 36 L70 112 L30 112 L30 36 L20 44 L8 32Z',
bottom:'M28 8H72L78 112H54L50 50L46 112H22Z',dress:'M38 6H62L66 40L84 112H16L34 40Z',
outer:'M26 8L42 6Q50 18 58 6L74 8L96 34L84 50L74 42V112H26V42L16 50L4 34ZM50 18V112',
shoes:'M8 66H38L48 80Q82 82 94 94V106H8Z',bag:'M20 46H80L88 110H12Z',acc:'M50 30a30 30 0 1 0 .1 0Z'};
function art(it){if(it.img)return '<img alt="'+esc(it.name)+'" src="'+it.img+'">';
 var extra=it.cat==='bag'?'<path d="M36 46Q36 14 50 14Q64 14 64 46" fill="none" stroke="'+it.color+'" stroke-width="5"/>':'';
 var fill=it.cat==='acc'?'fill="none" stroke="'+it.color+'" stroke-width="9"':'fill="'+it.color+'" stroke="rgba(0,0,0,.25)" stroke-width="1.5"';
 return '<svg viewBox="0 0 100 118" role="img" aria-label="'+esc(it.name)+'"><path d="'+SHAPES[it.cat]+'" '+fill+'/>'+extra+'</svg>'}
/* ---- outfit builder ---- */
function by(cat){return DB.items.filter(function(i){return i.cat===cat})}
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function scoreOutfit(items,target,wTarget){
 if(!items.length)return 0;var ps=0,n=0;for(var i=0;i<items.length;i++)for(var j=i+1;j<items.length;j++){ps+=pairScore(items[i],items[j]);n++}
 var h=n?ps/n:.8,loud=items.filter(function(i){return !isNeutral(i)}).length,s=h*55+(loud<=2?10:loud===3?4:0);
 var core=items.filter(function(i){return i.cat!=='acc'&&i.cat!=='bag'});
 var f=core.reduce(function(a,i){return a+i.formality},0)/Math.max(1,core.length);if(target)s+=Math.max(0,30-Math.abs(f-target)*12);else s+=15;
 if(wTarget!=null){var cw=items.filter(function(i){return i.cat==='top'||i.cat==='bottom'||i.cat==='dress'}),w=cw.reduce(function(a,i){return a+warmth(i)},0)/Math.max(1,cw.length),o=items.filter(function(i){return i.cat==='outer'})[0];w+=o?warmth(o)*.6:0;s+=Math.max(0,5-Math.abs(w-wTarget)*2.5)}else s+=3;
 return Math.min(100,Math.round(s))}
/* opts: {formality, anchor (item), warmth, outer(bool|undefined), tries, bias(fn)} */
function build(o){o=o||{};var best=null,tries=o.tries||260;
 for(var t=0;t<tries;t++){var set=[],a=o.anchor;
  var useDress=by('dress').length&&(a?a.cat==='dress':Math.random()<.35);
  if(a)set.push(a);
  if(useDress){if(!a||a.cat!=='dress')set.push(rnd(by('dress')))}
  else{if(!a||a.cat!=='top'){var tp=by('top');if(tp.length)set.push(rnd(tp))}
       if(!a||a.cat!=='bottom'){var bt=by('bottom');if(bt.length)set.push(rnd(bt))}}
  ['shoes','bag','acc'].forEach(function(c){if(a&&a.cat===c)return;var l=by(c);if(l.length)set.push(rnd(l))});
  var wantOuter=o.outer===undefined?(o.warmth!=null?o.warmth>=2:Math.random()<.3):o.outer;
  if(wantOuter&&(!a||a.cat!=='outer')){var ou=by('outer');if(ou.length)set.push(rnd(ou))}
  if(set.length<2)continue;
  var sc=scoreOutfit(set,o.formality,o.warmth)+(o.bias?o.bias(set):0)+Math.random()*2;
  if(!best||sc>best.score)best={items:set,score:Math.round(Math.min(100,sc))}}
 return best}
function outfitHTML(o,extra){return '<div class="slotrow">'+o.items.map(function(i){return '<div class="slot"><small>'+esc(CATS[i.cat].split(' ')[0])+'</small>'+art(i)+'<b>'+esc(i.name)+'</b></div>'}).join('')+'</div>'+
 (o.score!=null?'<div class="row sp small" style="margin-top:10px"><span class="muted">Match score</span><b>'+o.score+'/100</b></div><div class="bar"><i style="width:'+o.score+'%"></i></div>':'')+(extra||'')}
var LAST={};function stash(o){var id=uid();LAST[id]=o;return id}
function actions(o,label){var id=stash(o);return '<div class="row" style="margin-top:12px"><button class="btn sm pri" data-act="saveo" data-id="'+id+'" data-label="'+esc(label||'Outfit')+'">Save outfit</button><button class="btn sm" data-act="wearo" data-id="'+id+'">Wear today</button></div>'}
function saveOutfit(o,label){DB.outfits.unshift({id:uid(),name:label||'Outfit',itemIds:o.items.map(function(i){return i.id}),score:o.score,ts:Date.now()});persist();toast('Outfit saved')}
function itemsByIds(ids){return ids.map(function(id){return DB.items.filter(function(i){return i.id===id})[0]}).filter(Boolean)}
function noItems(){return '<div class="card empty"><h3>Your wardrobe is empty</h3><p>Add pieces first, either by uploading photos or loading the sample wardrobe.</p><div class="row" style="justify-content:center"><button class="btn mar" data-go="wardrobe">Open digital wardrobe</button><button class="btn" data-act="sample">Load sample wardrobe</button></div></div>'}
function enough(){return by('top').length+by('dress').length>0&&DB.items.length>=3}
function logWear(ids){ids.forEach(function(id){var it=DB.items.filter(function(i){return i.id===id})[0];if(it){it.wears=(it.wears||0)+1;it.last=Date.now()}});persist()}
var SAMPLE=[['Ivory silk blouse','top','#efe6d2','silk',4,2400],['Navy knit polo','top','#1f2f55','cotton',3,1800],['Marigold tee','top','#f2a91c','cotton',2,700],['Charcoal wool trousers','bottom','#3b3d44','wool',4,3600],['Indigo straight jeans','bottom','#2f4468','denim',2,2800],['Camel pleated skirt','bottom','#c49a6c','wool',3,2200],['Aubergine midi dress','dress','#4a2358','silk',4,5200],['Beige trench coat','outer','#cdb994','cotton',4,6900],['Grey wool blazer','outer','#8d8f98','wool',5,7400],['White leather sneakers','shoes','#f1f1ef','leather',2,3900],['Tan loafers','shoes','#9a6a3d','leather',4,5200],['Black block heels','shoes','#16161a','leather',5,4600],['Cognac tote bag','bag','#9c5a2c','leather',3,6100],['Silver clutch','bag','#b8bec8','synthetic',5,1900],['Gold hoop earrings','acc','#d8a734','synthetic',3,1200],['Silk scarf','acc','#7a3b8a','silk',3,900]];
function loadSample(){if(DB.items.length&&!confirm('Add sample pieces to your existing wardrobe?'))return;
 SAMPLE.forEach(function(s,i){DB.items.push({id:uid()+i,name:s[0],cat:s[1],color:s[2],material:s[3],formality:s[4],price:s[5],wears:Math.floor(Math.random()*18),thrifted:i%7===3,img:null,added:Date.now()})});persist();toast('Sample wardrobe loaded');route(CUR)}
