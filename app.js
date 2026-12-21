                                                                                           
                                                                                                                                                                                                                                                                                              
const $=(s       )=>document.querySelector(s)       
const esc=(s    )=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const data=(window       ).LIB, all       =data.books
const simplify=(t       )=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const number=(n    )=>Number(n).toLocaleString('zh-CN')
const series=Object.fromEntries(all.map(w=>[w.id,w]))
const txt=(w     )=>[w.title,w.zh,w.author,...w.aliases,w.id].map(simplify).join(' ')
const index=new Map(all.map(w=>[w,txt(w)]))
const side=(x       )=>x<33?'左侧':x>66?'右侧':'中部'
const zones={'展示架':'靠近 C 区','杂志柜':'D 区左侧','蓝箱旁纸箱':'后排 · 蓝箱左侧','蓝箱':'后排 · 两处纸箱之间','蓝箱旁杂志箱':'后排 · 蓝箱右侧（估计）','玻璃柜旁书堆':'沿后排玻璃柜','J柜前纸箱':'J 区前方（估计）'}
const where=(c     )=>c.l?c.s+' · 第 '+c.l+' 层'+(c.x>=0?' · '+side(c.x):''):c.s+(zones[c.s]?' · '+zones[c.s]:' · 具体位置待核')
const issueText=(v       ,kind       )=>!v?(kind==='杂志'?'期号待核对':'卷号待核对'):v==='单'?'单册':/^\d+$/.test(v)&&kind==='杂志'?'第 '+v+' 期':v
const vol=(v       )=>v==='单'?'单册':!v?'卷期待核':/^\d+$/.test(v)?'第 '+v+' 卷':v
const order=(a     ,b     )=>a.s.localeCompare(b.s,'zh-CN',{numeric:true})||a.l-b.l||a.x-b.x
const ui={kind:'',lang:'',tag:'',year:'',shelf:'',layer:'',page:1}
let tester=(w     ,c     )=>true
let results      =[], chosen     , activeCopy     
const per=24
const total=all.reduce((s,w)=>s+w.copies.length,0)
$('#footer').textContent='馆藏快照 '+data.date+'　·　'+number(all.length)+' 种书刊　·　'+number(total)+' 条馆藏记录　·　位置以现场为准'
const set=(k       ,v       )=>{ui[k]=v;if(k==='shelf')ui.layer='';ui.page=1;render()}
function options(id,label,ar){
 return '<select aria-label="'+label+'" data-filter="'+id+'"><option value="">'+label+'</option>'+ar.map(x=>'<option '+(ui[id]===x?'selected':'')+' value="'+esc(x)+'">'+esc(x)+(id==='year'?' 年代':id==='layer'?' 层':'')+'</option>').join('')+'</select>'
}
const tags=[...new Set(all.flatMap(w=>w.tags))].sort()
const years=[...new Set(all.map(w=>w.year).filter(y=>/^\d{4}$/.test(y)).map(y=>y.slice(0,3)+'0'))].sort().reverse()
const codes=[...new Set(all.flatMap(w=>w.copies.map(c=>c.s)))].sort()
function filters(){
 $('#filters').innerHTML='<nav>'+['','漫画','轻小说','杂志','画集','其他'].map(t=>'<button data-kind="'+t+'" aria-pressed="'+(ui.kind===t)+'">'+(t||'全部')+'</button>').join('')+'</nav><div>'+options('tag',ui.tag?'再选题材':'全部题材',tags.filter(t=>!ui.tag.split('|').includes(t)))+options('lang','实物语言',['中文','日文','韩文','待核'])+options('year','作品年代',years)+options('shelf','全部书架',codes)+(/^[A-O]\d$/.test(ui.shelf)?options('layer','全部层位',['1','2','3','4','5','6','7','8']):'')+'</div>'
 $('#active').innerHTML=ui.tag.split('|').filter(Boolean).map(t=>'<button data-untag="'+esc(t)+'">'+esc(t)+' ×</button>').join('')+(Object.entries(ui).some(([k,v])=>k!=='page'&&v)||$('#q').value?'<button data-reset>清除检索条件 ×</button>':'')
}
function mapSVG(pick=''){
 const block=(name,x,y,w,h=29,label=name,vertical=false)=>{
   const zone=name in zones, clickable=!zone||codes.includes(name)
   if(!zone&&data.map?.[name])[x,y]=data.map[name]
   const active=clickable?' data-shelf="'+name+'" tabindex="0" role="button" aria-label="浏览 '+name+'"':''
   return '<g class="'+(zone?'zone':'cell')+(name===pick?' sel':'')+'"'+active+'><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4"/><text x="'+(x+w/2)+'" y="'+(y+h/2+(vertical?0:4))+'"'+(vertical?' style="writing-mode:vertical-rl;letter-spacing:4px"':'')+'>'+label+'</text></g>'
 }
 let s='<svg class="plan" viewBox="0 0 400 452" aria-label="馆内相对位置示意图，入口在上方"><path d="M63 8H6V445H394V8H132" fill="none" stroke="#98adaf" stroke-width="3"/><text x="97" y="17">入口 ↓</text>'
 for(let i=0;i<5;i++)s+=block('A'+(i+1),145+i*46,18,43)
 for(let i=0;i<3;i++)s+=block('B'+(3-i),14,18+i*32,36)
 for(let i=0;i<2;i++)s+=block('C'+(2-i),14,121+i*32,36)
 s+='<g fill="#e8eeef"><rect x="119" y="61" width="236" height="50" rx="10"/><rect x="92" y="129" width="110" height="34" rx="6"/></g><g fill="#cfdddd"><rect x="134" y="75" width="39" height="22" rx="5"/><rect x="300" y="75" width="39" height="22" rx="5"/></g><text x="237" y="91">阅览区</text><text x="147" y="151">服务台</text>'
 s+=block('展示架',13,190,51,27)+block('杂志柜',14,223,38,148,'杂志柜',true)
 for(let i=0;i<6;i++){
   const y=177+Math.floor(i/2)*74+(i%2)*31
   for(let j=0;j<5;j++)s+=block('DEFGHI'[i]+(5-j),72+j*40,y,37)
   for(let j=0;j<2;j++)s+=block('JKLMNO'[i]+(2-j),297+j*37,y,34)
 }
 s+='<text transform="translate(380 270) rotate(90)">窗　边</text>'
 s+=block('蓝箱旁纸箱',13,396,86,32)+block('蓝箱',103,396,48,32)+block('蓝箱旁杂志箱',155,396,100,32)+block('玻璃柜旁书堆',259,396,128,32)+block('J柜前纸箱',290,130,84,32)
 return s+'<text x="200" y="441">玻 璃 柜</text></svg>'
}
function guide(){
 const extra=codes.filter(c=>!/^[A-O]\d$/.test(c)&&!(c in zones))
 return '<div class="maphead"><h2>馆内导览</h2><span>点架号或区域看书</span></div>'+mapSVG(ui.shelf)+'<div class="otherzones">'+extra.map(c=>'<button data-shelf="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div><p class="hint">入口在上方。示意图不按比例，箱装和堆放位置为估计。相邻两排是同一组书架的两面。面对书架，从上往下数层。</p>'
}
function elevation(c){
 if(!c.l)return ''
 let row=''
 for(let i=0;i<8;i++) {
   const y=3+i*17
   row+='<text x="11" y="'+(y+11)+'">'+(i+1)+'</text><rect x="27" y="'+y+'" width="240" height="15" fill="'+(i+1===c.l?'#cbe9df':'#eef2f4')+'"/>'
   if(i+1===c.l)row+='<rect x="'+(c.x<0?27:c.x<33?27:c.x>66?187:107)+'" y="'+y+'" width="'+(c.x<0?240:80)+'" height="15" fill="#ffb936"/>'
 }
 return '<svg class="front" viewBox="0 0 290 143" aria-label="'+esc(where(c))+'">'+row+'</svg>'
}
function render(){
 const text=$('#q').value.trim(), words=text.split(/\s+/).filter(Boolean).map(simplify),sort=$('#sort').value
 filters()
 results=[]
 for(const w of all){
   if(ui.kind&&ui.kind!==w.kind||ui.tag&&!ui.tag.split('|').every(t=>w.tags.includes(t))||ui.year&&Number(ui.year)!==Math.floor(+w.year/10)*10)continue
   const key=index.get(w) 
   const rest=words.filter(a=>!key.includes(a)||/^(第?\d+[卷册期号]?|[a-o]\d)$/i.test(a))
   let cs=w.copies.filter(c=>{
    if(!tester(w,c)||ui.shelf&&c.s!==ui.shelf||ui.lang&&c.lang!==ui.lang||ui.layer&&String(c.l)!==ui.layer)return false
    return rest.every(q=>{
      const sv=simplify(c.v)
      const weekly=c.v.match(/^(\d{4})年(\d+)(?:・(\d+)合併)?号$/)
      const request=q.match(/^(\d{4})年?第?(\d{1,2})[期号]?$/)
      if(weekly&&request&&weekly[1]===request[1]&&weekly.slice(2).includes(request[2]))return true
      const month=q.match(/^(\d{4})年?(\d{1,2})月?$/)
      if(month&&w.kind==='杂志'){
        const parts=c.v.match(/(\d{4})[年./-](\d{1,2})(月|$)/)
        if(parts&&month[1]===parts[1]&&Number(month[2])===Number(parts[2]))return true
      }
      const match=q.match(/^第?(\d+)[卷册期号]?$/)
      if(match&&w.kind==='杂志'&&/^\d{4}年\d+・\d+合併号$/.test(c.v)&&c.v.slice(5,-3).split('・').includes(match[1]))return true
      if(match)return (!!sv&&Number(sv)===Number(match[1]))||(['','一','二','三','四','五','六','七','八','九','十'].indexOf(sv)>0&&['','一','二','三','四','五','六','七','八','九','十'].indexOf(sv)===Number(match[1]))||(match[1].length===4&&sv.startsWith(match[1]))||sv.includes('总'+match[1]+'期')||sv.includes('年'+match[1]+'号')||key.split(' ').includes(q)
      return q===simplify(c.s)||key.split(' ').includes(q)||sv.includes(q)||key.split(' ').some(t=>q===t+sv||q===t+'第'+sv+'卷'||q===t+sv+'卷')
    })
   })
   if(!cs.length)continue
   cs.sort(order)
   const score=cs.length+Number(!!w.zh)*4+Number(!!w.summary)*4+Number(!!w.bgm)*2+(text&&key.split(' ').includes(simplify(text))?999:0)
   results.push({w,cs,score})
 }
 results.sort((a,b)=>sort==='shelf'?order(a.cs[0],b.cs[0]):sort==='title'?(a.w.zh||a.w.title).localeCompare(b.w.zh||b.w.title,'zh-CN'):sort==='year'?(+b.w.year||0)-(+a.w.year||0):sort==='volume'?b.cs.length-a.cs.length:b.score-a.score)
 const pages=Math.max(1,Math.ceil(results.length/per));ui.page=Math.min(ui.page,pages)
 $('#count').innerHTML=(ui.shelf?esc(ui.shelf)+(/^[A-O]\d$/.test(ui.shelf)?' 架':''):'馆藏书目')+' <small>'+number(results.length)+' 种</small>'
 $('#list').innerHTML=results.slice((ui.page-1)*per,ui.page*per).map(({w,cs},i)=>{
    const colors=['#0a685e','#2c4a86','#ad543d','#7a4e78','#28738b','#855825']
    const loc=cs[0]
    return '<button class="entry" data-book="'+(i+(ui.page-1)*per)+'"><span class="spine" style="--ink:'+colors[parseInt(w.id[0],16)%colors.length]+'">'+esc(w.kind)+'</span><span class="name"><strong>'+esc((w.zh||w.title)+(w.translated?'（暂译）':''))+'</strong>'+(w.zh&&w.zh!==w.title?'<em>'+esc(w.title)+'</em>':'')+'<small>'+esc([w.author,w.year&&w.year+' 年',[...new Set(cs.map(c=>c.lang))].join(' / ')].filter(Boolean).join('　'))+'</small></span><span class="loc"><b>'+esc(loc.s)+(loc.l?' · '+loc.l+' 层':'')+'</b><small>'+cs.length+' 条馆藏</small></span><span class="chev">›</span></button>'
 }).join('')||'<div class="empty">没有找到匹配的书刊<p>试试原名、作者名或更短的关键词。</p><button data-reset>查看全部馆藏</button></div>'
 $('#paging').innerHTML=pages>1?'<button data-step="-1" '+(ui.page===1?'disabled':'')+'>上一页</button>'+ui.page+' / '+pages+'<button data-step="1" '+(pages===ui.page?'disabled':'')+'>下一页</button>':''
 $('#guide').innerHTML=guide()
}
const closeBtn='<button class="close" aria-label="关闭" data-close>×</button>'
function modal(body){
 const d=$('#other');d.innerHTML=closeBtn+body;if(!d.open)d.showModal();d.scrollTop=0
}
function openBook(w     ,c     ){
 chosen=w;activeCopy=c
 const sources=[['bgm','Bangumi',w.bgm,'https://bgm.tv/subject/'],['zh','中文维基百科',w.wikiZh,'https://zh.wikipedia.org/?curid='],['ja','日文维基百科',w.wikiJa,'https://ja.wikipedia.org/?curid=']]
 sources.push(['ota','おたくま経済新聞',w.otakuma?w.otakuma+'.html':'','https://otakuma.net/archives/'],['ml','MANGAL',w.mangal,'https://mangal-db.com/manga/'],['mp','マンガペディア',w.pedia,'https://mangapedia.com/'])
 const links=sources.filter(([k,,id])=>k==='ml'||k==='mp'||k==='ota'?typeof id==='string'&&!!id:Number.isInteger(id)&&Number(id)>0).map(([k,name,id,url])=>'<a target="_blank" rel="noreferrer" href="'+esc(String(url)+id)+'">'+(k===w.summarySource?'简介来源 · ':'')+name+' ↗</a>').join('')
 const translated=w.summaryOriginal&&w.summary!==w.summaryOriginal
 const intro=w.summary?'<p class="abstract">'+esc(w.summary)+'</p>'+(translated?'<details class="source"><summary>日文机译 · 查看原文摘录</summary><p lang="ja">'+esc(w.summaryOriginal)+'</p></details>':w.summaryOriginal?'<small>日文原文摘录</small>':'<small>中文摘录 · 已转简体</small>'):'<p class="hint">暂无可核对的简介。</p>'
 const groups=new Map()
 const shown=w.copies.filter(a=>tester(w,a)||a===c)
 for(const a of shown.sort(order)){
   const label=[a.lang,a.imprint,a.pubyear].filter(Boolean).join(' · ')+' · '+a.s+(a.l?' 架 / 第 '+a.l+' 层':'')
   if(!groups.has(label))groups.set(label,[])
   groups.get(label).push(a)
 }
 const d=$('#detail')
 d.innerHTML=closeBtn+'<div class="spread"><div><p class="kicker">'+esc(w.kind)+'　'+esc(w.author||'作者待补')+'　'+esc(w.year||'年代待补')+'</p><h2>'+esc((w.zh||w.title)+(w.translated?'（暂译）':''))+'</h2><div class="original">'+esc(w.zh&&w.zh!==w.title?w.title:'')+'</div><div class="chips">'+w.tags.map(t=>'<button data-tag="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div>'+intro+(links?'<div class="links">'+links+'</div>':'')+'<button data-jump class="mobile outline">查看位置图 ↓</button><h3>馆藏位置 <small>'+shown.length+' 条</small></h3><div class="volumes">'+[...groups].map(([label,ar])=>'<h4>'+esc(label)+'</h4>'+ar.map(a=>'<button data-copy="'+w.copies.indexOf(a)+'" aria-pressed="'+(a===c)+'">'+esc(issueText(a.v,w.kind))+'</button>').join('')).join('')+'</div><div id="tools"></div></div><section id="position"></section></div>'
 if(!d.open)d.showModal()
 d.scrollTop=0;locate(c)
 
}
const animage2016={2:1888653,3:1888654,4:1888655,6:1888657,7:1888658,8:1888659,9:1888660,10:1888661,11:1888662}
function locate(c){
 const month=c.v.match(/^2016年(\d{1,2})月号$/)
 const issuePage=chosen.title==='アニメージュ'&&chosen.kind==='杂志'&&month&&animage2016[+month[1]]
 activeCopy=c
 history.replaceState(null,'','#'+chosen.id+'-'+chosen.copies.indexOf(c))
 for(const b of document.querySelectorAll('[data-copy]'))b.setAttribute('aria-pressed',String(chosen.copies[Number(b.getAttribute('data-copy'))]===c))
 $('#position').innerHTML='<strong>'+esc(where(c))+'</strong><div class="selected">'+esc(c.lang)+' · '+esc(!c.v||chosen.kind==='杂志'?issueText(c.v,chosen.kind):vol(c.v))+'</div>'+(issuePage?'<a class="issueLink" target="_blank" rel="noreferrer" href="https://www.cdjapan.co.jp/product/NEOBK-'+issuePage+'">CDJapan · 本期资料 ↗</a>':'')+elevation(c)+mapSVG(c.s)+'<p class="hint">按拍摄时的位置标注，无法反映实时借阅情况。</p>'
 document.dispatchEvent(new CustomEvent('located',{detail:{w:chosen,c}}))
}
function dismiss(){for(const el of document.querySelectorAll('dialog[open]'))(el                     ).close()}
$('#detail').onclose=()=>{if(location.hash)history.replaceState(null,'',location.href.split('#')[0])}
document.addEventListener('click',e=>{
 const el=(e.target           ).closest('button,[data-shelf]')               
 if(!el)return
 const z=el.dataset
 if('untag' in z)set('tag',ui.tag.split('|').filter(x=>x!==z.untag).join('|'))
 if('kind' in z)set('kind',z.kind )
 if('reset' in z){$('#q').value='';for(const k of Object.keys(ui))ui[k]='';set('kind','')}
 if('step' in z){ui.page+=Number(z.step);render();$('#results').scrollIntoView()}
 if('book' in z){const {w,cs}=results[Number(z.book)];openBook(w,cs[0])}
 if('jump' in z)$('#position').scrollIntoView({block:'start'})
 if('copy' in z){locate(chosen.copies[Number(z.copy)]);if(innerWidth<=740)$('#position').scrollIntoView({block:'start'})}
 if('shelf' in z||'tag' in z){dismiss();$('#q').value='';Object.assign(ui,{kind:'',layer:'',lang:'',shelf:'',tag:'',year:''});set(z.tag?'tag':'shelf',z.tag||z.shelf );window.scrollTo(0,0)}
 if('close' in z)(el.closest('dialog')                     ).close()
})
document.addEventListener('keydown',e=>{if((e.target           ).matches('[data-shelf]')&&['Enter',' '].includes(e.key)){e.preventDefault();(e.target           ).dispatchEvent(new MouseEvent('click',{bubbles:true}))}})
$('#filters').onchange=e=>set(e.target.dataset.filter,e.target.dataset.filter==='tag'&&ui.tag?ui.tag+'|'+e.target.value:e.target.value)
$('#sort').onchange=()=>{ui.page=1;render()}
$('#find').onsubmit=e=>{e.preventDefault();ui.page=1;render();$('#q').blur()}
let timer
$('#q').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{ui.page=1;render()},160)}
$('#browse').onclick=()=>modal(guide())
$('#about').onclick=()=>modal('<h2>怎么找书</h2><p>按中日文书名、作者或架号搜索，用空格分隔卷号。例如「灌篮高手 5」。选择一本书，再点卷号查看具体架位。卷号按摆放顺序显示，重复数字可能是复本。</p><p>地图按拍摄时的相对位置绘制。面向标牌，从上往下数层。黄色区域表示大致位置。未确认卷号不代表缺藏。</p><p>本索引由志愿者整理。部分书名翻译、题材和年代经模型辅助整理，年份仅作作品年代参考。</p><p>简介只选用已匹配条目的摘录，可能经过繁简转换、节选或日文机译。详情页提供匹配的 Bangumi、维基百科、MANGAL 和マンガペディア作品链接，标有「简介来源」的链接可查看原文。未找到可靠来源的简介留空。</p><p>条目资料见 <a href="https://bgm.tv/about/copyright" target="_blank" rel="noreferrer">Bangumi 版权说明</a>。维基百科贡献者提供的文本及其译文按 <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> 共享。</p>')
render()
const [startBook,startIndex]=location.hash.slice(1).split('-')
const initial=Object.hasOwn(series,startBook)?series[startBook]:undefined
if(initial)openBook(initial,initial.copies[Number(startIndex)]||initial.copies[0])
