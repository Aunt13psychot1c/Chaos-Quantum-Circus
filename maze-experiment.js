const $=selector=>selector.startsWith('[')?document.querySelector(selector):document.getElementById(selector);
const COLORS={A:'#ff4cb7',B:'#44c8ff',F:'#b8ff51'};
const DIR={up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]};
let middleChoice='A',startChoice='A',stepRound=0,view='shared',showLanguage='plain',tallies=null;
const baseA=[
 {from:[4,2],to:[3,2],say:'moved up to the fork',status:'ok'},
 {from:[3,2],to:[3,1],say:'turned left into a clear passage',status:'ok'},
 {from:[3,1],to:[3,0],say:'turned left, hit a dead end',status:'fail'},
 {from:[3,0],to:[3,1],say:'backtracked to the last turn',status:'ok'},
 {from:[3,1],to:[2,1],say:'turned up into another passage',status:'ok'},
 {from:[2,1],to:[2,2],say:'turned right toward the middle',status:'ok'},
 {from:[2,2],to:[1,2],say:'turned up to the finish corridor',status:'ok'},
 {from:[1,2],to:[0,2],say:'reached the finish line',status:'ok',finish:true}
];
const baseB=[
 {from:[4,2],to:[3,2],say:'moved up to the fork',status:'ok'},
 {from:[3,2],to:[3,3],say:'turned right into a passage',status:'ok'},
 {from:[3,3],to:[2,3],say:'turned up',status:'ok'},
 {from:[2,3],to:[1,3],say:'kept going up',status:'ok'},
 {from:[1,3],to:[1,2],say:'turned left toward the middle',status:'ok'},
 {from:[1,2],to:[0,2],say:'reached the finish line',status:'ok',finish:true}
];
const branchA=[
 {from:[3,2],to:[3,1],say:'used A’s left passage',status:'ok'},
 {from:[3,1],to:[2,1],say:'turned up through A’s connector',status:'ok'},
 {from:[2,1],to:[2,2],say:'turned right to the middle',status:'ok'},
 {from:[2,2],to:[1,2],say:'turned up to meet the finish route',status:'ok'}
];
const branchB=[
 {from:[3,2],to:[3,3],say:'used B’s right passage',status:'ok'},
 {from:[3,3],to:[2,3],say:'turned up',status:'ok'},
 {from:[2,3],to:[1,3],say:'kept going up',status:'ok'},
 {from:[1,3],to:[1,2],say:'turned left to the middle',status:'ok'}
];
function entryStep(){return{from:[4,2],to:[3,2],say:'used Path '+startChoice+'’s opening piece to reach the fork',status:'ok'}}
function finishStep(){return{from:[1,2],to:[0,2],say:'used Path B’s last piece and reached the finish line',status:'ok',finish:true}}
function frankenSteps(){return[entryStep(),...(middleChoice==='A'?branchA:branchB),finishStep()]}
const paths={A:{key:'A',name:'PATH A · LEFT',color:COLORS.A,steps:baseA,progress:[],log:[],pos:[4,2]},B:{key:'B',name:'PATH B · RIGHT',color:COLORS.B,steps:baseB,progress:[],log:[],pos:[4,2]},F:{key:'F',name:'FRANKENSTEIN PATH',color:COLORS.F,steps:frankenSteps(),progress:[],log:[],pos:[4,2]}};
const allPaths=()=>[paths.A,paths.B,paths.F];
const coord=p=>[50+p[1]*100,50+p[0]*100];
const edgeKey=(a,b)=>{const p=a[0]+','+a[1],q=b[0]+','+b[1];return p<q?p+'|'+q:q+'|'+p};
const pointString=path=>path.map((p,i)=>{const [x,y]=coord(p);const shift=path.key==='A'?-7:path.key==='B'?7:0;return(x+shift)+','+y}).join(' ');
function basePoints(path){const pts=[path.steps[0].from,...path.steps.map(s=>s.to)];return pts.filter((p,i)=>!i||p[0]!==pts[i-1][0]||p[1]!==pts[i-1][1])}
function mazeEdges(){const edges=new Map();allPaths().forEach(path=>{[...path.steps].forEach(s=>edges.set(edgeKey(s.from,s.to),[s.from,s.to]))});return[...edges.values()]}
function svgMarkup(items,compact=false){const pathsToDraw=items.map(p=>({key:p.key,color:p.color,pts:basePoints(p),progress:p.progress,pos:p.pos}));let out='<svg viewBox="0 0 500 500" role="img" aria-label="Five by five maze with start, finish, and three compared routes" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="490" height="490" rx="18" fill="#0c1017" stroke="#343b47" stroke-width="3"/>';
 for(let i=0;i<=5;i++){const x=i*100,y=i*100;out+='<path d="M '+x+' 0 V 500 M 0 '+y+' H 500" stroke="#252d38" stroke-width="2"/>'}
 mazeEdges().forEach(([a,b])=>{const[x1,y1]=coord(a),[x2,y2]=coord(b);out+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#596372" stroke-width="12" stroke-linecap="round" opacity=".34"/>'});
 pathsToDraw.forEach(p=>{out+='<polyline points="'+p.pts.map((v,i)=>{const[x,y]=coord(v),shift=p.key==='A'?-7:p.key==='B'?7:0;return(x+shift)+','+y}).join(' ')+'" fill="none" stroke="'+p.color+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".62"/>'});
 pathsToDraw.forEach(p=>{const statusByEdge=new Map();p.progress.forEach(seg=>{const k=edgeKey(seg.from,seg.to),prev=statusByEdge.get(k);if(seg.status==='fail'||!prev)statusByEdge.set(k,seg.status)});statusByEdge.forEach((status,k)=>{const [a,b]=k.split('|').map(s=>s.split(',').map(Number));const[x1,y1]=coord(a),[x2,y2]=coord(b);const col=status==='fail'?'#ff5266':'#b8ff51';out+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+col+'" stroke-width="9" stroke-linecap="round" opacity=".95"/>'})});
 for(let r=0;r<5;r++)for(let c=0;c<5;c++){const[x,y]=coord([r,c]);out+='<circle cx="'+x+'" cy="'+y+'" r="6" fill="#788291"/>'}
 const[sx,sy]=coord([4,2]),[fx,fy]=coord([0,2]);out+='<circle cx="'+sx+'" cy="'+sy+'" r="19" fill="#14251a" stroke="#b8ff51" stroke-width="3"/><text x="'+sx+'" y="'+(sy+5)+'" text-anchor="middle" fill="#eaffd2" font-size="13" font-weight="700">S</text><rect x="'+(fx-18)+'" y="'+(fy-18)+'" width="36" height="36" rx="8" fill="#13242a" stroke="#52f5d0" stroke-width="3"/><text x="'+fx+'" y="'+(fy+5)+'" text-anchor="middle" fill="#dffff7" font-size="13" font-weight="700">F</text>';
 pathsToDraw.forEach(p=>{const[x,y]=coord(p.pos),shift=p.key==='A'?-12:p.key==='B'?12:0;out+='<circle cx="'+(x+shift)+'" cy="'+y+'" r="11" fill="'+p.color+'" stroke="#080a0d" stroke-width="3"/><text x="'+(x+shift)+'" y="'+(y+4)+'" text-anchor="middle" fill="#080a0d" font-size="10" font-weight="800">'+p.key+'</text>'});
 out+='<text x="250" y="26" text-anchor="middle" fill="#bec6d2" font-size="12" data-plain-word="true" data-real-name="Target state">'+(showLanguage==='plain'?'Finish line':'Target state')+'</text></svg>';return out}
function createLog(path){const host=document.createElement('div');host.className='maze-log';host.style.setProperty('--path-color',path.color);const heading=document.createElement('div');heading.className='maze-log-heading';heading.textContent=path.name;host.append(heading);const list=document.createElement('ol');list.className='maze-log-list';if(!path.log.length){const li=document.createElement('li');li.className='log-waiting';li.textContent='Ready when you are. Press Next step to begin.';list.append(li)}else path.log.forEach(entry=>{const li=document.createElement('li');li.className='log-'+entry.status;li.textContent='Step '+entry.n+': '+entry.say;list.append(li)});const status=document.createElement('div');status.className='path-status';const finished=path.progress.some(s=>s.finish);status.textContent=finished?'Reached the finish line':path.log.some(l=>l.status==='fail')?'Found a dead end, then kept exploring':'Exploring';host.append(list,status);return host}
function refreshPaths(){paths.F.steps=frankenSteps();const shared=$('sharedMazeSvg');shared.innerHTML=svgMarkup(allPaths());const logs=$('sharedLogs');logs.innerHTML='';allPaths().forEach(p=>logs.append(createLog(p)));const cards=$('stackedMazeCards');cards.innerHTML='';allPaths().forEach(p=>{const card=document.createElement('article');card.className='stacked-maze-card';const title=document.createElement('h3');title.style.color=p.color;title.textContent=p.name;const svg=document.createElement('div');svg.className='maze-svg compact-svg';svg.innerHTML=svgMarkup([p],true);card.append(title,svg,createLog(p));cards.append(card)});renderPieces();renderTallies()}
function renderPieces(){const frozen=stepRound>0;$('[data-franken-start="A"]').classList.toggle('active',startChoice==='A');$('[data-franken-start="B"]').classList.toggle('active',startChoice==='B');$('[data-franken-middle="A"]').classList.toggle('active',middleChoice==='A');$('[data-franken-middle="B"]').classList.toggle('active',middleChoice==='B');document.querySelectorAll('[data-franken-start],[data-franken-middle]').forEach(b=>b.disabled=frozen);$('frankenNote').textContent=frozen?'Pieces are locked for this walk so the log stays true to your chosen path. Reset the walk to try a different stitch.':'The opening is from Path '+startChoice+'. The '+middleChoice+' middle passage is stitched to Path B’s working finish piece.'}
function renderTallies(){const host=$('mazeTallies');host.innerHTML='';if(!tallies)return;const captions={A:'Path A · left',B:'Path B · right',F:'Frankenstein · stitched'};Object.keys(tallies).forEach(k=>{const box=document.createElement('div');box.className='tally-card';box.style.setProperty('--path-color',COLORS[k]);const label=document.createElement('b');label.textContent=captions[k];const count=document.createElement('strong');count.textContent=tallies[k]+' / 100';const note=document.createElement('span');note.textContent='reached the finish';const bar=document.createElement('div');bar.className='tally-track';const fill=document.createElement('i');fill.style.width=tallies[k]+'%';bar.append(fill);box.append(label,count,note,bar);host.append(box)})}
function nextStep(){let moved=false;allPaths().forEach(path=>{if(path.progress.length>=path.steps.length)return;const step=path.steps[path.progress.length],num=path.progress.length+1;path.progress.push(step);path.pos=step.to;path.log.push({n:num,say:step.say,status:step.status});moved=true});if(moved){stepRound++;refreshPaths()}const done=allPaths().every(p=>p.progress.length>=p.steps.length);$('nextMazeStep').disabled=done;if(done)$('nextMazeStep').textContent='ALL PATHS REACHED THE END';}
function resetWalk(){stepRound=0;tallies=null;allPaths().forEach(p=>{p.progress=[];p.log=[];p.pos=[4,2]});$('nextMazeStep').disabled=false;$('nextMazeStep').innerHTML='NEXT STEP <span>→</span>';refreshPaths()}
function runTrials(){const chances={A:.57,B:.74,F:middleChoice==='A'?.87:.78};tallies={};Object.keys(chances).forEach(k=>{let successes=0;for(let i=0;i<100;i++)if(Math.random()<chances[k])successes++;tallies[k]=successes});renderTallies()}
function setView(next){view=next;$('[data-maze-view="shared"]').classList.toggle('active',view==='shared');$('[data-maze-view="stacked"]').classList.toggle('active',view==='stacked');$('sharedMazeView').classList.toggle('hidden',view!=='shared');$('stackedMazeView').classList.toggle('hidden',view!=='stacked')}
export function setMazeLanguage(language){showLanguage=language;refreshPaths()}
export function initMaze(){document.querySelectorAll('[data-maze-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.mazeView)));document.querySelectorAll('[data-franken-start]').forEach(b=>b.addEventListener('click',()=>{if(stepRound)return;startChoice=b.dataset.frankenStart;resetWalk()}));document.querySelectorAll('[data-franken-middle]').forEach(b=>b.addEventListener('click',()=>{if(stepRound)return;middleChoice=b.dataset.frankenMiddle;tallies=null;resetWalk()}));$('nextMazeStep').addEventListener('click',nextStep);$('resetMazeWalk').addEventListener('click',resetWalk);$('run100').addEventListener('click',runTrials);refreshPaths()}
