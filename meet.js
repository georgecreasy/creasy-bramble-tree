// "Meet the family": a full-screen walk through the generations. Swipe up for parents, down for children, sideways along the lane.
// The figures are drawn and moved by code. Period, sex, recorded trade and age at death come from data.json; faces, hair and
// build are invented, and the page says so. app.js loads this file the first time it is opened.
window.meetFamily=({P,people,gens,places,sightings,side,esc,brief,openProfile})=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,top=Math.max(...people.map(x=>x.gen)),weak=x=>['Possible','Open'].includes(x.status)
const yearIn=t=>+(String(t||'').match(/1[5-9]\d\d|20\d\d/)||[])[0]||0,num=k=>parseInt(k)
const woman=x=>x.sex?x.sex==='f':/^\d+$/.test(x.id)&&num(x.id)%2===1 // ahnentafel: mothers are odd
const years=x=>{let v=x.vitals||{};return{b:yearIn(v.Born)||yearIn(v.Baptised),d:yearIn(v.Died)||yearIn(v.Buried),m:yearIn(v.Married)}}
const roll=(k,n)=>{let h=2166136261;for(let c of k+'/'+n)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;return(Math.imul(h,2246822519)>>>0)/2**32}

// Where each person stands: home, then marriage, then the place most of their dated records name, then birth or burial.
// A registration district covers many parishes, so a marriage known only by district waits behind the dated records.
function anchors(){
 let at=t=>{let f=places.filter(p=>p.match.some(m=>(t+', ').includes(m)));return f.find(p=>t.includes(p.name))||f[0]},dated={},out={}
 sightings().forEach(p=>p.rows.forEach(r=>r.ids.forEach(k=>(dated[k]??=[]).push({place:p.name,...r}))))
 people.forEach(x=>{
  let said=(names,wide)=>{for(let n of names){let t=x.vitals?.[n],p=t&&(wide||!/district/.test(t))&&at(t);if(p)return{place:p.name,why:n+': '+t}}}
  let often=()=>{let rows=dated[x.id]||[],n=r=>rows.filter(o=>o.place===r.place).length,r=[...rows].sort((a,b)=>n(b)-n(a)||b.y-a.y)[0];return r&&{place:r.place,why:r.when+': '+r.what}}
  let a=said(['Lives','Home','Married'])||often()||said(['Married','Born','Baptised','Buried','Died'],1);if(a)out[x.id]=a
 })
 return out
}
const spot=anchors(),lon=n=>places.find(p=>p.name===n)?.lon??99

// Trades a record names, with what the figure carries. Drawn at the right hand, about (84,128).
const S=(d,c='#5b4330',w=4,f='none')=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const trades=[
 ['bricks','brick','<rect x=72 y=126 width=30 height=11 fill="#b5553a"/><rect x=74 y=115 width=26 height=11 fill="#c4664a"/>'],
 ['tailor’s scissors','tailor',S('M84 128l12 20M94 126l-8 22','#8c959c',3)+'<circle cx=82 cy=125 r=4 fill=none stroke="#333" stroke-width=3 /><circle cx=95 cy=123 r=4 fill=none stroke="#333" stroke-width=3 />'],
 ['a kitbag','soldier',S('M84 128v8','#6b6a45',4)+'<rect x=73 y=135 width=22 height=40 rx=9 fill="#7d7a52"/>'],
 ['a saw','sawyer|woodman','<path d="M82 124h10v10H82z" fill="#6b4a30"/><path d="M90 126l46 6-1 8-45-4z" fill="#b9c0c4"/>'],
 ['a tankard','landlord|innkeeper|brewer','<path d="M79 114h16v20H79z" fill="#a9a08f"/><path d="M77 110h20v6H77z" fill="#fffaf0"/>'+S('M95 118h6v11h-6','#a9a08f',3)],
 ['a doctor’s bag','doctor','<path d="M70 136h32v20H70z" fill="#3a2a22"/>'+S('M79 136v-6h14v6','#3a2a22',3)],
 ['a letter','postmaster|shopkeeper','<path d="M76 120h24v16H76z" fill="#fffdf7" stroke="#6b5a48"/>'+S('M76 120l12 9 12-9','#6b5a48',1.5)],
 ['a basket','huckster','<path d="M68 142h36l-5 18H73z" fill="#b98d50"/>'+S('M72 142c2-20 26-20 28 0','#8f6a38',3)],
 ['a comb','hairdresser',S('M84 122v22M84 124h7M84 129h7M84 134h7M84 139h7','#3a2a22',2.5)],
 ['a broom','housekeeper|servant',S('M88 82L82 212')+'<path d="M74 208h16l5 24H70z" fill="#c9a45a"/>'],
 ['needle and cloth','needlewoman','<path d="M74 126c10-6 18 4 28-2l2 24c-10 5-20-3-31 1z" fill="#dcd0e6"/>'],
 ['a crate','warehouse','<path d="M66 118h38v28H66z" fill="#b98d58" stroke="#7a5a35" stroke-width=2 />'+S('M66 132h38','#7a5a35',2)],
 ['a coal shovel','fuelman',S('M90 90L82 180')+'<path d="M72 178h20l-2 24H75z" fill="#4c5358"/>'],
 ['a hay fork','farm|labourer|teamman|yeoman',S('M84 220V62')+S('M75 40v16q9 9 18 0V40M84 40v24','#7d858a',3)]]
