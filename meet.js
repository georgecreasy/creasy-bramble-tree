// "Meet the family": a full-screen walk through the generations. Swipe up for parents, down for children, sideways along the lane.
// The figures are drawn and moved by code. Period, sex, recorded trade and age at death come from data.json; faces, hair and
// build are invented, and the page says so. app.js loads this file the first time it is opened.
window.meetFamily=({P,people,gens,places,events,moods,sightings,side,esc,brief,openProfile})=>{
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

// at: {age, sad}. In a timeline scene people are the age they were, and nobody smiles at a burial.
function figure(k,at={}){
 let x=P[k],e=era(x),f=woman(x),pick=(n,xs)=>xs[Math.floor(roll(k,n)*xs.length)],fill=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
 let kid=at.age>=3&&at.age<14
 if(at.age===undefined?infant(x):at.age<3)return '<svg viewBox="0 0 120 240" aria-hidden=true><ellipse cx=60 cy=234 rx=40 ry=6 fill="#0003"/><g class=rock>'+fill('M20 176h80l-9 46H29z','#a9794a')+fill('M20 176c0-34 26-34 28-2z','#8f6238')+'<circle cx=47 cy=172 r=11 fill="#eccbac"/>'+S('M42 173q2 2 4 0M50 173q2 2 4 0','#4a352a',1.4)+fill('M36 180c10-10 50-10 64-4v14H36z','#f6f0df')+S('M22 226q38 14 76 0','#7a5230',6)+'</g></svg>'
 let skin=pick('skin',['#f0cdb0','#e9c19f','#e3b593']),hair=pick('hair',['#3a2a20','#5a3d28','#7a5433','#9a7040','#2c2320','#8a4a2a']),shoe=e<4?'#2e2420':'#39322e',t=kid||at.idle?null:trade(x)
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
 let face='<path d="M54 54h12v14H54z" fill="'+skin+'"/><ellipse cx=60 cy=42 rx=16 ry=18 fill="'+skin+'"/><g class=lids><circle cx=54 cy=41 r=2 fill="#2b211c"/><circle cx=66 cy=41 r=2 fill="#2b211c"/></g>'+S(at.sad?'M55 52q5-2 10 0':'M54 50q6 5 12 0','#8f4a3a',2)+'<circle cx=49 cy=47 r=3 fill="#d9806a55"/><circle cx=71 cy=47 r=3 fill="#d9806a55"/>'
 let whisk=!f&&!kid&&(e===2?roll(k,'beard')<.75:e===3&&roll(k,'beard')<.5),back='',front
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
 if(kid&&!f)front=fill('M43 38c-4-26 40-26 34 0-6-7-28-7-34 0z',hair)
 if(x.photo){back='';face='<clipPath id="face'+k+'"><circle cx=60 cy=40 r=22 /></clipPath><image href="'+esc(x.photo.file).replaceAll('"','&quot;')+'" x=38 y=18 width=44 height=44 preserveAspectRatio="xMidYMin slice" clip-path="url(#face'+k+')"/><circle cx=60 cy=40 r=22 fill=none stroke="#fffdf7" stroke-width=2 />';front=''}
 let size=(f?.93:1)*(.95+roll(k,'tall')*.08)*(kid?.48+at.age*.03:1)
 return '<svg viewBox="0 0 120 240" aria-hidden=true class="'+(t?'work':'')+'"><ellipse cx=60 cy=233 rx=36 ry=6 fill="#0003"'+(weak(x)?' stroke="#944425" stroke-width=2.5 stroke-dasharray="6 5"':'')+'/><g transform="translate(60 234) scale('+size.toFixed(3)+') translate(-60 -234)"'+(weak(x)?' opacity=".72"':'')+'>'+(long?leg('L',53)+leg('R',67):leg('L',52)+leg('R',68))+'<g class=bodyup>'+arm('L',43,-7)+trunk+arm('R',77,7,t?.[2])+'<g class=head>'+back+face+front+'</g></g></g></svg>'
}

// Pieces of scenery. Buildings suggest the kind of place and are not portraits of real ones.
const R=(x,y,w,h,c)=>'<rect x='+x+' y='+y+' width='+w+' height='+h+' fill="'+c+'"/>',F=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>',move=(x,y,s,h)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+h+'</g>'
const tree=(x,y,s=1,c='#55784a')=>move(x,y,s,R(-6,-60,12,60,'#6a4e36')+'<circle cx=0 cy=-92 r=42 fill="'+c+'"/><circle cx=-28 cy=-70 r=28 fill="'+c+'"/><circle cx=28 cy=-70 r=29 fill="'+c+'"/>')
const win=(x,y)=>R(x,y,16,18,'#fbe7a6'),arch=(x,y,c='#5a6a70')=>F('M'+x+' '+y+'v-20q7-12 14 0v20z',c)
const house=(x,y,s,wall,roof,thatch)=>move(x,y,s,R(0,-70,120,70,wall)+F(thatch?'M-14-66q74-84 148 0z':'M-10-70L20-116h80l30 46z',roof)+R(88,-128,14,34,'#8a4f3c')+win(18,-52)+win(86,-52)+R(50,-40,20,40,'#5a4030'))
const church=(x,y,s)=>move(x,y,s,R(0,-70,130,70,'#b9b3a2')+F('M-6-70L20-108h92l24 38z','#7d7468')+F('M-44 0v-150q22-8 44 0V0z','#a8a290')+R(-48,-158,52,10,'#918b7a')+F('M-28-100q6-14 12 0v18h-12z','#4a4a44')+[24,60,96].map(v=>arch(v,-24)).join(''))
const mill=(x,y,s)=>move(x,y,s,F('M-34 0v-34h68V0z','#b06a50')+F('M-40-34L0-52l40 18z','#4c4038')+F('M-26-46v-84q26-30 52 0v84z','#f1ead8')+R(-5,-90,10,14,'#4c4038')+'<g transform="translate(0 -122)"><g class=sails>'+[0,90,180,270].map(a=>'<g transform="rotate('+a+')">'+R(-2,-88,4,88,'#4c4038')+R(2,-86,14,62,'#e4dcc6')+'</g>').join('')+'</g></g>')
const stack=(x,y,s)=>move(x,y,s,F('M-40 0q-8-46 40-76 48 30 40 76z','#d9b45c')+S('M-30-14h60M-28-34h56','#b98f3c',2)),sheep=(x,y)=>move(x,y,1,'<ellipse cx=0 cy=-12 rx=17 ry=11 fill="#f7f2e4"/><circle cx=17 cy=-16 r=6 fill="#3a332e"/>'+S('M-8-2v7M8-2v7','#3a332e',3))
const tower=(x,w,h,c)=>R(x,-h,w,h,c)+Array.from({length:Math.floor(h/26)},(_,r)=>Array.from({length:Math.floor(w/16)},(_,n)=>(r*3+n*5+x)%4?R(x+5+n*16,10-h+r*26,7,12,'#ffffff80'):'').join('')).join('')
const words=(x,y,t)=>R(x-t.length*4-6,y-12,t.length*8+12,17,'#8a3a2c')+'<text x='+x+' y='+(y+1)+' text-anchor=middle font-size=12 font-family=Georgia fill="#fff6e0">'+t+'</text>'
// One landmark stands behind each signpost. x runs 0 to 230 and the ground is y 0.
const kiln=()=>F('M40 0l14-110q26-16 52 0L120 0z','#b06448')+F('M66 0v-30q14-18 28 0V0z','#3a2a24')+'<circle class=puff cx=80 cy=-124 r=11 fill="#f4efe6" style="transform-box:fill-box;transform-origin:center"/>'+[0,1,2].map(i=>R(140,-14*(i+1),60-i*12,12,'#c4664a')).join('')
const terrace=(a,b)=>[0,74,148].map((x,i)=>R(x,-128,72,128,i%2?a:b)+R(x-1,-134,75,8,'#5f5048')+[-112,-76].map(y=>win(x+12,y)+win(x+44,y)).join('')+win(x+12,-38)+R(x+44,-40,18,40,'#33443f')).join('')
const landmarks={Norwich:()=>R(10,-62,210,62,'#cfc6ae')+F('M4-62l14-24h194l14 24z','#8d8a7c')+R(92,-140,46,140,'#d8cfb8')+F('M92-140L115-262l23 122z','#c3baa2')+[24,58,150,186].map(v=>arch(v,-14,'#6a7a80')).join(''),
 Framsden:()=>mill(80,0,1.25),Sutton:(g)=>g<8&&g>4?house(20,0,1.35,'#e8d2b0','#8c5a44')+words(102,-102,'POST OFFICE'):church(80,0,1),
 Gressenhall:()=>R(0,-84,226,84,'#a8604a')+F('M-6-84l16-24h206l16 24z','#5f5048')+R(98,-136,30,34,'#e8dfca')+F('M94-136q19-26 38 0z','#5f5048')+[10,42,74,138,170,202].map(x=>win(x,-70)+win(x,-34)).join('')+arch(106,0,'#3a2a24'),
 Hempnall:()=>house(20,0,1.35,'#efe2c6','#8c5a44')+words(102,-102,'KING’S HEAD'),Haveringland:()=>house(20,0,1.35,'#ecdcc0','#a5673f')+words(102,-102,'KING’S HEAD'),
 Claxton:kiln,Hardley:kiln,'Rockland St Mary':()=>church(80,0,1),Chicago:()=>[[0,34,170],[38,30,220],[72,40,280],[116,32,200],[152,36,250],[192,30,150]].map((t,i)=>tower(...t,['#7d99a8','#93aab3','#6f8c9d'][i%3])).join(''),
 Romsey:()=>R(0,-78,220,78,'#c6bea6')+F('M-6-78l12-22h208l12 22z','#8d8a7c')+R(86,-134,52,134,'#b9b098')+R(82,-142,60,10,'#a19980')+[16,48,150,184].map(v=>arch(v,-20)).join(''),
 Cheltenham:()=>terrace('#f4eddb','#efe5cf'),'Hebron, Connecticut':()=>R(30,-80,130,80,'#f6f3ea')+F('M22-80l73-44 73 44z','#6b5a4c')+R(80,-150,30,50,'#f6f3ea')+F('M76-150l19-44 19 44z','#6b5a4c')+[44,84,130].map(x=>win(x,-54)).join(''),'Cornwallis, Nova Scotia':()=>house(40,0,1.2,'#e9e4d6','#5f6a68')+tree(210,0,1,'#46664e')}
const londoners=['Hampstead','Kentish Town','Marylebone','Soho','Chelsea','Kensington','Kennington','Woolwich'],plain=['Swanton Morley','Winston','Reepham and Hackford','Booton','Whitwell','Salle','Saxlingham Nethergate','Wymondham','Surlingham','East Dereham','Claxton','Thurston','Rickmansworth','Chalfont St Giles','Farnborough','Newton Flotman','Thorpe St Andrew','Loddon','Ashby St Mary','Haddiscoe','West Acre','Yaxham','Costessey','Battle']
function landmark(n,g){
 let art=landmarks[n]?.(g)??(londoners.includes(n)?terrace('#b98a6c','#a87860'):plain.includes(n)?church(70,0,1.05):n?house(40,0,1.2,'#ecdcc0',g>5?'#b88f50':'#8c5a44',g>5):tree(90,0,1.3))
 return '<svg class=landmark viewBox="-20 -300 270 306" aria-hidden=true>'+art+'</svg>'
}
// The far view, 1600 by 900: sky, hills, trees and a lane. The light goes from noon to dusk as the years go back.
function scenery(g){
 let sky=[['#8cc8ea','#e6f3f2'],['#93cbe6','#f1f1df'],['#9cc7dc','#f5ead0'],['#a9c4cf','#f6e2c0'],['#b5c6c6','#f8dcb0'],['#a8cbd6','#faebc4'],['#9dcbe0','#f7eecb'],['#b7cbd2','#f8dfb8'],['#c6b9bf','#f8cfa2'],['#a99fb8','#f4b998'],['#7d83a8','#eaa98e'],['#4f5c86','#d99a88']][Math.min(g,12)-1],[land,back]=[['#86a878','#a9c2a0'],['#86ad74','#aac69c'],['#8aac70','#b0c498'],['#90a968','#b5c090'],['#a3a95f','#c0bd86'],['#a9ad5c','#c5c087'],['#c0a953','#cfc081'],['#a5a45a','#bdb884'],['#969a58','#aeac7c'],['#7f8c55','#9a9d78'],['#6d7d55','#868d74'],['#53684e','#6d7a6c']][Math.min(g,12)-1]
 let leaf=g>10?'#334a36':g>8?'#4f6842':'#5f8452',train='<g class=train><g transform="translate(0 566)">'+[0,1,2].map(i=>R(i*92,-34,84,30,'#7a3a30')+[8,32,56].map(v=>R(i*92+v,-28,16,12,'#fbe7a6')).join('')).join('')+R(280,-34,70,30,'#2f4a42')+R(280,-54,28,24,'#2f4a42')+R(334,-56,10,24,'#222')+[14,66,106,158,198,250,296,332].map(v=>'<circle cx='+v+' cy=0 r=8 fill="#2a2724"/>').join('')+'<circle class=puff cx=338 cy=-64 r=11 fill="#fff" style="transform-box:fill-box;transform-origin:center"/></g></g>'
 let set=(g===4||g===5?R(0,566,1600,6,'#6f6455')+train:'')+Array.from({length:9},(_,i)=>tree(60+i*180+roll('tree'+g,i)*110,600+roll('drop'+g,i)*26,.45+roll('size'+g,i)*.5,leaf)).join('')+(g>5&&g<11?stack(500,630,.6)+stack(570,632,.5)+sheep(860,640)+sheep(930,646)+sheep(1240,636):'')
 let cloud=(x,y,s)=>move(x,y,s,'<g class=cloud fill="#ffffffb8"><ellipse cx=0 cy=0 rx=70 ry=22 /><circle cx=-22 cy=-14 r=24 /><circle cx=18 cy=-20 r=30 /></g>'),stars=g>10?Array.from({length:40},(_,i)=>'<circle cx='+Math.round(roll('s'+g,i)*1600)+' cy='+Math.round(roll('t'+g,i)*300)+' r='+(1+roll('u',i)*1.6).toFixed(1)+' fill="#fffbe0"/>').join(''):''
 return '<svg class=far viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden=true><defs><linearGradient id="sky'+g+'" x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="'+sky[0]+'"/><stop offset=.7 stop-color="'+sky[1]+'"/></linearGradient></defs>'+R(0,0,1600,900,'url(#sky'+g+')')+stars+'<circle cx='+(560+g*36)+' cy='+(120+g*30)+' r=44 fill="'+(g>10?'#fff6d8':'#fff3b8')+'"/>'+cloud(420,190,1.2)+cloud(860,250,.9)+cloud(1180,160,1.3)+'<g class=birds>'+S('M0 200q9-10 18 0q9-10 18 0M50 216q7-8 14 0q7-8 14 0','#3d4a48',2.5)+'</g>'+F('M0 590Q260 500 560 572T1100 560T1600 540V900H0z',back)+set+F('M0 634Q400 606 820 632T1600 622V900H0z',land)+F('M0 742Q500 716 900 738T1600 728V830Q1100 812 700 832T0 820z',g<5?'#b9b3a4':'#cdb98c')+'</svg>'
}

// The full-screen stage
let D=document.createElement('dialog');D.id='meet';D.setAttribute('aria-label','Meet the family');document.body.append(D)
D.innerHTML='<div class=world></div><div class=hud><div class=title role=status><h2></h2><p></p><button data-moments></button></div><div><button class=round data-sound aria-label="Turn the sound on" aria-pressed=false>♪</button><button class=round data-still aria-label="Pause the movement" aria-pressed=false>❚❚</button><button class=round data-leave aria-label="Close">×</button></div></div>'+
 '<div class=steps><button class=round data-go=1 aria-label="Up a generation, to their parents">↑</button>'+Array.from({length:top},(_,i)=>'<i data-dot='+(top-i)+'></i>').join('')+'<button class=round data-go=-1 aria-label="Down a generation, to their children">↓</button></div><p class=hint></p><div class=bio hidden></div>'
const $=s=>D.querySelector(s),world=$('.world'),bio=$('.bio')
let gen=1,scene=null,chosen='',busy=false,seen=0,queued=0
const eye=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('out',!e.isIntersecting)))
// A generation, or with m (a timeline entry) just the people in that entry, at the age they were.
let now=-1
const moments=g=>events.filter(e=>e[4].split(' ').some(k=>P[k]?.gen===g))
const mood=e=>Object.keys(moods||{}).find(k=>moods[k].includes(e[2]))||''
function build(g,m){
 let el=document.createElement('section'),groups=new Map(),kind=m?mood(m):'',sad=['loss','ruin','fire','fight'].includes(kind),when=m?(kind==='loss'?+(m[0].match(/\d{4}/g)||[]).at(-1):yearIn(m[0])):0
 el.className='scene'+(m?' tableau '+kind:'');el.dataset.gen=g
 if(m)groups.set(places.find(p=>p.match.some(t=>(m[1]+', ').includes(t)))?.name||m[1],m[4].split(' ').filter(k=>P[k]).map(k=>P[k]))
 else people.filter(x=>x.gen===g).forEach(x=>{let n=spot[x.id]?.place||'';(groups.get(n)||groups.set(n,[]).get(n)).push(x)})
 let names=[...groups.keys()].sort((a,b)=>!a-!b||lon(a)-lon(b)) // west to east, the unplaced last
 let person=x=>{
  let r=roll(x.id,'way'),{b,d}=years(x),at=when?{sad,idle:!!kind,age:b?Math.max(0,when-b):undefined}:{},still=when?at.age<3:infant(x),t=still||kind||at.age<14?null:trade(x),gone=when&&d&&(d<when||(kind==='loss'&&d===when))
  return '<button class="person'+(gone?' gone':'')+'" data-who="'+x.id+'" style="--d:'+(-6*roll(x.id,'beat')).toFixed(2)+'s;--w:'+(roll(x.id,'late')*.5).toFixed(2)+'s;--from:'+(still||gone?0:Math.round((r<.5?-1:1)*(110+r*130)))+'px" aria-label="'+esc(brief(x))+', '+esc(x.dates)+(weak(x)?', possible ancestor':'')+(t?', carrying '+t[0]:'')+'">'+figure(x.id,at)+'<span class=tag>'+esc(brief(x))+'<small>'+(gone?'Remembered':when&&at.age!==undefined?(at.age<1?'New-born':'Aged about '+at.age):esc(x.dates))+(weak(x)?' · possible':'')+'</small></span></button>'}
 el.innerHTML=scenery(g)+'<div class=walkway tabindex=-1><div class=walkers>'+names.map(n=>'<div class=spotgroup>'+landmark(kind==='fire'?'a house':n,g)+'<div class=post><b>'+(esc(n)||'Place not known')+'</b><i></i></div>'+groups.get(n).map(person).join('')+'</div>').join('')+'</div></div>'+(kind?'<div class=weather aria-hidden=true>'+Array.from({length:kind==='fight'?7:kind==='loss'||kind==='ruin'?46:28},(_,i)=>'<i style="left:'+(kind==='fire'?24+roll('x'+i,kind)*34:roll('x'+i,kind)*100).toFixed(1)+'%;--t:'+(-roll('t'+i,kind)*9).toFixed(2)+'s;--v:'+(.7+roll('v'+i,kind)*.7).toFixed(2)+'"></i>').join('')+'</div>':'')
 let lane=el.querySelector('.walkway'),far=el.querySelector('.far'),slide=()=>{let room=lane.scrollWidth-lane.clientWidth,f=room>4?lane.scrollLeft/room:.5;far.style.transform='translateX('+-(far.getBoundingClientRect().width-lane.clientWidth)*f+'px)'}
 lane.onscroll=slide;world.append(el);el.querySelectorAll('.person').forEach(p=>eye.observe(p))
 let kin=!m&&chosen&&relative(chosen,g),at=kin&&el.querySelector('[data-who="'+kin+'"]'),to=at?at.parentElement.offsetLeft+at.offsetLeft+at.offsetWidth/2-lane.clientWidth/2:(lane.scrollWidth-lane.clientWidth)/2
 lane.scrollLeft=to;slide();el.slide=slide;return el
}
// Play the timeline entries that involve this generation, one scene at a time.
function play(i){
 let list=moments(gen),e=list[i];if(busy||!e)return
 drop(scene);now=i;scene=build(gen,e);scene.classList.add('enter');$('.hint').hidden=true
 bio.hidden=false;bio.innerHTML='<button class=shut data-shutbio aria-label="Back to everyone">×</button><small>'+esc(e[0])+' · '+esc(e[1])+'</small><h3>'+esc(e[2])+'</h3><p class=full>'+esc(e[3])+'</p><small class=made>An imagined scene. The words are from the timeline.</small><div class=acts><button data-play='+(i-1)+(i?'':' disabled')+' aria-label="Earlier moment">←</button><button data-play='+(i+1)+(i<list.length-1?'':' disabled')+' aria-label="Later moment">→</button><span>'+(i+1)+' of '+list.length+'</span><button data-back>Back to everyone</button></div>'
 lift();ambience(mood(e))
}
function leaveMoment(){if(now<0)return;now=-1;drop(scene);scene=build(gen);bio.hidden=true;label();choose(chosen,true);ambience()}

