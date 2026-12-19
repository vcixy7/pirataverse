const isl=I[2],tr=[6,5,5,5,5,6,7,6],fac='cor',fac0='cor',hab={},t=gnow();
const testPirate={n:'Vini',g:'m',look:{skin:1,hair:0,hat:'bandana',hatC:'#ce5343',top:'#276ca8',mark:'nada'},of:'',dr:SONHOS[0].k};
 P={v:2,uid:store.uid,mar:MAR,n:testPirate.n.slice(0,16),ep:null,fk:0,g:testPirate.g,look:testPirate.look,fac:fac0,want:fac,tr,of:testPirate.of,dr:testPirate.dr,
  lvl:1,xp:0,hp:100,gold:60,fame:0,crimes:0,bounty:0,bday:0,last:0,st:'terra',isl:isl.id,via:null,jail:0,crew:null,cap:null,fr:[],
  it:Object.fromEntries(Object.keys(ITENS).map(k=>[k,0])),mis:null,fruta:null,boss:null,wh:null,whD:todayKey(),whL:3,news:[],dia:[],vis:[isl.id],hab,inbox:[],sent:{},
  apl:t,tk:Math.floor(t/60),seen:Date.now(),born:Date.now(),sess:SESS,wv:WV};
P=normalize(P);meCard();renderDrawer();barAv();console.log(P.n,P.isl,$('#me').innerHTML.length,$('#dbody').innerHTML.length);
