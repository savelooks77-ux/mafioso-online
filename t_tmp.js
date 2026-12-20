const W=require('ws');const names=['A','B','C','D'];const bots=[];let code=null;
function mk(n,i){return new Promise(res=>{const w=new W('ws://localhost:3115');const b={n,w,st:null,id:'bot'+n+'1234567'};
 w.on('open',()=>w.send(JSON.stringify(i===0?{t:'create',name:n,pid:b.id,gender:'male'}:{t:'join',name:n,pid:b.id,code,gender:'male'})));
 w.on('message',d=>{const m=JSON.parse(d);if(m.t==='state'){b.st=m;if(!code)code=m.code;res(b)}});bots.push(b)})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const send=(b,o)=>b.w.send(JSON.stringify(o));
(async()=>{const a=await mk('A',0);for(let i=1;i<4;i++)await mk(names[i],i);await sleep(300);
 send(a,{t:'deal'});await sleep(300);console.log('clue:',a.st.clue);console.log('title:',a.st.caseTitle);
 bots.forEach(b=>send(b,{t:'ready'}));await sleep(200);bots.forEach(b=>send(b,{t:'read'}));await sleep(200);bots.forEach(b=>send(b,{t:'bell'}));await sleep(300);console.log('phase',a.st.phase);
 const spy=bots.find(b=>b.st.you.spy);const inn=bots.filter(b=>b!==spy);const t1=inn[0],t2=inn[1];
 send(a,{t:'skipvote'});await sleep(150);console.log('skip before vote ignored:',a.st.players.find(p=>p.name==='A').skip);
 const me=a;const tg=(x)=>bots.find(b=>b!==me&&b!==x);
 // everyone votes spy-or-other, A changes vote
 bots.forEach(b=>{const t=bots.find(x=>x!==b);send(b,{t:'vote',target:t.id})});await sleep(200);
 const first=a.st.myVote;const other=bots.find(x=>x!==a&&x.id!==first);send(a,{t:'vote',target:other.id});await sleep(200);console.log('vote changed:',first!==a.st.myVote);
 bots.forEach(b=>send(b,{t:'skipvote'}));await sleep(100);console.log('phase still vote? ',a.st.phase,'(A vote change reset?)');
 // A changes again -> resets skips
 send(a,{t:'vote',target:first});await sleep(150);console.log('skips reset after change:',a.st.players.filter(p=>p.skip).length);
 bots.forEach(b=>send(b,{t:'skipvote'}));await sleep(300);console.log('after all skip phase',a.st.phase,'lastVote',JSON.stringify(a.st.lastVote));
 process.exit()})();
