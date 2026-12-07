/* Illustrative build budget, not resale valuation. EUR, December 2026 reference. */
(function(root){
const base={m2:80500,m3:130000,e30:95000,m4:80000,csl:165000,m5:60000};
const costs={finish:{Metallic:0,Gloss:0,Matte:2600,Satin:2100},rim:{Silver:0,Graphite:550,Black:650,Bronze:750},tire:{Road:0,Sport:650,Track:1200},brake:{Factory:0,Red:450,Blue:450,Gold:550,Black:450},stage:{0:0,1:950,2:2800,3:6500},exhaust:{Factory:0,Sport:2200,Titanium:5500,Track:3800},valve:{Closed:0,Open:0},light:{true:0,false:0}};
function option(key,value,m){if(key==='paint')return value===m.color?0:1450;if(key==='tint')return Number(value)>20?350:0;return costs[key]?.[value]??0}
function estimate(m,s,cap){const labels={paint:'Exterior colour',finish:'Paint finish',rim:'Wheel finish',tire:'Tyres',brake:'Caliper finish',stage:'Engine calibration',exhaust:'Exhaust system',tint:'Window tint'};const map={paint:'paint',finish:'paint',rim:'rim',tire:'tire',brake:'brake',tint:'glass'};const lines=Object.keys(labels).filter(k=>!map[k]||!cap||cap[map[k]]).map(k=>({key:k,label:labels[k],amount:option(k,s[k],m)})).filter(x=>x.amount>0);const mods=lines.reduce((n,x)=>n+x.amount,0);return {base:base[m.id]||0,mods,total:(base[m.id]||0)+mods,lines}}
const api={base,option,estimate,format:n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Pricing=api;
})(typeof window!=='undefined'?window:globalThis);
