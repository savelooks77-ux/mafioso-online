const W=require('ws');const bots=[];let code=null;
function mk(n,i){return new Promise(res=>{const w=new W('ws://localhost:3119');const b={n,w,st:null,id:'bot'+n+'1234567'};
 w.on('open',()=>w.send(JSON.stringify(i===0?{t:'create',name:n,pid:b.id,gender:'male'}:{t:'join',name:n,pid:b.id,code,gender:'male'})));
 w.on('message',d=>{const m=JSON.parse(d);if(m.t==='state'){b.st=m;if(!code)code=m.code;res(b)}});bots.push(b)})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const send=(b,o)=>b.w.send(JSON.stringify(o));
(async()=>{const a=await mk('A',0);for(const [i,n] of ['B','C','D'].entries())await mk(n,i+1);await sleep(300);
 send(a,{t:'deal'});await sleep(300);const spy=bots.find(b=>b.st.you.spy);const civ=bots.find(b=>!b.st.you.spy);
 console.log('places count',a.st.places.length);console.log('title',a.st.caseTitle);console.log('clue',a.st.clue);console.log('question',a.st.question);
 console.log('spy sees:',JSON.stringify(spy.st.you));console.log('civ sees:',JSON.stringify(civ.st.you).slice(0,200));
 process.exit()})();
