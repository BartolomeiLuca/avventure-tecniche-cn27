/* Kit da stampare per i Capi Reparto.
   Il PDF si costruisce nel browser al momento del clic, dai testi che il catalogo ha in quell'istante:
   non esiste un file da rigenerare. Si usa con window.creaKit(D), dove D sono i dati del catalogo.
   Misure in millimetri dall'angolo in alto a sinistra; corpi in punti. */
(function(){
"use strict";
var K=72/25.4,PT=1/K; /* mm in punti, punti in mm */
var INK="#1b2427",GRI="#4c585b",LIN="#8b9799";
var COL={Erranti:"#8a4aac",Avamposto:"#d65a0f",Crocevia:"#007c89"};
var SCU={Erranti:"#552a6d",Avamposto:"#92390a",Crocevia:"#004c55"}; /* per i titoletti: si leggono anche in grigio */
/* esagono dell'area PEG, come sul sito: pieno, una luce in alto a sinistra */
var AREE={CA:["#283583","#4a59b0"],CO:["#3fa535","#6cc262"],CR:["#e9ae23","#edb937"],IC:["#cd1719","#e2494a"]};
var NOTTE="#14404a",ORO="#ffd23f";
var CTX=["Crocevia","Avamposto","Erranti"];
var base=(document.currentScript&&document.currentScript.src||"kit/kit.js").replace(/kit\.js.*$/,"");
var pronto=null;

function script(u){return new Promise(function(ok,no){var s=document.createElement("script");s.src=base+u;s.onload=ok;s.onerror=function(){no(new Error("Non riesco a caricare "+u))};document.head.appendChild(s)})}
function file(u,tipo){return fetch(base+u).then(function(r){if(!r.ok)throw new Error("Non riesco a caricare "+u);return r[tipo]()})}
function prepara(){
  if(!pronto){pronto=Promise.all([script("pdf-lib.min.js"),script("fontkit.umd.min.js"),script("qrcode.js"),file("segni.json","json"),
      file("montserrat-500.ttf","arrayBuffer"),file("montserrat-700.ttf","arrayBuffer"),file("montserrat-800.ttf","arrayBuffer")])
    .then(function(r){return {S:r[3],ttf:[r[4],r[5],r[6]]}});
    pronto.catch(function(){pronto=null})}
  return pronto}

function hex(h){return PDFLib.rgb(parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255)}
/* «DPI» e simili restano come sono */
function minuscola(t){return /^\S[A-ZÀ-Ý0-9]/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1)}
/* la parte iniziale di un testo, fino alla fine di una parola */
function corto(t,q){if(q>=1)return t;var n=Math.max(40,Math.floor(t.length*q));return t.length<=n?t:t.slice(0,n).replace(/\s+\S*$/,"").replace(/[\s.,;:]+$/,"")+"…"}
/* segni che il carattere non ha: si scrivono a parole, perché un «almeno» che sparisce cambia il requisito */
function segniAParole(t){
  function parola(p){return function(m,off){return (off?" ":"")+p+" "}}
  return t.replace(/[⩾≧]/g,"≥").replace(/[⩽≦]/g,"≤")
    .replace(/(^|[^\d.,])([-−]?\d+(?:[.,]\d+)*)\s*≤\s*([^≤≥<>\d]+?)\s*≤\s*([-−]?\d+(?:[.,]\d+)*)/g,"$1$3 da $2 a $4")
    .replace(/\s*≥\s*/g,parola("almeno")).replace(/\s*≤\s*/g,parola("al massimo")).replace(/\s*≈\s*/g,parola("circa")).replace(/\s*≠\s*/g,parola("diverso da"))
    /* fra due numeri e un "per": 10 x 10 metri */
    .replace(/(\d)\s*[\u2716\u2715]\ufe0f?\s*(?=\d)/g,"$1\u00d7")
    /* un divieto disegnato, se sparisce, diventa il suo contrario; in fondo vale per cio che lo precede */
    .replace(/([^\s,;:.])\s*(?:🚫|⛔|🛑|❌|🚷|🚳|🚭|📵|❎|✖|✗|✘)\ufe0f?(?=\s*(?:$|[,;.\n)]))/gu,"$1: NO")
    .replace(/\s*(?:🚫|⛔|🛑|❌|🚷|🚳|🚭|📵|❎|✖|✗|✘)\ufe0f?\s*/gu,parola("NO:"))
    .replace(/(\d)?([⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g,function(m,n,f){return (n?n+" ":"")+f.normalize("NFKD").replace("⁄","/")})
    .replace(/∞/g,"infinito").replace(/√/g,"radice di ").replace(/[−‐‑]/g,"-").replace(/[→⇒]/g,"»")}
function senzaPunto(t){return t.replace(/[.\s]+$/,"")}
/* rettangolo con raggi: alto-sinistra, alto-destra, basso-destra, basso-sinistra */
function rett(x,y,w,h,r){
  if(!Array.isArray(r))r=[r,r,r,r];
  return "M"+(x+r[0])+" "+y+"L"+(x+w-r[1])+" "+y+"A"+r[1]+" "+r[1]+" 0 0 1 "+(x+w)+" "+(y+r[1])+"L"+(x+w)+" "+(y+h-r[2])+"A"+r[2]+" "+r[2]+" 0 0 1 "+(x+w-r[2])+" "+(y+h)
    +"L"+(x+r[3])+" "+(y+h)+"A"+r[3]+" "+r[3]+" 0 0 1 "+x+" "+(y+h-r[3])+"L"+x+" "+(y+r[0])+"A"+r[0]+" "+r[0]+" 0 0 1 "+(x+r[0])+" "+y+"Z"}

function Foglio(doc,F,S,w,h){this.p=doc.addPage([w*K,h*K]);this.F=F;this.S=S;this.H=h*K;this.muto=false}
Foglio.prototype={
  forma:function(d,col,x,y,sc){if(!this.muto)this.p.drawSvgPath(d,{x:(x||0)*K,y:this.H-(y||0)*K,scale:(sc||1)*K,color:hex(col)})},
  segno:function(n,x,y,lato,col,griglia){var d=this.S.segni[n];if(d)this.forma(d,col||INK,x,y,lato/(griglia||94));return !!d},
  linea:function(x1,y1,x2,y2,sp,col,tratt){if(this.muto)return;var o={start:{x:x1*K,y:this.H-y1*K},end:{x:x2*K,y:this.H-y2*K},thickness:sp*K,color:hex(col||INK)};if(tratt)o.dashArray=[1.4*K,1.2*K];this.p.drawLine(o)},
  larg:function(t,f,c){return this.F[f].font.widthOfTextAtSize(this.F[f].pulisci(t),c)*PT},
  scrivi:function(t,x,base,f,c,col){t=this.F[f].pulisci(t);if(!this.muto&&t)this.p.drawText(t,{x:x*K,y:this.H-base*K,size:c,font:this.F[f].font,color:hex(col||INK)})},
  /* pezzi: [[testo, peso], ...]; ritorna la y dopo l'ultima riga */
  testo:function(pezzi,x,y,w,c,o){
    o=o||{};if(typeof pezzi==="string")pezzi=[[pezzi,o.f||500]];
    var self=this,ih=c*(o.i||1.3)*PT,sp={},righe=[[]],lr=0;
    function spazio(f){return sp[f]||(sp[f]=self.larg("a a",f,c)-self.larg("aa",f,c))}
    pezzi.forEach(function(z){z[0].split(/\s+/).forEach(function(par){
      if(!par)return;var l=self.larg(par,z[1],c),s=spazio(z[1]);
      while(l>w&&par.length>4){ /* parola piu larga della colonna */
        var n=Math.min(par.length,80);while(n>1&&self.larg(par.slice(0,n),z[1],c)>w)n--;
        if(righe[righe.length-1].length)righe.push([]);righe[righe.length-1].push([par.slice(0,n),z[1],0]);righe.push([]);lr=0;par=par.slice(n);l=self.larg(par,z[1],c)}
      if(lr&&lr+s+l>w){righe.push([]);lr=0}
      righe[righe.length-1].push([par,z[1],lr?lr+s:0]);lr=(lr?lr+s:0)+l})});
    righe=righe.filter(function(r){return r.length});
    righe.forEach(function(r,i){
      var b=y+i*ih+ih/2+c*.35*PT,j=0;
      while(j<r.length){ /* unisce le parole con lo stesso peso, cosi il testo resta selezionabile */
        var k=j,t=r[j][0];while(k+1<r.length&&r[k+1][1]===r[j][1]){k++;t+=" "+r[k][0]}
        self.scrivi(t,x+r[j][2],b,r[j][1],c,o.col);j=k+1}});
    return y+righe.length*ih},
  qr:function(url,x,y,lato){
    var q=qrcode(0,"M"),d="";q.addData(url);q.make();var n=q.getModuleCount();
    for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c)){var e=c;while(e+1<n&&q.isDark(r,e+1))e++;d+="M"+c+" "+r+"L"+(e+1)+" "+r+"L"+(e+1)+" "+(r+1)+"L"+c+" "+(r+1)+"Z";c=e}
    this.forma(d,"#000000",x,y,lato/n)},
  /* esagono largo «l» con il bordo bianco e il pittogramma al centro */
  esagono:function(area,n,x,y,l){
    var c=AREE[area]||["#6c7f85","#93a3a8"],e="M50 0L100 28.9L100 86.6L50 115.5L0 86.6L0 28.9Z",k=l/100;
    this.forma(e,"#ffffff",x,y,k);var i=l*.055;
    this.forma(e,c[0],x+i,y+i*1.155,k*.89);
    this.forma("M50 0L100 28.9L0 72L0 28.9Z",c[1],x+i,y+i*1.155,k*.89);
    var s=l*.66;this.segno(n,x+(l-s)/2,y+(l*1.155-s)/2,s,"#ffffff")},
  /* fascia scura con il titolo, per i fogli dei Capi Reparto e il passaporto */
  fascia:function(t,x,y,w,h,c){this.forma(rett(x,y,w,h,3),NOTTE);this.forma(rett(x,y+h-1.6,w,1.6,[0,0,1.6,1.6]),ORO);this.scrivi(t.toUpperCase(),x+5,y+(h-1.6)/2+c*.35*PT,800,c,"#ffffff");return y+h},
  scatola:function(ctx,x,y,w,h,bordo,testa,corpo){ /* cornice del contesto con la fascia in alto */
    var col=COL[ctx],r=3.5;this.forma(rett(x,y,w,h,r),col);
    this.forma(rett(x+bordo,y+testa,w-2*bordo,h-testa-bordo,[0,0,r-bordo,r-bordo]),"#ffffff");
    var ty=Math.min(testa,9);this.segno("c_"+ctx,x+3.6,y+ty/2-2.6,5.2,"#ffffff",24);
    this.scrivi(ctx.toUpperCase(),x+10.8,y+ty/2+corpo*.35*PT,800,corpo,"#ffffff")}
};

