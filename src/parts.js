const v=(d,w=16)=>'<svg aria-hidden="true" fill="currentColor" shape-rendering="crispEdges" viewBox="0 0 '+w+' '+w+'"><path d="'+d+'"/></svg>'
const tools={
 mute:v('M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h2v2h-2zM14 5h2v2h-2zM12 7h2v2h-2zM10 9h2v2h-2zM14 9h2v2h-2z'),
 music:v('M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h2v6h-2zM12 2h2v2h-2zM14 4h2v8h-2zM12 12h2v2h-2z'),
 grid:v('M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z'),
 x:v('M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z'),
 play:v('M3 1h3v2h3v2h3v2h3v2h-3v2H9v2H6v2H3z'),
 chev:v('M1 2h3v2h3v2h2V4h3V2h3v3h-3v2H9v2H7V7H4V5H1zM1 8h3v2h3v2h2v-2h3V8h3v3h-3v2H9v2H7v-2H4v-2H1z'),
 down:v('M6 1h4v8h2V7h2V5h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2v-2H0V5h2v2h2v2h2z'),
 replay:v('M1 2h2v2h2V2h8v2h2v2h1v6h-2v2h-2v1H5v-2H3v-2h3v1h6v-2h1V6h-2V5H6v2h2v2H1z'),
 left:v('M6 1h3v3H7v2h9v4H7v2h2v3H6v-2H4v-2H2V9H0V7h2V5h2V3h2z'),
 heart:icon('heart'),download:icon('download'),chart:icon('chart'),book:icon('book')
}
tools.up=tools.down.replace('<svg ','<svg style="transform:rotate(180deg)" ')
function panel(i,title){
 let parts={
 1:'<div class="paperCal"><div class="coils"><i></i><i></i><i></i><i></i></div><div class="calbar"><b>活跃轨迹</b><div class="pick" id="calpick"></div></div><div class="calmain"><div id="days"></div><div class="readout"><button id="calLeft" aria-label="前一天">‹</button><span id="when" aria-live="polite"></span><button id="calRight" aria-label="后一天">›</button></div><div class="calkey"><span>'+D.year+'.01.01 — '+md(D.cutoff)+'</span><div id="tones"></div></div></div></div>',
 10:'<div class="face"><div class="picks"><div class="pick" id="readUnit"></div><div class="pick" id="period"></div></div><div id="rplot"></div><div class="plotstrip" id="readInfo"></div><small>统计截至 '+md(D.cutoff)+' · 对照上一年同期</small></div>',
 11:'<div class="face"><div class="pick" id="quarters"></div><div id="web"></div><div class="radKey"><span>本季</span><span>全年均值</span><span>外圈为各项季度峰值</span></div></div>',
 12:'<div class="face"><div class="picks"><b>活跃分区</b><div class="pick" id="catBy"></div></div><div id="rankList"></div><div class="ranknav"><button id="rankPrev" aria-label="上一组分区">‹</button><span id="rankInd"></span><button id="rankNext" aria-label="下一组分区">›</button></div></div>',
 13:'<div class="face"><div class="picks"><b>年度词云</b><div class="pick" id="wordsBy"></div></div><div id="cloud"></div><div class="wordinfo"><div id="wordstat"></div><div id="wave"></div></div></div>',
 14:'<div class="filmcase"><div class="rail"></div><div class="filmframe"><div class="filmtop"><span id="filmTime"></span><span id="filmLikes"></span></div><div id="filmBody" aria-live="polite"></div><div class="filmEnd"><button id="prevClip" aria-label="上一条高光">◀</button><span id="clipNum"></span><button id="nextClip" aria-label="下一条高光">▶</button></div></div><div class="rail"></div></div>'
 }
 return parts[i]?'<aside class="visual part" aria-label="'+title+' · 互动视图">'+parts[i]+'</aside>':''
}