// Sound is made in the browser, off until asked for: wind and birds, with bells, rain or fire for a moment that calls for them.
let audio=null,hiss={},calls=0,loud=false
function toggleSound(b){
 loud=!loud;b.setAttribute('aria-pressed',loud);b.setAttribute('aria-label',loud?'Turn the sound off':'Turn the sound on')
 if(loud&&!audio){
  let A=window.AudioContext||window.webkitAudioContext;if(!A)return
  audio=new A();let buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),n=buf.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1
  for(let [name,type,f] of [['wind','lowpass',320],['rain','highpass',2600],['fire','bandpass',700]]){let s=audio.createBufferSource(),q=audio.createBiquadFilter(),g=audio.createGain();s.buffer=buf;s.loop=true;q.type=type;q.frequency.value=f;g.gain.value=0;s.connect(q).connect(g).connect(audio.destination);s.start();hiss[name]=g.gain}
 }
 ambience(now>=0?mood(moments(gen)[now]):'')
}
function note(f,t,long,vol,to){let o=audio.createOscillator(),g=audio.createGain(),s=audio.currentTime+t;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+long);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(vol,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+long);o.connect(g).connect(audio.destination);o.start(s);o.stop(s+long+.05)}
function hush(){clearInterval(calls);calls=0;audio?.suspend()}
function ambience(kind=''){
 clearInterval(calls);if(!audio)return;if(!loud){hush();return}
 audio.resume();let wet=kind==='loss'||kind==='ruin',set=(n,v)=>hiss[n].setTargetAtTime(v,audio.currentTime,.4);set('wind',.05);set('rain',wet?.03:0);set('fire',kind==='fire'?.09:0)
 if(kind==='wedding'||kind==='snow')for(let i=0;i<10;i++)[1,2.01,2.76].forEach((m,n)=>note([523,466,415,392,349][i%5]*m,i*.42,1.8,.05/(n+1)))
 if(!wet&&kind!=='fire')calls=setInterval(()=>{if(Math.random()<.55)for(let i=0,f=2300+Math.random()*1500;i<2+Math.random()*3;i++)note(f,i*.13,.09,.018,f*1.25)},1700)
}
document.addEventListener('visibilitychange',()=>{if(!audio)return;if(document.hidden)audio.suspend();else if(loud&&D.open)audio.resume()})
// Follow the chosen person's line: up to the father, or the mother where he is not known, and down to the child.
function relative(k,g){let n=num(k),d=g-P[k].gen;if(!d)return k;if(d<0)return P[n>>-d]?String(n>>-d):'';while(d--){n=P[n*2]?n*2:n*2+1}return P[n]?String(n):''}
function drop(el){if(!el)return;el.querySelectorAll('.person').forEach(p=>eye.unobserve(p));el.remove()}
function label(){
 let xs=people.filter(x=>x.gen===gen),b=xs.map(x=>years(x).b).filter(Boolean),lo=Math.min(...b),hi=Math.max(...b)
 $('.title h2').textContent=gens[gen];$('.title p').textContent=xs.length+' people'+(b.length?' · born about '+(lo===hi?lo:lo+' to '+hi):'')
 D.querySelectorAll('[data-dot]').forEach(i=>i.classList.toggle('now',+i.dataset.dot===gen));$('[data-go="1"]').disabled=gen===top;$('[data-go="-1"]').disabled=gen===1
 $('.hint').textContent=seen<3?(gen<top?'Swipe up to meet their parents':'Swipe down to come back'):'Tap someone to meet them';$('.hint').hidden=!bio.hidden
 let n=moments(gen).length;$('[data-moments]').hidden=!n;$('[data-moments]').textContent=n===1?'▷ 1 moment':'▷ '+n+' moments'
}
function choose(k,quiet){
 if(now>=0){if(k)openProfile(k,scene.querySelector('[data-who="'+k+'"]'));return}
 chosen=k||'';D.querySelectorAll('.person').forEach(p=>p.classList.toggle('on',p.dataset.who===k));bio.hidden=!k||!!quiet;scene.classList.remove('lift');$('.hint').hidden=!bio.hidden;if(!k||quiet)return
 let x=P[k],n=num(k),up=P[n*2]||P[n*2+1],w=spot[k]?.why
 bio.innerHTML='<button class=shut data-shutbio aria-label="Close">×</button><h3>'+esc(brief(x))+'</h3>'+(x.photo?'<figure><img src="'+esc(x.photo.file).replaceAll('"','&quot;')+'" alt="Photograph of '+esc(brief(x))+'"><figcaption>'+esc(x.photo.credit||'')+'</figcaption></figure>':'')+'<small>'+esc(x.dates)+(weak(x)?' · Possible ancestor, not proved':'')+'</small><p>'+esc((x.story?.[0]||w||'').replace(/ ?\[[\d, ]+\]/g,''))+'</p><small class=made>'+(infant(x)?'Died in infancy, so shown as a cradle.':x.photo?'The face is from a photograph. The clothes are imagined.':'Dressed for the period. The face is imagined.')+'</small><div class=acts><button data-life="'+k+'">Life story and evidence</button>'+(up?'<button data-go=1>↑ Their parents</button>':'')+(gen>1?'<button data-go=-1>↓ Their child</button>':'')+'</div>'
 lift()
}
// Raise the walkers so the card does not cover the person it describes.
function lift(){
 let feet=parseFloat(getComputedStyle(scene.querySelector('.walkers')).paddingBottom);scene.style.setProperty('--lift',Math.max(0,bio.offsetHeight+18-feet)+'px');scene.classList.add('lift')
}
function settle(el,to,then){
 let list=Array.isArray(el)?el:[[el,to]];if(calm){list.forEach(([e,y])=>e&&(e.style.transform='translateY('+y+'px)'));then();return}
 list.forEach(([e])=>e?.classList.add('glide'));world.offsetHeight;list.forEach(([e,y])=>e&&(e.style.transform='translateY('+y+'px)'));setTimeout(()=>{list.forEach(([e])=>e?.classList.remove('glide'));then()},560)
}
// d is 1 for older, -1 for newer. The next scene comes in from the side the finger is pulling towards.
function go(d,next,from=0){
 let g=gen+d;if(busy){queued=d;return}if(g<1||g>top)return
 now=-1;busy=true;seen++;let H=world.clientHeight,old=scene;next||=build(g);next.style.transform='translateY('+(d*H+from)+'px)';next.classList.add('enter')
 let kin=chosen&&relative(chosen,g);gen=g;scene=next;bio.hidden=true;label();ambience()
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
document.addEventListener('keydown',e=>{if(!D.open||document.querySelector('dialog[open]:not(#meet)'))return;let d={ArrowUp:1,PageUp:1,ArrowDown:-1,PageDown:-1}[e.key],s={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}if(s){e.preventDefault();if(now>=0){play(now+s);return}scene.querySelector('.walkway').scrollBy({left:s*260,behavior:calm?'auto':'smooth'})}})
D.addEventListener('click',e=>{
 e.stopPropagation() // app.js redraws the page on any button it does not know
 let b=e.target.closest('button');if(quiet&&e.detail){quiet=false;if(e.target.closest('.world')||e.target===world)return}
 if(!b){if(e.target.closest('.world'))choose('');return}
 let a=b.dataset
 if(a.who)choose(a.who)
 else if(a.go)go(+a.go)
 else if('moments' in a)play(0)
 else if(a.play)play(+a.play)
 else if('back' in a)leaveMoment()
 else if('sound' in a)toggleSound(b)
 else if(a.life)openProfile(a.life,b)
 else if('shutbio' in a)now>=0?leaveMoment():choose('')
 else if('leave' in a)D.close()
 else if('still' in a){let s=D.classList.toggle('still');b.textContent=s?'▶':'❚❚';b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?'Start the movement':'Pause the movement')}
})
addEventListener('resize',()=>scene?.slide())
D.addEventListener('close',()=>{drop(scene);scene=null;now=-1;hush();busy=false;queued=0;hold=null;document.body.classList.remove('meeting');if(location.hash==='#meet')history.replaceState(null,'',location.pathname+location.search)})
return()=>{if(D.open)return;D.showModal();document.body.classList.add('meeting');gen=1;chosen='';now=-1;seen=0;bio.hidden=true;scene=build(1);scene.classList.add('enter');label();ambience();if(calm)$('[data-still]').hidden=true}
}