/* una carta e un A6 dritto: quattro per foglio, due sopra e due sotto. Tutti i fogli del kit sono verticali */
function carta(g,D,c,x0,y0){
  var x=x0+5,y=y0+5,w=95,h=138.5,ix=x+4.8,iw=w-9.6,fondo=y+h-4.2,lato=20,colonna=c.fonteA?30.9:33.4,testa=25;
  g.forma(rett(x,y,w,h,3.5),COL[c.ctx]);g.forma(rett(x+1.1,y+testa,w-2.2,h-testa-1.1,[0,0,2.4,2.4]),"#ffffff");
  /* in basso a destra, sempre nello stesso posto: fatica e codice */
  var rx=ix+iw-lato,py=fondo-colonna,li={Basso:1,Medio:2,Alto:3}[c.fisico]||0,i;
  g.testo([["Fatica:",500],[{Basso:"poca",Medio:"media",Alto:"tanta"}[c.fisico]||"",700]],rx,py,lato+2,8,{i:1.2});
  for(i=0;i<3;i++){g.forma(rett(rx+i*7,py+4.2,6,2,.5),COL[c.ctx]);if(i>=li)g.forma(rett(rx+i*7+.3,py+4.5,5.4,1.4,.3),"#ffffff")}
  g.qr("https://at27.it/#corso-"+c.id,rx,py+7.6,lato);
  var cs=8;while(g.larg("Scheda completa",700,cs)>lato)cs-=.05;
  g.testo("Scheda completa",rx,py+28,lato+2,cs,{f:700,i:1.2});
  if(!c.fonteA)g.testo("Testo di esempio",rx,py+30.9,lato+2,6.2,{col:GRI,i:1.2});
  /* corpo: si riduce solo se i testi non ci stanno */
  function corpo(k){
    var yy=y+8.6,P=9.1*k,t=22.4;
    g.esagono((D.spec[c.s[0]]||[])[1],D.__segni.corsi[c.id],ix-1.2,y+2.2,17.9);
    g.segno("c_"+c.ctx,ix+t-1.7,y+2.7,4.8,"#ffffff",24);g.scrivi(c.ctx.toUpperCase(),ix+t+4.6,y+5.1+10*.35*PT,800,10,"#ffffff");
    var tw=iw-t+1.6,cn=17,righe=function(){g.muto2=g.muto;g.muto=true;var a=g.testo(c.n,0,0,tw,cn,{f:800,i:1.02});g.muto=g.muto2;return a};
    while(cn>8.5&&(c.n.split(/\s+/).some(function(p){return g.larg(p,800,cn)>tw})||righe()>11.4))cn-=.5;
    /* con un titolo del Maestro, accanto alla sigla resta il nome del corso nell'elenco ufficiale */
    var uff=c.id+(c.n0&&c.n0.toLowerCase()!==c.n.toLowerCase()?" · "+c.n0:""),cu=8;while(cu>6&&g.larg(uff,700,cu)>tw)cu-=.25;
    var ht=righe()+cu*1.2*PT,ty=yy+Math.max(0,(15-ht)/2);
    ty=g.testo(c.n,ix+t-1.6,ty,tw,cn,{f:800,i:1.02,col:"#ffffff"});g.testo(uff,ix+t-1.6,ty+.5,tw,cu,{f:700,i:1.02,col:"#ffffff"});
    yy=y+testa+2.8;
    function blocco(tit,txt){yy=g.testo(tit,ix,yy+1.6*k,iw,P,{f:800,i:1.27,col:SCU[c.ctx]});yy=g.testo(txt,ix,yy,iw,P,{i:1.27})}
    function filetto(){yy+=2.4*k;g.linea(ix,yy,ix+iw,yy,.4,COL[c.ctx]);yy+=1.9*k}
    /* etichette: servono a collegare i corsi fra loro, quindi stanno in alto e tutte alla stessa altezza */
    var et=Object.keys(D.tag[c.id]||{}).map(function(t){return D.missione.perche[t]}).filter(Boolean),ex=ix,eh=4.9,ct=7.6,cm=2;
    function fila(){return et.reduce(function(n,t){return n+g.larg(t,700,ct)+2*cm+1.2},-1.2)}
    while(ct>6.5&&fila()>iw){ct-=.1;cm=1.6}if(fila()>iw){ct=7.6;cm=2} /* se possibile su una riga sola */
    et.forEach(function(t){var l=g.larg(t,700,ct)+2*cm;if(ex>ix&&ex+l>ix+iw+.01){ex=ix;yy+=eh+1}
      g.forma(rett(ex,yy,l,eh,eh/2),COL[c.ctx]);
      g.scrivi(t,ex+cm,yy+eh/2+ct*.35*PT,700,ct,"#ffffff");ex+=l+1.2});
    if(et.length)yy+=eh+1.8;
    yy=g.testo(corto(c.cosa||"",q),ix,yy,iw,P,{i:1.27});
    if(c.output)blocco("Che cosa vi portate a casa:",corto(c.output,q));
    var req=c.req||[]; /* i «Niente» li ha già tolti il catalogo: qui non si toglie nessun requisito */
    var due=[];
    if(req.length)due.push(["Per partecipare dovete:",req.map(function(r){return minuscola(senzaPunto(r)).replace("muoversi","muovervi")}).join("; ")]);
    if(c.porta&&c.porta.length)due.push(["Nello zaino mettete:",c.porta.map(senzaPunto).join("; ")]);
    if(due.length===2){ /* affiancati: la colonna piu lunga decide dove si riprende */
      var cw=(iw-5)/2,ya=yy+1.6*k;yy=Math.max.apply(null,due.map(function(z,n){var u=ix+n*(cw+5),v=g.testo(z[0],u,ya,cw,P,{f:800,i:1.27,col:SCU[c.ctx]});return g.testo(z[1],u,v,cw,P,{i:1.27})}))}
    else due.forEach(function(z){blocco(z[0],z[1])});
    if(c.q&&c.q.length){filetto();yy=g.testo("Scoprite il vostro livello",ix,yy,iw,P,{f:800,i:1.27,col:SCU[c.ctx]});
      c.q.forEach(function(d,n){yy+=.7*k;g.testo((n+1)+".",ix,yy,4,8.8*k,{f:800,i:1.25});yy=g.testo(d,ix+4,yy,iw-4,8.8*k,{i:1.25})})}
    /* la prova di PO sta accanto al codice, appoggiata in fondo alla carta */
    var fine=yy+4.3*k,pw=iw-lato-4;
    function po(y1){yy=g.testo("La prova di PO che vi vale",ix,y1,pw,P,{f:800,i:1.27,col:SCU[c.ctx]})+1.2*k;
    function spec(s,etich,sx,sw,lato,cc,f){
      var n=D.__segni.spec[s],off=n?lato+1.8:0;while(cc>5.5&&etich.split(/\s+/).some(function(p){return g.larg(p,f,cc)>sw-off}))cc-=.25;g.muto2=g.muto;g.muto=true;var a=g.testo(etich,0,0,sw-off,cc,{f:f,i:1.15});g.muto=g.muto2;
      var alt=Math.max(n?lato:0,a);if(n)g.segno(n,sx,yy+(alt-lato)/2,lato);g.testo(etich,sx+off,yy+(alt-a)/2,sw-off,cc,{f:f,i:1.15});return alt}
    yy+=spec(c.s[0],c.s[0]+(c.pn?", prova "+c.pn:""),ix,pw,7,8.5*k,700)+1*k;
    yy=g.testo(c.prova||"La prova la sceglie il Maestro: la trovate nella scheda completa.",ix,yy,pw,7.8*k,{i:1.27});
    var coll=c.s.slice(1,3);
    if(coll.length){yy=g.testo("Specialità collegate",ix,yy+1.5*k,pw,7.5*k,{f:700,col:GRI})+1.2*k;
      var mezzo=(pw-2)/2,m=0;coll.forEach(function(s,n){m=Math.max(m,spec(s,s,ix+n*(mezzo+2),mezzo,6,7.5*k,500))});yy+=m}
      return yy-y1}
    var gm=g.muto;g.muto=true;var alto=Math.max(colonna,po(0));g.muto=gm;
    if(!g.muto){g.linea(ix,fondo-alto-1.9*k,ix+iw,fondo-alto-1.9*k,.4,COL[c.ctx]);po(fondo-alto)}
    return fine+alto}
  /* prima si rimpicciolisce. Se non basta si accorciano la descrizione e il risultato, mai i requisiti:
     finiscono con «…» e il resto si legge sul sito. Solo alla fine si scende ancora di corpo. */
  var k=1,q=1;g.muto=true;
  while(corpo(k)>fondo&&k>.7)k-=.01;
  while(corpo(k)>fondo&&q>.05)q-=.05;
  while(corpo(k)>fondo&&k>.45)k-=.01;
  g.muto=false;corpo(k);return k}

