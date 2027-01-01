
(() => {
const $=id=>document.getElementById(id);
const QUOTA=3, KEY='receiptsync-animation-prototype-used-v4';
const ids=['merchant','date','amount','tax','category','currency'];
const fixture={merchant:'The Corner Café',date:'2027-01-01',amount:'24.50',tax:'2.23',category:'Food & drink',currency:'USD'};
let used=0, working=false, previewURL=null, scanURL=null, view='home', timer=null, stageTimer=null, stageTimer2=null, completionTimer=null, focusBefore=null, motionPhase='idle', motionInstance=null, motionParent=null;
try { const n=Number(localStorage.getItem(KEY)); if(Number.isInteger(n)) used=Math.min(QUOTA,Math.max(0,n)); } catch {}
function quota(){
  document.querySelectorAll('[data-quota]').forEach(el=>{
    el.replaceChildren();
    const home=el.id==='homeQuota';const t=document.createElement('span');t.textContent=home?(QUOTA-used)+' of '+QUOTA+' free scans available':used+' of '+QUOTA+' free scans used';
    const d=document.createElement('span');d.className='dots';d.setAttribute('aria-hidden','true');
    for(let i=0;i<QUOTA;i++){const dot=document.createElement('i');if(home){if(i<QUOTA-used)dot.className='available';}else if(i<used)dot.className='used';d.append(dot);}
    if(home)el.append(d,t);else el.append(t,d);
  });
}
function show(name){
  document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id===name));
  view=name;window.scrollTo(0,0);
}
function showGate(){
  $('keepViewing').textContent=view==='result'?'Keep viewing my results':'Back to demo';
  focusBefore=document.activeElement;
  $('gate').hidden=false;$('closeGate').focus();
}
function closeGate(){
  $('gate').hidden=true;
  if(focusBefore && focusBefore.isConnected)focusBefore.focus();
}
function updateCount(n){used=n;try{localStorage.setItem(KEY,String(n));}catch{}quota();}
function cleanupPreview(){if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}}
function error(msg){$('homeError').textContent=msg;$('homeError').style.display=msg?'block':'none';}
function sheet(){
  const data=ids.map(id=>$(id).value);
  $('sheetrow').replaceChildren();
  for(let i=0;i<5;i++){const td=document.createElement('td');td.textContent=data[i];$('sheetrow').append(td);}
}
function renderResult(file,kind){
  cleanupPreview();$('receiptPreview').replaceChildren();
  if(file){
    previewURL=URL.createObjectURL(file);const img=document.createElement('img');img.src=previewURL;img.alt='Locally selected receipt';$('receiptPreview').append(img);
    $('filename').textContent=file.name+' · Local image preview';
  }else{
    $('receiptPreview').append($('samplePaper').content.cloneNode(true));$('filename').textContent='Sample receipt · Fictional example';
  }
  Object.entries(fixture).forEach(([k,v])=>$(k).value=v);sheet();
  $('copyStatus').textContent='';
  $('resultNotice').textContent=kind==='sample'?'Sample preview — this does not consume a free scan.':file?'Your file is previewed locally. Extracted values are fixed sample data, not the contents of your receipt.':'Simulated completed scan — fixed sample data; one test credit used.';
  $('ctaTitle').textContent=used===QUOTA?'You’ve used your 3 free scans.':'Want to keep everything organized?';
  $('ctaDescription').textContent=used===QUOTA?'Keep scanning, save your receipts and sync them automatically to Google Sheets with a ReceiptSync account.':'Scan more receipts or start your free trial to save your receipts and sync them automatically to Google Sheets.';
  $('another').textContent=used===QUOTA?'See what’s next':'Scan another ('+(QUOTA-used)+' left)';
  show('result');quota();
}

