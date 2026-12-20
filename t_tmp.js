const W=require('ws');const bots=[];let code=null;
function mk(n,i){return new Promise(res=>{const w=new W('ws://localhost:3118');const b={n,w,st:null,id:'bot'+n+'1234567'};
 w.on('open',()=>w.send(JSON.stringify(i===0?{t:'create',name:n,pid:b.id,gender:'male'}:{t:'join',name:n,pid:b.id,code,gender:'male'})));
 w.on('message',d=>{const m=JSON.parse(d);if(m.t==='state'){b.st=m;if(!code)code=m.code;res(b)}});bots.push(b)})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const send=(b,o)=>b.w.send(JSON.stringify(o));
const lock=async()=>{for(const b of bots){const me=b.st.players.find(p=>p.id===b.id);if(me.voted&&!me.skip){send(b,{t:'skipvote'});await sleep(80)}}};
(async()=>{const a=await mk('A',0);for(const [i,n] of ['B','C','D'].entries())await mk(n,i+1);await sleep(300);
 send(a,{t:'deal'});await sleep(300);const spy=bots.find(b=>b.st.you.spy);
 bots.forEach(b=>send(b,{t:'ready'}));await sleep(200);bots.forEach(b=>send(b,{t:'read'}));await sleep(200);bots.forEach(b=>send(b,{t:'bell'}));await sleep(300);
 const X=bots.filter(b=>b!==spy)[0];const others=bots.filter(b=>b!==X);
 // round 1: 2 of 4 vote X, 4th votes for someone else -> no majority
 send(others[0],{t:'vote',target:X.id});send(others[1],{t:'vote',target:X.id});send(others[2],{t:'vote',target:others[0].id});send(X,{t:'vote',target:others[0].id});await sleep(300);
 await lock();await sleep(300);
 console.log('R1 no majority -> phase',a.st.phase,'reading',a.st.reading,'lastVote',JSON.stringify(a.st.lastVote),'clue idx',a.st.clueIndex,'dead',a.st.players.filter(p=>p.dead).length);
 bots.forEach(b=>send(b,{t:'read'}));await sleep(200);bots.forEach(b=>send(b,{t:'bell'}));await sleep(300);console.log('R2 vote phase:',a.st.phase);
 // round 2: 3 of 4 vote X (innocent) => majority -> X dead
 for(const b of others)send(b,{t:'vote',target:X.id});send(X,{t:'vote',target:others[0].id});await sleep(300);await lock();await sleep(300);
 console.log('R2 majority -> dead',a.st.players.filter(p=>p.dead).map(p=>p.name),'reading',a.st.reading,'clue idx',a.st.clueIndex,'lastVote',JSON.stringify(a.st.lastVote));
 process.exit()})();