function passaporto(g,y0){
  var x=7,w=196,y=y0+6;
  g.fascia("Passaporto",x,y-1,52,10,13);
  var a=x+57,l=(x+w-a-5)/2;
  ["Ptg/Eqp","Reparto"].forEach(function(t,i){var xx=a+i*(l+5);g.scrivi(t,xx,y+5.6,700,8,GRI);g.linea(xx,y+7.4,xx+l,y+7.4,.3)});
  y+=12;var cw=(w-6)/3,ch=83;
  CTX.forEach(function(c,i){
    var cx=x+i*(cw+3),yy=y+8.6,n;g.scatola(c,cx,y,cw,ch,1,9,12);
    for(n=1;n<=3;n++){
      g.scrivi(n+"ª",cx+3.4,yy+8.6,700,10);g.linea(cx+9.6,yy+8.8,cx+cw-3.4,yy+8.8,.3);
      g.scrivi("Livello",cx+9.6,yy+13.5,700,7.5);
      [1,2,3].forEach(function(v,j){var zx=cx+22+j*6.2,zy=yy+10.2;g.forma(rett(zx,zy,4.8,4.8,2.4),INK);g.forma(rett(zx+.3,zy+.3,4.2,4.2,2.1),"#ffffff");g.scrivi(String(v),zx+2.4-g.larg(String(v),500,7.5)/2,zy+3.35,500,7.5)});
      /* solo Erranti: i Capi Corso partono da quello che serve alla ptg/eqp */
      if(c==="Erranti"){g.scrivi("Ci servirebbe",cx+9.6,yy+18.9,700,7.5);g.linea(cx+29.6,yy+19.1,cx+cw-3.4,yy+19.1,.25,LIN);g.linea(cx+9.6,yy+23.9,cx+cw-3.4,yy+23.9,.25,LIN)}
      yy+=23.2}});
  y+=ch+2.2;
  y=g.testo([["Il livello:",700],["rispondete alle tre domande della carta. Dite sì solo se vale per quasi tutta la ptg/eqp e al primo no fermatevi.",500],["0 o 1 sì: livello 1. 2 sì: livello 2. 3 sì: livello 3.",700]],x,y,w,8);
  y=g.testo([["Per partecipare dovete:",700],["vale per ciascuno di voi. Se anche uno solo non può, scegliete un altro corso.",500]],x,y,w,8);
  y=g.testo([["Ci servirebbe, solo per i corsi Erranti:",700],["pensate al vostro ultimo campo. Che cosa non ha funzionato? Per esempio: «accendere il fuoco quando piove». Se non vi viene in mente niente, lasciate in bianco.",500]],x,y,w,8);
  /* due domande sull'insieme dei corsi: una volta sola, non per ogni contesto */
  y+=1.6;var hh=y0+143.5-y,mw=(w-3)/2;
  ["Perché proprio questi corsi?","Che cosa porteremo al nostro Reparto?"].forEach(function(t,i){
    var bx=x+i*(mw+3);g.forma(rett(bx,y,mw,hh,2),INK);g.forma(rett(bx+.5,y+.5,mw-1,hh-1,1.5),"#ffffff");
    g.testo(t,bx+3,y+1.8,mw-6,8.3,{f:700,i:1.25})})}

