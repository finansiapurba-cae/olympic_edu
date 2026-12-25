// From the project root: node scripts/theory-films/render.cjs [unit-id ...]
// Optional FFMPEG path and JOBS concurrency. Requires @napi-rs/canvas and FFmpeg with libx264.
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {once}=require("node:events");
const {spawn}=require("node:child_process");
const {createCanvas,loadImage}=require("@napi-rs/canvas");
const {stage,ease,pop,clamp}=require("./stage.cjs");
const out=path.resolve(process.env.MOVIE_OUT||"public/theory");
const fps=12, W=800,H=480;
const han="bold 40px Microsoft JhengHei, Noto Sans TC", latin="42px Arial Rounded MT Bold, Segoe UI Symbol";
const chunks=(s,n)=>Array.from({length:Math.ceil(s.length/n)},(_,i)=>s.slice(i*n,(i+1)*n));

async function shoot(plan){
 const {subject,seconds,count}=plan;
 const {canvas,g,start,ink,base,tint,box,oval,star}=stage(subject);
 const font=(template,size)=>template.replace(/\d+px/,size+"px");
 g.textBaseline="middle";g.textAlign="center";
 function write(s,x,y,size,max,color=ink,template=latin){
   g.font=font(template,size);g.fillStyle=color;
   g.fillText(s,x,y,max);
 }
 function tiles(text,term,y,progress,chinese=false){
   const bits=chinese?text.split(""):text.split(" ");
   const hot=chinese?text.indexOf(term):bits.findIndex(w=>w.replace(/[,.?!]/g,"")===term);
   const length=chinese?term.length:1;
   const template=chinese?han:latin;
   let size=chinese?42:46;
   const gap=chinese?0:11;
   const rows=[];
   if(chinese){
     const width=bits.length>30?13:10;
     rows.push(...chunks(bits,width));
     size=width>10?33:41;
   }else{
     // Plan line breaks before moving the words, so even long lines stay still during assembly.
     for(;size>=26;size-=2){
       g.font=font(template,size);rows.length=0;
       let row=[],w=0;
       for(const word of bits){
         const d=g.measureText(word).width;
         if(w+d>450&&row.length){rows.push(row);row=[];w=0}
         row.push(word);w+=d+gap;
       }
       rows.push(row);
       if(rows.length<=2)break;
     }
   }
   g.font=font(template,size);
   let k=0;
   rows.forEach((row,r)=>{
     let widths=row.map(s=>g.measureText(s).width);
     let x=508-(widths.reduce((a,b)=>a+b,0)+gap*(row.length-1))/2;
     const cy=y+(r-(rows.length-1)/2)*(size+15);
     row.forEach((w,j)=>{
       const active=k>=hot&&k<hot+length;
       const fade=clamp((progress-k*.52/bits.length)*7);
       const y0=cy+(1-ease(fade))*26;
       const wid=widths[j];
       g.save();g.globalAlpha=fade;
       if(active)box(x-3,y0-size*.61,wid+6,size*1.34,10,"#ffe28a");
       write(w,x+wid/2,y0,size,wid+2,active?base:ink,template);
       g.restore();k++;x+=wid+gap;
     });
   });
 }
 const pictures=[];
 if(plan.cards) for(const {picture} of plan.cards){
   const pic=createCanvas(164,164),ctx=pic.getContext("2d");
   ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="123px Segoe UI Emoji";
   ctx.fillText(picture,82,84,158);pictures.push(pic);
 }
 const diagrams=subject==="mtk"?await Promise.all([plan.first,plan.last].map(d=>d.svg?loadImage(Buffer.from(d.svg)):null)):[];
 const stages=await Promise.all((plan.first?.build||[]).map(svg=>loadImage(Buffer.from(svg))));
 function icon(i,x,y,size,angle=0){
   g.save();g.translate(x,y);g.rotate(angle);g.drawImage(pictures[i],-size/2,-size/2,size,size);g.restore();
 }
 function words(cut,p,t){
   const zh=subject==="zh";
   if(cut===0){
     for(let i=0;i<3;i++){
       const q=pop((p-.04-i*.13)*2.4);
       const x=359+i*149;
       const y=218+Math.sin(t*3+i)*5;
       if(q<=0)continue;
       g.save();g.translate(x,y);g.scale(q,q);
       box(-69,-86,138,191,22,["#ffe2b7","#d4edff","#ffdde0"][i]);
       icon(i,0,-24,112,Math.sin(t*3+i)*.06);
       write(i===2?"?":plan.cards[i].term,0,57,32,127,base,zh?han:latin);g.restore()
     }
     return;
   }
   const i=cut<3?0:cut===3?1:2,card=plan.cards[i];
   const preview=cut===1;
   const quiz=cut===4;
   const fly=pop(p*2.8);
   const x=508+(1-ease(p*3))*(i===1?-169:140);
   const y=(preview?189:160)+Math.sin(t*3.5)*4;
   oval(x,y,69*fly,69*fly,quiz?"#ffe3b7":"#e0ebff");
   icon(i,x,y,(preview?156:132)*fly,.075*Math.sin(t*3));
   if(preview){
     g.save();g.translate(508,312);
     const scale=pop((p-.18)*2.4);g.scale(scale,scale);
     write(card.term,0,0,zh?70:65,440,base,zh?han:latin);g.restore();
     box(508-100*ease((p-.4)*5),359,200*ease((p-.4)*5),7,3,"#febd2d");
   }else{
     tiles(quiz?card.gap:card.sentence,quiz?(zh?"＿":"___"):card.term,305,p,zh);
     if(quiz)write("?",638,156+5*Math.sin(t*5),62,85,tint);
   }
 }
 function arithmetic(cut,p,t){
   const example=cut>=4?plan.last:plan.first;
   const {diagram,expression,result}=example;
   const show=cut===3||cut===5;
   const eq=/[≈→…]$/.test(expression)?"":" =";
   if(cut===0){
     const q=pop(.1+p*2);g.save();g.translate(508,180);g.scale(q,q);
     write(expression,0,0,64,443);g.restore();
     const r=pop((p-.15)*3);
     oval(508,306,57*r,57*r,"#ffce48");
     if(r>0)write("?",508,308+Math.sin(t*5)*3,70*r,90,base);
     return;
   }
   const img=stages.length && cut<3 ? stages[cut===1?0:Math.round(clamp(p*1.4)*(stages.length-1))] : diagrams[Number(cut>=4)];
   if(img){
     const sweep=ease(p*1.35);
     g.save();g.translate(508,195);
     const w=446,h=198;
     if(cut===1||cut===4){
       g.beginPath();g.rect(-w/2,-h/2,w*sweep,h);g.clip();
     }
     g.drawImage(img,-w/2,-h/2,w,h);
     g.restore();
     if(cut===2&&!stages.length){
       const vertical=["tiles","bars","fence","cube"].includes(diagram[0]);
       const steps=vertical?(diagram[0]==="bars"?diagram.length-1:diagram[0]==="cube"?diagram[3]:diagram[2]):diagram[0]==="honey"?Math.min(5,diagram[1]):4;
       const jump=Math.min(steps-1,Math.floor(p*steps));
       if(vertical){
         const rows=diagram[2]||1,cols=diagram[1];
         const height=diagram[0]==="cube"?174:diagram[0]==="bars"?steps*59:rows*Math.min(36,100/(rows+(diagram[3]?1:0)),230/cols)*1.8;
         const offset=195-height/2+(jump+.5)*height/steps;
         box(284,offset-height/steps*.5,447,height/steps,8,"#ffda543b","#ee990b",3);
       }else{
         const cx=508+(jump-(steps-1)/2)*Math.min(78,306/steps);
         star(cx,99+Math.sin(t*7)*4,13,.1,"#e89612");
       }
     }
   }else{
     const q=pop(.12+p*2.1);
     g.save();g.translate(508,193);g.scale(q,q);
     box(-217,-62,434,124,25,"#e2f2ff","#8fcbff",3);
     write(diagram,0,0,44,410,base);g.restore();
     if(cut===2)box(320,239,374*ease(p*1.5),6,3,"#ffb812");
   }
   if(show){
     const q=pop((p+.02)*2.9);
     g.save();g.translate(508,341);g.scale(q,q);
     box(-215,-36,430,72,22,"#d2f5dc");
     write(expression+eq+" "+result,0,1,48,399,"#12603d");g.restore();
   }else write(expression+eq+" ?",508,343,47,446);
 }
 const file=path.join(out,plan.id+".mp4");
 const ff=spawn(process.env.FFMPEG||"ffmpeg",["-hide_banner","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgba","-s",W+"x"+H,"-r",String(fps),"-i","pipe:0","-an","-threads","2","-c:v","libx264","-crf","28","-g",String(seconds*fps),"-keyint_min",String(seconds*fps),"-sc_threshold","0","-preset","fast","-pix_fmt","yuv420p","-movflags","+faststart",file],{windowsHide:true,stdio:["pipe","ignore","inherit"]});
 const finished=once(ff,"close");
 for(let f=0;f<seconds*count*fps;f++){
   const t=f/fps,cut=Math.floor(t/seconds),p=t/seconds-cut;
   start(t,cut,p);
   if(subject==="mtk")arithmetic(cut,p,t);else words(cut,p,t);
   if(process.env.STILLS && f%(fps*seconds)===fps*3)fs.writeFileSync(file+"."+cut+".jpg",canvas.toBuffer("image/jpeg",92));
   if(!ff.stdin.write(canvas.data())) await once(ff.stdin,"drain");
 }
 ff.stdin.end();
 if((await finished)[0]!==0)throw Error("Encoding failed for "+plan.id);
}

