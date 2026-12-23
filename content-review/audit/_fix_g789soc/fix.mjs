import fs from 'fs';
function edit(c,fn){const p=`public/school/${c}.json`;const raw=fs.readFileSync(p,'utf8');const crlf=raw.includes('\r\n');
 const j=JSON.parse(raw);const T={};for(const u of j.units)for(const t of u.topics)T[t.id]=t;fn(T);
 let o=JSON.stringify(j,null,raw.includes('\n  "')?2:undefined);if(crlf)o=o.replace(/\n/g,'\r\n');if(raw.endsWith('\n')&&!o.endsWith('\n'))o+=crlf?'\r\n':'\n';fs.writeFileSync(p,o);}
edit('g7-social',T=>{
 T.t07.lesson[5].steps[0]="Angkor lay near the great lake Tonle Sap, and Pagan beside the Irrawaddy River.";
 let e=T.t10.episode;
 e[5].text="Each dot is one million people. See where they've landed.";e[5].show={type:'big',text:'1 dot = 1 million people'};
 e[7].text="But in the middle of Asia, Tibet, Mongolia, Siberia: hardly any dots!";
 e=T.t08.episode;
 e[4].text="Not in 1900. Here is the legend from the corner.";
 e[4].show={type:'table',table:{header:['Colour','Who ruled'],rows:[['Red','Britain'],['Blue','France'],['Orange','The Netherlands'],['Stripes','Spain, then the United States'],['No colour','Siam']]}};
 e=T.t05.episode;e[13].text="And this map card says: towns that once sent gifts to Sukhothai have stopped.";
 e=T.t04.episode;
 e[12].show={type:'table',table:{header:['Card','What it shows'],rows:[['1','Centre: a temple of Dvaravati style'],['2','South, Chaiya: layered stupa and a bronze crowned statue'],['3','Northeast, Phimai: sandstone tower with Hindu gods carved above the door']]}};
 e=T.t09.episode;e[13].show={type:'big',text:'1 : 4,000,000'};
});
edit('g9-social',T=>{
 const tb={type:'table',table:{header:['Net income per year (baht)','Rate on this part'],rows:[['0 - 150,000','0%'],['150,001 - 300,000','5%'],['300,001 - 500,000','10%'],['500,001 - 750,000','15%'],['Above 750,000','Higher, up to 35%']]}};
 const e=T.t11.episode;e[13].show=tb;e[17].show=tb;e[18].show=tb;
});
