const $ = id => document.getElementById(id);
const lib = ExcalidrawLib;
const css = Object.entries(fonts).map(([name,url]) =>
  '@font-face{font-family:"'+name.split('-')[0]+'";src:url('+url+')}').join('\n');
document.head.appendChild(document.createElement('style')).textContent = css;
let frames = [], elements, files, background, version = 0;

function demo() {
  const items = lib.convertToExcalidrawElements([
    {type:'rectangle',x:40,y:40,width:440,height:200,backgroundColor:'#b2f2dd',fillStyle:'solid'},
    {type:'text',x:100,y:100,text:'01   Overview',fontSize:36},
    {type:'ellipse',x:340,y:155,width:110,height:65,backgroundColor:'#ffcb69',fillStyle:'solid'}
  ]);
  items[0].frameId = 'overview';
  const frame = {type:'frame',angle:0,x:0,y:0,width:520,height:280,id:'overview',name:'全景'};
  return {elements:[...items,frame,{...frame,id:'detail',name:'局部',x:310,y:135,width:170,height:100}]};
}

function clearPage() {
  $('page').hidden = $('save').hidden = true;
  $('save').removeAttribute('href');
}

async function show(index) {
  if (!frames[index]) return;
  const token = ++version, f = frames[index];
  clearPage();
  $('list').selectedIndex = index;
  $('prev').disabled = index === 0;
  $('next').disabled = index === frames.length-1;
  $('status').textContent = '正在绘制…';
  try {
    await Promise.all(['Virgil','Cascadia','Assistant'].map(n=>document.fonts.load('16px '+n)));
    const svg = await lib.exportToSvg({elements,files,exportingFrame:f,
      appState:{exportBackground:false,exportEmbedScene:false}});
    svg.querySelector('.style-fonts').textContent = css;
    const scale = Math.min(2, 4096/Math.max(f.width,f.height));
    const width = Math.max(1, Math.round(f.width*scale));
    const height = Math.max(1, Math.round(f.height*scale));
    svg.setAttribute('width',width);
    svg.setAttribute('height',height);
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
    try { await img.decode(); } finally { URL.revokeObjectURL(img.src); }
    if (version !== token) return;
    const canvas = $('page');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = background;
    ctx.fillRect(0,0,width,height);
    ctx.drawImage(img,0,0);
    canvas.hidden = false;
    canvas.setAttribute('aria-label',$('list').value);
    $('status').textContent = (index+1)+' / '+frames.length+' · 包含范围内未绑定的内容';
    $('save').href = '#';
    $('save').download = 'frame-'+(index+1)+'.png';
    $('save').hidden = false;
  } catch(err) {
    if (version === token) $('status').textContent = '绘制失败 · '+err.message;
  }
}

async function load(file) {
  const token = ++version;
  clearPage();
  frames = [];
  $('intro').hidden = false;
  $('controls').hidden = true;
  $('status').textContent = '正在读取…';
  try {
    const scene = file ? JSON.parse(await file.text()) : demo();
    if (token !== version) return;
    if (!Array.isArray(scene?.elements)) throw Error('请选择 Excalidraw JSON 画布');
    const active = scene.elements.filter(e=>!e.isDeleted);
    const ids = new Set();
    files = scene.files || {};
    background = scene.appState?.viewBackgroundColor || '#ffffff';
    if (!CSS.supports('color',background)) throw Error('无效背景色');
    for (const e of active) {
      if (!e.id || typeof e.id !== 'string' || ids.has(e.id) ||
          ![e.x,e.y,e.width,e.height,e.angle].every(Number.isFinite)) throw Error('元素 ID 或坐标无效');
      ids.add(e.id);
      if (e.type === 'frame') {
        if (e.angle || e.width<=0 || e.height<=0) throw Error('不支持旋转或空画框');
      } else if (!['line','arrow','freedraw','rectangle','ellipse','diamond','text','image'].includes(e.type)) {
        throw Error('不支持的元素类型 · '+e.type);
      }
      if (e.type === 'image') {
        const data = files[e.fileId]?.dataURL;
        if (!/^data:image\/(png|jpeg|webp|gif);base64,/i.test(data)) throw Error('图片缺失或格式不支持');
        const image = new Image();
        image.src = data;
        await image.decode();
        if (token !== version) return;
      }
    }
    // Drop ownership only in the playback copy. The frame is the viewport.
    elements = active.filter(e=>e.type!=='frame').map(e=>({...e,frameId:null,link:null}));
    const views = active.filter(e=>e.type==='frame');
    if (!views.length || !elements.length) throw Error('需要画框和可放映的图形');
    $('list').replaceChildren(...views.map((f,i)=>new Option((i+1)+' · '+(f.name||f.id))));
    frames = views;
    $('intro').hidden = true;
    $('controls').hidden = false;
    await show(0);
  } catch(err) {
    if (token === version) $('status').textContent = '打开失败 · '+err.message;
  }
}
$('open').onclick = ()=>$('file').click();
$('file').onchange = e=>{if(e.target.files.length) load(e.target.files[0]); e.target.value='';};
$('demo').onclick = ()=>load();
$('list').onchange = e=>show(e.target.selectedIndex);
$('prev').onclick = ()=>show($('list').selectedIndex-1);
$('next').onclick = ()=>show($('list').selectedIndex+1);
$('full').onclick = ()=>$('stage').requestFullscreen().catch(()=>{$('status').textContent='浏览器不允许全屏';});
document.ondragover = e=>e.preventDefault();
document.ondrop = e=>{e.preventDefault(); if(e.dataTransfer.files.length) load(e.dataTransfer.files[0]);};
document.onkeydown = e=>{
  if (!frames.length || e.altKey || e.ctrlKey || e.metaKey || e.target === $('list')) return;
  if (e.key==='ArrowLeft') $('prev').click();
  if (e.key==='ArrowRight') $('next').click();
  if (e.key.toLowerCase()==='f' && !document.fullscreenElement) $('full').click();
};

$('save').onclick = ()=>{ $('save').href = $('page').toDataURL(); };