var PASSI=[
  ["20′","Ognuno sceglie da solo.","Ogni ragazzo legge tutte le carte in silenzio. Su ognuno dei 3 post-it verdi scrive un corso che gli piacerebbe fare. Sul post-it rosso scrive il corso che non vorrebbe fare e spiega il motivo in una riga.","Quando si comincia a parlare, fate iniziare i più giovani e lasciate per ultimi i più grandi."],
  ["20′","La ptg/eqp confronta le scelte.","Ogni ptg/eqp mette i propri post-it su un tavolo e li legge insieme. Cerca i corsi che piacciono a molti e quelli su cui non c’è accordo, poi ne discute.","La ptg/eqp non decide contando i voti. Chi ha scritto un corso sul post-it rosso racconta che cosa lo preoccupa."],
  ["30′","La ptg/eqp compila il passaporto.","Per ogni contesto la ptg/eqp sceglie tre corsi e li mette in ordine di preferenza. Per ogni corso risponde alle tre domande scritte sulla carta e segna il proprio livello. Per i corsi Erranti può scrivere anche che cosa le servirebbe davvero: chiedetele che cosa non ha funzionato all’ultimo campo. Poi cerca che cosa unisce i corsi scelti, come spiegato nella pagina seguente. Lo scrive nel riquadro «Perché proprio questi corsi?».","Se la ptg/eqp non sa spiegare perché ha scelto quei corsi, aiutatela con le domande qui sotto."],
  ["20′","Le ptg/eqp si raccontano le scelte.","Ogni ptg/eqp ha 2 minuti per presentare al Reparto i corsi scelti e spiegare che cosa li unisce.","Segnatevi i corsi scelti da più ptg/eqp: per quei corsi le seconde e le terze preferenze saranno importanti."]];