const trade=x=>{let j=x.job.split(/[.;]/)[0].toLowerCase();return /^(unknown|possible|the family)/.test(j)?null:trades.find(t=>RegExp(t[1]).test(j))}
const eras=[0,1790,1840,1890,1925,1980]
const era=x=>{let{b,d,m}=years(x),y=b?b+30:m||yearIn(x.dates)||yearIn(x.life?.[0]?.when)||1800;if(d)y=Math.min(y,d);return eras.findLastIndex(e=>y>=e)}
const infant=x=>{let{b,d}=years(x);return b&&d&&d-b<3}

function figure(k){
 let x=P[k],e=era(x),f=woman(x),pick=(n,xs)=>xs[Math.floor(roll(k,n)*xs.length)],fill=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
 if(infant(x))return '<svg viewBox="0 0 120 240" aria-hidden=true><ellipse cx=60 cy=234 rx=40 ry=6 fill="#0003"/><g class=rock>'+fill('M20 176h80l-9 46H29z','#a9794a')+fill('M20 176c0-34 26-34 28-2z','#8f6238')+'<circle cx=47 cy=172 r=11 fill="#eccbac"/>'+S('M42 173q2 2 4 0M50 173q2 2 4 0','#4a352a',1.4)+fill('M36 180c10-10 50-10 64-4v14H36z','#f6f0df')+S('M22 226q38 14 76 0','#7a5230',6)+'</g></svg>'
 let skin=pick('skin',['#f0cdb0','#e9c19f','#e3b593']),hair=pick('hair',['#3a2a20','#5a3d28','#7a5433','#9a7040','#2c2320','#8a4a2a']),shoe=e<4?'#2e2420':'#39322e',t=trade(x)
 let coat=pick('coat',[['#5b4636','#6b3f35','#3f4b45'],['#33475c','#3f3a34','#4d3d52'],['#2f3a37','#3d3a42','#4a3c30'],['#56493b','#3f4a4c','#5f5442'],['#37506b','#4b4f55','#5b4a3a'],['#4f7a72','#8a4f45','#4a6288']][e])
 let gown=pick('gown',[['#8a5f4c','#5f6f64','#7a5870'],['#7f93a8','#a87f78','#8a9a78'],['#5a4260','#3f5560','#6b4038'],['#4a4f66','#6a4a42','#4f5f4a'],['#a85a4a','#4a7a88','#8a7a3f'],['#8a6aa0','#c07a5a','#4a8a88']][e])
 let field=t?.[1].startsWith('farm'),smock=!f&&field&&!/^(farmer|yeoman)/i.test(x.job)&&(e===1||e===2),linen='#f6f0df',long=f&&e<4
 let sleeve=f?gown:smock?'#e6dcc0':e===3?linen:coat,trouser=e===0?'#cbbd9c':e===5?'#3f5878':field?'#6f5f48':'#4a4640'
 const leg=(n,a)=>'<g class="leg leg'+n+'">'+(e===0&&!f?S('M'+a+' 134v44',trouser,15)+S('M'+a+' 178v44',linen,10):f&&e===4?S('M'+a+' 134v88',skin,9):S('M'+a+' 134v88',f?(e===5?'#3f5878':linen):trouser,f?11:14))+'<path d="M'+(a-8)+' 232c0-12 16-12 '+(n==='L'?'15':'17')+' 0z" fill="'+shoe+'"/></g>'
 const arm=(n,a,b,held='')=>'<g class="arm arm'+n+'">'+(e===4&&f?S('M'+a+' 78L'+(a+b*.45)+' 98',sleeve,12)+S('M'+(a+b*.45)+' 100L'+(a+b)+' 126',skin,8):S('M'+a+' 78L'+(a+b)+' 122',sleeve,smock?14:11))+held+'<circle cx='+(a+b)+' cy=128 r=6 fill="'+skin+'"/></g>'
 let trunk
 if(f)trunk=[
  '<g class=skirt>'+fill('M44 112h32l20 114H24z',gown)+fill('M50 114h20l9 96H41z',linen)+'</g>'+fill('M42 72q18-9 36 0l-3 44H45z',gown)+fill('M44 71l16 28 16-28q-16-7-32 0z',linen),
  '<g class=skirt>'+fill('M44 96h32l14 130H30z',gown)+'</g>'+fill('M42 72q18-9 36 0l-3 26H45z',gown)+S('M45 97h30',linen,4)+fill('M48 69q12 14 24 0l-4-4H52z',linen),
  '<g class=skirt>'+fill('M46 112h28q28 60 30 114H16q2-54 30-114z',gown)+'</g>'+fill('M42 72q18-9 36 0l-5 42H47z',gown)+fill('M40 70q20-10 40 0l4 24-24 16-24-16z',pick('shawl',['#a9634c','#7a7f5a','#4f6f80']))+'<circle cx=60 cy=86 r=3 fill="#d8a650"/>',
  '<g class=skirt>'+fill('M47 112h26l19 114H28z',gown)+'</g>'+fill('M42 72q18-9 36 0l-5 42H47z',linen)+fill('M53 60h14v10H53z',linen)+S('M47 113h26','#3a2a22',5),
  '<g class=skirt>'+fill('M46 112h28l14 70H32z',gown)+'</g>'+fill('M42 72q18-9 36 0l-5 42H47z',gown)+fill('M50 68l10 14 10-14z',skin)+S('M47 113h26',linen,4),
  fill('M42 72q18-9 36 0l-2 66H44z',gown)+fill('M50 68q10 11 20 0z',skin)][e]
 else trunk=smock?fill('M40 72q20-10 40 0l7 108H33z','#e6dcc0')+S('M52 76v26M57 76v26M63 76v26M68 76v26','#c3b48e',2)+fill('M50 67l10 11 10-11z',linen):[
  fill('M40 72q20-10 40 0l9 106H31z',coat)+fill('M51 70h18l3 72H48z','#b9a06a')+fill('M54 66h12l-2 20h-8z',linen),
  fill('M40 72q20-10 40 0l-2 60H42z',coat)+fill('M42 126h10l-6 50-8-4zM78 126H68l6 50 8-4z',coat)+fill('M50 69h20l-3 48H53z','#c9b98c')+fill('M50 64h20l-4 14H54z',linen),
  fill('M40 72q20-10 40 0l3 76H37z',coat)+fill('M51 69h18l-3 48H54z','#7a6a50')+fill('M53 66h14l-7 13z',linen),
  fill('M40 72q20-10 40 0l-2 66H42z',linen)+fill('M42 71h11l7 22 7-22h11l-1 66H43z',coat)+S('M60 72v14','#7a3426',4),
  fill('M40 72q20-10 40 0l2 74H38z',coat)+fill('M51 68h18l-9 34z',linen)+S('M60 73v24','#944425',5),
  fill('M40 72q20-10 40 0l-2 68H42z',coat)+S('M51 69q9 9 18 0','#ffffff90',3)][e]
 let face='<path d="M54 54h12v14H54z" fill="'+skin+'"/><ellipse cx=60 cy=42 rx=16 ry=18 fill="'+skin+'"/><g class=lids><circle cx=54 cy=41 r=2 fill="#2b211c"/><circle cx=66 cy=41 r=2 fill="#2b211c"/></g>'+S('M54 50q6 5 12 0','#8f4a3a',2)+'<circle cx=49 cy=47 r=3 fill="#d9806a55"/><circle cx=71 cy=47 r=3 fill="#d9806a55"/>'
 let whisk=!f&&(e===2?roll(k,'beard')<.75:e===3&&roll(k,'beard')<.5),back='',front
 if(f){
  back=e===5?fill('M40 78c-6-70 46-70 40 0z',hair):e===4?fill('M41 56c-6-48 44-48 38 0-8 5-30 5-38 0z',hair):e===1?fill('M36 50c-6-46 54-46 48 0l-8 12H44z',pick('straw',['#c9a866','#b99b7a','#8f9a8a'])):''
  front=[fill('M42 38c-6-30 42-30 36 0-10-6-26-6-36 0z',linen)+fill('M42 37h36v5H42z','#d5cab0'),fill('M44 38c2-17 30-17 32 0-10-6-22-6-32 0z',hair)+S('M45 56l15 12 15-12',gown,3),
   '<circle cx=60 cy=20 r=8 fill="'+hair+'"/>'+fill('M43 44c-4-32 38-32 34 0-2-10-9-15-17-18-8 3-15 8-17 18z',hair),'<ellipse cx=60 cy=20 rx=13 ry=7 fill="'+hair+'"/>'+fill('M41 42c-8-30 46-30 38 0-6-10-11-12-19-12s-13 2-19 12z',hair),
   fill('M43 42c-2-24 36-26 34 0-6-10-16-11-22-10-5 1-9 4-12 10z',hair),fill('M43 40c0-22 34-22 34 0-9-1-16-6-20-12-2 5-7 10-14 12z',hair)][e]
 }else{
  let hat=pick('hat',['#2f2824','#443a30','#5a4a38'])
  back=e===0?fill('M42 44c-4-24 40-24 36 0l-2 14H44z',roll(k,'wig')<.4?'#ddd8cc':hair):''
  front=(whisk?(e===2?fill('M44 44c0 30 32 30 32 0-3 8-29 8-32 0z',hair):fill('M51 48q9-5 18 0l-3 3H54z',hair)):'')+[
   fill('M30 30c10-3 12-18 30-18s20 15 30 18c-16-5-44-5-60 0z',hat),smock?fill('M45 28c0-20 30-20 30 0z','#b8965a')+fill('M32 27h56v5H32z','#a5834a'):fill('M43 40v-12h5v14zM77 40v-12h-5v14z',hair)+fill('M45 28l2-28h26l2 28z',hat)+fill('M36 26h48v5H36z',hat),
   smock?fill('M45 28c0-20 30-20 30 0z','#b8965a')+fill('M32 27h56v5H32z','#a5834a'):fill('M43 28c0-24 34-24 34 0z',hat)+fill('M36 27h48v4H36z',hat),fill('M43 40v-9h4v10zM77 40v-9h-4v10z',hair)+fill('M40 31c0-19 40-19 40 0l6 3c-14 2-32 0-46-3z',pick('cap',['#6a6250','#565a58','#7a6a50'])),
   fill('M43 38c-4-26 40-26 34 0-2-6-6-8-10-9-8 2-18 0-24 9z',hair),fill('M43 38c-6-28 42-30 34 0-3-7-8-8-17-8s-14 1-17 8z',hair)][e]
 }
 let size=(f?.93:1)*(.95+roll(k,'tall')*.08)
 return '<svg viewBox="0 0 120 240" aria-hidden=true class="'+(t?'work':'')+'"><ellipse cx=60 cy=233 rx=36 ry=6 fill="#0003"'+(weak(x)?' stroke="#944425" stroke-width=2.5 stroke-dasharray="6 5"':'')+'/><g transform="translate(60 234) scale('+size.toFixed(3)+') translate(-60 -234)"'+(weak(x)?' opacity=".72"':'')+'>'+(long?leg('L',53)+leg('R',67):leg('L',52)+leg('R',68))+'<g class=bodyup>'+arm('L',43,-7)+trunk+arm('R',77,7,t?.[2])+'<g class=head>'+back+face+front+'</g></g></g></svg>'
}

