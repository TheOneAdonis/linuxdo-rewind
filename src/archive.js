'use strict'
// Read the four CSVs directly from the central directory. Never extract a path.
const Archive = (() => {
  const wanted = ['user_archive','visits','likes','badges']
  const limit = 128 * 1024 * 1024
  const utf8 = new TextDecoder('utf-8', {fatal:true})
  function check(ok, message='ZIP 结构不完整，请使用原始导出包。') {
    if (!ok) throw Error(message)
  }
  const lut = Uint32Array.from({length:256}, (_,n) => {
    for (let b=0;b<8;b++) n = (n>>>1) ^ ((n&1) ? 0xedb88320 : 0)
    return n>>>0
  })
  function csv(text) {
    const lines=[]
    let row=[], field='', quoted=false, headers
    function flush() {
      row.push(field)
      if (row.length>1 || field) {
        if (!headers) {
          headers=row.map(x=>x.trim())
          check(new Set(headers).size===headers.length,'CSV 表头重复。')
        } else {
          check(row.length===headers.length,'CSV 行的列数与表头不符。')
          const item=Object.create(null)
          headers.forEach((name,i)=>{if(name!=='post_cooked') item[name]=row[i]})
          lines.push(item)
          check(lines.length<=500000,'单表超过 50 万行。')
        }
      }
      row=[];field=''
    }
    for (let i=0;i<text.length;i++) {
      const c=text[i]
      if (quoted && c==='"' && text[i+1]==='"') {field+='"'; i++}
      else if (c==='"' && (quoted || !field)) quoted=!quoted
      else if (!quoted && c===',') {row.push(field);field=''}
      else if (!quoted && (c==='\r'||c==='\n')) flush()
      else field+=c
    }
    check(!quoted,'CSV 引号没有闭合。')
    if (row.length||field) flush()
    return lines
  }
  async function unpack(file,progress=()=>{}) {
    check(file.size<=limit,'压缩包超过 128 MiB。')
    const data=await file.arrayBuffer(),view=new DataView(data)
    const u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true)
    const slice=(p,n)=>{
      check(p>=0 && p+n<=data.byteLength)
      return new Uint8Array(data,p,n)
    }
    let end=data.byteLength-22
    while(end>=Math.max(0,data.byteLength-65557) &&
          (u32(end)!==0x06054b50 || end+22+u16(end+20)!==data.byteLength)) end--
    check(end>=Math.max(0,data.byteLength-65557),'没有找到 ZIP 目录。')
    check(!u16(end+4)&&!u16(end+6)&&u16(end+10)!==65535,'暂不支持分卷或 ZIP64。')
    const tables=Object.create(null)
    let at=u32(end+16),remaining=limit
    for(let n=0;n<u16(end+10);n++){
      check(at+46<=end && u32(at)===0x02014b50)
      const name=utf8.decode(slice(at+46,u16(at+28))).split('/').pop()
      const entry=at
      at+=46+u16(at+28)+u16(at+30)+u16(at+32)
      const key=name.replace(/\.csv$/i,'')
      if (!wanted.includes(key)||key===name) continue
      check(!tables[key],'归档含多份同名数据表。')
      progress('正在读取 '+name)
      const method=u16(entry+10),size=u32(entry+24),local=u32(entry+42)
      check(!(u16(entry+8)&1) && [0,8].includes(method),'需使用未加密的 Store 或 Deflate 压缩包。')
      check(size<=remaining,'所需表格解压后合计超过 128 MiB。')
      check(local+30<=end && u32(local)===0x04034b50)
      const start=local+30+u16(local+26)+u16(local+28)
      let stream=new Blob([slice(start,u32(entry+20))]).stream()
      if(method===8) {
        try {stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))}
        catch {throw Error('此浏览器不支持本地解压，请使用新版 Chrome 或 Firefox。')}
      }
      const reader=stream.getReader(),out=new Uint8Array(size)
      let offset=0,crc=-1
      for(;;){
        const {value,done}=await reader.read()
        if(done) break
        if(offset+value.length>size){await reader.cancel();throw Error('解压长度不符。')}
        out.set(value,offset);offset+=value.length
        for(const byte of value) crc=lut[(crc^byte)&255]^(crc>>>8)
      }
      check(offset===size && (~crc>>>0)===u32(entry+16),'数据表校验失败。')
      remaining-=offset
      tables[key]=csv(utf8.decode(out))
    }
    check(tables.user_archive || tables.visits,'未找到 user_archive.csv 或 visits.csv。')
    for(const k of wanted) tables[k]??=[]
    return tables
  }
  return {csv,unpack}
})()
if(typeof module!=='undefined') module.exports=Archive
