// Original vector character rig. Everything is drawn at a deterministic time for encoding.
const { createCanvas, Path2D }=require("@napi-rs/canvas");
const {sin,cos,PI}=Math;
const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>1-(1-clamp(t))**3;
const pop=t=>1-Math.cos(clamp(t)*PI*2.5)*Math.exp(-6*clamp(t));
const ink="#23385f";
const palettes={
  mtk:["#5bbffa","#def9ff","#257add","#00458c","#64bc58"],
  eng:["#8289f8","#ffebce","#7051c7","#47368d","#ff9461"],
  zh:["#feacb6","#fff1c8","#ce3861","#922845","#ba507d"],
};

function stage(subject){
 const canvas=createCanvas(800,480),g=canvas.getContext("2d");
 const [sky,haze,tint,base,leaf]=palettes[subject];
 const use=(fill,stroke,width=1)=>{if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}};
 function line(s,fill,stroke,width=1){
   const p=new Path2D(s);
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
 }
 function oval(x,y,w,h,c,b,s=1,r=0){
   g.beginPath();g.ellipse(x,y,w,h,r,0,2*PI);use(c,b,s)
 }
 function box(x,y,w,h,r,c,b,s=1){g.beginPath();g.roundRect(x,y,w,h,r);use(c,b,s)}
 function gradient(y,b,a,z){const grad=g.createLinearGradient(0,y,0,b);grad.addColorStop(0,a);grad.addColorStop(1,z);return grad}
 function radial(x,y,r,a,b){const grad=g.createRadialGradient(x,y,1,x,y,r);grad.addColorStop(0,a);grad.addColorStop(1,b);return grad}
 function star(x,y,r,angle,c){
   g.beginPath();
   for(let i=0;i<10;i++){let a=i*PI/5+angle-PI/2,d=i%2?r*.54:r;g.lineTo(x+cos(a)*d,y+sin(a)*d)}
   g.closePath();use(c);
 }
 function world(){
   g.lineJoin="round";g.lineCap="round";
   box(0,0,800,480,0,gradient(0,390,sky,haze));
   oval(90,103,65,65,"#fff5bc6b");oval(90,103,49,49,"#fff7cb");
   for(const [x,y] of [[50,140],[207,89],[723,50],[160,332]]){
     oval(x,y,61,12,"#ffffffd9");oval(x+7,y-7,26,20,"#fff");oval(x-24,y-3,21,13,"#fff");
   }
   if(subject==="mtk"){
     oval(350,493,550,163,"#86ceba");oval(35,504,350,145,"#a4d96d");
     oval(650,516,650,132,gradient(380,480,"#a2dc54","#59aa52"));
     line("M300 375Q38 425 208 480H359Q91 430 306 375","#ffe399");
   }else if(subject==="eng"){
     for(let i=-1;i<20;i++){
       const h=80+sin(i*5)*60;
       box(52*i,394-h,50,h+60,6,i%2?"#939fd0":"#bbc6f6");
       for(let j=0;j<4;j++)box(i*52+15,404-h+22*j,20,10,3,"#ffefd2");
     }
     for(let i=0;i<11;i++)oval(i*90,436+sin(i)*14,70,56,"#f2f8ff");
     oval(66,505,172,72,"#d3defa");
   }else{
     oval(390,460,520,116,"#82bbb5");oval(86,458,264,90,"#85c987");
     line("M0 435C150 390 610 419 800 388V480H0Z","#65bcbc");
     line("M-12 111Q-3 40 184 -8",null,"#83484b",15);
     for(let i=0;i<19;i++)oval(i*10,33+sin(i*8)*36-2.5*i,24,19,i%3?"#fa899e":"#ffced2");
     for(const [x,y] of [[33,72],[116,28]]){
       box(x-2,y-27,4,86,2,base);box(x-12,y+8,24,46,5,"#f6b039");
       oval(x,y+30,28,22,"#eb3452");oval(x,y+30,16,22,"#ff7254");box(x-2,y+50,4,17,2,"#f2ab30");
     }
   }
   for(let i=0;i<18;i++){
     const x=i*52-35,y=474+cos(i)*15;
     oval(x,y+12,48,28,leaf);
     for(let j=0;j<5;j++)oval(x+cos(j*2*PI/5)*9,y+sin(j*2*PI/5)*9,7,7,"#fff8e9");
     oval(x,y,6,6,"#ffc028")
   }
   box(237,57,542,381,38,"#2936733d");
   box(237,45,542,381,38,base);
   box(237,37,542,381,38,tint);
   box(247,47,522,361,30,gradient(50,388,"#fffef9","#fff5da"),"#fff",4);
   for(const x of [288,728]){
     box(x-12,17,24,54,10,base);box(x-10,14,20,51,10,gradient(14,62,"#fff6a6","#f7ad30"));
     oval(x-2,22,4,4,"white");
   }
   box(455,411,108,12,5,base);
   box(476,402,49,10,4,"white");box(533,402,21,10,4,"#ffd354");
 }
 function teacher(t,cut,p){
   const mood=cut===3||cut===5;
   const talk=clamp(p*16)*clamp((.95-p)*14);
   const lift=sin(3*t)*4;
   const point=sin(t*2)*.09+(cut===1||cut===2?-.27:.04);
   const wave=cut===0?sin(p*22)*.23*(1-p):0;
   const face="#482532",jacket="#20294f";
   g.save();g.translate(122+3*sin(t*1.9),219+lift-23*(1-ease(t*2)));
   // Back wings pivot independently from the shoulder, feet trail the body.
   for(const side of [-1,1]){
     for(let i=0;i<2;i++){
       g.save();g.translate(47*side,65);g.scale(side,1);
       g.rotate(-.55+i*.93+.17*sin(t*14+i));
       oval(36,0,43,21,"#ecfdffdf","#ffffff",3);
       line("M6 0Q39 -10 72 0M32 -4L49 12",null,"#a2dff3",2);g.restore()
     }
     g.save();g.translate(side*26,120);g.rotate(-.3*side+.15*sin(t*3+side));
     oval(0,14,13,26,jacket);oval(2*side,34,19,13,jacket);g.restore();
   }
   box(-75,35,58,78,23,"#ef5643","#ac3237",4);
   oval(-7,78,59,62,radial(-21,63,95,"#ffef68","#f19113"),"#c57921",3);
   g.save();g.beginPath();g.ellipse(-7,78,59,62,0,0,2*PI);g.clip();
   line("M-75 62 Q-25 89 56 65M-62 103 Q0 126 41 105",null,jacket,20);g.restore();
   // Waving and pointing arm with a separately articulated glove.
   g.save();g.translate(34,59);g.rotate(point+wave);
   line("M0 0Q30 18 59 -8",null,"#cc6b18",27);line("M0 0Q30 18 59 -8",null,"#ffbc13",22);
   g.translate(54,-5);g.rotate(-.35+wave);
   line("M-19 9L8 1",null,jacket,24);
   oval(13,0,18,16,jacket);
   for(let i=0;i<3;i++)oval(24-(i-1)**2*3,(i-1)*10,10+(i===1&&cut!==0?6:0),6,jacket,undefined,0,(i-1)*.5);
   oval(10,-14,6,12,jacket,undefined,1,-.5);
   g.restore();
   // Book with visible pages and the other hand tucked over its edge.
   g.save();g.translate(-37,86+sin(t*3.2)*2);g.rotate(-.2);
   box(-29,-30,58,72,7,"#203770");box(-26,-35,56,70,6,"#fff7c5");
   box(-26,-31,59,71,7,"#3067c7");box(-24,-30,9,68,4,"#16458c");star(7,2,14,.02,"#ffdc46");
   oval(-29,4,19,14,jacket);g.restore();
   g.save();g.rotate(-.05+.04*sin(t*2)+(mood?.07*sin(9*t):0));
   // Golden round face, blinks, gaze, eyebrows and smile.
   oval(-3,0,94,88,radial(-26,-33,129,"#fff284","#ffad0e"),"#e38a20",3);
   oval(-3,14,82,56,"#ffdc56");
   for(let side of [-1,1]){
     const x=side<0?-34:44,y=0;
     oval(side<0?-58:63,33,20,12,radial(side<0?-58:63,33,20,"#ff8172","#ffb446"));
     g.save();g.translate(x,y);
     const blink=Math.abs((t+.82)%3.13-1.55);
     g.scale(1,.06+.94*clamp(blink*6.8));
     oval(0,0,23,30,"#fffff9",face,2.5);
     const look=4+sin(t*1.5)*3;
     oval(look,0,17,24,gradient(-10,20,"#291a26","#99522f"));
     oval(look,-2,14,19,"#271d2a");oval(look-4,-12,6,7,"#fff");oval(look+6,-2,3,3,"#fff");
     g.restore();
     const brow=-38-3*sin(t*4+side);
     line(`M${x-14} ${brow} q14 -12 26 -1`,null,face,4.5);
   }
   const opening=6+talk*(17+7*sin(t*19)+4*sin(t*12));
   g.save();g.translate(7,40);g.scale(1,opening/28);
   line("M-21 -5Q0 5 21 -5C18 37 -16 39 -21 -5Z","#672037",face,3);
   oval(1,18,11,6,"#ff7b88");g.restore();
   // Mortarboard, antennae, and swinging gold tassel.
   box(-78,-103,143,52,18,gradient(-106,-49,"#171b3e","#384378"),jacket,4);
   line("M-112 -99L-12 -139L91 -108L-9 -76Z","#283459","#171c3d",4);
   for(let side of [-1,1]){
     line(`M${side*34} -50 q${side*8} -42 ${side*36} -34`,null,jacket,7);
     oval(side*70,-84,10,10,jacket);
   }
   g.save();g.translate(-89,-105);g.rotate(.15*sin(t*3));
   line("M0 0L-15 51",null,"#ffcf21",5);oval(-15,52,8,9,"#ffc32f");
   line("M-15 55L-31 84Q-18 90 -7 86Z","#ffb416","#f49c16",2);
   g.restore();g.restore();g.restore();
 }
 world();const bg=createCanvas(800,480);bg.getContext("2d").drawImage(canvas,0,0);
 function start(t,cut,p){
   g.drawImage(bg,0,0);teacher(t,cut,p);
   for(let i=0;i<6;i++)oval(445+i*25,75,7,7,i<cut?"#f8af18":i===cut?tint:"#d9e2ef");
   if(cut===3||cut===5) for(let i=0;i<6;i++){
     let a=t*2+i;
     star(i%2?741:276,120+((i*29+114*p)%246),9+sin(a)*4,a*.1,i%2?"#efaa16":"#fbc738");
   }
 }
 return {g,canvas,start,line,box,oval,star,ink,tint,base};
}
module.exports={stage,ease,pop,clamp};