var X0=14,WCR=182,TCR=10,ICR=1.33;
function titCR(g,t,xx,yy,ww){return g.testo(t,xx,yy,ww,12.5,{f:800,i:1.3,col:"#006873"})+1.2}
function puntiCR(g,l,xx,yy,ww){l.forEach(function(p){g.scrivi("•",xx+.6,yy+TCR*(ICR/2+.35)*PT,700,TCR);yy=g.testo(p,xx+4.5,yy,ww-4.5,TCR,{i:ICR})+1});return yy}
function foglioCR(g){
  var x=X0,w=WCR,y=12,T=TCR,I=ICR;
  y=g.fascia("Per il Capo Reparto: l’attività",x,y-2,w,12.5,16);
  y=g.testo("L’attività dura circa 90 minuti. Ogni pattuglia/equipaggio (in breve ptg/eqp) sceglie i suoi corsi da sola, senza che decida un adulto, e alla fine sa spiegare perché.",x,y+2,w,T,{i:I});
  y=titCR(g,"Prima di cominciare: il lancio",x,y+5,w);
  y=g.testo("Prima di tirare fuori le carte, fate un lancio di 10 minuti: chi non sa di che cosa si parla sceglie a caso. Raccontate che al Campo Nazionale 2027 ci sono le Avventure Tecniche, tre giornate in cui si impara una tecnica facendola. Una è al Crocevia, fuori dal campo. Una è all’Avamposto, un’area attrezzata del campo. Una è con gli Erranti, i Capi Corso che vengono nel vostro sottocampo. Ogni ptg/eqp sceglie nove corsi, tre per contesto.",x,y,w,T,{i:I});
  y=g.testo("Chiudete con una domanda: «Che cosa vorreste saper fare, tornati dal campo?»",x,y+1,w,T,{f:700,i:I});
  y=titCR(g,"Che cosa preparare",x,y+5,w);
  y=puntiCR(g,["Un solo mazzo di 24 carte: ritagliatele e stendetele su tre tavoli, uno per contesto.",
    "Un passaporto per ogni ptg/eqp. Ogni foglio ne ha due: se serve, ristampate l’ultima pagina.",
    "Tre post-it verdi e uno rosso per ogni ragazzo, le penne e un orologio."],x,y,w);
  y=titCR(g,"Come si svolge",x,y+4,w)+.6;
  PASSI.forEach(function(p){g.linea(x,y,x+w,y,.3,LIN);y+=2.4;g.scrivi(p[0],x,y+4.9,800,15,"#ad4508");
    var yy=g.testo([[p[1],800],[p[2],500]],x+17,y,w-17,T,{i:I});y=g.testo(p[3],x+17,yy+.5,w-17,T,{f:700,i:I})+2.4});
  y=titCR(g,"Tre domande da fare a una ptg/eqp che si blocca",x,y+3,w);
  y=puntiCR(g,["Che cosa vi ha fatto scegliere questo corso?","Chi, nella ptg/eqp, non ha ancora detto la sua?","Se questo corso fosse già pieno, quale scegliereste al suo posto?"],x,y,w);
  y=titCR(g,"Che cosa evitare",x,y+4,w);
  y=puntiCR(g,["Non dite quali corsi preferite voi prima che la ptg/eqp abbia deciso. Non correggete le sue scelte.",
    "Non chiudete la discussione dicendo che un corso conviene per la Progressione Orizzontale.",
    "Se una scelta vi preoccupa, parlatene in privato con il Capo Ptg/Eqp. Decide la ptg/eqp."],x,y,w);
  return y}
