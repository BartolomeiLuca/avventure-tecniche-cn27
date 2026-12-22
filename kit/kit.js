/* Kit da stampare per i Capi Reparto.
   Il PDF si costruisce nel browser al momento del clic, dai testi che il catalogo ha in quell'istante:
   non esiste un file da rigenerare. Si usa con window.creaKit(D), dove D sono i dati del catalogo.
   Misure in millimetri dall'angolo in alto a sinistra; corpi in punti. */
(function(){
"use strict";
var K=72/25.4,PT=1/K; /* mm in punti, punti in mm */
var INK="#1b2427",GRI="#4c585b",LIN="#8b9799";
var COL={Erranti:"#8e4fb0",Avamposto:"#d65a0f",Crocevia:"#007c89"};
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
function minuscola(t){return t.charAt(0).toLowerCase()+t.slice(1)}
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
        var n=par.length;while(n>1&&self.larg(par.slice(0,n),z[1],c)>w)n--;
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
  scatola:function(ctx,x,y,w,h,bordo,testa,corpo){ /* cornice del contesto con la fascia in alto */
    var col=COL[ctx],r=3.5;this.forma(rett(x,y,w,h,r),col);
    this.forma(rett(x+bordo,y+testa,w-2*bordo,h-testa-bordo,[0,0,r-bordo,r-bordo]),"#ffffff");
    this.segno("c_"+ctx,x+3.6,y+testa/2-2.8,5.6,"#ffffff",24);
    this.scrivi(ctx,x+11.4,y+testa/2+corpo*.35*PT,700,corpo,"#ffffff")}
};

function carta(g,D,c,x0,oggi){
  var W=74.25,x=x0+4.5,y=5,w=W-9,h=200,ix=x+4.3,iw=w-8.6,fondo=y+h-3.9,piede=17,limite=fondo-piede-5;
  g.scatola(c.ctx,x,y,w,h,1.1,10.1,11);
  /* piede: impegno fisico e codice */
  var py=fondo-piede,li={Basso:1,Medio:2,Alto:3}[c.fisico]||0,i;
  g.testo([["Impegno fisico",500],[c.fisico||"",700]],ix,py+1,34,8);
  for(i=0;i<3;i++){g.forma(rett(ix+i*5.4,py+5.4,4.6,2,.5),INK);if(i>=li)g.forma(rett(ix+i*5.4+.3,py+5.7,4,1.4,.3),"#ffffff")}
  g.testo("Scheda completa",ix,py+8.6,34,8,{f:700});
  g.testo((c.fonteA?"":"Testo di esempio. ")+oggi,ix,py+12.6,35,6.2,{col:GRI,i:1.2});
  g.qr("https://at27.it/#corso-"+c.id,ix+iw-piede,py,piede);
  /* corpo: si riduce solo se i testi non ci stanno */
  function corpo(k){
    var yy=y+13.2,P=9.1*k,t=16.1;
    g.segno(D.__segni.corsi[c.id],ix-.4,yy,14.5);
    var tw=iw-t-.8,cn=15,righe=function(){g.muto2=g.muto;g.muto=true;var a=g.testo(c.n,0,0,tw,cn,{f:800,i:1.02});g.muto=g.muto2;return a};
    while(cn>9&&(c.n.split(/\s+/).some(function(p){return g.larg(p,800,cn)>tw})||righe()>11.5))cn-=.5;
    /* con un titolo del Maestro, accanto alla sigla resta il nome del corso nell'elenco ufficiale */
    var uff=c.id+(c.n0&&c.n0.toLowerCase()!==c.n.toLowerCase()?" · "+c.n0:""),cu=uff===c.id?15:9.5;while(cu>6.5&&g.larg(uff,700,cu)>tw)cu-=.25;
    var ht=righe()+cu*1.02*PT,ty=yy+Math.max(0,(14.5-ht)/2);
    ty=g.testo(uff,ix+t+.6,ty,tw,cu,{f:cu<15?700:800,i:1.02});ty=g.testo(c.n,ix+t+.6,ty,tw,cn,{f:800,i:1.02});
    yy=Math.max(yy+14.5,ty)+2;
    function blocco(tit,txt){yy=g.testo(tit,ix,yy+1.6*k,iw,P,{f:700,i:1.27});yy=g.testo(txt,ix,yy,iw,P,{i:1.27})}
    function filetto(){yy+=2.4*k;g.linea(ix,yy,ix+iw,yy,.4,COL[c.ctx]);yy+=1.9*k}
    yy=g.testo(c.cosa||"",ix,yy,iw,P,{i:1.27});
    if(c.output)blocco("Cosa vi portate a casa:",c.output);
    var req=(c.req||[]).filter(function(r){return !/^(nessun|nient|nulla)/i.test(r)});
    if(req.length)blocco("Per partecipare dovete:",req.map(function(r){return minuscola(senzaPunto(r)).replace("muoversi","muovervi")}).join("; "));
    if(c.porta&&c.porta.length)blocco("Cosa mettere nello zaino:",c.porta.map(senzaPunto).join("; "));
    if(c.q&&c.q.length){filetto();yy=g.testo("Scoprite il vostro livello",ix,yy,iw,P,{f:700,i:1.27});
      c.q.forEach(function(d,n){yy+=.7*k;g.testo((n+1)+".",ix,yy,4,8.8*k,{f:800,i:1.25});yy=g.testo(d,ix+4,yy,iw-4,8.8*k,{i:1.25})})}
    filetto();yy=g.testo("La prova di PO che vi vale",ix,yy,iw,P,{f:700,i:1.27})+1.2*k;
    function spec(s,etich,sx,sw,lato,cc,f){
      var n=D.__segni.spec[s],off=n?lato+1.8:0;while(cc>5.5&&etich.split(/\s+/).some(function(p){return g.larg(p,f,cc)>sw-off}))cc-=.25;g.muto2=g.muto;g.muto=true;var a=g.testo(etich,0,0,sw-off,cc,{f:f,i:1.15});g.muto=g.muto2;
      var alt=Math.max(n?lato:0,a);if(n)g.segno(n,sx,yy+(alt-lato)/2,lato);g.testo(etich,sx+off,yy+(alt-a)/2,sw-off,cc,{f:f,i:1.15});return alt}
    yy+=spec(c.s[0],c.s[0]+(c.pn?", prova "+c.pn:""),ix,iw,7,8.5*k,700)+1*k;
    yy=g.testo(c.prova||"La prova la sceglie il Maestro: la trovate nella scheda completa.",ix,yy,iw,7.8*k,{i:1.27});
    var coll=c.s.slice(1,3);
    if(coll.length){yy=g.testo("Specialità collegate",ix,yy+1.5*k,iw,7.5*k,{f:700,col:GRI})+1.2*k;
      var mezzo=(iw-2)/2,m=0;coll.forEach(function(s,n){m=Math.max(m,spec(s,s,ix+n*(mezzo+2),mezzo,6,7.5*k,500))});yy+=m}
    return yy}
  var k=1;g.muto=true;while(corpo(k)>limite&&k>.7)k-=.01;g.muto=false;corpo(k);return k}

function passaporto(g,y0){
  var x=7,w=196,y=y0+6;
  g.segno("passaporto",x-1.3,y,9);g.scrivi("Passaporto",x+9,y+6.8,800,15);
  var a=x+9+g.larg("Passaporto",800,15)+5,l=(x+w-a-5)/2;
  ["Pattuglia","Reparto"].forEach(function(t,i){var xx=a+i*(l+5);g.scrivi(t,xx,y+5.6,700,8,GRI);g.linea(xx,y+7.4,xx+l,y+7.4,.3)});
  y+=12;var cw=(w-6)/3,ch=92;
  CTX.forEach(function(c,i){
    var cx=x+i*(cw+3),yy=y+10,n;g.scatola(c,cx,y,cw,ch,1,9.5,11);
    for(n=1;n<=3;n++){
      g.scrivi(n+"ª",cx+3.4,yy+8.6,700,10);g.linea(cx+9.6,yy+8.8,cx+cw-3.4,yy+8.8,.3);
      g.scrivi("Livello",cx+9.6,yy+13.5,700,7.5);
      [1,2,3].forEach(function(v,j){var zx=cx+22+j*6.2,zy=yy+10.2;g.forma(rett(zx,zy,4.8,4.8,2.4),INK);g.forma(rett(zx+.3,zy+.3,4.2,4.2,2.1),"#ffffff");g.scrivi(String(v),zx+2.4-g.larg(String(v),500,7.5)/2,zy+3.35,500,7.5)});
      yy+=15.6}
    yy=g.testo("Cosa porteremo nel nostro Reparto tra un mese grazie a questi corsi?",cx+3.4,yy+2.4,cw-6.8,8.3,{f:700,i:1.25});
    for(n=1;n<=3;n++)g.linea(cx+3.4,yy+n*6.1,cx+cw-3.4,yy+n*6.1,.25,LIN)});
  y+=ch+2.2;
  y=g.testo([["Il livello:",700],["rispondete alle tre domande della carta. Dite sì solo se vale per quasi tutta la pattuglia e al primo no fermatevi.",500],["0 o 1 sì: livello 1. 2 sì: livello 2. 3 sì: livello 3.",700]],x,y,w,8);
  y=g.testo([["Per partecipare dovete:",700],["vale per ciascuno di voi. Se anche uno solo non può, scegliete un altro corso.",500]],x,y,w,8);
  y+=1.6;var hh=y0+143-y;g.forma(rett(x,y,w,hh,2),INK);g.forma(rett(x+.5,y+.5,w-1,hh-1,1.5),"#ffffff");
  g.testo("Il nostro filo: perché questi corsi, insieme?",x+3,y+1.8,w-6,8.5,{f:700})}

var PASSI=[
  ["20′","Rotta personale, da soli.","Ogni esploratore guarda tutte le carte in silenzio. Scrive su 3 post-it verdi i corsi che lo chiamano e su 1 post-it rosso quello che non sceglierebbe mai, con una riga sul perché.","Scrivono e parlano prima i più giovani, per ultimi i più grandi ed esperti."],
  ["20′","Mappa di pattuglia.","La pattuglia mette i post-it sul tavolo, li legge e cerca dove le scelte si incontrano e dove si scontrano: è lì che si decide qualcosa.","Non si contano i voti e si chiude: a chi ha messo il «mai» si chiede cosa lo ferma."],
  ["30′","Itinerario.","La pattuglia compila il passaporto: per ogni contesto tre corsi in ordine di preferenza, con il livello. Ogni terna risponde a «Cosa porteremo nel nostro Reparto tra un mese grazie a questi corsi?».","Se la risposta non c’è, la scelta non è pronta."],
  ["20′","Condivisione in Reparto.","Ogni pattuglia presenta in 2 minuti il proprio itinerario e il proprio filo.","Annotate le sovrapposizioni: se tre pattuglie vogliono lo stesso corso, è bene sapere subito seconda e terza scelta."]];
function foglioCR(g,oggi){
  var x=14,w=182,y=12,T=10,I=1.33;
  y=g.testo("Per il Capo Reparto",x,y,w,23,{f:800,i:1.1});
  y=g.testo("Un’attività di 90 minuti per far scegliere i corsi alle pattuglie, senza che la scelta la faccia l’adulto. Si finisce con nove corsi in ordine, tre per contesto, e una frase sul perché.",x,y+2,w,T,{i:I});
  function tit(t,xx,yy,ww){return g.testo(t,xx,yy,ww,12.5,{f:800,i:1.3})+1.2}
  function punti(l,xx,yy,ww){l.forEach(function(p){g.scrivi("•",xx+.6,yy+T*(I/2+.35)*PT,700,T);yy=g.testo(p,xx+4.5,yy,ww-4.5,T,{i:I})+.8});return yy}
  var cw=(w-8)/2,y1=tit("Prima",x,y+6,cw),y2=tit("Controllate voi",x+cw+8,y+6,cw);
  y1=punti(["Tagliate le 24 carte: tre tagli dritti per foglio.","Stendetele per contesto, su tre tavoli o tre teli.","Un passaporto per pattuglia. Sono due per foglio: con più di due pattuglie ristampate l’ultima pagina.","Per ogni esploratore 3 post-it verdi e 1 rosso. Penne e un cronometro."],x,y1,cw);
  y2=punti([[["Per partecipare dovete:",700],["vale per ciascun ragazzo, nessuno escluso. Lo confermate voi all’iscrizione.",500]],[["Cosa mettere nello zaino:",700],["senza, la pattuglia non partecipa. Se manca, vedete se potete trovarlo o farlo prestare.",500]]],x+cw+8,y2,cw);
  y=tit("Come si svolge",x,Math.max(y1,y2)+5,w)+.6;
  PASSI.forEach(function(p){g.linea(x,y,x+w,y,.3,LIN);y+=2.6;g.scrivi(p[0],x,y+4.9,800,15);
    var yy=g.testo([[p[1],800],[p[2],500]],x+17,y,w-17,T,{i:I});y=g.testo(p[3],x+17,yy+.5,w-17,T,{f:700,i:I})+2.6});
  y=tit("Vi bastano tre domande",x,y+3,w)+.4;
  var h=25;g.forma(rett(x,y,w,h,3),INK);g.forma(rett(x+.6,y+.6,w-1.2,h-1.2,2.4),"#ffffff");
  ["Cosa vi ha fatto scegliere questo?","Chi in pattuglia non ha ancora parlato?","Se vi dicessero che questo corso è pieno, cosa fareste?"].forEach(function(t,i){g.testo(t,x+5,y+3.2+i*6.6,w-10,11.5,{f:700})});
  y=tit("Cosa non fare",x,y+h+5,w);
  y=punti(["Non correggete le scelte e non dite le vostre preferenze prima che la pattuglia abbia deciso.","Non usate la prova di PO per chiudere la discussione.","Se una scelta vi preoccupa per sicurezza o dinamiche interne, parlatene in privato con il capo pattuglia. La scelta resta della pattuglia."],x,y,w);
  g.linea(x,y+3,x+w,y+3,.3,LIN);
  y=g.testo([["Poco tempo?",700],["Fate fare la rotta personale a casa, nei giorni prima.",500],["Dopo,",700],["trascrivete ogni passaporto nel modulo di iscrizione.",500]],x,y+5.4,w,9.5,{i:I});
  g.testo("Kit aggiornato con il catalogo at27.it del "+oggi+".",x,y+.6,w,8,{col:GRI});return y+5}

window.creaKit=function(D){
  return prepara().then(function(R){
    return PDFLib.PDFDocument.create().then(function(doc){
      doc.registerFontkit(fontkit);
      return Promise.all(R.ttf.map(function(b){return doc.embedFont(b,{subset:false})})).then(function(f){
        var F={};[500,700,800].forEach(function(p,i){var ok={};f[i].getCharacterSet().forEach(function(c){ok[c]=1});
          F[p]={font:f[i],pulisci:function(t){return Array.from(String(t).normalize("NFC").replace(/[\s\u200b]+/g," ")).filter(function(c){return ok[c.codePointAt(0)]}).join("")}}});
        var adesso=new Date(),oggi=adesso.toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"}),info={scala:{}};
        doc.setTitle("Kit Reparto, Avventure Tecniche CN27");doc.setLanguage("it-IT");doc.setCreationDate(adesso);
        D=Object.assign({},D,{__segni:R.S});
        info.cr=foglioCR(new Foglio(doc,F,R.S,210,297),oggi);
        for(var i=0;i<D.corsi.length;i+=4){var g=new Foglio(doc,F,R.S,297,210);
          D.corsi.slice(i,i+4).forEach(function(c,j){if(j)g.linea(j*74.25,0,j*74.25,210,.2,LIN,true);info.scala[c.id]=Math.round(carta(g,D,c,j*74.25,oggi)*100)/100})}
        var p=new Foglio(doc,F,R.S,210,297);passaporto(p,0);p.linea(0,148.5,210,148.5,.2,LIN,true);passaporto(p,148.5);
        return doc.save().then(function(b){window.__kitInfo=info;return new Blob([b],{type:"application/pdf"})})})})})};
})();
