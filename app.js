(()=>{
const $=id=>document.getElementById(id),{P,R,S,gens,reg}=JSON.parse($('data').textContent), people=Object.values(P).sort((a,b)=>a.gen-b.gen||parseInt(a.id)-parseInt(b.id)), panel=$('panel'),view=$('view'),q=$('q')
let tab='fan',focusId='1',past=[],profile=[],generation=0,origin=null
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'), brief=x=>x.name.replace('Given name unknown · ','Unknown '),el=(tag,html,attrs='')=>'<'+tag+' '+attrs+'>'+html+'</'+tag+'>'
const motion=(node,frames,duration=280)=>{if(node.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)return node.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.2,1)'})}
function card(k,main=false){
 let x=P[k];return '<button class="card '+(main?'major ':'')+(['Open','Possible'].includes(x.status)?'weak':'')+'" data-person="'+k+'"><small>'+x.status+' · '+k+'</small><b>'+esc(brief(x))+'</b><span>'+esc(x.dates)+'</span></button>'
}
const wire=(n,down=false)=>'<svg class=line aria-hidden=true viewBox="0 0 100 40" preserveAspectRatio="none" style="transform:scaleY('+(down?-1:1)+')"><path d="'+(n===1?'M50 0V40':'M24.5 0V20H75.5V0M50 20V40')+'"/></svg>'
function stack(ids){return '<div class="stack '+(ids.length===1?'solo':'')+'">'+ids.map(k=>card(k)).join('')+'</div>'}
const rels=x=>Object.entries(x.links).map(([label,ids])=>'<div class=links><small>'+label+'</small><br>'+ids.map(k=>'<button class=pill data-person="'+k+'">'+esc(brief(P[k]))+' · '+k+'</button>').join('')+'</div>').join('')
function record(s){return '<div class=record><strong>'+s.padStart(2,'0')+'</strong><span>'+esc(R[Number(s)-1])+'</span></div>'}
function tree(){
 let x=P[focusId],a=x.parents,b=x.links['Child links']||[],other=Object.entries(x.links).filter(([n])=>!['Parent links','Child links'].includes(n))
 return '<div class=canvas><div class=bar><button class=back id=back '+(!past.length?'disabled':'')+'>← Back</button><small>Generation '+x.gen+' of 12</small><button class=pill data-center="1">Return to George</button></div>'+
 (a.length?'<div class="tag label">Parent links</div>'+stack(a)+wire(a.length):'')+card(x.id,true)+(b.length?wire(b.length,true)+stack(b)+'<div class="tag label">Child links</div>':'')+
 other.map(([n,ids])=>'<div class=relative><small>'+n+'</small>'+ids.map(k=>'<button class=pill data-person="'+k+'">'+esc(brief(P[k]))+' ↗</button>').join('')+'</div>').join('')+'</div>'+
 '<p class=sub>Open a card to read its sources. Choose “Centre in tree” to follow that branch. Dashed borders mark possible or unidentified people.</p>'+
 '<div class=story><small>From the archive · 1918</small><p>The 1911 census lists two brothers in Coddenham. Seven years later, the elder was buried in France, aged 21.</p><button data-person="8L">Read Lionel William’s story ↗</button></div>'+
 '<div class=call><button data-person="6">Gordon’s Norwich music lead</button> · <button data-person="4J">A possible twin</button> · <button data-person="79">The 1818 wedding</button></div>'
}
// Certainty filter, shared by Fan, People and Jobs. Only statuses present in the data get a button.
const levels=['Family','Census','Likely','Possible','Open'].filter(s=>people.some(x=>x.status===s)),off=new Set(),shown=k=>!off.has(P[k].status)
const certainty=()=>'<div class="filters cert" role=group aria-label="Filter by certainty">'+levels.map(s=>'<button data-cert="'+s+'" aria-pressed="'+!off.has(s)+'">'+s+' <small>'+people.filter(x=>x.status===s).length+'</small></button>').join('')+'</div>'
// The fan keeps its shape: filtered people fade to blank segments, so everyone else stays in place.
function fade(){view.querySelectorAll('#art .arc:not(.hub)').forEach(n=>{let hide=!shown(n.dataset.key);n.classList.toggle('off',hide);n.setAttribute('tabindex',hide?-1:0);n.setAttribute('aria-hidden',hide)})}
function toggle(s){
 off.has(s)?off.delete(s):off.add(s)
 if(tab==='fan'&&!q.value.trim()){view.querySelectorAll('[data-cert]').forEach(b=>b.setAttribute('aria-pressed',!off.has(b.dataset.cert)));fade()}
 else render()
 view.querySelector('[data-cert="'+s+'"]')?.focus({preventScroll:true})
}
let depth=12,zoom=1,shift=[0,0],branch=1
const data=JSON.parse($('data').textContent)
const families=['Creasy','Howard','Bramble','Page'],tones=['#ebc08a','#92d4ad','#92c6ee','#efa999']
function diagram(depth,branch){
 let parts=[],rad=Math.PI/180,pt=(r,a)=>[r*Math.sin(a*rad),-r*Math.cos(a*rad)].join(','),kids=k=>P[k].parents.filter(n=>P[n].gen<=depth),weight=k=>Math.max(1,kids(k).reduce((s,n)=>s+weight(n),0)),path=(r,R,a,b)=>'M'+pt(r,a)+'L'+pt(R,a)+'A'+R+' '+R+' 0 0 1 '+pt(R,b)+'L'+pt(r,b)+'A'+r+' '+r+' 0 0 0 '+pt(r,a)+'Z'
 let max=branch===1?depth-1:Math.min(depth-P[branch].gen,Math.max(...people.filter(x=>/^\d+$/.test(x.id)&&Math.floor(+x.id/2**(x.gen-3))===branch).map(x=>x.gen))-3)
 let dr=585/Math.max(1,max),base=82
 function draw(k,a,b,level,col){
 let x=P[k],cs=kids(k),angle=(a+b)/2,r=base+(level-1)*dr,R=r+dr
 if(level){
 let name=x.name.replace('Given name unknown · ','? ').replace(' · surname unknown','').replace('Lee / Lea','Lea').split(' '),last=name.length>1?name.pop():'',first=name[0],size=Math.min(22,dr/Math.max(3,Math.max(first.length,last.length)*.54+0.65),(b-a)*rad*r*.38),u=angle>0?-90:90
 let fill=level===1&&branch===1?(k==2?'#d3c598':'#bfbdda'):tones[col]
 parts.push('<g class="arc" tabindex="0" role="button" data-key="'+k+'" aria-label="'+esc(x.name)+'"><title>'+esc(x.name+' · '+x.status)+'</title><path d="'+path(r,R,a,b)+'" fill="'+fill+'" fill-opacity="'+(x.status==='Open'?.25:Math.max(.52,1-level*.052))+'" stroke="#fffdf8" stroke-width="1.4"/><g transform="rotate('+angle+') translate(0 '+(-(r+R)/2)+') rotate('+u+')" font-size="'+size+'"><text y="'+(last?-.18:.3)+'em">'+esc(first)+'</text><text y=".91em">'+esc(last)+'</text></g></g>')
 }
 let total=cs.reduce((s,n)=>s+weight(n),0),start=a
 cs.forEach((n,i)=>{let end=start+(b-a)*(level===0&&branch===1?.5:level===1&&branch===1?(i===0&&k==2?.53:i===1&&k==2?.47:.5):weight(n)/total);draw(n,start,end,level+1,P[n].gen===3?+n-4:col);start=end})
 }
 draw(String(branch),-104,104,0,branch-4)
 let nm=P[branch].name.split(' ')
 return '<svg viewBox="-680 -680 1360 870" width="100%" aria-label="Ancestor fan" class="fanSvg">'+parts.join('')+'<g class="arc hub" data-key="'+branch+'" tabindex="0" role="button" aria-label="'+esc(P[branch].name)+'"><circle r="78" fill="#25463f"/><text fill="white" font-size="24" y="-2">'+nm[0]+'</text><text fill="white" font-size="21" y="24">'+nm.at(-1)+'</text></g></svg>'
}
function fan(){
 view.innerHTML='<section class="glass stage"><div class=filters><button data-branch="1" aria-pressed="'+(branch===1)+'">All</button>'+families.map((n,i)=>'<button data-branch="'+(4+i)+'" aria-pressed="'+(branch===4+i)+'"><i style="background:'+tones[i]+'"></i>'+n+'</button>').join('')+'</div>'+certainty()+'<div class=viewport><div id=art>'+diagram(depth,branch)+'</div></div><div class=controls><label><select id=depth aria-label="Generations">'+Array.from({length:10},(_,i)=>'<option value="'+(12-i)+'" '+(depth===12-i?'selected':'')+'>'+(12-i)+' generations</option>').join('')+'</select></label><button data-z="0.75" aria-label="Zoom out">−</button><button data-z="1" id=reset>Fit</button><button data-z="1.4" aria-label="Zoom in">+</button></div></section><p class=hint>Tap a name for its story. Drag or pinch to explore. The Howard branch beyond Sheila is provisional. Widths reflect available records.</p><div class=quick>'+['1T','4J','8L'].map(k=>'<button class=pill data-person="'+k+'">'+P[k].name+' ↗</button>').join('')+'</div>'
 let art=$('art'),box=art.parentElement
 fade()
 let svg=art.querySelector("svg"),bounds=svg.getBBox();if(bounds.width>0)svg.setAttribute("viewBox",[bounds.x-24,bounds.y-28,bounds.width+48,bounds.height+56].join(" "))
 function apply(){let w=box.clientWidth,h=box.clientHeight;shift=shift.map((v,i)=>Math.min((i?h:w)*(zoom-.75)/2,Math.max(-(i?h:w)*(zoom-.75)/2,v)));art.style.transform='translate('+shift[0]+'px,'+shift[1]+'px) scale('+zoom+')';$('reset').textContent=zoom===1?'Fit':Math.round(100*zoom)+'%'}
 function scale(f,x=0,y=0){let old=zoom;zoom=Math.max(1,Math.min(9,zoom*f));shift=shift.map((v,i)=>v*zoom/old+(i?y:x)*(1-zoom/old));if(zoom===1)shift=[0,0];apply()}
 apply()
 $('depth').onchange=e=>{depth=+e.target.value;if(depth===3)branch=1;zoom=1;shift=[0,0];fan()}
 view.querySelectorAll('[data-z],[data-branch]').forEach(btn=>btn.onclick=e=>{e.stopPropagation();let a=btn.dataset;if(a.branch){branch=+a.branch;depth=12;zoom=1;shift=[0,0];fan()}else scale(+a.z===1?1/zoom:+a.z)})
 let pts=new Map(),moved=false,dist=()=>{let [a,b]=pts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 box.onpointerdown=e=>{if(!pts.size)moved=false;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size>1)moved=true}
 box.onpointermove=e=>{let old=pts.get(e.pointerId);if(!old)return;let dx=e.clientX-old[0],dy=e.clientY-old[1];if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;box.setPointerCapture(e.pointerId);let d=pts.size===2?dist():0;pts.set(e.pointerId,[e.clientX,e.clientY]);if(d)scale(dist()/d);else{shift[0]+=dx;shift[1]+=dy;apply()}}
 box.onpointercancel=box.onpointerup=box.onpointerleave=e=>pts.delete(e.pointerId)
 box.onwheel=e=>{e.preventDefault();let r=box.getBoundingClientRect();scale(Math.exp(-e.deltaY*.002),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)}
 box.onclick=e=>{let a=e.target.closest('[data-key]');if(a&&!moved)openProfile(a.dataset.key,a)}
 box.onkeydown=e=>{if(['Enter',' '].includes(e.key)&&e.target.dataset.key){e.preventDefault();openProfile(e.target.dataset.key,e.target)}}
}
function timeline(){
 let rows=data.events.map(([dt,place,title,desc,ids])=>'<article class=chron><time>'+dt+'</time><div><small>'+place+'</small><h3>'+title+'</h3><p>'+desc+'</p>'+ids.split(' ').map(k=>'<button class=pill data-person="'+k+'">'+esc(P[k].name)+'</button>').join(' ')+'</div></article>')
 view.innerHTML='<h2>Family timeline</h2>'+rows.join('')
}
function work(){
 // Derived from the data, so a newly sourced occupation appears here without a code change.
 const has=k=>P[k].job&&!/^Unknown/i.test(P[k].job)
 const hearsay=k=>/^Possible/i.test(P[k].job)||/family history describes|reported in the family/i.test(P[k].job)
 const ids=Object.keys(P).filter(k=>has(k)&&shown(k)).sort((a,b)=>P[a].gen-P[b].gen||P[a].name.localeCompare(P[b].name))
 let found=ids.filter(k=>!hearsay(k)),leads=ids.filter(hearsay)
 const n=found.length,words='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
 const count=(n<words.length?words[n]:n)+' documented role'+(n==1?'':'s')
 view.innerHTML='<h2>Working lives</h2>'+certainty()+'<p>'+count.charAt(0).toUpperCase()+count.slice(1)+'. Some family connections are still provisional.</p>'+[found,leads].map((list,i)=>(i?'<h3>Unconfirmed leads</h3>':'')+list.map(k=>'<button class="glass job" data-person="'+k+'"><small>Generation '+P[k].gen+' · '+P[k].status+'</small><h3>'+P[k].name+' ↗</h3>'+P[k].job+'</button>').join('')).join('')+'<h3>Still to identify</h3><div class=quick>'+people.filter(x=>shown(x.id)&&!found.includes(x.id)&&!leads.includes(x.id)).map(x=>'<button class=pill data-person="'+x.id+'">'+esc(x.name)+'</button>').join('')+'</div>'
}


function render(){
 let term=q.value.toLowerCase().trim()
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===(term?'people':tab)))
 if(!term&&tab==='fan')fan()
 else if(!term&&tab==='jobs')work()
 else if(!term&&tab==='tree')view.innerHTML=focusId==='1'?$('plain').querySelector('.hero').outerHTML+'<p class=sub>Tap a name to expand it. Choose “Centre in tree” to explore its relatives. All twelve generations are under People.</p><div class=call><button data-person="8">Frederick’s family</button><button data-person="8L">A soldier in France</button><button data-person="285">The 1774 wedding</button></div>':tree()
 else if(!term&&tab==='map')view.innerHTML=$('map').innerHTML
 else if(!term&&tab==='events')timeline()
 else if(!term&&tab==='records')view.innerHTML='<h2>Civil register</h2><p>'+reg+' <a target="_blank" rel="noopener" href="https://www.freebmd2.org.uk/">FreeBMD ↗</a></p>'+R.map((_,i)=>record(String(i+1))).join('')
 else{
 let groups=gens.map((g,i)=>{if(!i||(!term&&generation&&generation!==i))return ''
 let found=people.filter(x=>x.gen===i&&shown(x.id)&&(!term||(/^\d+[a-z]?$/.test(term)&&term.length<4?x.id.toLowerCase()===term:[x.name,x.dates,...x.facts].join(' ').toLowerCase().includes(term))))
 return found.length?'<div class="label flag">Generation 0'+i+'</div><h3>'+g+'</h3><div class=grid>'+found.map(x=>card(x.id)).join('')+'</div>':''}).join('')
 view.innerHTML=(term?'<button class=pill id=clear>Clear search</button>':'<div class=quick>'+gens.map((g,i)=>'<button class=pill aria-pressed="'+(generation===i)+'" data-gen="'+i+'">'+(i?'G'+i:'All')+'</button>').join('')+'</div>')+certainty()+(groups||'<div class=no>'+(off.size?'No one to show. Some certainty levels are switched off above.':'No match. Try a surname or a different spelling.')+'</div>')
 }
 motion(view,[{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}])
}
function fly(){let v=panel.getBoundingClientRect(),o=origin?.getBoundingClientRect();return o?'translate('+(o.x+o.width/2-v.x-v.width/2)+'px,'+(o.y+o.height/2-v.y-v.height/2)+'px) scale(.35)':'scale(.8)'}
function openProfile(k,button,back=false){
 if(!P[k])return
 let first=!panel.open
 if(first){origin=button;profile=[]}else if(button?.dataset.card){profile=[]}
 if(!back)profile.push(k)
 let x=P[k],links=x.src.filter(s=>S[s]).map(s=>{let [name,url]=S[s];return url?'<a class=source target="_blank" rel="noopener" href="'+url+'">'+name+' ↗</a>':'<span class=source>'+name+'</span>'}).join('')
 panel.innerHTML='<div class=panelhead><div class=row><small>G'+x.gen+' &nbsp; / &nbsp; '+x.status+' &nbsp; / &nbsp; '+x.id+'</small><button class=close aria-label="Minimise profile" data-close>×</button></div><h2 id=who>'+esc(x.name)+'</h2><div>'+esc(x.dates)+'</div></div><div class=content>'+x.facts.map(t=>el('p',esc(t))).join('')+rels(x)+'<div class=links><small>Evidence</small><br>'+links+x.src.filter(s=>!S[s]).map(record).join('')+'</div></div><div class=panelnav><button class=pill '+(profile.length>1?'id=previous>← Previous':'data-close>Minimise')+'</button><button class=jump data-center="'+k+'">Centre in tree ↗</button></div>'
 if(first)panel.showModal()
 panel.scrollTop=0;panel.querySelector('.close').focus({preventScroll:true})
 motion(panel,[{opacity:.1,transform:first?fly():'translateX(12px)'},{opacity:1,transform:'none'}],first?340:180)
}
let closing=false
async function minimise(){
 if(closing||!panel.open)return
 closing=true;let a=motion(panel,[{opacity:1,transform:'none'},{opacity:0,transform:fly()}],190);if(a)await a.finished.catch(()=>{});panel.close();closing=false;origin?.focus({preventScroll:true})
}
panel.addEventListener('cancel',e=>{e.preventDefault();minimise()})
panel.addEventListener('click',e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)minimise()}})
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b||closing)return
 let a=b.dataset
 if(a.person)return openProfile(a.person,b)
 if(a.cert)return toggle(a.cert)
 if('close' in a)return minimise()
 if(b.id==='previous'){profile.pop();return openProfile(profile.at(-1),null,true)}
 if(a.center){if(panel.open)panel.close();if(focusId!==a.center)past.push(focusId);focusId=a.center;tab='tree';q.value='';render();view.scrollIntoView({block:'nearest'});return}
 if(b.id==='back'&&past.length)focusId=past.pop()
 if(a.tab){if(a.tab==='fan'){zoom=1;shift=[0,0];branch=1;depth=12}tab=a.tab;generation=0;q.value=''}
 if(a.gen)generation=Number(a.gen)
 if(b.id==='clear')q.value=''
 render()
})
document.addEventListener('click',ev=>{
 let link=ev.target.closest('a[data-card],a[data-spot],a[href="#map"]')
 if(!link)return
 ev.preventDefault()
 if(link.dataset.card){openProfile(link.dataset.card,link);return}
 if(panel.open)panel.close()
 tab='map';q.value='';render()
 if(link.dataset.spot){
 let block=$('place'+link.dataset.spot)
 panel.innerHTML='<div class=panelhead><div class=row><small>Family places</small><button class=close data-close aria-label="Minimise">×</button></div></div>'+block.outerHTML.replace(/id="place[0-9]+"/,'').replace('<h2>','<h2 id=who>')
 origin=document.querySelector('#view [data-spot="'+link.dataset.spot+'"]')
 panel.showModal();panel.scrollTop=0;motion(panel,[{opacity:.3,transform:'translateY(20px)'},{opacity:1,transform:'none'}])
 }else view.scrollIntoView()
})
q.oninput=render
if(typeof panel.showModal==='function'){render();document.body.classList.add('ready')}
})()
