{
const $=i=>document.getElementById(i), KEY='suivi-jd-brouillons';
const V={realise:'Réalisé',partiel:'En partie',exact:'Exact',faux:'Démenti',attente:'En attente',averifier:'À vérifier',inverifiable:'Invérifiable',humour:'Humour'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const web=u=>/^https?:\/\//i.test(u||'');
const ts=d=>{if(!d)return null;const[y,m=1,j=1]=d.split('-').map(Number);return new Date(y,m-1,j).getTime()};
const fr=d=>{const n=d.split('-').length;return new Date(ts(d)).toLocaleDateString('fr-FR',n==1?{year:'numeric'}:n==2?{year:'numeric',month:'long'}:{dateStyle:'long'})};
// Un numéro de tweet contient sa date de création, en millisecondes.
const tweetDate=u=>{const m=/^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[^/]+\/status\/(\d{15,20})(?!\d)/i.exec(u||'');if(!m)return null;const t=new Date(Number((BigInt(m[1])>>22n)+1288834974657n));return t};
const iso=t=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
// Anticipée : tweet daté strictement avant le début de la période du fait marquant.
const ahead=a=>!!(a.annonce&&a.evenement&&['realise','partiel'].includes(a.verdict)&&ts(a.annonce)<ts(a.evenement));
let base={maj:'',annonces:[]},drafts={},all=[];
try{drafts=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(drafts));return true}catch{return false}};
const merge=()=>{const m=new Map(base.annonces.map(a=>[a.id,a]));for(const[k,a]of Object.entries(drafts))a?m.set(k,a):m.delete(k);all=[...m.values()]};
const opts=(el,list,first)=>{const v=el.value;el.innerHTML=(first?`<option value="">${first}</option>`:'')+list.map(([k,l])=>`<option value="${esc(k)}">${esc(l)}</option>`).join('');if([...el.options].some(o=>o.value===v))el.value=v};

function top(){
 const n=f=>all.filter(f).length;
 $('figs').innerHTML=[[all.length,'annonces suivies'],[n(a=>a.verdict=='realise'),'réalisée(s)'],[n(a=>a.verdict=='partiel'),'en partie'],[n(ahead),'fait, même partiel, précédé d’un tweet daté',1]].map(([b,l,h])=>`<div class="${h?'hot':''}"><b>${b}</b>${l}</div>`).join('');
 const rows=all.filter(a=>a.echeance).sort((a,b)=>ts(a.echeance)-ts(b.echeance));
 if(!rows.length){$('time').innerHTML='<p>Aucune échéance enregistrée.</p>';return}
 const pts=rows.flatMap(a=>[a.annonce,a.evenement,a.echeance].filter(Boolean).map(ts));
 const y0=new Date(Math.min(...pts)).getFullYear(),y1=new Date(Math.max(...pts)).getFullYear()+1;
 const A=new Date(y0,0,1).getTime(),B=new Date(y1,0,1).getTime(),x=t=>(t-A)/(B-A)*100;
 const step=Math.ceil((y1-y0)/7);let h='';
 for(let y=y0;y<y1;y+=step)h+=`<div class="yr" style="left:${x(new Date(y,0,1).getTime())}%"><span>${y}</span></div>`;
 h+=rows.map(a=>{const p=[['a',a.annonce,'Tweet'],['e',a.evenement,'Fait marquant'],['d',a.echeance,'Échéance']].filter(q=>q[1]);const xs=p.map(q=>x(ts(q[1])));const l=Math.min(...xs);
  return `<div class="row"><a href="#list" data-go="${esc(a.id)}">${esc(a.titre)}</a><div class="track"><s style="left:${l}%;width:${Math.max(...xs)-l}%"></s>${p.map((q,i)=>`<i class="k ${q[0]}" style="left:${xs[i]}%" title="${q[2]} : ${esc(fr(q[1]))}"></i>`).join('')}</div></div>`}).join('');
 $('time').innerHTML=h;
}
function list(open){
 const q=$('q').value.trim().toLowerCase(),s=$('sport').value,v=$('verdict').value,ord=Object.keys(V),t=$('tri').value;
 const r=all.filter(a=>(!s||a.sport==s)&&(!v||a.verdict==v)&&(!q||[a.titre,a.sport,a.type,a.constat,a.origine].join(' ').toLowerCase().includes(q)));
 r.sort(t=='d'?(a,b)=>(ts(b.annonce)||0)-(ts(a.annonce)||0):t=='e'?(a,b)=>(ts(a.echeance)||9e15)-(ts(b.echeance)||9e15):(a,b)=>ord.indexOf(a.verdict)-ord.indexOf(b.verdict));
 $('count').textContent=r.length?`${r.length} annonce${r.length>1?'s':''}`:'Aucune annonce ne correspond à ces filtres.';
 $('list').innerHTML=r.map(a=>`<details id="a-${esc(a.id)}" ${a.id===open?'open':''}><summary><span class="v ${esc(a.verdict)}">${esc(V[a.verdict]||a.verdict)}</span><strong>${esc(a.titre)}</strong><small>${esc(a.sport)}, ${esc((a.type||'').toLowerCase())}${drafts[a.id]?', brouillon':''}</small></summary><div class="body">
<p>${esc(a.constat||'Pas encore de constat.')}</p>
<p class="proof">${a.annonce?`Annoncé le ${esc(fr(a.annonce))}.`:'Date de l’annonce inconnue : antériorité non prouvée.'} ${esc(a.origine)}${a.evenement?` Fait marquant : ${esc(fr(a.evenement))}.`:''}${a.echeance?` Échéance : ${esc(fr(a.echeance))}.`:''}</p>
<p>${web(a.url)?`<a href="${esc(a.url)}" rel="noreferrer">Voir sur X</a>`:''}${(a.sources||[]).filter(l=>web(l[1])).map(l=>` · <a href="${esc(l[1])}" rel="noreferrer">${esc(l[0])}</a>`).join('')}</p>
<div class="btns"><button type="button" class="alt" data-edit="${esc(a.id)}">Modifier</button><button type="button" class="alt" data-del="${esc(a.id)}">Retirer</button></div></div></details>`).join('');
}
function draw(open){merge();const sp=[...new Set(all.map(a=>a.sport))].sort().map(s=>[s,s]);opts($('sport'),sp,'Tous');$('sports').innerHTML=sp.map(s=>`<option value="${esc(s[0])}">`).join('');top();list(open)}
const F=['id','url','titre','sport','type','verdict','evenement','echeance','constat','sources'];
function when(){const t=tweetDate($('f-url').value);$('when').textContent=t?`Tweet publié le ${t.toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short'})}.`:$('f-url').value?'Ce lien n’est pas celui d’un tweet : la date restera inconnue.':''}
const go=id=>{for(const i of['q','sport','verdict'])$(i).value='';list(id);const e=$('a-'+id);e?.scrollIntoView({block:'center'});e?.querySelector('summary').focus({preventScroll:true})};