// Scenery, drawn 1600 by 900 with the ground from about y 600 down.
function scenery(g){
 let sky=[['#8cc8ea','#e6f3f2'],['#93cbe6','#f1f1df'],['#9cc7dc','#f5ead0'],['#a9c4cf','#f6e2c0'],['#b5c6c6','#f8dcb0'],['#a8cbd6','#faebc4'],['#9dcbe0','#f7eecb'],['#b7cbd2','#f8dfb8'],['#c6b9bf','#f8cfa2'],['#a99fb8','#f4b998'],['#7d83a8','#eaa98e'],['#4f5c86','#d99a88']][g-1],[land,back]=[['#86a878','#a9c2a0'],['#86ad74','#aac69c'],['#8aac70','#b0c498'],['#90a968','#b5c090'],['#a3a95f','#c0bd86'],['#a9ad5c','#c5c087'],['#c0a953','#cfc081'],['#a5a45a','#bdb884'],['#969a58','#aeac7c'],['#7f8c55','#9a9d78'],['#6d7d55','#868d74'],['#53684e','#6d7a6c']][g-1]
 const R=(x,y,w,h,c)=>'<rect x='+x+' y='+y+' width='+w+' height='+h+' fill="'+c+'"/>',F=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>',move=(x,y,s,h)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+h+'</g>'
 const tree=(x,y,s=1,c='#55784a')=>move(x,y,s,R(-6,-60,12,60,'#6a4e36')+'<circle cx=0 cy=-92 r=42 fill="'+c+'"/><circle cx=-28 cy=-70 r=28 fill="'+c+'"/><circle cx=28 cy=-70 r=29 fill="'+c+'"/>')
 const win=(x,y,c='#fbe7a6')=>R(x,y,16,18,c)
 const house=(x,y,s,wall,roof,thatch)=>move(x,y,s,R(0,-70,120,70,wall)+F(thatch?'M-14-66q74-84 148 0z':'M-10-70L20-116h80l30 46z',roof)+R(88,-128,14,34,'#8a4f3c')+win(18,-52)+win(86,-52)+R(50,-40,20,40,'#5a4030'))
 const church=(x,y,s)=>move(x,y,s,R(0,-70,130,70,'#b9b3a2')+F('M-6-70L20-108h92l24 38z','#7d7468')+F('M-44 0v-150q22-8 44 0V0z','#a8a290')+R(-48,-158,52,10,'#918b7a')+F('M-28-100q6-14 12 0v18h-12z','#4a4a44')+[24,60,96].map(v=>F('M'+v+'-24v-20q7-12 14 0v20z','#5a6a70')).join(''))
 const mill=(x,y,s)=>move(x,y,s,F('M-30 0l10-130h40L30 0z','#e8dfca')+F('M-22-130q22-34 44 0z','#4c4038')+'<g transform="translate(0 -132)"><g class=sails>'+[0,90,180,270].map(a=>'<g transform="rotate('+a+')">'+R(-2,-92,4,92,'#4c4038')+R(2,-90,15,66,'#f4ecd8')+'</g>').join('')+'</g></g>')
 const stack=(x,y,s)=>move(x,y,s,F('M-40 0q-8-46 40-76 48 30 40 76z','#d9b45c')+S('M-30-14h60M-28-34h56','#b98f3c',2)),sheep=(x,y)=>move(x,y,1,'<ellipse cx=0 cy=-12 rx=17 ry=11 fill="#f7f2e4"/><circle cx=17 cy=-16 r=6 fill="#3a332e"/>'+S('M-8-2v7M8-2v7','#3a332e',3))
 const spire=(x,y,s)=>move(x,y,s,R(-110,-60,220,60,'#cfc6ae')+F('M-116-60l14-24h204l14 24z','#8d8a7c')+R(-24,-140,48,140,'#d8cfb8')+F('M-24-140L0-300l24 160z','#c3baa2')+[-90,-60,40,70].map(v=>F('M'+v+'-14v-22q8-12 16 0v22z','#6a7a80')).join(''))
 const tower=(x,w,h,c)=>R(x,620-h,w,h,c)+Array.from({length:Math.floor(h/34)},(_,r)=>Array.from({length:Math.floor(w/24)},(_,n)=>(r*3+n*5+x)%4?R(x+8+n*24,634-h+r*34,10,16,'#ffffff80'):'').join('')).join('')
 const row=(x,n,wall,roof)=>Array.from({length:n},(_,i)=>house(x+i*118,628,1,wall,roof)).join('')
 const train='<g class=train><g transform="translate(0 566)">'+[0,1,2].map(i=>R(i*92,-34,84,30,'#7a3a30')+[8,32,56].map(v=>R(i*92+v,-28,16,12,'#fbe7a6')).join('')).join('')+R(280,-34,70,30,'#2f4a42')+R(280,-54,28,24,'#2f4a42')+R(334,-56,10,24,'#222')+[14,66,106,158,198,250,296,332].map(v=>'<circle cx='+v+' cy=0 r=8 fill="#2a2724"/>').join('')+'<circle class=puff cx=338 cy=-64 r=11 fill="#fff" style="transform-box:fill-box;transform-origin:center"/></g></g>'
 let set={1:[430,520,600,700,780,868,940,1040,1130].map((x,i)=>tower(x,[70,60,84,64,72,58,86,70,64][i],[210,300,240,390,270,340,200,290,180][i],['#7d99a8','#93aab3','#6f8c9d'][i%3])).join('')+tree(330,640)+tree(1260,640,1.2)+tree(760,650,.8),
  2:row(140,4,'#d8a98a','#8d5546')+tree(640,640,1.1)+row(720,3,'#e8dcc4','#7d6a5c')+tree(1130,644)+row(1180,3,'#d8a98a','#8d5546'),
  3:spire(800,622,1)+row(180,3,'#c98f74','#6d5148')+row(1040,4,'#c98f74','#6d5148')+tree(600,640)+tree(960,644,.8),
  4:R(0,566,1600,6,'#6f6455')+train+row(90,4,'#c08468','#5f4c46')+church(780,622,1.1)+tree(660,640)+tree(1010,640,1.1)+row(1100,3,'#d9c6a4','#7a5a48'),
  5:R(0,566,1600,6,'#6f6455')+train+church(770,620,1.2)+house(330,630,1.1,'#e8d2b0','#a5673f')+house(1090,632,1,'#d6b39a','#8c5a44')+tree(600,640,1.2)+tree(1000,644)+stack(1330,640,1)+stack(200,640,.9),
  6:mill(800,624,1.6)+house(480,632,1.1,'#ecdcc0','#b88f50',1)+house(980,634,1,'#dfb99a','#94604a')+tree(380,640,1.1)+tree(1200,640,1.2)+sheep(690,650)+sheep(920,656)+sheep(1300,654),
  7:stack(700,640,1.3)+stack(850,644,1.1)+stack(960,638,.8)+house(300,630,1.2,'#ecdcc0','#b88f50',1)+church(1180,618,.9)+tree(520,640)+tree(1080,640,1.1),
  8:house(660,632,1.7,'#efe2c6','#8c5a44')+R(890,520,6,112,'#5a4030')+R(866,520,54,36,'#8a3a2c')+church(1130,620,1)+house(320,632,1,'#e6d2ae','#b08a4c',1)+tree(530,640,1.2)+tree(1010,640),
  9:mill(860,624,1.3)+church(560,620,1.1)+house(1080,632,1.1,'#e6d2ae','#a88448',1)+tree(380,640,1.3,'#5c7446')+tree(740,644,.8,'#5c7446')+sheep(980,656),
  10:house(710,634,1.3,'#dcc8a6','#9c7c46',1)+tree(520,640,1.5,'#4f6842')+tree(980,640,1.6,'#4a623e')+tree(1130,644,1.1,'#56704a')+tree(330,640,1.3,'#4a623e')+sheep(900,656)+stack(1300,640,.9),
  11:church(740,622,1.2)+tree(560,640,1.7,'#42593c')+tree(1040,640,1.5,'#3d5338')+house(1180,634,1.1,'#cbb693','#8c6f40',1)+house(300,634,1.1,'#cbb693','#8c6f40',1),
  12:house(700,634,1.3,'#b9a689','#775f3a',1)+church(1020,622,1)+tree(520,642,1.8,'#334a36')+tree(930,642,1.2,'#304532')+tree(1280,642,1.6,'#334a36')+tree(260,642,1.5,'#304532')}[Math.min(g,12)]
 let cloud=(x,y,s)=>move(x,y,s,'<g class=cloud fill="#ffffffb8"><ellipse cx=0 cy=0 rx=70 ry=22 /><circle cx=-22 cy=-14 r=24 /><circle cx=18 cy=-20 r=30 /></g>'),stars=g>10?Array.from({length:40},(_,i)=>'<circle cx='+Math.round(roll('s'+g,i)*1600)+' cy='+Math.round(roll('t'+g,i)*300)+' r='+(1+roll('u',i)*1.6).toFixed(1)+' fill="#fffbe0"/>').join(''):''
 return '<svg class=far viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden=true><defs><linearGradient id="sky'+g+'" x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="'+sky[0]+'"/><stop offset=.7 stop-color="'+sky[1]+'"/></linearGradient></defs>'+R(0,0,1600,900,'url(#sky'+g+')')+stars+'<circle cx='+(560+g*36)+' cy='+(120+g*30)+' r=44 fill="'+(g>10?'#fff6d8':'#fff3b8')+'"/>'+cloud(420,190,1.2)+cloud(860,250,.9)+cloud(1180,160,1.3)+'<g class=birds>'+S('M0 200q9-10 18 0q9-10 18 0M50 216q7-8 14 0q7-8 14 0','#3d4a48',2.5)+'</g>'+F('M0 590Q260 500 560 572T1100 560T1600 540V900H0z',back)+set+F('M0 634Q400 606 820 632T1600 622V900H0z',land)+F('M0 742Q500 716 900 738T1600 728V830Q1100 812 700 832T0 820z',g<5?'#b9b3a4':'#cdb98c')+'</svg>'
}