async function main(){
 const {createServer}=await import("vite");
 const {createElement}=require("react"),{renderToStaticMarkup}=require("react-dom/server");
 const vite=await createServer({server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true,include:[]},appType:"custom"});
 const load=s=>vite.ssrLoadModule("/src/"+s);
 const films=[];
 try{
   const {muatSoal}=await load("data/bank/index.ts");
   const {susunJalur}=await load("lib/jalur.ts");
   const {filmPlan,cutSeconds,cutCount}=await load("lib/theoryFilm.ts");
   const {default:Figure}=await load("components/TheoryDiagram.tsx");
   for(const sub of ["mtk","eng","zh"])for(let grade=1;grade<=6;grade++){
     for(const u of susunJalur(grade,await muatSoal(grade,sub))){
       const film=filmPlan(u,sub);
       if(film.cards?.some(c=>!c.picture||c.gap===c.sentence)) throw Error(JSON.stringify(film));
       if(sub==="mtk") for(const m of [film.first,film.last])if(Array.isArray(m.diagram)){
         const svg=data=>renderToStaticMarkup(createElement(Figure,{data})).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="496" height="220" font-family="Arial" ');
         m.svg=svg(m.diagram);
         const [kind,a,b]=m.diagram;
         if(m===film.first && kind==="honey" && b>0) m.build=Array.from({length:b+1},(_,n)=>svg([kind,a,n]));
         if(m===film.first && kind==="pie") m.build=Array.from({length:b+1},(_,n)=>svg([kind,a,n]));
         if(m===film.first && kind==="clock") m.build=Array.from({length:a+1},(_,n)=>svg([kind,n]));
       }
       films.push({...film,seconds:cutSeconds,count:cutCount});
     }
   }
 }finally{await vite.close()}
 const seen=new Map();
 for(const film of films){
   const key=JSON.stringify([film.first?.expression,film.first?.result,film.last?.expression,film.last?.result,film.cards?.map(c=>c.sentence)]);
   if(seen.has(key)) throw Error("Same examples "+film.id+" "+seen.get(key));
   seen.set(key,film.id);
 }
 if(process.env.LIST)return;
 const ids=process.argv.slice(2);
 if(ids.length===1 && ids[0]==="--missing"){
   ids.splice(0,1,...films.filter(f=>!fs.existsSync(path.join(out,f.id+".mp4"))).map(f=>f.id));
   if(!ids.length)return;
 }
 const queue=films.filter(f=>!ids.length||ids.includes(f.id));
 if(!queue.length||ids.length&&queue.length!==ids.length)throw Error("Check the requested unit IDs");
 fs.mkdirSync(out,{recursive:true});
 const total=queue.length;
 let done=0;
 const worker=async()=>{
   while(queue.length){
     const film=queue.shift();
     await shoot(film);
     if(++done%10===0||done===total)console.log(done+" / "+total+" videos");
   }
 };
 await Promise.all(Array.from({length:Math.min(Number(process.env.JOBS||3),os.availableParallelism())},worker));
}
main().catch(e=>{console.error(e);process.exitCode=1});
