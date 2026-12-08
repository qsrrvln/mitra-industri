const KEY='petaMitraSMKBM-v1';
let D=load();
function clean(a){if(!Array.isArray(a))return null;const seen=new Set();const out=[];
 for(const r of a){const n=Number(r?.n);if(!Number.isInteger(n)||n<1||seen.has(n)||typeof r.nm!=='string')return null;seen.add(n);
  const str=v=>typeof v==='string'?v:'', num=v=>typeof v==='number'&&isFinite(v)?v:null;
  const la=num(r.la),lo=num(r.lo);
  out.push({n,nm:r.nm,kontak:str(r.kontak),hp:str(r.hp),al:str(r.al),s:'ABCDEFG'.includes(r.s)&&r.s?.length===1?r.s:'G',mou:str(r.mou),ks:[...'KPIMR'].filter(k=>str(r.ks).includes(k)).join(''),w:str(r.w)||'x',la:lo===null?null:la,lo:la===null?null:lo})}
 return out.sort((a,b)=>a.n-b.n)}
function load(){try{const a=clean(JSON.parse(localStorage.getItem(KEY)));if(a)return a}catch(e){}return clean(AWAL)}
function save(){D.sort((a,b)=>a.n-b.n);try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){toast('Perubahan TIDAK tersimpan di browser ini. Klik "Simpan cadangan".')}stats()}
const ST={A:['Mitra Resmi (MoU/PKS)','#15803d'],B:['Disetujui PKL','#1d4ed8'],C:['Audiensi','#7e22ce'],D:['Sudah Dihubungi','#0e7490'],E:['Menunggu Respons','#b45309'],F:['Kuota Penuh/Ditolak','#be123c'],G:['Belum Ada Status','#6b7280']};
const KS={K:'Penyelarasan Kurikulum',P:'PKL',I:'Kunjungan Industri',M:'Magang Guru/Murid',R:'Rekrutmen Tenaga Kerja'};
// [barat, timur, selatan, utara]
const REG={all:['Semua wilayah',106.4,110.7,-7.4,-6.0],bd:['Bandung Raya',107.52,107.83,-6.99,-6.85],bk:['Bekasi–Karawang–Purwakarta',107.02,107.56,-6.53,-6.25],jk:['Jakarta',106.76,106.98,-6.33,-6.11],bg:['Bogor',106.64,106.93,-6.55,-6.34],tg:['Tangerang',106.50,106.65,-6.24,-6.15],cr:['Cirebon–Majalengka',108.13,108.65,-6.82,-6.65],sm:['Semarang',110.22,110.54,-7.22,-6.96]};
const SCHOOL={la:-6.906,lo:107.797};
const K=1, X=lo=>lo, Y=la=>-Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI;
const toLat=y=>(2*Math.atan(Math.exp(-y*Math.PI/180))-Math.PI/2)*180/Math.PI;
const ESRI='https://server.arcgisonline.com/ArcGIS/rest/services/';
const MODE={sat:{layers:['World_Imagery','Reference/World_Transportation','Reference/World_Boundaries_and_Places'],attr:'Citra © Esri, Maxar, Earthstar Geographics, dan komunitas pengguna GIS'},
 jalan:{layers:['World_Street_Map'],attr:'Peta © Esri, HERE, Garmin, kontributor OpenStreetMap, dan komunitas pengguna GIS'},simpel:{layers:[],attr:''}};