opts($('verdict'),Object.entries(V),'Tous');opts($('f-verdict'),Object.entries(V));$('f-verdict').value='averifier';
for(const i of['q','sport','verdict','tri'])$(i).addEventListener('input',()=>list());
$('f-url').addEventListener('input',when);
$('time').addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a){e.preventDefault();go(a.dataset.go)}});
$('list').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.del){if(b.dataset.ok){const id=b.dataset.del;if(base.annonces.some(a=>a.id===id))drafts[id]=null;else delete drafts[id];save();draw()}else{b.dataset.ok=1;b.textContent='Confirmer le retrait'}return}
 const a=all.find(a=>a.id===b.dataset.edit);if(!a)return;
 for(const k of F)$('f-'+k).value=k=='sources'?(a.sources||[]).map(s=>s[1]).join('\n'):a[k]||'';
 $('ft').textContent='Modifier une annonce';when();$('ft').scrollIntoView();$('f-titre').focus({preventScroll:true})});
$('form').addEventListener('reset',()=>{setTimeout(()=>{$('f-id').value='';$('f-verdict').value='averifier';$('ft').textContent='Ajouter une annonce';when()})});
$('form').addEventListener('submit',e=>{e.preventDefault();const g=k=>$('f-'+k).value.trim(),old=all.find(a=>a.id===g('id')),t=tweetDate(g('url')),same=old&&old.url===g('url');
 const id=old?old.id:'a'+Date.now(),names=new Map((old?.sources||[]).map(s=>[s[1],s[0]]));
 drafts[id]={id,titre:g('titre'),sport:g('sport'),type:g('type'),verdict:g('verdict'),annonce:t?iso(t):same?old.annonce:null,url:g('url'),origine:same?old.origine:t?'Tweet daté.':'',evenement:g('evenement')||null,echeance:g('echeance')||null,constat:g('constat'),sources:g('sources').split(/\s+/).filter(web).map(u=>{let h=u;try{h=new URL(u).hostname.replace(/^www\./,'')}catch{}return[names.get(u)||h,u]})};
 const ok=save();draw();$('form').reset();go(id);$('msg').textContent=ok?'Annonce enregistrée dans ce navigateur.':'Enregistrement impossible ici : copiez le JSON avant de fermer la page.'});
$('copy').addEventListener('click',async()=>{const j=JSON.stringify({maj:iso(new Date()),annonces:all},null,1),o=$('out');o.value=j;o.hidden=false;
 try{await navigator.clipboard.writeText(j);$('msg').textContent='JSON copié.'}catch{o.select();$('msg').textContent='Copie automatique refusée : le texte est sélectionné, copiez-le.'}});
$('drop').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmer l’abandon';return}delete b.dataset.ok;b.textContent='Abandonner mes brouillons';drafts={};save();draw();$('msg').textContent='Brouillons supprimés.'});
window.claude?.hot?.snapshot?.(()=>Object.fromEntries(F.map(k=>[k,$('f-'+k).value])));
const back=d=>{if(d?.url||d?.titre){for(const k of F)if(k in d)$('f-'+k).value=d[k];if(d.id)$('ft').textContent='Modifier une annonce';when()}};
window.claude?.hot?.ready?window.claude.hot.ready(back):back(window.claude?.hot?.data);
fetch('annonces.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{base=j;$('maj').textContent=j.maj?`Dernière vérification publiée : ${fr(j.maj)}.`:'';draw()}).catch(()=>{$('count').textContent='annonces.json est introuvable ou mal formé. Ouvrez le site par un serveur web, pas en double-cliquant sur le fichier.'});
}