function foglioLegami(g){
  var x=X0,w=WCR,y=12,T=TCR,I=ICR;
  y=g.fascia("Per il Capo Reparto: come collegare i corsi",x,y-2,w,12.5,16);
  y=g.testo("Al campo ogni ptg/eqp farà tre corsi, uno per contesto. Tre corsi collegati fra loro lasciano di più di tre corsi scelti a caso, perché quello che si impara in uno serve anche negli altri. Sulle carte la ptg/eqp trova tre modi per collegarli.",x,y+2,w,T,{i:I});
  y+=5;
  [["1","Le etichette","Sotto il titolo di ogni carta ci sono tre etichette. Le ha scelte il Maestro che prepara il corso e dicono che cosa farà la ptg/eqp: per esempio «Costruire» o «Raccontare». La ptg/eqp cerca un’etichetta che si ripete in corsi di contesti diversi.","Esempio: la ptg/eqp trova «Raccontare» su una carta di Erranti, su una di Avamposto e su una di Crocevia. Questi tre corsi hanno qualcosa in comune: in tutti e tre si prepara una storia per qualcuno."],
   ["2","Le specialità collegate","Ogni corso ha una specialità principale. Alcune carte, sotto la prova di Progressione Orizzontale, indicano anche una o due specialità collegate. Se la specialità principale di un corso compare fra quelle collegate di un altro, i due corsi si aiutano a vicenda.","Esempio: se la carta di Trappeur indicasse Fuochismo fra le specialità collegate, la ptg/eqp potrebbe abbinarla al corso di Fuochismo."],
   ["3","Quello che si porta a casa","Ogni carta dice che cosa resta alla ptg/eqp alla fine del corso. La ptg/eqp si chiede se quel risultato può servire in un altro corso, oppure in Reparto dopo il campo.","Esempio: chi impara i nodi a Pionierismo li ritrova sulla barca a Vela."]
  ].forEach(function(p){g.linea(x,y,x+w,y,.3,LIN);y+=2.8;g.scrivi(p[0],x+1,y+6.2,800,20);
    var yy=g.testo(p[1],x+13,y,w-13,11.5,{f:800,i:1.3});yy=g.testo(p[2],x+13,yy+.4,w-13,T,{i:I});y=g.testo(p[3],x+13,yy+.8,w-13,T,{f:700,i:I})+3});
  g.linea(x,y,x+w,y,.3,LIN);
  y=g.testo("Trovare un collegamento non basta: la ptg/eqp deve saperlo spiegare. Nel riquadro «Perché proprio questi corsi?» del passaporto scrive una frase completa, per esempio: «Vogliamo imparare a raccontare quello che viviamo». La frase deve andare bene anche con le seconde e le terze scelte, perché la ptg/eqp non sa ancora quali tre corsi farà. Se la ptg/eqp preferisce un corso che non si collega agli altri, può sceglierlo lo stesso.",x,y+3,w,T,{i:I});
  y=titCR(g,"Che cosa deve controllare il Capo Reparto prima di confermare",x,y+6,w);
  y=puntiCR(g,[[["«Per partecipare dovete».",700],["Questa parte della carta dice che cosa deve saper fare ogni ragazzo, per esempio nuotare per 50 metri. Controllate che valga per tutti i ragazzi della ptg/eqp. Se anche uno solo non può, la ptg/eqp sceglie un altro corso. Con la conferma dell’iscrizione lo garantite voi.",500]],
    [["«Nello zaino mettete».",700],["Questa parte della carta dice quali oggetti la ptg/eqp deve portare da casa. Senza quegli oggetti la ptg/eqp non può partecipare al corso. Se la ptg/eqp non li ha, potete aiutarla a trovarli o a farseli prestare.",500]],
    "Se una di queste due parti non compare sulla carta, per quel corso non dovete controllarla."],x,y,w);
  y=titCR(g,"Se avete meno di 90 minuti",x,y+4,w);
  y=g.testo("Qualche giorno prima, mandate ai ragazzi il link at27.it e chiedete a ognuno di scegliere a casa i tre corsi che gli piacciono e quello che non vorrebbe fare. In Reparto cominciate dal secondo momento dell’attività.",x,y,w,T,{i:I});
  y=titCR(g,"Dopo l’attività",x,y+4,w);
  y=g.testo("Parlate delle scelte con ogni ptg/eqp. Poi una persona della ptg/eqp, non per forza il Capo Ptg/Eqp, fa l’iscrizione su app.cngei.it, entro il giorno in cui si chiude. Voi ricevete un avviso: controllate le scelte e confermate. Se qualcosa non va, non confermate e parlatene insieme. Poi vi arriva una mail di riepilogo. Le scelte sono preferenze: il posto non è garantito. I post-it rossi non si scrivono sul sito. Conservate i passaporti di carta.",x,y,w,T,{i:I});
  return y}

