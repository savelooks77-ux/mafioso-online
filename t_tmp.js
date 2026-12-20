const W=require('ws');const names=['A','B','C','D'];const bots=[];let code=null,last={};
function mk(n,i){return new Promise(res=>{const w=new W('ws://localhost:3114');const b={n,w,st:null,id:'bot'+n+'1234567'};
 w.on('open',()=>{w.send(JSON.stringify(i===0?{t:'create',name:n,pid:b.id,gender:'male'}:{t:'join',name:n,pid:b.id,code,gender:'male'}));});
 w.on('message',d=>{const m=JSON.parse(d);if(m.t==='state'){b.st=m;if(!code){code=m.code;}res(b)}});bots.push(b)})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const send=(b,o)=>b.w.send(JSON.stringify(o));
(async()=>{const a=await mk('A',0);for(let i=1;i<4;i++)await mk(names[i],i);await sleep(300);
 send(a,{t:'deal'});await sleep(300);const spy=bots.find(b=>b.st.you&&b.st.you.spy);console.log('spy',spy.n);
 bots.forEach(b=>send(b,{t:'ready'}));await sleep(300);console.log('reading',a.st.reading,'started',a.st.started);
 bots.forEach(b=>send(b,{t:'read'}));await sleep(300);console.log('after read: reading',a.st.reading,'started',a.st.started);
 send(a,{t:'skip'});send(a,{t:'startvote'});await sleep(200);console.log('skip ignored, phase',a.st.phase);
 bots.slice(0,3).forEach(b=>send(b,{t:'bell'}));await sleep(200);console.log('3/4 bells phase',a.st.phase);
 send(bots[3],{t:'bell'});await sleep(300);console.log('4/4 bells phase',a.st.phase);
 const inn=bots.filter(b=>b!==spy);const victim=inn[0];
 bots.forEach(b=>{if(b!==victim)send(b,{t:'vote',target:victim.id});else send(b,{t:'vote',target:spy.id===inn[1].id?inn[2].id:inn[1].id});});
 await sleep(400);console.log('phase',a.st.phase,'lastVote',JSON.stringify(a.st.lastVote),'dead',a.st.players.filter(p=>p.dead).map(p=>p.name));
 // dead can't ready/bell; others continue
 bots.forEach(b=>send(b,{t:'ready'}));await sleep(300);console.log('reading (dead excluded)',a.st.reading);
 bots.filter(b=>b!==victim).forEach(b=>send(b,{t:'read'}));await sleep(300);console.log('started',a.st.started);
 send(victim,{t:'chat',text:'انا ميت بس بتكلم'});await sleep(200);console.log('dead chat',JSON.stringify(a.st.chat.slice(-1)));
 process.exit()})();