const scanAnimationData=window.ReceiptSyncMotion.scan;
const completeAnimationData=window.ReceiptSyncMotion.complete;
function destroyMotion(){
  if(motionInstance){try{motionInstance.destroy();}catch{} motionInstance=null;}
  if(motionParent){motionParent.classList.remove('lottie-ready');motionParent=null;}
}
function playMotion(phase){
  destroyMotion();motionPhase=phase;
  if(typeof window.matchMedia==='function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(!window.lottie||typeof window.lottie.loadAnimation!=='function')return;
  const iconId=phase==='complete'?'successMotion':'scanMotion',hostId=phase==='complete'?'successLottieHost':'scanLottieHost';
  const host=$(hostId),parent=$(iconId);motionParent=parent;
  try{
    const anim=window.lottie.loadAnimation({container:host,renderer:'svg',loop:phase==='scan',autoplay:true,animationData:JSON.parse(JSON.stringify(phase==='complete'?completeAnimationData:scanAnimationData)),rendererSettings:{preserveAspectRatio:'xMidYMid meet'}});
    motionInstance=anim;anim.addEventListener('DOMLoaded',()=>{if(motionInstance===anim&&motionPhase===phase)parent.classList.add('lottie-ready');});
  }catch{destroyMotion();}
}
$('lottiePlayerRuntime').addEventListener('load',()=>{if(working&&(motionPhase==='scan'||motionPhase==='complete'))playMotion(motionPhase);});
function stopScanVisual(){
  for(const id of [stageTimer,stageTimer2,completionTimer])if(id!==null)clearTimeout(id);
  stageTimer=stageTimer2=completionTimer=null;destroyMotion();motionPhase='idle';
  if(scanURL){URL.revokeObjectURL(scanURL);scanURL=null;}
  $('liveReceipt').replaceChildren();$('scanProcessing').hidden=false;$('scanComplete').hidden=true;$('scanState').hidden=true;$('dropIdle').hidden=false;$('sample').disabled=false;$('dropZone').setAttribute('aria-busy','false');
}
function scan(file=null,kind='test'){
  if(working)return;
  if(kind!=='sample'&&used>=QUOTA){showGate();return;}
  if(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)){show('home');error('Choose a JPG, PNG or WebP image.');return;}
    if(file.size>10*1024*1024){show('home');error('Please choose an image smaller than 10 MB.');return;}
  }
  error('');working=true;show('home');$('dropIdle').hidden=true;$('scanState').hidden=false;$('scanProcessing').hidden=false;$('scanComplete').hidden=true;$('sample').disabled=true;$('dropZone').setAttribute('aria-busy','true');$('liveReceipt').replaceChildren();
  if(file){scanURL=URL.createObjectURL(file);const im=document.createElement('img');im.src=scanURL;im.alt='Uploaded receipt scan preview';$('liveReceipt').append(im);}else{$('liveReceipt').append($('samplePaper').content.cloneNode(true));}
  $('scanTitle').textContent='Scanning your receipt…';$('scanDescription').textContent='Getting your receipt ready for extraction.';playMotion('scan');
  stageTimer=setTimeout(()=>{if(working)$('scanDescription').textContent='Extracting merchant, date, amount and tax…';},1250);
  stageTimer2=setTimeout(()=>{if(working)$('scanDescription').textContent='Preparing your spreadsheet preview…';},2800);
  completionTimer=setTimeout(()=>{if(working){$('scanProcessing').hidden=true;$('scanComplete').hidden=false;playMotion('complete');}},4275);
  timer=setTimeout(()=>{timer=null;working=false;stopScanVisual();if(kind!=='sample')updateCount(Math.min(QUOTA,used+1));renderResult(file,kind);},5000);
}
function home(){if(working){clearTimeout(timer);timer=null;working=false;}stopScanVisual();closeGate();show('home');}
$('brand').addEventListener('click',home);
$('freeTools').addEventListener('click',()=>{home();$('choose').focus();});
$('back').addEventListener('click',home);
$('choose').addEventListener('click',()=>used>=QUOTA?showGate():$('file').click());
$('file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)scan(f,'upload');});
const dz=$('dropZone');
['dragenter','dragover'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.add('dragging');}));
['dragleave','drop'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.remove('dragging');}));
dz.addEventListener('drop',e=>{const f=e.dataTransfer.files[0];if(f)scan(f,'upload');});
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>e.preventDefault());
$('sample').addEventListener('click',()=>scan(null,'sample'));
$('testScan').addEventListener('click',()=>scan(null,'test'));
$('another').addEventListener('click',()=>used>=QUOTA?showGate():home());
$('reset').addEventListener('click',()=>{home();cleanupPreview();updateCount(0);error('');});
$('closeGate').addEventListener('click',closeGate);
$('keepViewing').addEventListener('click',closeGate);
$('gate').addEventListener('click',e=>{if(e.target===$('gate'))closeGate();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('gate').hidden)closeGate();if(e.key==='Tab'&&!$('gate').hidden){const f=[...$('gate').querySelectorAll('button,a')];if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus();}}});
ids.forEach(id=>$(id).addEventListener('input',sheet));
$('copy').addEventListener('click',async()=>{const text=ids.join('\t')+'\n'+ids.map(id=>$(id).value).join('\t');try{await navigator.clipboard.writeText(text);$('copyStatus').textContent='Copied.';}catch{$('copyStatus').textContent='Clipboard unavailable in this browser.';}});
window.addEventListener('beforeunload',cleanupPreview);
quota();
})();