window.creaKit=function(D){
  return prepara().then(function(R){
    return PDFLib.PDFDocument.create().then(function(doc){
      doc.registerFontkit(fontkit);
      return Promise.all(R.ttf.map(function(b){return doc.embedFont(b,{subset:false})})).then(function(f){
        var F={};[500,700,800].forEach(function(p,i){var ok={};f[i].getCharacterSet().forEach(function(c){ok[c]=1});
          F[p]={font:f[i],pulisci:function(t){return Array.from(segniAParole(String(t).normalize("NFC")).replace(/[\s\u200b]+/g," ")).map(function(c){return ok[c.codePointAt(0)]?c:Array.from(c.normalize("NFKC")).filter(function(x){return ok[x.codePointAt(0)]}).join("")}).join("")}}});
        var adesso=new Date(),info={scala:{}};
        doc.setTitle("Kit Reparto, Avventure Tecniche CN27");doc.setLanguage("it-IT");doc.setCreationDate(adesso);
        /* sui testi interi, prima di dividerli in parole */
        D=Object.assign({},D,{__segni:R.S,corsi:D.corsi.map(function(c){return JSON.parse(JSON.stringify(c),function(k,v){return typeof v==="string"&&k!=="id"?segniAParole(v):v})})});
        info.cr=foglioCR(new Foglio(doc,F,R.S,210,297));info.legami=foglioLegami(new Foglio(doc,F,R.S,210,297));
        for(var i=0;i<D.corsi.length;i+=4){var g=new Foglio(doc,F,R.S,210,297);g.linea(105,0,105,297,.2,LIN,true);g.linea(0,148.5,210,148.5,.2,LIN,true);
          D.corsi.slice(i,i+4).forEach(function(c,j){info.scala[c.id]=Math.round(carta(g,D,c,j%2*105,j>1?148.5:0)*100)/100})}
        var p=new Foglio(doc,F,R.S,210,297);passaporto(p,0);p.linea(0,148.5,210,148.5,.2,LIN,true);passaporto(p,148.5);
        return doc.save().then(function(b){window.__kitInfo=info;return new Blob([b],{type:"application/pdf"})})})})})};
})();