let mode='sat', okTile=0, badTile=0, placing=null;
const cache=new Map();
function tiles(){
 const box=$('tiles'),m=MODE[mode],[w,h]=size(),s=view.s;
 box.classList.toggle('off',!m.layers.length);$('attr').textContent=m.attr;$('attr').hidden=!m.attr;
 const z=Math.max(3,Math.min(18,Math.round(Math.log2(s*360/256)))),n=2**z,u=360/n,px=u*s;
 const x0=view.cx-w/2/s,y0=view.cy-h/2/s,need=new Set();
 m.layers.forEach((layer,li)=>{
  for(let i=Math.floor((x0+180)/u);i<=Math.floor((x0+w/s+180)/u);i++)
  for(let j=Math.floor((y0+180)/u);j<=Math.floor((y0+h/s+180)/u);j++){
   if(i<0||j<0||i>=n||j>=n)continue;
   const key=`${layer}/${z}/${j}/${i}`;need.add(key);let im=cache.get(key);
   if(!im){im=new Image();im.alt='';im.draggable=false;im.style.zIndex=li+1;
    im.onload=()=>{okTile++};
    im.onerror=()=>{im.style.visibility='hidden';if(++badTile>5&&!okTile&&mode!=='simpel'){setMode('simpel');toast('Citra peta tidak bisa dimuat (cek internet). Menampilkan peta sederhana.')}};
    im.src=`${ESRI}${layer}/MapServer/tile/${z}/${j}/${i}`;cache.set(key,im);box.append(im)}
   const l=Math.floor((-180+i*u-x0)*s),t=Math.floor((-180+j*u-y0)*s);
   Object.assign(im.style,{left:l+'px',top:t+'px',width:Math.ceil(px)+1+'px',height:Math.ceil(px)+1+'px'})}
 });
 for(const[k,im]of cache)if(!need.has(k)){im.onload=im.onerror=null;im.remove();cache.delete(k)}
}
function setMode(m){mode=m;badTile=0;okTile=0;for(const im of cache.values()){im.onload=im.onerror=null;im.remove()}cache.clear();
 $('modes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));draw()}
const wilayah=(la,lo)=>Object.keys(REG).find(k=>k!=='all'&&lo>=REG[k][1]&&lo<=REG[k][2]&&la>=REG[k][3]&&la<=REG[k][4])||'x';
const svg=document.getElementById('map'), $=id=>document.getElementById(id);
const on=new Set(['A']); let region='all', sel=null, view={cx:0,cy:0,s:1};
const size=()=>[svg.clientWidth||800,svg.clientHeight||500];
const shown=()=>D.filter(r=>on.has(r.s)&&(region==='all'||r.w===region));
function fit(a,b,c,d){const[w,h]=size();go({cx:(X(a)+X(b))/2,cy:(Y(c)+Y(d))/2,s:Math.min((w-90)/(X(b)-X(a)),(h-110)/(Y(c)-Y(d)))})}
let anim=0,ready=false;
function go(to){cancelAnimationFrame(anim);
 if(!ready||matchMedia('(prefers-reduced-motion:reduce)').matches){ready=true;view=to;draw();return}
 const from={...view},t0=performance.now();
 const f=now=>{const k=Math.min(1,Math.max(0,(now-t0)/600)),e=1-Math.pow(1-k,3);view={cx:from.cx+(to.cx-from.cx)*e,cy:from.cy+(to.cy-from.cy)*e,s:from.s*Math.pow(to.s/from.s,e)};draw();if(k<1)anim=requestAnimationFrame(f)};
 anim=requestAnimationFrame(f)}
function fitRegion(){let[,a,b,c,d]=REG[region];
 if(region==='all')for(const r of shown())if(r.la!=null){a=Math.min(a,r.lo);b=Math.max(b,r.lo);c=Math.min(c,r.la);d=Math.max(d,r.la)}
 fit(a,b,c,d)}
const P=(la,lo)=>{const[w,h]=size();return[(X(lo)-view.cx)*view.s+w/2,(Y(la)-view.cy)*view.s+h/2]};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function draw(){
 const[w,h]=size(), s=view.s;
 tiles();
 const simple=mode==='simpel';
 svg.style.background=simple?'':'transparent';
 let o='';
 if(simple){
  o=`<defs><filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#1c3a94" flood-opacity=".22"/></filter></defs><g filter="url(#sh)"><g transform="translate(${w/2-view.cx*s},${h/2-view.cy*s}) scale(${s*K},${-s})">`+PROV.map(p=>`<path d="${p}" fill="var(--land)" stroke="var(--edge)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')+'</g></g>';
 }
 const txt=(la,lo,t,sz,extra='')=>{const[x,y]=P(la,lo);return`<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" fill="#5d6879" stroke="#fbfaf5" stroke-width="3" paint-order="stroke" ${extra}>${t}</text>`};
 if(simple&&s<1500){o+=txt(-7.05,107.2,'JAWA BARAT',17,'letter-spacing="4"')+txt(-7.3,109.8,'JAWA TENGAH',17,'letter-spacing="4"')+txt(-6.5,106.15,'BANTEN',14,'letter-spacing="3"')}
 if(simple&&s<1500)[['Jakarta',-6.10,106.83],['Bogor',-6.62,106.80],['Karawang',-6.24,107.30],['Bandung',-7.01,107.61],['Cirebon',-6.66,108.55],['Semarang',-6.95,110.42]].forEach(c=>o+=txt(c[1],c[2],c[0],13,'font-weight="600"'));
 if(simple&&s>=1500)[['Cimahi',-6.872,107.535],['Kota Bandung',-6.925,107.615],['Gedebage',-6.97,107.695],['Cileunyi',-6.925,107.74],['Rancaekek',-6.98,107.775],['Tanjungsari',-6.893,107.797],['Cikarang Barat',-6.27,107.09],['Cikarang Selatan',-6.375,107.14],['Karawang',-6.30,107.30],['Ciampel',-6.41,107.34],['Purwakarta',-6.53,107.44],['Jakarta Utara',-6.13,106.89],['Jakarta Timur',-6.22,106.90],['Jakarta Selatan',-6.27,106.81],['Citeureup',-6.47,106.89],['Gunung Sindur',-6.36,106.70],['Sentul',-6.53,106.85],['Jatiuwung',-6.18,106.57],['Palimanan',-6.69,108.43],['Majalengka',-6.80,108.20],['Mundu',-6.77,108.60],['Mijen',-7.06,110.32],['Ungaran',-7.13,110.41],['Bergas',-7.19,110.44]].forEach(c=>o+=txt(c[1],c[2],c[0],14,'opacity=".85"'));
 const[sx,sy]=P(SCHOOL.la,SCHOOL.lo);
 const pts=shown().filter(r=>r.la!=null).map(r=>{const[x,y]=P(r.la,r.lo);return{r,ax:x,ay:y,x,y:y-28}});
 // geser pin yang bertumpuk agar semua nomor terbaca
 for(let i=0;i<200;i++)for(let a=0;a<pts.length;a++){const p=pts[a];
  for(let b=a+1;b<pts.length;b++){const q=pts[b];let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d<40){if(d<.1){dx=Math.cos(b);dy=Math.sin(b);d=1}const m=(40-d)/2/d;p.x-=dx*m;p.y-=dy*m;q.x+=dx*m;q.y+=dy*m}}
  let dx=p.x-sx,dy=p.y-sy,d=Math.hypot(dx,dy)||1;if(d<48){p.x+=dx/d*(48-d);p.y+=dy/d*(48-d)}}
 pts.filter(p=>p.r.s==='A'||p.r.n===sel).forEach(p=>{const mx=(sx+p.x)/2,my=(sy+p.y)/2-Math.hypot(p.x-sx,p.y-sy)*.18;o+=`<path class="flow" d="M${sx} ${sy}Q${mx} ${my} ${p.x} ${p.y}" fill="none" stroke="${p.r.n===sel?'#ffc933':simple?'#15803d':'#fff'}" stroke-width="${p.r.n===sel?3.5:2}" opacity=".9"/>`});
 pts.forEach(p=>{if(Math.hypot(p.x-p.ax,p.y-(p.ay-28))>6)o+=`<line x1="${p.ax}" y1="${p.ay}" x2="${p.x}" y2="${p.y}" stroke="#fff" stroke-width="2"/><circle cx="${p.ax}" cy="${p.ay}" r="2.5" fill="#17202e"/>`});
 o+=`<g><title>SMK Budi Mandiri Tanjungsari</title><circle cx="${sx}" cy="${sy}" r="4" fill="#17202e" stroke="#fff" stroke-width="2"/><image href="${$('logo').src}" x="${sx-23}" y="${sy-31}" width="46" height="62"/><text x="${sx}" y="${sy+46}" text-anchor="middle" font-size="13" font-weight="700" fill="#17202e" stroke="#fff" stroke-width="4" paint-order="stroke">SMK Budi Mandiri</text></g>`;
 pts.sort((a,b)=>(a.r.n===sel)-(b.r.n===sel)||a.y-b.y).forEach(p=>{const big=p.r.n===sel,c=ST[p.r.s][1],k=big?1.35:1;o+=`<g class="pin" data-n="${p.r.n}" style="cursor:pointer"><title>${esc(p.r.nm)}</title>${big?`<circle class="pulse" cx="${p.x}" cy="${p.y}" r="30" fill="none" stroke="#ffc933" stroke-width="4"/>`:''}<ellipse cx="${p.x}" cy="${p.y+28}" rx="${8*k}" ry="3" fill="#000" opacity=".35"/><g transform="translate(${p.x} ${p.y}) scale(${k})"><path d="M-9 15L0 28L9 15Z" fill="${c}"/><circle r="19" fill="${c}" stroke="${big?'#ffc933':'#fff'}" stroke-width="2"/><use href="#hs" x="-15" y="-15" width="30" height="30"/><circle cx="15" cy="-13" r="9.5" fill="${c}" stroke="#fff" stroke-width="1.5"/><text x="15" y="-9.5" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${p.r.n}</text></g></g>`});
 const p=pts.find(p=>p.r.n===sel);
 if(p)o+=`<text x="${Math.min(Math.max(p.x,150),w-150)}" y="${p.y-40}" text-anchor="middle" font-size="16" font-weight="700" fill="#17202e" stroke="#fff" stroke-width="5" paint-order="stroke">${esc(p.r.nm)}</text>`;
 svg.innerHTML=o;
}
function panel(){
 const r=D.find(r=>r.n===sel), L=shown();
 let o;
 if(!r)o=`<h2>${L.length} perusahaan ditampilkan</h2><div class="al">Klik nomor di peta atau nama di daftar. Saat presentasi, tombol panah ← → berpindah antar perusahaan.</div>`;
 else o=`<h2>${r.n}. ${esc(r.nm)}</h2><span class="tag" style="background:${ST[r.s][1]};color:#fff">${ST[r.s][0]}</span><div class="al">${r.al?esc(r.al):'Alamat belum tersedia (tidak tampil di peta)'}</div>`
  +(r.s==='A'?`<div>MoU berakhir: <b>${esc(r.mou||'belum diisi')}</b></div>`:'')
  +`<div style="margin-top:6px">${r.ks?[...r.ks].map(k=>`<span class="tag">✓ ${KS[k]}</span>`).join(''):'<span class="al">Belum ada jenis kerja sama tercatat</span>'}</div>`
  +(r.al?`<div><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.nm+', '+r.al)}">Buka di Google Maps</a></div>`:'');
 $('detail').style.setProperty('--accent',r?ST[r.s][1]:'#2d62d8');
 $('detail').innerHTML=o+`<div class="nav"><button id="pv">← Sebelumnya</button><button id="nx">Berikutnya →</button>${r?'<button id="cl">Tutup</button><button id="ed">✏️ Edit data</button><button id="mv">📍 Atur titik</button>':''}</div>`;
 if(r){$('ed').onclick=()=>openForm(r);$('mv').onclick=()=>{placing=r;$('mapbox').classList.add('placing');toast(`Perbesar peta, lalu klik lokasi ${r.nm}.`,()=>stopPlacing())}}
 $('pv').onclick=()=>step(-1);$('nx').onclick=()=>step(1);if(r)$('cl').onclick=()=>{sel=null;panel();fitRegion()};
 $('list').innerHTML=L.map(r=>`<li><button data-n="${r.n}" class="${r.n===sel?'on':''}"><span class="num" style="background:${ST[r.s][1]}">${r.n}</span><span>${esc(r.nm)}${r.la==null?' <em>(tanpa alamat)</em>':''}</span></button></li>`).join('');
 $('list').querySelector('.on')?.scrollIntoView({block:'nearest'});
}
function stopPlacing(){placing=null;$('mapbox').classList.remove('placing')}
function pick(n){stopPlacing();sel=n;const r=D.find(r=>r.n===n);panel();
 if(r.la==null)fitRegion();else{const g=REG[r.w];if(g&&r.w!=='all')fit(g[1],g[2],g[3],g[4]);else fit(r.lo-.08,r.lo+.08,r.la-.06,r.la+.06)}}
function step(d){const L=shown();if(!L.length)return;let i=L.findIndex(r=>r.n===sel);i=i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length;pick(L[i].n)}
function chips(){
 $('filters').innerHTML=Object.entries(ST).map(([k,v])=>`<button data-s="${k}" aria-pressed="${on.has(k)}"><span class="dot" style="background:${v[1]}"></span>${v[0]} (${D.filter(r=>r.s===k).length})</button>`).join('')+`<button data-s="*" aria-pressed="${on.size===7}">Tampilkan semua (${D.length})</button>`;
 $('regions').innerHTML=Object.entries(REG).map(([k,v])=>`<button data-r="${k}" aria-pressed="${region===k}">${v[0]}</button>`).join('');
}
function refresh(){sel=null;chips();panel();fitRegion()}
$('filters').onclick=e=>{const s=e.target.closest('button')?.dataset.s;if(!s)return;
 if(s==='*'){const all=on.size===7;on.clear();(all?['A']:Object.keys(ST)).forEach(k=>on.add(k))}else on.has(s)?on.delete(s):on.add(s);refresh()};
$('regions').onclick=e=>{const r=e.target.closest('button')?.dataset.r;if(r){region=r;refresh()}};
$('list').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.n)};
const zoom=f=>{cancelAnimationFrame(anim);view.s=Math.max(30,Math.min(256*2**18/360,view.s*f));draw()};
$('zi').onclick=()=>zoom(1.4);$('zo').onclick=()=>zoom(1/1.4);
svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15)},{passive:false});
let drag=null;
svg.onpointerdown=e=>{cancelAnimationFrame(anim);drag={x:e.clientX,y:e.clientY,moved:false,n:e.target.closest('.pin')?.dataset.n};svg.setPointerCapture(e.pointerId)};
svg.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<5)return;drag.moved=true;view.cx-=dx/view.s;view.cy-=dy/view.s;drag.x=e.clientX;drag.y=e.clientY;draw()};
svg.onpointerup=e=>{if(drag&&!drag.moved){
  if(placing){const b=svg.getBoundingClientRect(),[w,h]=size();
   const lo=+(view.cx+(e.clientX-b.left-w/2)/view.s).toFixed(6),la=+toLat(view.cy+(e.clientY-b.top-h/2)/view.s).toFixed(6);
   const r=placing,old={la:r.la,lo:r.lo,w:r.w};stopPlacing();Object.assign(r,{la,lo,w:wilayah(la,lo)});save();panel();draw();
   toast('Titik lokasi disimpan',()=>{Object.assign(r,old);save();panel();draw()})}
  else if(drag.n)pick(+drag.n)}drag=null};
