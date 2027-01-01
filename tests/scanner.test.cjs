const fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const filename=path.join(__dirname,'../reference/ReceiptSync-Cinematic-Scanner-v4.html');
const html=fs.readFileSync(filename,'utf8');
const embedded=html.match(/data:image\/png;base64,([a-zA-Z0-9+/=]+)/);
assert(embedded,'embedded hero photo missing');
const png=Buffer.from(embedded[1],'base64');assert.equal(png.readUInt32BE(0),0x89504e47);assert.equal(png.subarray(12,16).toString(),'IHDR');
const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
assert(width>=1200&&height>=600);assert(png.subarray(-8,-4).toString()==='IEND');assert.equal(html.split(embedded[0]).length-1,1);
class El{
constructor(id=''){this.id=id;this.children=[];this.events={};this.value='';this.style={};this.hidden=false;this._text='';this.className='';this.isConnected=true;this.disabled=false;const classes=new Set(id==='home'?['active']:[]);this.classList={toggle:(k,b)=>b?classes.add(k):classes.delete(k),contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)}}
set textContent(x){this._text=x;this.children=[]}get textContent(){return this._text+this.children.map(e=>e.textContent).join('')}
append(...e){this.children.push(...e)}replaceChildren(...e){this._text='';this.children=e}setAttribute(k,v){this[k]=v}addEventListener(n,f){(this.events[n]??=[]).push(f)}
emit(n,e={target:this}){for(const f of this.events[n]??[])f(e)}click(){this.emit('click')}focus(){}querySelectorAll(){return []}}
const elements=new Map(),$=id=>{if(!elements.has(id))elements.set(id,new El(id));return elements.get(id)};
const quotas=[$('homeQuota'),new El('resultQuota')];$('samplePaper').content={cloneNode(){return new El('paper')}};$('gate').hidden=true;$('scanState').hidden=true;
const document={getElementById:$,querySelectorAll:s=>s==='.view'?['home','loading','result'].map($):quotas,createElement:()=>new El,addEventListener(){},activeElement:null};
const window={scrollTo(){},addEventListener(){}},store=new Map(),localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
let seq=1,jobs=new Map;const setTimeout=(f,ms)=>{jobs.set(seq,{f,ms});return seq++},clearTimeout=id=>jobs.delete(id);const run=(ms)=>{const selected=[...jobs].filter(([,j])=>j.ms<=ms).sort((a,b)=>a[1].ms-b[1].ms);for(const [i,j] of selected)if(jobs.delete(i))j.f()};
const URL={createObjectURL:()=> 'blob:test',revokeObjectURL(){}};
const modular=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.match(modular,/Tax-ready records/);assert(!modular.includes('Reads six languages'));assert.match(modular,/assets\/hero-receipt-scan\.png/);assert.deepEqual(fs.readFileSync(path.join(__dirname,'../assets/hero-receipt-scan.png')),png);
const script=fs.readFileSync(path.join(__dirname,'../assets/animation-data.js'),'utf8');new Function('window',script)(window);
assert.deepEqual(window.ReceiptSyncMotion.scan,JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/receipt-scan.lottie.json'),'utf8')));
assert.deepEqual(window.ReceiptSyncMotion.complete,JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/receipt-complete.lottie.json'),'utf8')));
const js=fs.readFileSync(path.join(__dirname,'../scanner.js'),'utf8');new Function('document','window','localStorage','setTimeout','clearTimeout','URL',js)(document,window,localStorage,setTimeout,clearTimeout,URL);
const check=n=>{assert.match(quotas[1].textContent,new RegExp(n+' of 3'));assert.match(quotas[0].textContent,new RegExp((3-n)+' of 3 free scans available'));};
$('reset').click();check(0);$('sample').click();assert.equal($('scanState').hidden,false);run(1250);assert.equal($('scanProcessing').hidden,false);run(4275);assert.equal($('scanComplete').hidden,false);check(0);run(5000);assert($('result').classList.contains('active'));check(0);assert.equal($('scanState').hidden,true);
$('merchant').value='Edited merchant';$('merchant').emit('input');assert.match($('sheetrow').textContent,/Edited merchant/);
for(let i=1;i<=3;i++){$('testScan').click();assert($('home').classList.contains('active'));assert.equal($('scanState').hidden,false);assert.equal($('dropIdle').hidden,true);assert.equal($('sample').disabled,true);check(i-1);run(1250);assert.match($('scanDescription').textContent,/Extracting/);run(2800);assert.match($('scanDescription').textContent,/spreadsheet/);run(4275);assert.equal($('scanComplete').hidden,false);check(i-1);run(4999);check(i-1);run(5000);check(i);assert($('result').classList.contains('active'));assert.equal($('scanState').hidden,true);}
assert.match($('ctaTitle').textContent,/3 free scans/);$('testScan').click();assert.equal($('gate').hidden,false);$('keepViewing').click();assert.equal($('gate').hidden,true);assert($('result').classList.contains('active'));
$('reset').click();check(0);
$('file').emit('change',{target:{files:[{name:'test.png',type:'image/png',size:500}],value:'test.png'}});assert.equal($('scanState').hidden,false);assert.equal($('liveReceipt').children[0].src,'blob:test');run(5000);check(1);assert.match($('filename').textContent,/test.png/);
$('file').emit('change',{target:{files:[{name:'test.exe',type:'application/octet-stream',size:500}],value:''}});check(1);assert.match($('homeError').textContent,/Choose a JPG/);
$('testScan').click();$('reset').click();run(5000);check(0);assert($('home').classList.contains('active'));assert($('scanState').hidden);
const loaded=[]; window.lottie={loadAnimation(opts){loaded.push(opts);return {addEventListener(name,cb){if(name==='DOMLoaded')cb()},destroy(){}}}}; $('testScan').click();assert.equal(loaded[0].loop,true);assert.match(loaded[0].animationData.nm,/scan motion/);run(4275);assert.equal(loaded[1].loop,false);assert.match(loaded[1].animationData.nm,/scan completion/);run(5000);check(1);assert($('result').classList.contains('active')); console.log('PASS: embedded PNG '+width+'x'+height+'; sample without quota; scanning animation states & 5-second delay with completion transition; edited spreadsheet; three scans; fourth-scan gate; uploaded receipt preview; invalid file rejection; reset cancels in-flight scan.');
