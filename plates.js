/* Virtual country-inspired show plates, not registration validation. */
(function(root){
const countries={
 NL:{name:'Netherlands',code:'NL',bg:'#f3c51d',ink:'#171819',band:true,eu:true,max:10,example:'M-240-CS'},
 DE:{name:'Germany',code:'D',bg:'#f4f4ed',ink:'#151719',band:true,eu:true,max:10,example:'B M 240',seal:true},
 BE:{name:'Belgium',code:'B',bg:'#f5f4ed',ink:'#951c36',band:true,eu:true,max:10,example:'1-MMM-24'},
 FR:{name:'France',code:'F',bg:'#f5f5ef',ink:'#16181b',band:true,eu:true,max:10,example:'AB-240-CD',region:true},
 GB:{name:'United Kingdom',code:'UK',bg:'#f5f5ee',rear:'#edc31b',ink:'#171819',band:true,max:8,example:'M4 CSL'},
 TR:{name:'Türkiye',code:'TR',bg:'#f4f5ef',ink:'#121416',band:true,max:10,example:'34 M 240'},
 CH:{name:'Switzerland',code:'CH',bg:'#f5f5ef',ink:'#171819',max:10,example:'ZH 240',swiss:true},
 US:{name:'USA · California inspired',code:'USA',bg:'#f5f3e8',ink:'#17366c',max:8,example:'MPOWER',us:true},
 AE:{name:'UAE · Dubai inspired',code:'UAE',bg:'#f5f5ef',ink:'#151719',max:8,example:'M 240',ae:true}};
function clean(v,c){return String(v??'').toUpperCase().replace(/[^A-Z0-9 -]/g,'').slice(0,(countries[c]||countries.NL).max)}
function draw(canvas,c,text,rear=false){const p=countries[c]||countries.NL,w=p.us?768:p.swiss&&!rear?800:1040,h=p.us?384:p.swiss?(rear?240:224):224;canvas.width=w;canvas.height=h;const x=canvas.getContext('2d');x.fillStyle=rear&&p.rear?p.rear:p.bg;x.fillRect(0,0,w,h);x.strokeStyle=p.ink;x.lineWidth=7;x.strokeRect(7,7,w-14,h-14);let left=26,right=w-26;
if(p.band){x.fillStyle='#174494';x.fillRect(12,12,112,h-24);x.textAlign='center';if(p.eu){x.fillStyle='#ffdc50';for(let i=0;i<12;i++){const a=i*Math.PI/6,cx=68+28*Math.sin(a),cy=57+28*Math.cos(a);x.beginPath();for(let j=0;j<10;j++){const t=j*Math.PI/5-Math.PI/2,rr=j%2?2.1:5;x.lineTo(cx+rr*Math.cos(t),cy+rr*Math.sin(t))}x.closePath();x.fill()}}x.fillStyle='#fff';x.font='bold 43px Arial';x.fillText(p.code,68,h-38);left=140}
if(p.region){x.fillStyle='#174494';x.fillRect(w-95,12,83,h-24);x.fillStyle='#fff';x.font='bold 34px Arial';x.textAlign='center';x.fillText('75',w-53,h-42);x.fillText('F',w-53,65);right=w-108}
if(p.swiss&&rear){x.fillStyle='#c92735';x.fillRect(29,70,62,70);x.fillStyle='#fff';x.fillRect(40,98,40,12);x.fillRect(54,85,12,40);left=112}
if(p.us){x.fillStyle='#a62a38';x.font='italic 52px Georgia';x.textAlign='center';x.fillText('California',w/2,74);x.fillStyle='#17366c';x.font='24px Arial';x.fillText('THE GOLDEN STATE',w/2,h-25)}
if(p.ae){x.fillStyle='#171819';x.font='bold 34px Arial';x.textAlign='center';x.fillText('DUBAI',w-90,48);right=w-140}
let label=clean(text,c).trim()||' ',fs=p.us?180:152;x.fillStyle=p.ink;x.textAlign='center';x.textBaseline='middle';do{x.font='700 '+fs+'px "Barlow", "Arial Narrow", Arial, sans-serif';if(x.measureText(label).width<=right-left-18)break;fs-=4}while(fs>40);x.fillText(label,(left+right)/2,p.us?h*.55:h*.53);if(p.seal){x.fillStyle='#a3a39d';x.beginPath();x.arc(left+15,35,12,0,Math.PI*2);x.fill()}return {width:w,height:h}}
const api={countries,clean,draw};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PlateStudio=api;
})(typeof window!=='undefined'?window:globalThis);
