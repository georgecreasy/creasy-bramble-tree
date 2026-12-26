(()=>{
const $=id=>document.getElementById(id),{P,R,S,W={},gens,reg}=JSON.parse($('data').textContent), people=Object.values(P).sort((a,b)=>a.gen-b.gen||parseInt(a.id)-parseInt(b.id)), panel=$('panel'),view=$('view'),q=$('q')
let tab='fan',focusId='',profile=[],generation=0,origin=null
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'), brief=x=>x.name.replace('Given name unknown · ','Unknown '),el=(tag,html,attrs='')=>'<'+tag+' '+attrs+'>'+html+'</'+tag+'>'
const motion=(node,frames,duration=280)=>{if(node.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)return node.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.2,1)'})}
function card(k){
 let x=P[k];return '<button class="card '+(['Open','Possible'].includes(x.status)?'weak':'')+'" data-person="'+k+'"><small>'+x.status+' · '+k+'</small><b>'+esc(brief(x))+'</b><span>'+esc(x.dates)+'</span></button>'
}
const rels=x=>Object.entries(x.links).map(([label,ids])=>'<div class=links><small>'+label+'</small><br>'+ids.map(k=>'<button class=pill data-person="'+k+'">'+esc(brief(P[k]))+' · '+k+'</button>').join('')+'</div>').join('')
// Brothers, sisters and children named in records but not on our own line. One entry per couple in data.kids: {of:[parents], list:[[name, when, refs, id if in the tree]]}.
const childList=(title,list)=>list.length?'<details class=brood><summary>'+title+' <small>'+list.length+'</small></summary><ul>'+list.map(([n,when,src,id])=>'<li>'+(id&&P[id]?'<button class=pill data-person="'+id+'">'+esc(n)+'</button>':'<b>'+esc(n)+'</b>')+' '+esc(when)+' <small class=cite>'+src.map(source).join(' ')+'</small></li>').join('')+'</ul></details>':''
const brood=x=>{let k=data.kids||[],own=k.filter(c=>c.of.includes(x.id)).flatMap(c=>c.list),from=k.find(c=>c.list.some(l=>l[3]===x.id));return childList('Brothers and sisters',from?from.list.filter(l=>l[3]!==x.id):[])+childList('Children',own)}
// FamilySearch ids: page images live under 3:1, index entries under 1:1. We link to pages and never copy the images.
const pageUrl=s=>{let m=R[s-1].match(/FamilySearch ((?:S3H|939|3Q)[A-Z0-9]+-[A-Z0-9-]+)/),i=!m&&R[s-1].match(/FamilySearch ([A-Z0-9]{4}-[A-Z0-9]{3,4})\b/);return m||i?'https://www.familysearch.org/ark:/61903/'+(m?'3:1:'+m[1]:'1:1:'+i[1]):''}
const pageLink=s=>pageUrl(s)?'<a class=pagelink target="_blank" rel="noopener" href="'+pageUrl(s)+'">'+(data.kinds[s-1].startsWith('Original')?'Open the page':'Open the entry')+' ↗</a>':''
const reading=s=>data.pages[s]?'<span class=reading><b>What the page says</b> '+esc(data.pages[s])+'</span>':''
function record(s){return '<div class=record><strong>'+s.padStart(2,'0')+'</strong><span>'+esc(R[Number(s)-1])+'<small class=kind>'+esc(data.kinds[Number(s)-1])+'</small>'+reading(s)+pageLink(s)+'</span></div>'}
// Evidence meter: the best record behind each parent link.
const LEVELS=['Fits, but no record states it','Family document only','Index or transcript','Original page read'],strength=q=>q.fits?0:Math.max(...q.src.map(n=>data.kinds[n-1].startsWith('Original')?3:data.kinds[n-1]==='Family account'?1:2))
const meter=n=>'<span class=meter aria-hidden=true>'+[1,2,3].map(i=>'<i'+(i<=n?' class=on':'')+'></i>').join('')+'</span>'
const proof=x=>x.proof?.length?'<h3>What supports each parent</h3><div class=proof>'+x.proof.map(q=>{let n=strength(q);return '<section><div class=who>'+q.who.map(k=>'<button class=pill data-person="'+k+'">'+esc(P[k].name)+'</button>').join('')+'</div><div class=level>'+meter(n)+'<b>'+LEVELS[n]+'</b></div><p>'+esc(q.says)+' <small class=cite>'+q.src.map(source).join(' ')+'</small></p>'+(q.against?'<p class=against><b>Against:</b> '+cited(q.against)+'</p>':'')+q.src.filter(s=>data.pages[s]).map(s=>'<details><summary>What the page says · '+esc(R[s-1].split(' · ')[0])+'</summary><p>'+esc(data.pages[s])+'</p>'+pageLink(s)+'</details>').join('')+'</section>'}).join('')+(x.rival?'<p class=rival><b>Same-name check:</b> '+esc(x.rival)+'</p>':'')+'</div>':''
function meterTotals(){
 let n=[0,0,0,0],clash=0;people.forEach(x=>x.proof?.forEach(q=>{n[strength(q)]+=q.who.length;if(q.against)clash+=q.who.length}))
 let t=n[0]+n[1]+n[2]+n[3]
 return '<section class="proof totals"><h3>How well is each parent link supported?</h3><p>There are '+t+' links from a person to a parent. Each one is rated by the best record behind it.</p>'+[3,2,1,0].map(i=>'<div class=total>'+meter(i)+'<b>'+LEVELS[i]+'</b><span>'+n[i]+'</span><span class=bar><i style="width:'+n[i]/t*100+'%"></i></span></div>').join('')+'<p class=sub>An index is someone else’s typed copy of a record. '+(clash?clash+' links have a record that disagrees, shown on the profile. ':'')+'Archive rules do not let us copy the page images here, so each page we read has a link and our own summary. FamilySearch asks for a free account.</p></section>'
}
// How a person connects to George and Thomas, one step at a time. The idea of naming the weakest link comes from Found (MIT), github.com/0xBreadguy/found.
const kinship=k=>{let n=P[k].gen-1,w=+k%2?'mother':'father';return n<2?w:n===2?'grand'+w:(n>3?n-2+'× ':'')+'great-grand'+w}
const link=(k,p)=>P[k].proof?.find(q=>q.who.includes(p))
// Links the family knows first-hand are not rated by their records.
const known=(k,p)=>P[k].status==='Family'&&P[p].status==='Family'
function related(x){
 if(x.ghost||!/^\d+$/.test(x.id)||x.gen<2)return ''
 let path=[x.id];while(+path[0]>1)path.unshift(String(path[0]>>1))
 let steps=path.slice(1).map((p,i)=>({k:path[i],p,q:link(path[i],p)})),rated=steps.filter(s=>!known(s.k,s.p)),low=Math.min(...rated.map(s=>strength(s.q))),weak=rated.filter(s=>strength(s.q)===low),nm=k=>esc(P[k].name)
 let verdict=!rated.length?'':low===3?'Every step rests on an original page someone has read.':weak.length===1?'<b>Weakest link:</b> '+nm(weak[0].k)+' to '+nm(weak[0].p)+'. '+LEVELS[low]+'.':'<b>Weakest links:</b> '+(weak.length===rated.length?'all '+weak.length:weak.length+' of the '+rated.length)+' steps traced from records share the lowest rating, “'+LEVELS[low].toLowerCase()+'”.'
 return '<details class="brood kin"><summary>How George and Thomas are related <small>'+kinship(x.id)+'</small></summary>'+(verdict?'<p>'+verdict+'</p>':'')+'<ol><li><b>George and Thomas</b></li>'+steps.map((s,i)=>'<li'+(weak.length<3&&low<3&&weak.includes(s)?' class=weakest':'')+'><button class=pill data-person="'+s.p+'">'+nm(s.p)+'</button> <small>'+kinship(s.p)+'</small>'+'<div class=level>'+(known(s.k,s.p)?'Known to the family':meter(strength(s.q))+LEVELS[strength(s.q)])+'</div></li>').join('')+'</ol></details>'
}
// Links nobody has read an original page for, with the ones that hold up the most people first.
function worthReading(){
 let behind=(k,s=new Set())=>{if(!s.has(k)){s.add(k);P[k].parents.forEach(p=>behind(p,s))}return s}
 let list=people.filter(x=>/^\d+$/.test(x.id)&&x.gen>1).flatMap(x=>x.parents.map(p=>({x,p,q:link(x.id,p),n:behind(p).size}))).filter(l=>!known(l.x.id,l.p)&&strength(l.q)<3).sort((a,b)=>b.n-a.n||strength(a.q)-strength(b.q))
 return '<section class="proof next"><h3>Records most worth reading</h3><p>No one has read an original page for these links. The first ones hold up the most people, so reading them would help the tree most. Recent certificates cost money.</p><ol>'+list.slice(0,12).map(l=>'<li><button class=pill data-person="'+l.x.id+'">'+esc(l.x.name)+'</button> to '+esc(P[l.p].name)+'<div class=level>'+meter(strength(l.q))+LEVELS[strength(l.q)]+' · '+(l.n===1?'1 person rests':l.n+' people rest')+' on it</div></li>').join('')+'</ol></section>'
}
// Searches that led nowhere, so nobody repeats them.
const searches=list=>'<ul class=searched>'+list.map(s=>'<li><b>'+esc(s.what)+'</b><br>'+esc(s.where)+'. '+esc(s.result)+' <small>'+esc(s.when)+'</small></li>').join('')+'</ul>'
const searchedFor=x=>{let l=(data.searched||[]).filter(s=>s.ids.includes(x.id));return l.length?'<details class=brood><summary>Already searched <small>'+l.length+'</small></summary>'+searches(l)+'</details>':''}
// Turns the [12, 34] at the end of a sentence into small source numbers. Hovering names the source and says what kind it is.
const source=n=>'<span title="'+esc(data.kinds[n-1]+': '+R[n-1]).replaceAll('"','&quot;')+'">'+n+'</span>',cited=t=>esc(t).replace(/ ?\[([\d, ]+)\]/g,(_,g)=>' <small class=cite>'+g.split(',').map(n=>source(+n)).join(' ')+'</small>'),uncited=t=>t.replace(/ ?\[[\d, ]+\]/g,'')
// Certainty filter, shared by Fan, Tree, People and Jobs. Only statuses present in the data get a button.
const levels=['Family','Census','Likely','Possible','Open'].filter(s=>people.some(x=>x.status===s)),off=new Set(),shown=k=>!P[k]||!off.has(P[k].status)
const certainty=()=>'<div class="filters cert" role=group aria-label="Filter by certainty">'+levels.map(s=>'<button data-cert="'+s+'" aria-pressed="'+!off.has(s)+'">'+s+' <small>'+people.filter(x=>x.status===s).length+'</small></button>').join('')+'</div>'
// The fan keeps its shape: filtered people fade to blank segments, so everyone else stays in place.
function fade(){view.querySelectorAll('#art .arc:not(.hub)').forEach(n=>{let hide=!shown(n.dataset.key);n.classList.toggle('off',hide);n.setAttribute('tabindex',hide?-1:0);n.setAttribute('aria-hidden',hide)})}
function toggle(s){
 off.has(s)?off.delete(s):off.add(s)
 if((tab==='fan'||tab==='tree')&&!q.value.trim()){view.querySelectorAll('[data-cert]').forEach(b=>b.setAttribute('aria-pressed',!off.has(b.dataset.cert)));fade()}
 else render()
 view.querySelector('[data-cert="'+s+'"]')?.focus({preventScroll:true})
}
const TOP=Math.max(...Object.values(P).map(x=>x.gen))
let depth=TOP,zoom=1,shift=[0,0],branch=1
const data=JSON.parse($('data').textContent)
// Possible ancestors: the unproven people on the Leads tab. Off by default, and only ever drawn on the Fan and Tree.
let possible=false
const everyone=()=>Object.values(P).sort((a,b)=>a.gen-b.gen||parseInt(a.id)-parseInt(b.id))
const ghosts=data.leads.flatMap(g=>g.people.filter(p=>+p.id&&!P[p.id]).map(p=>({...p,group:g,ghost:true,status:'Possible',gen:Math.floor(Math.log2(+p.id))+1,parents:[],links:{},facts:[],src:[...new Set(p.life.flatMap(l=>l.src.map(String)))],story:['Not proven to be family. '+g.why]})))
const ghostKids=[...new Set(ghosts.map(x=>String(x.id>>1)))].filter(k=>P[k]).map(k=>[k,P[k].parents])
function setGhosts(on){
 if(on===!!P[ghosts[0]?.id])return
 if(!on){ghosts.forEach(x=>{delete P[x.id]});ghostKids.forEach(([k,p])=>{P[k].parents=p})}
 else{ghosts.forEach(x=>{P[x.id]=x;x.parents=[]});ghostKids.forEach(([k,p])=>{P[k].parents=[...p]});ghosts.forEach(x=>P[x.id>>1]?.parents.push(x.id));[...ghostKids.map(([k])=>P[k]),...ghosts].forEach(x=>x.parents.sort((m,n)=>m-n))}
 plan=layout();aunts=besides();look=null;branch=1;depth=on?Math.max(...everyone().map(x=>x.gen)):TOP;zoom=1;shift=[0,0]
}
const possibleSwitch=()=>ghosts.length?'<div class="filters maybe"><button data-possible aria-pressed="'+possible+'">'+(possible?'Hide':'Show')+' possible ancestors <small>'+ghosts.length+'</small></button></div>'+(possible?'<p class="hint maybenote">Dashed names are not proven to be family.</p>':''):''
function ghostProfile(x){
 let pill=k=>'<button class=pill data-person="'+k+'">'+esc(P[k].name)+'</button>',child=String(x.id>>1)
 return '<div class=panelhead><div class=row><small>Possible ancestor &nbsp; / &nbsp; not proven</small><button class=close aria-label="Minimise profile" data-close>×</button></div><h2 id=who>'+esc(x.name)+'</h2><div>'+esc(x.dates)+'</div></div><div class=content><div class=leadbox><h3>Not proven to be family</h3><p>'+esc(x.group.why)+'</p><p><b>What would settle it:</b> '+esc(x.group.proof)+'</p></div><p>'+esc('Would be the '+x.would.replace(/^./,c=>c.toLowerCase())+'.')+'</p>'+(P[child]?'<div class=links><small>Possible child</small><br>'+pill(child)+'</div>':'')+(x.parents.length?'<div class=links><small>Possible parents</small><br>'+x.parents.map(pill).join('')+'</div>':'')+(x.life.length?'<h3>Records found for this name</h3><ol class=life>'+x.life.map(e=>'<li><time>'+esc(e.when)+'</time><div>'+esc(e.what)+(e.src.length?'<small class=cite>'+e.src.map(source).join(' ')+'</small>':'')+'</div></li>').join('')+'</ol>':'')+'<details class=notes><summary>Sources</summary>'+x.src.map(record).join('')+'</details></div>'
}
const families=['Creasy','Howard','Bramble','Page'],tones=['#ebc08a','#92d4ad','#92c6ee','#efa999']
function diagram(depth,branch){
 let parts=[],rad=Math.PI/180,pt=(r,a)=>[r*Math.sin(a*rad),-r*Math.cos(a*rad)].join(','),kids=k=>P[k].parents.filter(n=>P[n].gen<=depth),weight=k=>Math.max(1,kids(k).reduce((s,n)=>s+weight(n),0)),path=(r,R,a,b)=>'M'+pt(r,a)+'L'+pt(R,a)+'A'+R+' '+R+' 0 0 1 '+pt(R,b)+'L'+pt(r,b)+'A'+r+' '+r+' 0 0 0 '+pt(r,a)+'Z'
 let max=branch===1?depth-1:Math.min(depth-P[branch].gen,Math.max(...everyone().filter(x=>/^\d+$/.test(x.id)&&Math.floor(+x.id/2**(x.gen-3))===branch).map(x=>x.gen))-3)
 let dr=585/Math.max(1,max),base=82
 function draw(k,a,b,level,col){
 let x=P[k],cs=kids(k),angle=(a+b)/2,r=base+(level-1)*dr,R=r+dr
 if(level){
 let name=x.name.replace('Given name unknown · ','? ').replace(' · surname unknown','').replace('Lee / Lea','Lea').split(' '),last=name.length>1?name.pop():'',first=name[0],size=Math.min(22,dr/Math.max(3,Math.max(first.length,last.length)*.54+0.65),(b-a)*rad*r*.38),u=angle>0?-90:90
 let fill=level===1&&branch===1?(k==2?'#d3c598':'#bfbdda'):tones[col]
 parts.push('<g class="arc'+(x.ghost?' ghost':'')+'" tabindex="0" role="button" data-key="'+k+'" aria-label="'+esc(x.name)+'"><title>'+esc(x.name+' · '+x.status)+'</title><path d="'+path(r,R,a,b)+'" fill="'+fill+'" fill-opacity="'+(x.status==='Open'?.25:Math.max(.52,1-level*.052))+'" stroke="#fffdf8" stroke-width="1.4"/><g transform="rotate('+angle+') translate(0 '+(-(r+R)/2)+') rotate('+u+')" font-size="'+size+'"><text y="'+(last?-.18:.3)+'em">'+esc(first)+'</text><text y=".91em">'+esc(last)+'</text></g></g>')
 }
 let total=cs.reduce((s,n)=>s+weight(n),0),start=a
 cs.forEach((n,i)=>{let end=start+(b-a)*(level===0&&branch===1?.5:level===1&&branch===1?(i===0&&k==2?.53:i===1&&k==2?.47:.5):weight(n)/total);draw(n,start,end,level+1,P[n].gen===3?+n-4:col);start=end})
 }
 draw(String(branch),-104,104,0,branch-4)
 let nm=P[branch].name.split(' ')
 return '<svg viewBox="-680 -680 1360 870" width="100%" aria-label="Ancestor fan" class="fanSvg">'+parts.join('')+'<g class="arc hub" data-key="'+branch+'" tabindex="0" role="button" aria-label="'+esc(P[branch].name)+'"><circle r="78" fill="#25463f"/><text fill="white" font-size="24" y="-2">'+nm[0]+'</text><text fill="white" font-size="21" y="24">'+nm.at(-1)+'</text></g></svg>'
}
function fan(){
 view.innerHTML='<section class="glass stage"><div class=filters><button data-branch="1" aria-pressed="'+(branch===1)+'">All</button>'+families.map((n,i)=>'<button data-branch="'+(4+i)+'" aria-pressed="'+(branch===4+i)+'"><i style="background:'+tones[i]+'"></i>'+n+'</button>').join('')+'</div>'+certainty()+possibleSwitch()+'<div class=viewport><div id=art>'+diagram(depth,branch)+'</div></div><div class=controls><label><select id=depth aria-label="Generations">'+Array.from({length:(possible?plan.top:TOP)-2},(_,i)=>(possible?plan.top:TOP)-i).map(n=>'<option value="'+n+'" '+(depth===n?'selected':'')+'>'+n+' generations</option>').join('')+'</select></label><button data-z="0.75" aria-label="Zoom out">−</button><button data-z="1" id=reset>Fit</button><button data-z="1.4" aria-label="Zoom in">+</button></div></section><p class=hint>Tap a name for its story. Drag or pinch to explore. '+(possible?'':'The Howard branch stops at Sheila’s parents, because nothing earlier is proven.')+' Widths reflect available records.</p><div class=quick>'+['1T','4J','6J','6S'].map(k=>'<button class=pill data-person="'+k+'">'+P[k].name+' ↗</button>').join('')+'</div>'
 let art=$('art'),box=art.parentElement
 fade()
 let svg=art.querySelector("svg"),bounds=svg.getBBox();if(bounds.width>0)svg.setAttribute("viewBox",[bounds.x-24,bounds.y-28,bounds.width+48,bounds.height+56].join(" "))
 function apply(){let w=box.clientWidth,h=box.clientHeight;shift=shift.map((v,i)=>Math.min((i?h:w)*(zoom-.75)/2,Math.max(-(i?h:w)*(zoom-.75)/2,v)));art.style.transform='translate('+shift[0]+'px,'+shift[1]+'px) scale('+zoom+')';$('reset').textContent=zoom===1?'Fit':Math.round(100*zoom)+'%'}
 function scale(f,x=0,y=0){let old=zoom;zoom=Math.max(1,Math.min(9,zoom*f));shift=shift.map((v,i)=>v*zoom/old+(i?y:x)*(1-zoom/old));if(zoom===1)shift=[0,0];apply()}
 apply()
 $('depth').onchange=e=>{depth=+e.target.value;if(depth===3)branch=1;zoom=1;shift=[0,0];fan()}
 view.querySelectorAll('[data-z],[data-branch]').forEach(btn=>btn.onclick=e=>{e.stopPropagation();let a=btn.dataset;if(a.branch){branch=+a.branch;depth=possible?plan.top:TOP;zoom=1;shift=[0,0];fan()}else scale(+a.z===1?1/zoom:+a.z)})
 let pts=new Map(),moved=false,dist=()=>{let [a,b]=pts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 box.onpointerdown=e=>{if(!pts.size)moved=false;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size>1)moved=true}
 box.onpointermove=e=>{let old=pts.get(e.pointerId);if(!old)return;let dx=e.clientX-old[0],dy=e.clientY-old[1];if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;box.setPointerCapture(e.pointerId);let d=pts.size===2?dist():0;pts.set(e.pointerId,[e.clientX,e.clientY]);if(d)scale(dist()/d);else{shift[0]+=dx;shift[1]+=dy;apply()}}
 box.onpointercancel=box.onpointerup=box.onpointerleave=e=>pts.delete(e.pointerId)
 box.onwheel=e=>{e.preventDefault();let r=box.getBoundingClientRect();scale(Math.exp(-e.deltaY*.002),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)}
 box.onclick=e=>{let a=e.target.closest('[data-key]');if(a&&!moved)openProfile(a.dataset.key,a)}
 box.onkeydown=e=>{if(['Enter',' '].includes(e.key)&&e.target.dataset.key){e.preventDefault();openProfile(e.target.dataset.key,e.target)}}
}
// The tree: every generation as cards, oldest at the top and George at the bottom.
const W0=164,H=72,ROW=164,GAP=14,digits=k=>+k.match(/^\d+/)[0],side=k=>{let n=digits(k);while(n>7)n>>=1;return n>3?n-4:-1}
const documented=x=>x.job&&!/^(Unknown|Possible)/i.test(x.job)&&!/family history describes|reported in the family|unverified/i.test(x.job)
const layout=()=>{
 let people=everyone(),sibs={},at={};people.forEach(x=>{if(!/^\d+$/.test(x.id))(sibs[digits(x.id)]??=[]).push(x.id)})
 // Each branch is packed against its neighbour row by row, so short lines tuck in beside long ones.
 function place(k){
 let x=P[k],g=x.gen,own=sibs[k]||[],left=+k%2===0&&k!=='1',[f,m]=[x.parents[0],x.parents[1]].map(n=>n&&place(n)),out={xs:{},L:{},R:{}},mid=0
 const add=(t,d)=>{for(let n in t.xs)out.xs[n]=t.xs[n]+d;for(let r in t.L){out.L[r]=Math.min(out.L[r]??1e9,t.L[r]+d);out.R[r]=Math.max(out.R[r]??-1e9,t.R[r]+d)}}
 if(f)add(f,0)
 if(m){let d=Math.max(...Object.keys(m.L).filter(r=>r in f.R).map(r=>f.R[r]-m.L[r]+(+r===g+1?GAP*2:GAP*2.5)));add(m,d);mid=d/2}
 let shift={xs:{[k]:mid},L:{[g]:mid-W0/2},R:{[g]:mid+W0/2}}
 own.forEach((n,i)=>{let p=mid+(left?-1:1)*(i+1)*(W0+GAP);shift.xs[n]=p;shift.L[g]=Math.min(shift.L[g],p-W0/2);shift.R[g]=Math.max(shift.R[g],p+W0/2)})
 add(shift,0)
 for(let n in out.xs)out.xs[n]-=mid
 for(let r in out.L){out.L[r]-=mid;out.R[r]-=mid}
 return out
 }
 let t=place('1'),top=Math.max(...people.map(x=>x.gen))
 for(let n in t.xs)at[n]=[t.xs[n],(top-P[n].gen)*ROW]
 // Close family sits together in the middle; longer connectors reach out to the outer branches.
 const move=(k,x)=>{let d=x-at[k][0];[k,...(sibs[k]||[])].forEach(n=>at[n][0]+=d)},near=W0+GAP*2
 move('4',at[5][0]-near);move('7',at[6][0]+near);[['2','4','5'],['3','6','7'],['1','2','3']].forEach(([k,f,m])=>move(k,(at[f][0]+at[m][0])/2))
 return{at,sibs,top,x0:Math.min(...Object.values(t.L))-30,x1:Math.max(...Object.values(t.R))+30,y0:-110,y1:(top-1)*ROW+H+30}
}
let plan=layout()
// Aunts, uncles and cousins sit in the empty space beside the parents. Hidden until asked for.
const besides=()=>{
 let out={};for(let k of['2','3']){
 let dir=k==='2'?-1:1,[x,y]=plan.at[k],edge=x+dir*(W0/2+GAP*2)
 Object.values(W).filter(w=>w.of===k).forEach(w=>{
 let kids=Object.values(W).filter(c=>c.parent===w.id),span=Math.max(1,kids.length)*(W0+GAP)-GAP,mid=edge+dir*span/2
 out[w.id]=[mid,y];kids.forEach((c,i)=>out[c.id]=[mid-span/2+W0/2+i*(W0+GAP),y+ROW]);edge+=dir*(span+GAP*2)
 })}
 return out
}
let aunts=besides(),wide=false
function widerCards(){
 let lines='',cards=''
 for(let k in aunts){
 let w=W[k],[x,y]=aunts[k],bus=y-(ROW-H)/2
 if(w.of){let c=plan.at[w.of];lines+='<path d="M'+c[0]+' '+bus+'H'+x+'V'+y+'"/>'}
 else{let p=aunts[w.parent];lines+='<path d="M'+p[0]+' '+(p[1]+H)+'V'+bus+'H'+x+'V'+y+'"/>'}
 let bits=w.name.split(' '),size=Math.min(17,(W0-24)/(w.name.length*.53))
 cards+='<g class="arc node wider" data-key="'+k+'" tabindex="0" role="button" aria-label="'+esc(w.name+', '+w.rel)+'" transform="translate('+(x-W0/2)+' '+y+')"><rect width="'+W0+'" height="'+H+'" rx="9"/><g class=near><text x="12" y="28" style="font-size:'+size.toFixed(1)+'px" class=nm>'+esc(w.name)+'</text><text x="12" y="50" class=ft>'+esc(w.parent?'Cousin':w.rel.split(',')[0])+'</text></g><g class=far><text x="'+W0/2+'" y="'+(bits[1]?33:46)+'">'+esc(bits[0])+'</text><text x="'+W0/2+'" y="60">'+esc(bits[1]||'')+'</text></g></g>'
 }
 return '<g id=wider>'+lines+cards+'</g>'
}
function drawing(){
 const {at,sibs,top}=plan,clip=(s,n)=>s.length>n?s.slice(0,n-1).trimEnd()+'…':s,soft=k=>['Possible','Open'].includes(P[k].status)
 let zones=families.map((f,i)=>{
 let rows=[];for(let g=3;g<=top;g++){let xs=Object.keys(at).filter(k=>P[k].gen===g&&side(k)===i).map(k=>at[k][0]);if(xs.length)rows.push('<rect x="'+(Math.min(...xs)-W0/2-GAP)+'" y="'+((top-g)*ROW-(ROW-H)/2)+'" width="'+(Math.max(...xs)-Math.min(...xs)+W0+GAP*2)+'" height="'+(ROW+.6)+'"/>')}
 let a=at[4+i],hi=Object.keys(at).filter(k=>side(k)===i).sort((p,q)=>at[p][1]-at[q][1]),peak=hi.filter(k=>at[k][1]===at[hi[0]][1]).map(k=>at[k][0]);return '<g fill="'+tones[i]+'" opacity=".3">'+rows.join('')+'</g><text class=zone x="'+a[0]+'" y="'+(a[1]+H+27)+'">'+f+'</text><text class="zone zonetop" x="'+(Math.min(...peak)+Math.max(...peak))/2+'" y="'+(at[hi[0]][1]-36)+'">'+f+'</text>'}).join('')
 let lines=[],named=[],line=(d,weak,main)=>(main?named:lines).push('<path d="'+d+'" class="'+(weak?'weakline ':'')+(main?'nameline':'')+'"/>')
 Object.keys(at).filter(k=>/^\d+$/.test(k)).forEach(k=>{
 let [x,y]=at[k],ps=P[k].parents,bus=y-(ROW-H)/2,surname=/^10*$|^110*$/.test((+k).toString(2))
 if(ps.length){
 let pa=at[ps[0]],my=pa[1]+H/2
 if(ps[1]){
 let pb=at[ps[1]],weak=ps.some(soft),mid=(pa[0]+pb[0])/2,drop=Math.abs(mid-x)<1?'V'+y:'V'+bus+'H'+x+'V'+y
 line('M'+(pa[0]+W0/2)+' '+my+'H'+(pb[0]-W0/2),weak);line('M'+mid+' '+my+drop,weak)
 if(surname&&+ps[0]===2*k)line('M'+(pa[0]+W0/2)+' '+my+'H'+mid+drop,soft(ps[0]),true)
 }else line('M'+x+' '+(pa[1]+H)+'V'+y,soft(ps[0]),surname&&+ps[0]===2*k)
 }
 ;(sibs[k]||[]).forEach(n=>line('M'+x+' '+bus+'H'+at[n][0]+'V'+y,soft(n)))
 // Someone whose parents are already drawn elsewhere is tied back to them, not drawn twice.
 let shared=Object.entries(P[k].links).find(([n])=>/^(Her|His) parents$/.test(n))?.[1]
 if(shared&&at[shared[0]]&&at[shared[1]]){let a=at[shared[0]],b=at[shared[1]],m=(a[0]+b[0])/2,up=y-20;lines.push('<path class=kin d="M'+x+' '+y+'V'+up+'H'+m+'V'+(a[1]+H/2)+'"/><text class=kinlabel x="'+(x+8)+'" y="'+(up-5)+'">Same parents as '+esc(P[(P[k].links.Brother||P[k].links.Sister)[0]].name.split(' ')[0])+'</text>')}
 })
 let cards=Object.keys(at).map(k=>{
 let x=P[k],[cx,cy]=at[k],name=brief(x).replace(' · surname unknown','').replace(' · surname uncertain','').replace(' · maiden name unconfirmed','').replace(' · maiden name unknown',''),words=name.split(' ')
 while(name.length>21&&words.length>2){words.splice(-2,1);name=words.join(' ')}
 let size=Math.min(17,(W0-24)/(name.length*.53)),bits=name.split(' '),last=bits.length>1?bits.pop():'',n=x.src.length
 let role=documented(x)?x.job.split(/[,.;]| at | in | on | recorded/)[0]:''
 let foot=(role?clip(role,14)+' · ':'')+n+' source'+(n===1?'':'s')
 return '<g class="arc node s'+x.status+'" data-key="'+k+'" tabindex="0" role="button" aria-label="'+esc(x.name+', '+x.dates+', '+x.status)+'" transform="translate('+(cx-W0/2)+' '+cy+')"><rect width="'+W0+'" height="'+H+'" rx="9"/><g class=near><text x="12" y="25" style="font-size:'+size.toFixed(1)+'px" class=nm>'+esc(name)+'</text><text x="12" y="43">'+esc(clip(x.dates,22))+'</text><text x="12" y="60" class=ft>'+esc(foot)+'</text></g><g class=far><text x="'+W0/2+'" y="'+(last?33:46)+'">'+esc(clip(bits[0],12))+'</text><text x="'+W0/2+'" y="60">'+esc(clip(last,12))+'</text></g></g>'}).join('')
 return zones+widerCards()+lines.join('')+named.join('')+cards
}
let look=null
function tree(){
 view.innerHTML='<section class="glass stage">'+certainty()+possibleSwitch()+'<div class="viewport chartbox"><svg id=art class=pedigree role=group aria-label="Family tree, oldest generation at the top"><g id=world>'+drawing()+'</g><g id=gutter aria-hidden=true></g></svg><div id=peek hidden></div></div><div class=controls><label><select id=goto aria-label="Go to person"><option value="">Go to person…</option>'+everyone().sort((a,b)=>brief(a).localeCompare(brief(b))).map(x=>'<option value="'+x.id+'">'+esc(brief(x)+' · '+x.dates)+'</option>').join('')+'</select></label><button id=widen aria-pressed="'+wide+'">Wider family</button><button data-z="0.7" aria-label="Zoom out">−</button><button data-z=fit>Show all</button><button data-z="1.4" aria-label="Zoom in">+</button></div></section><p class=hint>Drag to move. Scroll or pinch to zoom. Tap a card for its story and sources.</p><p class="hint key"><i class=k1></i>Creasy and Bramble surname lines <i class=k2></i>Possible link <i class=k3></i>Same parents, shown once</p>'
 let box=view.querySelector('.viewport'),art=$('art'),world=$('world'),gutter=$('gutter'),peek=$('peek'),{at,top,x0,x1,y0,y1}=plan,anim=0
 const bound=()=>{let w=box.clientWidth,h=box.clientHeight,s=look.s,m=70;look.x=Math.min(w-m-x0*s,Math.max(m-x1*s,look.x));look.y=Math.min(h-m-y0*s,Math.max(m-y1*s,look.y))}
 function apply(){
 bound();let {s,x,y}=look
 world.setAttribute('transform','translate('+x+' '+y+') scale('+s+')');art.classList.toggle('isfar',s<.55);art.style.setProperty('--zone',Math.min(110,15/s)+'px')
 gutter.innerHTML=ROW*s<22||box.clientWidth<600?'':Array.from({length:top},(_,i)=>{let g=top-i,t=['','G1','Parents','Grandparents','Great-grand'][g]||(g-3)+'× great';return '<g transform="translate(6 '+(y+(i*ROW+H/2)*s)+')"><rect y="-10" width="'+(t.length*6.2+12)+'" height="20" rx="10"/><text x="6" y="4">'+t+'</text></g>'}).join('')
 }
 const fit=()=>{let g=box.clientWidth<600?0:88,w=box.clientWidth-g,s=Math.min(w/(x1-x0),box.clientHeight/(y1-y0));return{s,x:g+(w-(x0+x1)*s)/2,y:(box.clientHeight-(y0+y1)*s)/2}}
 const on=(k,s,v=.5)=>({s,x:box.clientWidth/2-at[k][0]*s,y:box.clientHeight*v-(at[k][1]+H/2)*s})
 function fly(to){
 cancelAnimationFrame(anim);if(matchMedia('(prefers-reduced-motion: reduce)').matches){look=to;return apply()}
 let from={...look},t0;const step=t=>{t0??=t;let p=Math.min(1,(t-t0)/450),e=1-(1-p)**3;look={s:from.s*(to.s/from.s)**e,x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e};if(!box.isConnected)return;apply();if(p<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)
 }
 function scale(f,px=box.clientWidth/2,py=box.clientHeight/2){cancelAnimationFrame(anim);peek.hidden=true;let s=Math.max(fit().s*.9,Math.min(2.4,look.s*f)),r=s/look.s;look={s,x:px-(px-look.x)*r,y:py-(py-look.y)*r};apply()}
 // Ring the chosen person and everyone between them and George.
 function mark(k){view.querySelectorAll('.lit').forEach(n=>n.classList.remove('lit'));if(k&&k!=='1'){world.querySelector('[data-key="'+k+'"]').classList.add('lit');for(let n=digits(k)>>(/\D/.test(k)?1:0)||1;n;n>>=1)world.querySelector('[data-key="'+n+'"]')?.classList.add('lit')}}
 fade()
 if(focusId){look??=on('1',.6,.8);apply();mark(focusId);fly(on(focusId,Math.max(.85,look.s)));$('goto').value=focusId;focusId=''}
 else{look??=on('1',box.clientWidth<600?.3:.8,box.clientWidth<600?.8:.84);apply()}
 const widen=()=>{art.classList.toggle('wide',wide);$('widen').setAttribute('aria-pressed',wide);$('widen').textContent=wide?'Hide wider family':'Wider family'};widen()
 $('widen').onclick=e=>{e.stopPropagation();wide=!wide;widen();if(wide){let xs=[...Object.values(aunts).map(p=>p[0]),at[4][0],at[7][0]],lo=Math.min(...xs)-W0,hi=Math.max(...xs)+W0,s=Math.max(box.clientWidth<600?.2:.3,Math.min(.9,box.clientWidth/(hi-lo)));fly({s,x:box.clientWidth/2-(lo+hi)/2*s,y:box.clientHeight*.62-(at[2][1]+H/2)*s})}}
 $('goto').onchange=e=>{let k=e.target.value;if(k){mark(k);fly(on(k,Math.max(.85,look.s)))}}
 view.querySelectorAll('[data-z]').forEach(b=>b.onclick=e=>{e.stopPropagation();b.dataset.z==='fit'?(mark(),$('goto').value='',fly(fit())):scale(+b.dataset.z)})
 let pts=new Map(),moved=false,dist=()=>{let [a,b]=pts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 box.onpointerdown=e=>{cancelAnimationFrame(anim);if(!pts.size)moved=false;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size>1)moved=true}
 box.onpointermove=e=>{
 let old=pts.get(e.pointerId);if(!old)return
 let dx=e.clientX-old[0],dy=e.clientY-old[1];if(!moved&&Math.hypot(dx,dy)<4)return
 moved=true;peek.hidden=true;box.setPointerCapture(e.pointerId);let d=pts.size===2?dist():0;pts.set(e.pointerId,[e.clientX,e.clientY])
 if(d){let r=box.getBoundingClientRect(),[a,b]=pts.values();scale(dist()/d,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top)}else{look.x+=dx;look.y+=dy;apply()}
 }
 box.onpointercancel=box.onpointerup=e=>pts.delete(e.pointerId)
 box.onpointerleave=e=>{pts.delete(e.pointerId);peek.hidden=true}
 box.onwheel=e=>{e.preventDefault();let r=box.getBoundingClientRect();scale(Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)}
 box.onclick=e=>{let a=e.target.closest('[data-key]');if(a&&!moved){peek.hidden=true;openProfile(a.dataset.key,a)}}
 box.onkeydown=e=>{let k=e.target.dataset.key;if(k&&['Enter',' '].includes(e.key)){e.preventDefault();openProfile(k,e.target)}}
 // Tabbing to a card that is off screen brings it into view.
 world.addEventListener('focusin',e=>{let k=e.target.dataset?.key;box.scrollTo(0,0);if(!k||!e.target.matches(':focus-visible'))return;let r=e.target.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.left<b.left||r.right>b.right||r.top<b.top||r.bottom>b.bottom)fly(on(k,look.s))})
 // With a mouse, resting on a card previews it.
 box.onpointerover=e=>{
 let a=e.target.closest('[data-key]');if(e.pointerType!=='mouse'||pts.size||!a){peek.hidden=true;return}
 let k=a.dataset.key,x=P[k];if(!x){peek.hidden=true;return}let fact=uncited(x.story?.[0]||''),n=x.src.length
 peek.innerHTML='<b>'+esc(x.name)+'</b><small>'+x.status+' · '+(gens[x.gen]||'')+'</small><span>'+esc(x.dates)+'</span>'+(documented(x)?'<span>'+esc(x.job)+'</span>':'')+'<p>'+esc(fact.length>210?fact.slice(0,fact.lastIndexOf(' ',205))+'…':fact)+'</p><em>'+n+' source'+(n===1?'':'s')+' · click to read more</em>'
 peek.hidden=false;let r=a.getBoundingClientRect(),b=box.getBoundingClientRect(),w=peek.offsetWidth,h=peek.offsetHeight,l=r.right-b.left+10;if(l+w>b.width-8)l=r.left-b.left-w-10
 peek.style.left=Math.max(8,Math.min(b.width-w-8,l))+'px';peek.style.top=Math.max(8,Math.min(b.height-h-8,r.top-b.top))+'px'
 }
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
 view.innerHTML='<h2>Working lives</h2>'+certainty()+'<p>'+count.charAt(0).toUpperCase()+count.slice(1)+'. Each is named in a record.</p>'+[found,leads].map((list,i)=>(i?'<h3>Unconfirmed leads</h3>':'')+list.map(k=>'<button class="glass job" data-person="'+k+'"><small>Generation '+P[k].gen+' · '+P[k].status+'</small><h3>'+P[k].name+' ↗</h3>'+P[k].job+'</button>').join('')).join('')+'<h3>Still to identify</h3><div class=quick>'+people.filter(x=>shown(x.id)&&!found.includes(x.id)&&!leads.includes(x.id)).map(x=>'<button class=pill data-person="'+x.id+'">'+esc(x.name)+'</button>').join('')+'</div>'
}


// Fun facts. Stories and the hand-picked lists live in data.json under "fun"; lifespans are worked out from people's dates.
let mood='All'
const nice=k=>brief(P[k]).replace(/ · .*/,''),unproved=k=>P[k].status==='Possible'
function lifespans(){
 return people.map(x=>{
 if(/^(Married|Named|Bapt|bapt)|after/.test(x.dates))return
 let [b,d]=x.dates.split(' – ');b=b?.match(/\d{4}/)?.[0];d=d?.match(/\d{4}/)?.[0];if(!b||!d)return
 let full=/^\d{1,2} \w{3} \d{4} – \d{1,2} \w{3} \d{4}$/.test(x.dates),age=d-b
 if(full){let [p,q]=x.dates.split(' – ').map(t=>new Date(t+' UTC'));age=q.getUTCFullYear()-p.getUTCFullYear()-((q.getUTCMonth()*32+q.getUTCDate()<p.getUTCMonth()*32+p.getUTCDate())?1:0)}
 let said=x.vitals?.Died?.match(/aged (\d+)/)?.[1];if(said){age=+said;full=true}
 return{k:x.id,b:+b,d:+d,age,about:!full}
 }).filter(Boolean).sort((a,b)=>a.b-b.b||a.d-b.d)
}
function fun(){
 const F=data.fun,pc=(v,a,b)=>((v-a)/(b-a)*100).toFixed(2)+'%',tip=t=>' data-tip="'+esc(t).replaceAll('"','&quot;')+'"'
 const table=(head,rows)=>'<details class=asTable><summary>Show as a table</summary><div><table><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table></div></details>'
 const fig=(title,sub,body,wide)=>'<section class="glass fig'+(wide?' wide':'')+'"><h3>'+title+'</h3><p>'+sub+'</p>'+body+'</section>'
 const axis=(a,b,step)=>{let t='';for(let y=a;y<=b;y+=step)t+='<i style="left:'+pc(y,a,b)+'"><b>'+y+'</b></i>';return t}
 // One chain of overlapping lives
 let now=new Date().getFullYear(),c0=1780,c1=2040
 let chain='<div class="lanes tall"><div class=ruler>'+axis(c0,c1,40)+'</div>'+F.chain.map(([k,b,d,why])=>'<button class=lane data-person="'+k+'"'+tip((d?b+' to '+d+(P[k].dates.includes('after')?' or later':''):'Born '+b)+(why?'. '+why+'.':''))+' aria-label="'+esc(nice(k)+', '+b+' to '+(d||'now'))+'"><span>'+esc(nice(k).split(' ').filter((_,i,a)=>!i||i===a.length-1).join(' '))+'</span><em><u style="left:'+pc(b,c0,c1)+';width:'+pc((d||now)-b,0,c1-c0)+'"></u></em></button>').join('')+'</div>'+table(['Person','From','To','Overlap'],F.chain.map(([k,b,d,w])=>[nice(k),b,d||'living',w]))
 // Four generations of women alive at two births
 let w0=1840,w1=2040,at2=[[1955,'1']],women='<div class="lanes tall women"><div class=ruler>'+axis(w0,w1,40)+at2.map(([y,n])=>'<q style="left:'+pc(y,w0,w1)+'"><b>'+n+'</b></q>').join('')+'</div>'+F.women.map(([k,b,e,why])=>'<button class=lane data-person="'+k+'"'+tip((e?'About '+b+' to '+e:'Born '+b)+(why?'. '+why+'.':''))+' aria-label="'+esc(nice(k)+', '+b+' to '+(e||'now'))+'"><span>'+esc(nice(k).split(' ').filter((_,i,a)=>!i||i===a.length-1).join(' '))+'</span><em><u style="left:'+pc(b,w0,w1)+';width:'+pc((e||now)-b,0,w1-w0)+'"></u></em></button>').join('')+'</div><ol class=births><li><b>Karen is born, January 1955.</b> Her mother Beryl is 20, her grandmother Minnie is 57 and her great-grandmother Edith is 78.</li></ol>'+table(['Person','From, about','To','Age'],F.women.map(([k,b,e,w])=>[nice(k),b,e||'living',w]))
 // Ages at marriage: one dot per person
 let by={};Object.entries(F.wed).forEach(([k,a])=>(by[a]??=[]).push(k));let ages=[];for(let a=16;a<=38;a++)ages.push(a)
 let dots='<div class=dots>'+ages.map(a=>'<div>'+(by[a]||[]).map(k=>'<button data-person="'+k+'"'+tip(nice(k)+' married at about '+a)+' aria-label="'+esc(nice(k))+', about '+a+'"></button>').join('')+'<b>'+(a%2?'':a)+'</b></div>').join('')+'</div><p class=axisname>Age at first known marriage</p>'+table(['Person','Age, about'],Object.entries(F.wed).sort((a,b)=>a[1]-b[1]).map(([k,a])=>[nice(k),a]))
 // Work
 let most=Math.max(...F.jobs.map(j=>j[1].length)),jobs='<div class=bars>'+F.jobs.map(([n,ids])=>'<details><summary'+tip(ids.map(nice).join(', '))+'><span>'+n+'</span><em><u style="width:'+ids.length/most*88+'%"></u><b>'+ids.length+'</b></em></summary><div>'+ids.map(k=>'<button class=pill data-person="'+k+'">'+esc(nice(k))+'</button>').join('')+'</div></details>').join('')+'</div>'
 // Signatures
 let mark=F.sign.mark,signed=F.sign.signed,cell=(k,s)=>'<button class="'+(s?'signed':'cross')+'" data-person="'+k+'"'+tip(nice(k)+(s?' signed':' made a mark'))+' aria-label="'+esc(nice(k))+(s?' signed':' made a mark')+'">'+(s?'✎':'✕')+'</button>'
 let sign='<div class=marks>'+mark.map(k=>cell(k)).join('')+signed.map(k=>cell(k,1)).join('')+'</div><p class=legend><i class=cross>✕</i> Made a mark, '+mark.length+' &nbsp; <i class=signed>✎</i> Signed a name, '+signed.length+'</p>'+table(['Person','Wedding register'],[...mark.map(k=>[nice(k),'Mark']),...signed.map(k=>[nice(k),'Signature'])])
 // Surnames
 let names='<ol class=names>'+F.names.map(([y,n,w])=>'<li><time>'+y+'</time><strong>'+esc(n)+'</strong><small>'+w+'</small></li>').join('')+'</ol>'
 // Big families
 let big=F.broods[0][2],broods='<div class=bars>'+F.broods.map(([k,n,c])=>'<button data-person="'+k+'"'+tip('At least '+c+' children')+'><span>'+esc(n)+'</span><em><u style="width:'+c/big*86+'%"></u><b>'+c+'</b></em></button>').join('')+'</div>'
 // The double descent
 let box=(k,x,y)=>'<button data-person="'+k+'" style="left:'+x+'%;top:'+y+'px">'+esc(nice(k))+'</button>'
 let loop='<div class=loop><svg viewBox="0 0 100 330" preserveAspectRatio="none" aria-hidden=true><path d="M50 22V60M25 60H75M25 60V166M75 60V230M25 166V230M25 230V258H75V230M50 258V310"/></svg>'+box('120',50,0)+box('60',25,72)+box('125',75,72)+box('62',75,136)+box('30',25,200)+box('31',75,200)+box('15',50,274)+'</div>'
 // Lifespans
 let L=lifespans(),lo=1700,hi=2020,span='<div class="lanes spans"><div class=ruler><s style="left:'+pc(1837,lo,hi)+';width:'+pc(64,0,hi-lo)+'"></s>'+axis(lo,hi,40)+'</div>'+L.map(l=>'<button class="lane'+(unproved(l.k)?' faint':'')+'" data-person="'+l.k+'"'+tip(P[l.k].dates+(l.age>1?'. Lived '+(l.about?'about ':'')+l.age+' years':'. Died in infancy'))+' aria-label="'+esc(nice(l.k)+', '+P[l.k].dates)+'"><span>'+esc(nice(l.k).split(' ').filter((_,i,a)=>!i||i===a.length-1).join(' '))+'</span><em><u style="left:'+pc(l.b,lo,hi)+';width:'+pc(l.d-l.b,0,hi-lo)+'"></u></em></button>').join('')+'</div><p class=legend><i class=solid style="background:#d4985640"></i> Queen Victoria’s reign</p>'+table(['Person','Dates','Age'],L.map(l=>[nice(l.k),P[l.k].dates,(l.about?'about ':'')+l.age]))
 // Ideas from Tom's analysis, worked out afresh from the current tree
 let grown=L.filter(l=>l.age>=18),sorted=grown.map(l=>l.age).sort((a,b)=>a-b),half=sorted[sorted.length>>1],over=sorted.filter(a=>a>=80).length
 let heap=(cols,label)=>'<div class="dots heaps">'+cols.map(([n,xs])=>'<div>'+xs.map(([k,t])=>'<button class="'+(unproved(k)?'faintdot':'')+'" data-person="'+k+'"'+tip(t)+' aria-label="'+esc(t)+'"></button>').join('')+'<b>'+n+'</b></div>').join('')+'</div><p class=axisname>'+label+'</p>'
 let deaths=heap([20,30,40,50,60,70,80,90].map(a=>[a+'s',grown.filter(l=>l.age>=a&&l.age<a+10).map(l=>[l.k,nice(l.k)+', '+(l.about?'about ':'')+l.age])]),'Age at death')+table(['Person','Age'],[...grown].sort((a,b)=>a.age-b.age).map(l=>[nice(l.k),(l.about?'about ':'')+l.age]))
 let lived=Object.fromEntries(L.map(l=>[l.k,l])),alone=L.filter(l=>+l.k%2===0&&/^\d+$/.test(l.k)&&lived[+l.k+1]&&!unproved(l.k)&&!unproved(String(+l.k+1))).map(h=>{let w=lived[+h.k+1],g=w.d-h.d;return{k:g>0?w.k:h.k,o:g>0?h.k:w.k,g:Math.abs(g),wife:g>0}}).filter(x=>x.g).sort((a,b)=>b.g-a.g)
 let wives=alone.filter(x=>x.wife),men=alone.filter(x=>!x.wife),top=alone[0].g,left=xs=>'<div class=bars>'+xs.map(x=>'<button data-person="'+x.k+'"'+tip('About '+x.g+' years after '+nice(x.o)+' died')+'><span>'+esc(nice(x.k))+'</span><em><u style="width:'+x.g/top*86+'%"></u><b>'+x.g+'</b></em></button>').join('')+'</div>'
 let widows='<h4>Wives</h4>'+left(wives)+'<h4>Husbands</h4>'+left(men)+'<p class=caution>Years are approximate.</p>'
 let born=k=>{let t=P[k].dates.split(' – ')[0];return /^(b\. |c\. )?(\d{1,2} \w{3} )?\d{4}\??( ·.*)?$/.test(t)?+t.match(/\d{4}/)[0]:0},folk=Object.keys(P).filter(k=>/^\d+$/.test(k)&&+k>7&&P[k>>1]&&!unproved(k)&&!unproved(String(k>>1))&&born(k)&&born(String(k>>1))).map(k=>({k,c:String(k>>1),a:born(String(k>>1))-born(k)})).filter(x=>x.a>12)
 let dads=folk.filter(x=>x.k%2===0),mums=folk.filter(x=>x.k%2),mean=xs=>Math.round(xs.reduce((t,x)=>t+x.a,0)/xs.length),bands=xs=>[[20,'20–24'],[25,'25–29'],[30,'30–34'],[35,'35–39'],[40,'40–44'],[45,'45+']].map(([a,n])=>[n,xs.filter(x=>x.a>=a&&(a===45||x.a<a+5)).map(x=>[x.k,nice(x.k)+', about '+x.a+' when '+nice(x.c)+' was born'])])
 let parents='<h4>Fathers</h4>'+heap(bands(dads),'Age, about')+'<h4>Mothers</h4>'+heap(bands(mums),'Age, about')
 let steps=['Parents','Grandparents','Great-grandparents',...[2,3,4,5,6,7,8,9,10].map(n=>n+'× great')],known=steps.map((n,i)=>{let xs=people.filter(x=>/^\d+$/.test(x.id)&&Math.floor(Math.log2(+x.id))===i+1);return[n,xs.length,2**(i+1),xs.filter(x=>!unproved(x.id)).length]}).filter(r=>r[1])
 let found='<div class="bars found">'+known.map(([n,c,t,p])=>'<div'+tip(p+' found, '+(t-c).toLocaleString('en-GB')+' still to find')+'><span>'+n+'</span><em><i><u style="width:'+p/t*100+'%"></u><u class=maybe style="width:'+(c-p)/t*100+'%"></u></i><b>'+c+' of '+t.toLocaleString('en-GB')+'</b></em></div>').join('')+'</div>'
 let old=[...L].filter(l=>!unproved(l.k)).sort((a,b)=>b.age-a.age)[0]
 let kinds=['All',...new Set(F.stories.map(s=>s.kind))]
 let stories=F.stories.filter(s=>mood==='All'||s.kind===mood).map(s=>'<article class="glass tale1"><small>'+s.kind+'</small><h3>'+esc(s.title)+'</h3><p>'+cited(s.text)+'</p>'+(s.note?'<p class=caution>'+esc(s.note)+'</p>':'')+'<div>'+s.ids.map(k=>'<button class=pill data-person="'+k+'">'+esc(nice(k))+'</button>').join('')+'</div></article>').join('')
 view.innerHTML='<h2>Fun facts</h2><p class=lead>Facts and figures from the records. Tap anyone to see their sources.</p><div class=figs>'
 +fig('Five overlapping lives','Each of these people was alive at the same time as the next. Hannah’s age in the 1871 census puts her birth in about 1789.',chain,1)
 +fig('Four generations of women','Everyone the line touches was alive on the day Karen was born. Edith’s death in 1958 comes from the family chart.',women,1)
 +fig('What the records say they did','People counted by the jobs named in records. Someone with two jobs counts twice. Tap a bar for names.',jobs)
 +fig('Most were married by 23','Each dot is one person. Ages are worked out from birth and marriage dates, so some are a year out.',dots)
 +fig('Marks and signatures','How people signed the wedding register, where that was noted.',sign)
 +fig('One man, several surnames','How George William Creasy was entered in each record.',names)
 +fig('Beryl’s double ancestor','Henry Chapman, the Whitwell tailor, is on both sides of Minnie Chapman’s family.',loop)
 +fig('The biggest families','Children found so far for each couple. There may have been more.',broods)
 +fig('Half lived to '+half+' or older','Each dot is one of '+grown.length+' adults whose ages we can work out. '+over+' reached 80. Children who died young are mostly missing.',deaths)
 +fig('How much is still missing','Everyone has twice as many ancestors with each step back. People on the Leads page are not counted.',found)
 +fig('The ones left behind','How many years someone lived on after their husband or wife. '+wives.length+' wives and '+men.length+' husbands outlived the other.',widows)
 +fig('Children came at around '+mean([...dads,...mums]),'How old people were when the child in our direct line was born. Fathers averaged '+mean(dads)+' and mothers '+mean(mums)+'.',parents)
 +fig('Every life we can measure',L.length+' people whose birth and death years are both recorded or worked out from ages. '+esc(nice(old.k))+' lived longest, to about '+old.age+'.',span,1)
 +'</div><h2 id=stories>Stories</h2><div class="filters moods" role=group aria-label="Choose a kind of story">'+kinds.map(k=>'<button data-mood="'+k+'" aria-pressed="'+(k===mood)+'">'+k+'</button>').join('')+'</div><div class=stories>'+stories+'</div><div id=tip hidden></div>'
 let t=$('tip'),show=e=>{let n=e.target.closest?.('[data-tip]');if(!n){t.hidden=true;return}t.textContent=n.dataset.tip;t.hidden=false;let r=(n.querySelector('u')||n).getBoundingClientRect(),w=t.offsetWidth;t.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';t.style.top=(r.top-t.offsetHeight-8<4?r.bottom+8:r.top-t.offsetHeight-8)+'px'}
 view.querySelector('.figs').onpointerover=e=>e.pointerType==='mouse'&&show(e);view.querySelector('.figs').onpointerleave=()=>t.hidden=true
 view.querySelector('.figs').addEventListener('focusin',e=>e.target.matches(':focus-visible')&&show(e));view.querySelector('.figs').addEventListener('focusout',()=>t.hidden=true)
}

// Family map. Real streets from OpenStreetMap, with the Victorian Ordnance Survey laid over them. Journeys live in data.json.
let atlas=null,atlasTimer=0
function closeMap(){clearInterval(atlasTimer);atlasTimer=0;if(atlas){atlas.remove();atlas=null}}
function leaflet(){
 if(window.L)return Promise.resolve()
 return leaflet.p||(leaflet.p=new Promise((ok,no)=>{
  let c=document.createElement('link');c.rel='stylesheet';c.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';c.integrity='sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';c.crossOrigin='';document.head.append(c)
  let j=document.createElement('script');j.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';j.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';j.crossOrigin='';j.onload=()=>ok();j.onerror=()=>{leaflet.p=null;no(Error('Leaflet did not load'))};document.head.append(j)
 }))
}
// Every dated entry that names a place, from people's life stories and the timeline.
function sightings(){
 let yr=w=>w==='Today'?new Date().getFullYear():+(String(w).match(/1[5-9]\d\d|20\d\d/)||[])[0]
 return data.places.map(p=>{
  let hit=t=>p.match.some(m=>t.includes(m)),rows=[]
  data.events.forEach(e=>{if(hit(e[1]+', '))rows.push({y:yr(e[0]),when:e[0],what:e[2]+'. '+e[3],ids:[].concat(e[4]).join(' ').split(' ').filter(k=>P[k]),big:1})})
  people.forEach(x=>(x.life||[]).forEach(l=>{let y=yr(l.when),old=rows.find(r=>r.big&&r.y===y&&r.ids.includes(x.id));if(hit(l.what+', ')&&!old)rows.push({y,when:l.when,what:l.what,ids:[x.id]})}))
  rows=rows.filter(r=>r.y).sort((a,b)=>a.y-b.y)
  return {...p,rows,ids:[...new Set(rows.flatMap(r=>r.ids))]}
 }).filter(p=>p.rows.length)
}
const miles=(a,b)=>{let r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return 7917.6*Math.asin(Math.sqrt(h))}
function familyMap(){
 let all=sightings(),pins=all.filter(p=>p.lat),find=n=>pins.find(p=>p.name===n),J=data.journeys,now=new Date().getFullYear(),still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let nor=find('Norwich'),uk=pins.filter(p=>p.lon>-10&&p.lon<3),near=uk.filter(p=>miles(p,nor)<=25).length,start=Math.floor(Math.min(...pins.map(p=>p.rows[0].y))/10)*10
 view.innerHTML='<h2>Where they lived</h2><p class=sub>'+near+' of the '+uk.length+' British places in the tree are within 25 miles of Norwich. Pick a journey, press play, or fade in the Victorian map.</p>'+
 '<div class="filters routes" role=group aria-label="Choose a journey"><button data-route="" aria-pressed=true>Everywhere</button>'+J.map((j,i)=>'<button data-route="'+i+'" aria-pressed=false>'+esc(j.name)+'</button>').join('')+'</div>'+
 '<div class="glass mapcard"><div id=atlas role=region aria-label="Map of family places"></div><div class=mapbar><div class=years><button id=play class=playbtn aria-label="Play through the years">▶</button><label for=year>Up to <b id=yearOut>'+now+'</b></label><input id=year type=range min='+start+' max='+now+' value='+now+'></div><label class=fade>Today <input id=fade type=range min=0 max=100 value=0 aria-label="Fade in the map of about 1900"> About 1900</label><div class="jumps" role=group aria-label="Move the map">'+['Norfolk & Suffolk','London','England','World'].map((n,i)=>'<button data-jump='+i+'>'+esc(n)+'</button>').join('')+'</div></div><p id=mapnote role=status></p></div>'+
 '<div id=mapside></div><details class="glass allplaces"><summary>All '+all.length+' places</summary><div>'+all.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(p=>'<button class=pill data-town="'+esc(p.name)+'">'+esc(p.name)+' · '+p.ids.length+'</button>').join('')+'</div></details><p class=sub>Pins mark the village, town or district, never a house. The larger the pin, the more people are recorded there.</p>'
 let side=$('mapside'),note=$('mapnote'),year=$('year'),marks=new Map(),path=null,stops=[],route='',run=0
 const names=ids=>ids.map(k=>'<button class=pill data-person="'+k+'">'+esc(brief(P[k]))+'</button>').join('')
 const town=p=>{side.innerHTML='<section class="glass townbox"><button class=close data-shut aria-label="Close">×</button><h3>'+esc(p.name)+'</h3><p>'+p.ids.length+(p.ids.length===1?' person':' people')+' on record here'+(p.rows[0].y===p.rows.at(-1).y?', in '+p.rows[0].y:', from '+p.rows[0].y+' to '+p.rows.at(-1).y)+'.</p><ol class=stops>'+p.rows.map(r=>'<li><b>'+esc(r.when)+'</b><div>'+esc(r.what)+'<br>'+names(r.ids)+'</div></li>').join('')+'</ol></section>'}
 const size=n=>Math.round(10+5*Math.sqrt(n))
 function paint(){
  let y=+year.value,seen=0,last=null;$('yearOut').textContent=y
  pins.forEach(p=>{let rows=p.rows.filter(r=>r.y<=y),n=new Set(rows.flatMap(r=>r.ids)).size,m=marks.get(p),hot=y<now&&rows.some(r=>r.y>y-8);seen+=!!n
   rows.forEach(r=>{if(!last||r.y>last.y||(r.y===last.y&&r.big&&!last.big))last={...r,p}})
   if(!m)return
   let e=m.getElement();if(!e)return;e.hidden=!n||route!=='';e.style.setProperty('--s',size(n)+'px');e.classList.toggle('hot',hot)})
  if(route==='')note.innerHTML=y>=now?seen+' places on the map. Tap a pin for the people and records behind it.':last?'<b>'+esc(last.when)+' · '+esc(last.p.name)+'.</b> '+esc(last.big?last.what.split('. ')[0]+'.':brief(P[last.ids[0]])+': '+last.what):'No records yet.'
 }
 function clear(){run++;if(path)path.remove();path=null;stops.forEach(s=>s.remove());stops=[]}
 function follow(i){
  halt();clear();route=i;view.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.route===i))
  view.querySelector('.years').classList.toggle('dim',i!=='');year.disabled=$('play').disabled=i!=='';side.innerHTML='';paint()
  if(i===''){jump(0);return}
  let j=J[i],at=j.stops.map(s=>find(s[0])),dist=at.slice(1).reduce((t,p,n)=>t+miles(at[n],p),0)
  note.innerHTML='<b>'+esc(j.title)+'.</b> '+j.stops[0][1]+' to '+j.stops.at(-1)[1]+', about '+Math.round(dist)+' miles in straight lines.'+(j.note?' '+esc(j.note):'')
  side.innerHTML='<section class="glass townbox"><h3>'+esc(j.title)+'</h3><ol class="stops numbered">'+j.stops.map(([pl,y,k,t],n)=>'<li><b>'+y+'</b><div><strong>'+(n+1)+'. '+esc(pl)+'</strong><br>'+esc(t)+'<br>'+names([k])+'</div></li>').join('')+'</ol><p class=sub>Each stop is a dated record. The lines join them in order and don’t show the roads taken.</p></section>'
  if(!atlas)return
  let ll=at.map(p=>[p.lat,p.lon]);atlas.fitBounds(ll,{paddingTopLeft:[64,40],paddingBottomRight:[40,40],maxZoom:12,animate:false})
  path=L.polyline([],{color:'#944425',weight:4,opacity:.9,interactive:false}).addTo(atlas)
  let mine=run,pin=n=>{let m=L.marker(ll[n],{icon:L.divIcon({className:'stop',html:'<span>'+(n+1)+'</span>',iconSize:[30,30]}),title:j.stops[n][0]+', '+j.stops[n][1],alt:'Stop '+(n+1)+', '+j.stops[n][0],zIndexOffset:n*10}).addTo(atlas).bindTooltip(esc(j.stops[n][0])+', '+j.stops[n][1],{direction:'top',offset:[0,-14]}).on('click',()=>town(at[n]));stops.push(m)}
  if(still){path.setLatLngs(ll);ll.forEach((_,n)=>pin(n));return}
  pin(0);let leg=0,t0=performance.now()+500
  ;(function step(t){if(run!==mine||!atlas)return;let f=Math.max(0,(t-t0)/650);while(leg<ll.length-1&&f>=1){leg++;pin(leg);t0+=650;f--}
   if(leg>=ll.length-1){path.setLatLngs(ll);return}
   let a=ll[leg],b=ll[leg+1];path.setLatLngs([...ll.slice(0,leg+1),[a[0]+(b[0]-a[0])*Math.min(f,1),a[1]+(b[1]-a[1])*Math.min(f,1)]]);requestAnimationFrame(step)})(performance.now())
 }
 function jump(i){if(atlas)atlas.fitBounds([[[52.04,.88],[52.82,1.75]],[[51.34,-.24],[51.6,.12]],[[50.8,-2.3],[52.85,1.8]],[[30,-95],[58,8]]][i],{padding:[14,14],animate:false})}
 function halt(){clearInterval(atlasTimer);atlasTimer=0;let b=$('play');b.textContent='▶';b.setAttribute('aria-label','Play through the years')}
 year.oninput=()=>{halt();side.innerHTML='';paint()}
 $('play').onclick=()=>{if(atlasTimer){halt();return}
  side.innerHTML='';if(+year.value>=now)year.value=start;$('play').textContent='❚❚';$('play').setAttribute('aria-label','Pause');paint()
  atlasTimer=setInterval(()=>{if(!year.isConnected){clearInterval(atlasTimer);return}year.value=+year.value+2;paint();if(+year.value>=now)halt()},180)}
 view.querySelector('.routes').onclick=e=>{let b=e.target.closest('[data-route]');if(b)follow(b.dataset.route)}
 view.querySelector('.jumps').onclick=e=>{let b=e.target.closest('[data-jump]');if(b)jump(+b.dataset.jump)}
 side.onclick=e=>{if(e.target.closest('[data-shut]'))side.innerHTML=''}
 view.querySelector('.allplaces').onclick=e=>{let b=e.target.closest('[data-town]');if(!b)return;let p=all.find(p=>p.name===b.dataset.town);if(route!=='')follow('');halt();year.value=now;paint();town(p);if(p.lat&&atlas)atlas.setView([p.lat,p.lon],12,{animate:false});view.querySelector('.mapcard').scrollIntoView({behavior:still?'auto':'smooth'})}
 paint()
 leaflet().then(()=>{
  if(!$('atlas')||atlas)return
  atlas=L.map('atlas',{scrollWheelZoom:false,maxZoom:16,minZoom:2,zoomSnap:.5});atlas.attributionControl.setPrefix(false)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,className:'soft',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(atlas)
  let old=L.tileLayer('https://mapseries-tilesets.s3.amazonaws.com/1inch_2nd_ed/{z}/{x}/{y}.png',{minZoom:6,maxNativeZoom:15,maxZoom:16,opacity:0,bounds:[[49.8,-6.5],[55.9,1.9]],attribution:'Historic map courtesy of the <a href="https://maps.nls.uk/">National Library of Scotland</a>'})
  $('fade').oninput=e=>{let v=e.target.value/100;if(v&&!atlas.hasLayer(old))old.addTo(atlas);if(!v&&atlas.hasLayer(old))old.remove();old.setOpacity(v)}
  jump(0)
  pins.forEach(p=>marks.set(p,L.marker([p.lat,p.lon],{icon:L.divIcon({className:'spot',html:'<span></span>',iconSize:[32,32]}),alt:p.name+', '+p.ids.length+' people',zIndexOffset:-p.ids.length}).addTo(atlas).bindTooltip(esc(p.name),{direction:'top',offset:[0,-12]}).on('click',()=>{halt();town(p)})))
  atlas.on('focus click',()=>atlas.scrollWheelZoom.enable());atlas.on('mouseout',()=>atlas.scrollWheelZoom.disable())
  paint();if(route!=='')follow(route)
 }).catch(()=>{let a=$('atlas');if(a){a.classList.add('off');a.innerHTML='<p>The background map couldn’t load. The journeys and places below still work.</p>'}})
}

// The full-screen walk through the generations lives in meet.js and meet.css, fetched when first opened.
function meet(){
 return (meet.p||=new Promise((ok,no)=>{let c=document.createElement('link'),j=document.createElement('script');c.rel='stylesheet';c.href='meet.css?v=1';j.src='meet.js?v=2';c.onload=()=>document.body.append(j);j.onload=()=>ok(window.meetFamily({P,people,gens,places:data.places,events:data.events,moods:data.moods,sightings,side,esc,brief,openProfile}));c.onerror=j.onerror=()=>{meet.p=null;no(Error('The family walk did not load'))};document.head.append(c)})).then(open=>open()).catch(e=>alert(e.message+'. Please try again.'))
}

// Names that are not proven. They are not in the tree, and each group says why and what would settle it.
function leads(){
 let n=data.leads.reduce((t,g)=>t+g.people.length,0)
 view.innerHTML='<h2>Leads, not ancestors</h2><p>'+n+' names came up in the research but have not been proven to belong to this family. They are not in the tree. The records listed are real, but nothing shows that these people are ours.</p>'+data.leads.map(g=>'<section class="glass leadgroup"><h3>'+esc(g.title)+'</h3><p>'+esc(g.why)+'</p><p><b>What would settle it:</b> '+esc(g.proof)+'</p><details><summary>'+g.people.length+(g.people.length===1?' name':' names')+' and the records found</summary>'+g.people.map(p=>'<article><h4>'+esc(p.name)+' <small>'+esc(p.dates)+'</small></h4><p>'+esc('Would be the '+p.would.replace(/^./,c=>c.toLowerCase())+'.')+'</p><ul>'+p.life.map(l=>'<li>'+esc(l.when)+' · '+esc(l.what)+(l.src.length?' <small class=cite>'+l.src.map(source).join(' ')+'</small>':'')+'</li>').join('')+'</ul></article>').join('')+'</details></section>').join('')+'<h2>Already searched</h2><p>These searches led nowhere. They are listed so nobody has to repeat them.</p>'+[...new Set(data.searched.map(s=>s.kind))].map(t=>'<section class="glass leadgroup"><h3>'+esc(t)+'</h3>'+searches(data.searched.filter(s=>s.kind===t))+'</section>').join('')
}
function render(){
 closeMap()
 let term=q.value.toLowerCase().trim()
 setGhosts(possible&&!term&&(tab==='fan'||tab==='tree'))
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===(term?'people':tab)))
 if(!term&&tab==='fan')fan()
 else if(!term&&tab==='jobs')work()
 else if(!term&&tab==='tree')tree()
 else if(!term&&tab==='map')familyMap()
 else if(!term&&tab==='events')timeline()
 else if(!term&&tab==='fun')fun()
 else if(!term&&tab==='leads')leads()
 else if(!term&&tab==='records')view.innerHTML=meterTotals()+worthReading()+'<h2>Civil register</h2><p>'+reg+' <a target="_blank" rel="noopener" href="https://www.freebmd2.org.uk/">FreeBMD ↗</a></p>'+R.map((_,i)=>record(String(i+1))).join('')
 else{
 let groups=gens.map((g,i)=>{if(!i||(!term&&generation&&generation!==i))return ''
 let found=people.filter(x=>x.gen===i&&shown(x.id)&&(!term||(/^\d+[a-z]?$/.test(term)&&term.length<4?x.id.toLowerCase()===term:[x.name,x.dates,x.job||'',...(x.story||[]),...Object.values(x.vitals||{}),...x.facts].join(' ').toLowerCase().includes(term))))
 return found.length?'<div class="label flag">Generation 0'+i+'</div><h3>'+g+'</h3><div class=ruler>'+found.map(x=>card(x.id)).join('')+'</div>':''}).join('')
 let extra=Object.values(W).filter(w=>!term||w.name.toLowerCase().includes(term))
 if(extra.length&&(term||!generation))groups+='<details class=widerlist '+(term?'open':'')+'><summary>Wider family: aunts, uncles and cousins ('+extra.length+')</summary><div class=ruler>'+extra.map(w=>'<button class=card data-person="'+w.id+'"><small>'+esc(w.parent?'Cousin':'Aunt or uncle')+'</small><b>'+esc(w.name)+'</b><span>'+esc(w.rel)+'</span></button>').join('')+'</div></details>'
 view.innerHTML=(term?'<button class=pill id=clear>Clear search</button>':'<div class=quick>'+gens.map((g,i)=>'<button class=pill aria-pressed="'+(generation===i)+'" data-gen="'+i+'">'+(i?'G'+i:'All')+'</button>').join('')+'</div>')+certainty()+(groups||'<div class=no>'+(off.size?'No one to show. Some certainty levels are switched off above.':'No match. Try a surname or a different spelling.')+'</div>')
 }
 motion(view,[{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}])
}
function fly(){let v=panel.getBoundingClientRect(),o=origin?.getBoundingClientRect();return o?'translate('+(o.x+o.width/2-v.x-v.width/2)+'px,'+(o.y+o.height/2-v.y-v.height/2)+'px) scale(.35)':'scale(.8)'}
// Living relatives: name and relationship only.
function relative(w){
 let pill=k=>'<button class=pill data-person="'+k+'">'+esc((P[k]||W[k]).name)+'</button>',kids=Object.values(W).filter(c=>c.parent===w.id)
 return '<div class=panelhead><div class=row><small>Wider family</small><button class=close aria-label="Minimise profile" data-close>×</button></div><h2 id=who>'+esc(w.name)+'</h2><div>'+esc(w.rel)+'</div></div><div class=content>'+(w.partner?'<p>Partner: '+esc(w.partner)+'.</p>':'')+'<div class=links><small>'+(w.of?'Brother or sister of':'Parent')+'</small><br>'+pill(w.of||w.parent)+'</div>'+(kids.length?'<div class=links><small>Children</small><br>'+kids.map(c=>pill(c.id)).join('')+'</div>':'')+'<p class=sub>'+(w.late?'More can be added here when the family is ready to share it.':'Only names and relationships are shown for living relatives.')+'</p></div>'
}
function openProfile(k,button,back=false){
 if(!P[k]&&!W[k])return
 let first=!panel.open
 if(first){origin=button;profile=[]}else if(button?.dataset.card){profile=[]}
 if(!back)profile.push(k)
 let x=P[k],links=(x?.src||[]).filter(s=>S[s]).map(s=>{let [name,url]=S[s];return url?'<a class=source target="_blank" rel="noopener" href="'+url+'">'+name+' ↗</a>':'<span class=source>'+name+'</span>'}).join('')
 let nav='<div class=panelnav><button class=pill '+(profile.length>1?'id=previous>← Previous':'data-close>Minimise')+'</button>'+(x?'<button class=jump data-center="'+k+'">Centre in tree ↗</button>':'')+'</div>'
 if(!x)panel.innerHTML=relative(W[k])+nav
 else if(x.ghost)panel.innerHTML=ghostProfile(x)+nav
 else{
 let vit=Object.entries(x.vitals||{}).map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')
 let life=(x.life||[]).map(e=>'<li><time>'+esc(e.when)+'</time><div>'+esc(e.what)+(e.src?.length?'<small class=cite>'+e.src.map(source).join(' ')+'</small>':'')+'</div></li>').join('')
 let notes=x.facts.map(t=>el('p',esc(t))).join('')
 let evidence='<div class=links><small>Evidence</small><br>'+links+[...new Set([...x.src.filter(s=>!S[s]),...(x.life||[]).flatMap(e=>(e.src||[]).map(String))])].sort((a,b)=>a-b).map(record).join('')+'</div>'
 panel.innerHTML='<div class=panelhead><div class=row><small>G'+x.gen+' &nbsp; / &nbsp; '+x.status+' &nbsp; / &nbsp; '+x.id+'</small><button class=close aria-label="Minimise profile" data-close>×</button></div><h2 id=who>'+esc(x.name)+'</h2><div>'+esc(x.dates)+'</div></div><div class=content>'+(vit?'<dl class=vitals>'+vit+'</dl>':'')+(x.story?'<div class=tale>'+x.story.map(t=>el('p',cited(t))).join('')+'</div>':'')+(x.status==='Likely'?'<p class=sure>Likely: the records fit each other, but not every link between this person and today’s family has been proved.</p>':'')+related(x)+proof(x)+(x.leads?.length?'<div class=leadbox><h3>Not proven or not known</h3><ul>'+x.leads.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>':'')+searchedFor(x)+(life?'<h3>Life in records</h3><ol class=life>'+life+'</ol>':'')+(x.story?rels(x)+brood(x)+'<details class=notes><summary>Sources</summary>'+notes+evidence+'</details>':notes+rels(x)+evidence)+'</div>'+nav
 }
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
 if('meet' in a)return meet()
 if(a.cert)return toggle(a.cert)
 if('possible' in a){possible=!possible;render();view.querySelector('[data-possible]').focus({preventScroll:true});return}
 if(a.mood){mood=a.mood;let y=scrollY;fun();scrollTo(0,y);view.querySelector('[data-mood="'+mood+'"]').focus({preventScroll:true});return}
 if('close' in a)return minimise()
 if(b.id==='play'||['route','jump','town','shut'].some(k=>k in a))return // the map looks after its own buttons
 if(b.id==='previous'){profile.pop();return openProfile(profile.at(-1),null,true)}
 if(a.center){$('meet')?.close();if(panel.open)panel.close();focusId=a.center;tab='tree';q.value='';render();view.scrollIntoView({block:'nearest'});return}
 if(a.tab){if(a.tab==='fan'){zoom=1;shift=[0,0];branch=1;depth=possible?plan.top:TOP}if(a.tab==='tree')look=null;tab=a.tab;generation=0;q.value=''}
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
 if(tab!=='map'||q.value){tab='map';q.value='';render()}
 if(link.dataset.spot){
 let block=$('place'+link.dataset.spot)
 panel.innerHTML='<div class=panelhead><div class=row><small>Family places</small><button class=close data-close aria-label="Minimise">×</button></div></div>'+block.outerHTML.replace(/id="place[0-9]+"/,'').replace('<h2>','<h2 id=who>')
 origin=document.querySelector('nav [data-tab=map]')
 panel.showModal();panel.scrollTop=0;motion(panel,[{opacity:.3,transform:'translateY(20px)'},{opacity:1,transform:'none'}])
 }else view.scrollIntoView()
})
q.oninput=render
if(typeof panel.showModal==='function'){render();document.body.classList.add('ready');if(location.hash==='#meet')meet()}
})()