$('modes').onclick=e=>{const m=e.target.closest('button')?.dataset.m;if(m)setMode(m)};
svg.onpointercancel=()=>drag=null;
addEventListener('keydown',e=>{if($('mapmain').hidden||$('dlg').open)return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
addEventListener('resize',fitRegion);
$('full').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();p?.catch(()=>{})};
function stats(){$('stats').innerHTML=[[D.filter(r=>r.s==='A').length,'Mitra resmi'],[D.filter(r=>r.s==='B').length,'Disetujui PKL'],[D.length,'Industri terdata']].map(x=>`<div class="stat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');}
const FULL={A:'MoU/PKS Aktif - Mitra Resmi',B:'Disetujui - Penempatan PKL',C:'Proses Audiensi - Penjajakan',D:'Sudah Dihubungi - Komunikasi Awal',E:'Menunggu Respons - Follow-up',F:'Belum Tersedia - Kouta Penuh atau Ditolak',G:'(Belum ada status)'};
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const toISO=t=>{const m=/^(\d{1,2}) (\S+) (\d{4})$/.exec(t);const i=m?BLN.indexOf(m[2]):-1;return i<0?'':`${m[3]}-${String(i+1).padStart(2,'0')}-${m[1].padStart(2,'0')}`};
const fromISO=v=>{const[y,m,d]=v.split('-').map(Number);return`${d} ${BLN[m-1]} ${y}`};
const opts=sel=>Object.entries(FULL).map(([k,v])=>`<option value="${k}" ${k===sel?'selected':''}>${v}</option>`).join('');
let tm;
function toast(msg,undo){const el=$('toast');el.textContent=msg;el.hidden=false;
 if(undo){const b=document.createElement('button');b.textContent='Urungkan';b.onclick=()=>{el.hidden=true;undo()};el.append(b)}
 clearTimeout(tm);tm=setTimeout(()=>el.hidden=true,undo?10000:4000)}
function table(){
 const q=$('q').value.trim().toLowerCase(),f=$('fs').value;
 const L=D.filter(r=>(!f||r.s===f)&&(!q||[r.nm,r.kontak,r.hp,r.al].join(' ').toLowerCase().includes(q)));
 $('count').textContent=`${L.length} dari ${D.length} data`;
 $('rows').innerHTML=L.map(r=>`<tr data-n="${r.n}"><td class="c">${r.n}</td><td><button class="cell" data-a="edit" data-fokus="nm">${esc(r.nm)||'<i>isi nama</i>'}</button></td><td><button class="cell" data-a="edit" data-fokus="kontak">${esc(r.kontak)||'<i>isi PIC</i>'}</button></td><td><button class="cell" data-a="edit" data-fokus="hp">${esc(r.hp)||'<i>isi no HP</i>'}</button></td><td style="max-width:300px">${esc(r.al)}</td>
 <td><select data-f="s" style="--c:${ST[r.s][1]}" aria-label="Status ${esc(r.nm)}">${opts(r.s)}</select></td><td class="c">${esc(r.mou)}</td>`
 +[...'KPIMR'].map(k=>`<td class="c"><input type="checkbox" data-k="${k}" aria-label="${KS[k]} ${esc(r.nm)}" ${r.ks.includes(k)?'checked':''}></td>`).join('')
 +`<td class="act"><button data-a="edit">✏️ Edit</button> <button class="del" data-a="del">Hapus</button></td></tr>`).join('')||'<tr><td colspan="13">Tidak ada data yang cocok.</td></tr>';
}
$('rows').onchange=e=>{const el=e.target,r=D.find(r=>r.n===+el.closest('tr').dataset.n);
 const f=el.dataset.f;
 if(f==='nm'||f==='kontak'||f==='hp'){const v=el.value.trim();if(f==='nm'&&!v){el.value=r.nm;return toast('Nama Perusahaan tidak boleh kosong.')}r[f]=v;save();return toast('Tersimpan')}
 if(f==='s')r.s=el.value;else r.ks=[...'KPIMR'].filter(k=>k===el.dataset.k?el.checked:r.ks.includes(k)).join('');
 save();table();toast('Tersimpan')};
$('rows').onclick=e=>{const btn=e.target.closest('[data-a]');if(!btn)return;const a=btn.dataset.a;const r=D.find(r=>r.n===+e.target.closest('tr').dataset.n);
 if(a==='edit')return openForm(r,btn.dataset.fokus);
 D=D.filter(x=>x!==r);save();table();toast(`${r.nm} dihapus`,()=>{if(D.some(x=>x.n===r.n))r.n=Math.max(...D.map(x=>x.n))+1;D.push(r);save();table()})};
let editing=null;const F=$('form').elements;
$('fks').insertAdjacentHTML('beforeend',[...'KPIMR'].map(k=>`<label><input type="checkbox" name="ks" value="${k}">${KS[k]}</label>`).join(''));
function openForm(r,fokus){editing=r;$('form').reset();$('ferr').textContent='';
 $('ftitle').textContent=r?'Ubah data industri':'Tambah industri';
 F.s.innerHTML=opts(r?r.s:'G');
 F.n.value=r?r.n:Math.max(0,...D.map(x=>x.n))+1;
 if(r){for(const k of['nm','kontak','hp','al'])F[k].value=r[k];F.mou.value=toISO(r.mou);F.pos.value=r.la==null?'':`${r.la}, ${r.lo}`;
  $('form').querySelectorAll('[name=ks]').forEach(c=>c.checked=r.ks.includes(c.value))}
 infoTitik();$('dlg').showModal();F[fokus||'nm'].focus()}
$('add').onclick=()=>openForm(null);$('cancel').onclick=()=>$('dlg').close();
function bacaTitik(teks){
 let s=teks.trim();if(!s)return null;
 try{s=decodeURIComponent(s)}catch(e){}
 const N='(-?\\d{1,3}(?:\\.\\d+)?)', pair=N+'\\s*,[\\s+]*'+N;
 const sah=(a,b)=>{a=+a;b=+b;return a>=-11&&a<=6.5&&b>=94&&b<=141.5?{la:+a.toFixed(6),lo:+b.toFixed(6)}:{err:'Koordinat berada di luar wilayah Indonesia.'}};
 let m=[...s.matchAll(new RegExp('!3d'+N+'!4d'+N,'g'))].pop();
 if(m)return sah(m[1],m[2]);
 m=new RegExp('[?&](?:q|query|ll|destination|center)=(?:loc:)?\\s*'+pair).exec(s)||new RegExp('/(?:search|place|dir)/'+pair).exec(s)||new RegExp('@'+pair).exec(s)||new RegExp('^\\(?\\s*'+pair+'\\s*\\)?$').exec(s);
 if(m)return sah(m[1],m[2]);
 const d=[...s.matchAll(/(\d+)\s*°\s*(\d+)\s*['′]\s*([\d.]+)\s*["″]\s*([NSEWLUBT])/gi)];
 if(d.length===2){const v=x=>(+x[1]+x[2]/60+x[3]/3600)*(/[SWB]/i.test(x[4])?-1:1);return sah(v(d[0]),v(d[1]))}
 if(/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs|share\.google)/i.test(s))return{err:'Ini link pendek, koordinatnya tidak bisa dibaca. Buka link itu di browser, tunggu petanya muncul, lalu salin alamat panjang dari kotak alamat dan tempel di sini.'};
 return{err:'Koordinat tidak ditemukan. Tempel alamat panjang Google Maps atau angka koordinat, contoh: -6.9060, 107.7970'};
}
function infoTitik(){const p=bacaTitik($('form').elements.pos.value),el=$('posinfo');
 el.className='full '+(p?.err?'err':'ok');
 el.textContent=!p?'':p.err?p.err:`✓ Titik terbaca: ${p.la}, ${p.lo}`}
$('form').elements.pos.oninput=infoTitik;
$('cari').onclick=()=>{const F=$('form').elements,q=[F.nm.value,F.al.value].filter(Boolean).join(', ');
 window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q),'_blank','noopener')};
function simpan(){const err=m=>$('ferr').textContent=m;
 const n=+F.n.value,nm=F.nm.value.trim(),pos=F.pos.value.trim();
 if(!Number.isInteger(n)||n<1)return err('NO harus berupa angka bulat mulai dari 1.');
 if(D.some(x=>x!==editing&&x.n===n))return err(`NO ${n} sudah dipakai.`);
 if(!nm)return err('Nama Perusahaan wajib diisi.');
 let la=null,lo=null,w='x';
 if(pos){const p=bacaTitik(pos);if(p.err)return err(p.err);
  la=p.la;lo=p.lo;w=editing&&editing.la===la&&editing.lo===lo?editing.w:wilayah(la,lo)}
 const rec={n,nm,kontak:F.kontak.value.trim(),hp:F.hp.value.trim(),al:F.al.value.trim(),s:F.s.value,
  mou:F.mou.value?fromISO(F.mou.value):(editing&&!toISO(editing.mou)?editing.mou:''),
  ks:[...$('form').querySelectorAll('[name=ks]:checked')].map(c=>c.value).join(''),la,lo,w};
 if(editing)Object.assign(editing,rec);else D.push(rec);
 on.add(rec.s);save();table();$('dlg').close();
 toast(la===null?'Data tersimpan (belum ada titik peta)':'Data tersimpan dan masuk ke peta');
 if(la!==null&&!$('data').hidden){const b=document.createElement('button');b.textContent='Lihat di peta';b.onclick=()=>{$('toast').hidden=true;region='all';tab(false);pick(n)};$('toast').append(b);clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,10000)}
 if(!$('mapmain').hidden){if(sel!==null&&editing)sel=n;chips();panel();draw()}}
$('simpan').onclick=simpan;
$('form').onsubmit=e=>e.preventDefault();
$('form').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();simpan()}};
$('q').oninput=table;$('fs').onchange=table;
$('fs').innerHTML='<option value="">Semua status</option>'+Object.entries(FULL).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
function unduh(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('csv').onclick=()=>{
 const cell=v=>{v=String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};
 const hp=v=>/^\d+$/.test(v)?`"=""${v}"""`:cell(v);
 const head=['NO','NAMA PERUSAHAAN','NAMA LENGKAP','NO HANDPHONE','ALAMAT PERUSAHAAN','STATUS','TANGGAL BERAKHIRNYA MOU',...Object.values(KS)];
 const body=D.map(r=>[r.n,cell(r.nm),cell(r.kontak),hp(r.hp),cell(r.al),cell(r.s==='G'?'':FULL[r.s]),cell(r.mou),...[...'KPIMR'].map(k=>r.ks.includes(k)?'Ya':'')].join(';'));
 unduh('daftar-industri.csv','\ufeffsep=;\r\n'+[head.join(';'),...body].join('\r\n'),'text/csv;charset=utf-8')};
$('bak').onclick=()=>unduh('cadangan-industri.json',JSON.stringify(D,null,1),'application/json');
$('res').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 let a=null;try{a=clean(JSON.parse(await f.text()))}catch(x){}
 if(!a)return toast('File cadangan tidak valid.');
 const old=D;D=a;save();table();toast('Cadangan dipulihkan',()=>{D=old;save();table()})};
$('reset').onclick=()=>{const old=D;D=clean(AWAL);save();table();toast('Data kembali ke data awal',()=>{D=old;save();table()})};
function tab(data){$('data').hidden=!data;$('mapmain').hidden=data;$('tools').hidden=data;
 $('tabData').setAttribute('aria-pressed',data);$('tabMap').setAttribute('aria-pressed',!data);
 if(data)table();else refresh()}
$('tabMap').onclick=()=>tab(false);$('tabData').onclick=()=>tab(true);
stats();
chips();panel();fitRegion();