// The full-screen stage
let D=document.createElement('dialog');D.id='meet';D.setAttribute('aria-label','Meet the family');document.body.append(D)
D.innerHTML='<div class=world></div><div class=hud><div class=title role=status><h2></h2><p></p></div><div><button class=round data-still aria-label="Pause the movement" aria-pressed=false>❚❚</button><button class=round data-leave aria-label="Close">×</button></div></div>'+
 '<div class=steps><button class=round data-go=1 aria-label="Up a generation, to their parents">↑</button>'+Array.from({length:top},(_,i)=>'<i data-dot='+(top-i)+'></i>').join('')+'<button class=round data-go=-1 aria-label="Down a generation, to their children">↓</button></div><p class=hint></p><div class=bio hidden></div>'
const $=s=>D.querySelector(s),world=$('.world'),bio=$('.bio')
let gen=1,scene=null,chosen='',busy=false,seen=0,queued=0
const eye=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('out',!e.isIntersecting)))
function build(g){
 let el=document.createElement('section'),groups=new Map();el.className='scene';el.dataset.gen=g
 people.filter(x=>x.gen===g).forEach(x=>{let n=spot[x.id]?.place||'';(groups.get(n)||groups.set(n,[]).get(n)).push(x)})
 let names=[...groups.keys()].sort((a,b)=>!a-!b||lon(a)-lon(b)) // west to east, the unplaced last
 el.innerHTML=scenery(g)+'<div class=walkway tabindex=-1><div class=walkers>'+names.map(n=>'<div class=spotgroup><div class=post><b>'+(esc(n)||'Place not known')+'</b><i></i></div>'+groups.get(n).map(x=>{let r=roll(x.id,'way'),t=infant(x)?null:trade(x);return '<button class=person data-who="'+x.id+'" style="--d:'+(-6*roll(x.id,'beat')).toFixed(2)+'s;--w:'+(roll(x.id,'late')*.5).toFixed(2)+'s;--from:'+(infant(x)?0:Math.round((r<.5?-1:1)*(110+r*130)))+'px" aria-label="'+esc(brief(x))+', '+esc(x.dates)+(weak(x)?', possible ancestor':'')+(t?', carrying '+t[0]:'')+'">'+figure(x.id)+'<span class=tag>'+esc(brief(x))+'<small>'+esc(x.dates)+(weak(x)?' · possible':'')+'</small></span></button>'}).join('')+'</div>').join('')+'</div></div>'
 let lane=el.querySelector('.walkway'),far=el.querySelector('.far'),slide=()=>{let room=lane.scrollWidth-lane.clientWidth,f=room>4?lane.scrollLeft/room:.5;far.style.transform='translateX('+-(far.getBoundingClientRect().width-lane.clientWidth)*f+'px)'}
 lane.onscroll=slide;world.append(el);el.querySelectorAll('.person').forEach(p=>eye.observe(p))
 let kin=chosen&&relative(chosen,g),at=kin&&el.querySelector('[data-who="'+kin+'"]');lane.scrollLeft=at?at.offsetLeft+at.offsetWidth/2-lane.clientWidth/2:(lane.scrollWidth-lane.clientWidth)/2
 slide();el.slide=slide;return el
}
// Follow the chosen person's line: up to the father, or the mother where he is not known, and down to the child.
function relative(k,g){let n=num(k),d=g-P[k].gen;if(!d)return k;if(d<0)return P[n>>-d]?String(n>>-d):'';while(d--){n=P[n*2]?n*2:n*2+1}return P[n]?String(n):''}
function drop(el){if(!el)return;el.querySelectorAll('.person').forEach(p=>eye.unobserve(p));el.remove()}
function label(){
 let xs=people.filter(x=>x.gen===gen),b=xs.map(x=>years(x).b).filter(Boolean),lo=Math.min(...b),hi=Math.max(...b)
 $('.title h2').textContent=gens[gen];$('.title p').textContent=xs.length+' people'+(b.length?' · born about '+(lo===hi?lo:lo+' to '+hi):'')
 D.querySelectorAll('[data-dot]').forEach(i=>i.classList.toggle('now',+i.dataset.dot===gen));$('[data-go="1"]').disabled=gen===top;$('[data-go="-1"]').disabled=gen===1
 $('.hint').textContent=seen<3?(gen<top?'Swipe up to meet their parents':'Swipe down to come back'):'Tap someone to meet them';$('.hint').hidden=!bio.hidden
}
function choose(k,quiet){
 chosen=k||'';D.querySelectorAll('.person').forEach(p=>p.classList.toggle('on',p.dataset.who===k));bio.hidden=!k||!!quiet;scene.classList.remove('lift');$('.hint').hidden=!bio.hidden;if(!k||quiet)return
 let x=P[k],n=num(k),up=P[n*2]||P[n*2+1],w=spot[k]?.why
 bio.innerHTML='<button class=shut data-shutbio aria-label="Close">×</button><h3>'+esc(brief(x))+'</h3><small>'+esc(x.dates)+(weak(x)?' · Possible ancestor, not proved':'')+'</small><p>'+esc(x.story?.[0]||w||x.facts[0]||'')+'</p><small class=made>'+(infant(x)?'Died in infancy, so shown as a cradle.':'Dressed for the period. The face is imagined.')+'</small><div class=acts><button data-life="'+k+'">Life story and evidence</button>'+(up?'<button data-go=1>↑ Their parents</button>':'')+(gen>1?'<button data-go=-1>↓ Their child</button>':'')+'</div>'
 // Raise the walkers so the card does not cover the person it describes.
 let feet=parseFloat(getComputedStyle(scene.querySelector('.walkers')).paddingBottom);scene.style.setProperty('--lift',Math.max(0,bio.offsetHeight+18-feet)+'px');scene.classList.add('lift')
}
function settle(el,to,then){
 let list=Array.isArray(el)?el:[[el,to]];if(calm){list.forEach(([e,y])=>e&&(e.style.transform='translateY('+y+'px)'));then();return}
 list.forEach(([e])=>e?.classList.add('glide'));world.offsetHeight;list.forEach(([e,y])=>e&&(e.style.transform='translateY('+y+'px)'));setTimeout(()=>{list.forEach(([e])=>e?.classList.remove('glide'));then()},560)
}
// d is 1 for older, -1 for newer. The next scene comes in from the side the finger is pulling towards.
function go(d,next,from=0){
 let g=gen+d;if(busy){queued=d;return}if(g<1||g>top)return
 busy=true;seen++;let H=world.clientHeight,old=scene;next||=build(g);next.style.transform='translateY('+(d*H+from)+'px)';next.classList.add('enter')
 let kin=chosen&&relative(chosen,g);gen=g;scene=next;bio.hidden=true;label()
 settle([[old,-d*H],[next,0]],0,()=>{drop(old);busy=false;if(scene!==next)return;next.style.transform='';choose(kin||'',true);if(queued){let q=queued;queued=0;go(q)}})
}
// Touch: the browser keeps sideways panning, vertical movement comes here. A mouse can drag both ways.
let hold=null,quiet=false
world.addEventListener('pointerdown',e=>{if(busy||e.button||hold)return;quiet=false;hold={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,axis:'',left:scene.querySelector('.walkway').scrollLeft,peek:null,d:0}})
world.addEventListener('pointermove',e=>{
 if(!hold||e.pointerId!==hold.id)return
 let dx=e.clientX-hold.x,dy=e.clientY-hold.y,H=world.clientHeight
 if(!hold.axis){if(Math.max(Math.abs(dx),Math.abs(dy))<9)return;hold.axis=Math.abs(dy)>Math.abs(dx)?'y':'x';quiet=true;try{world.setPointerCapture(e.pointerId)}catch{}}
 if(hold.axis==='x'){if(e.pointerType==='mouse')scene.querySelector('.walkway').scrollLeft=hold.left-dx;return}
 let d=dy<0?1:-1,open=gen+d>=1&&gen+d<=top
 if(d!==hold.d){drop(hold.peek);hold.peek=open?build(gen+d):null;hold.d=d}
 hold.dy=open?dy:dy*.25;scene.style.transform='translateY('+hold.dy+'px)';if(hold.peek)hold.peek.style.transform='translateY('+(d*H+dy)+'px)'
})
function release(e){
 if(!hold||e.pointerId!==hold.id)return
 let h=hold,H=world.clientHeight;hold=null;if(h.axis!=='y')return
 let fast=Math.abs(h.dy)/Math.max(1,e.timeStamp-h.t)>.45&&Math.abs(h.dy)>35
 if(e.type==='pointerup'&&h.peek&&(fast||Math.abs(h.dy)>H*.18)){go(h.d,h.peek,h.dy);return}
 busy=true;settle([[scene,0],[h.peek,h.d*H]],0,()=>{drop(h.peek);busy=false;if(scene)scene.style.transform=''})
}
world.addEventListener('pointerup',release);world.addEventListener('pointercancel',release)
let pull=0,rest=0,spent=false
D.addEventListener('wheel',e=>{
 if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)return;e.preventDefault()
 clearTimeout(rest);rest=setTimeout(()=>{pull=0;spent=false},160);if(spent||busy)return // one step per flick, however long the trackpad coasts
 pull+=e.deltaY;if(Math.abs(pull)>50){spent=true;go(pull>0?1:-1)}
},{passive:false})
// On the document, because focus is lost with the old scene when it is removed.
document.addEventListener('keydown',e=>{if(!D.open||document.querySelector('dialog[open]:not(#meet)'))return;let d={ArrowUp:1,PageUp:1,ArrowDown:-1,PageDown:-1}[e.key],s={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}if(s){e.preventDefault();scene.querySelector('.walkway').scrollBy({left:s*260,behavior:calm?'auto':'smooth'})}})
D.addEventListener('click',e=>{
 e.stopPropagation() // app.js redraws the page on any button it does not know
 let b=e.target.closest('button');if(quiet&&e.detail){quiet=false;if(e.target.closest('.world')||e.target===world)return}
 if(!b){if(e.target.closest('.world'))choose('');return}
 let a=b.dataset
 if(a.who)choose(a.who)
 else if(a.go)go(+a.go)
 else if(a.life)openProfile(a.life,b)
 else if('shutbio' in a)choose('')
 else if('leave' in a)D.close()
 else if('still' in a){let s=D.classList.toggle('still');b.textContent=s?'▶':'❚❚';b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?'Start the movement':'Pause the movement')}
})
addEventListener('resize',()=>scene?.slide())
D.addEventListener('close',()=>{drop(scene);scene=null;busy=false;queued=0;hold=null;document.body.classList.remove('meeting');if(location.hash==='#meet')history.replaceState(null,'',location.pathname+location.search)})
return()=>{if(D.open)return;D.showModal();document.body.classList.add('meeting');gen=1;chosen='';seen=0;bio.hidden=true;scene=build(1);scene.classList.add('enter');label();if(calm)$('[data-still]').hidden=true}
}
