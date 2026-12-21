'use strict'
for(const el of all('[data-ico]'))el.outerHTML=tools[el.dataset.ico]
let tables,busy=false
$('discoverRow').hidden=typeof Intl.Segmenter!=='function'
const say=text=>{$('status').textContent=text}
function background(){
  const canvas=$('sky')
  if(!canvas)return
  const S=newScene(0,env(null,innerWidth,innerHeight)),G=init(S.w,S.h)
  canvas.width=S.w;canvas.height=S.h
  drawScene(S,G,1.31)
  canvas.getContext('2d').drawImage(G.cvs,0,0)
}
function mount(data){
  D=data
  sections();dataBook()
  $('game').hidden=false
  $('welcome').hidden=true
  startStory()
  tables=null
  $('welcome').remove()
  document.title=D.year+' LINUX DO · 像素年报'+(D.demo?'（示例）':'')
  window.removeEventListener('resize',background)
  $('start').focus({preventScroll:true})
}
async function read(file){
  if(!file||busy||D)return
  busy=true
  $('picker').hidden=false
  $('browse').disabled=$('demo').disabled=true
  $('settings').hidden=true
  $('excerpts').checked=$('discover').checked=false
  $('name').value=''
  tables=null
  say('正在本地解压…')
  try{
    const tmp=await Archive.unpack(file,say)
    const years=Rewind.available(tmp)
    if(!years.length)throw Error('没有识别到访问记录或非私信发言。')
    $('year').replaceChildren(...years.map(y=>new Option(String(y),String(y))))
    $('picker').hidden=true
    $('settings').hidden=false
    say('')
    tables=tmp
  }catch(err){say(err.message)}
  finally{busy=false;$('browse').disabled=$('demo').disabled=false}
}
$('browse').onclick=$('change').onclick=()=>$('archive').click()
$('archive').onchange=e=>{read(e.target.files[0]);e.target.value=''}
$('demo').onclick=()=>mount(exampleData())
$('run').onclick=()=>{
  if(busy||!tables)return
  busy=true
  $('run').disabled=true
  say('正在整理年度数据…')
  setTimeout(()=>{
    try{
      mount(Rewind.summarize(tables,+$('year').value,{name:$('name').value,excerpts:$('excerpts').checked,discover:$('discover').checked}))
    }catch(err){
      console.error(err)
      busy=false
      $('run').disabled=false
      say('无法生成年报。'+err.message)
    }
  },30)
}
for(const type of ['dragover','drop','dragleave']){
  document.addEventListener(type,e=>{
    e.preventDefault()
    if(D)return
    $('welcome').classList.toggle('drag',type==='dragover')
    if(type==='drop')read(e.dataTransfer.files[0])
  })
}
window.addEventListener('resize',background)
background()
