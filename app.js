                                                                                           
                                                                                                                                                                                       
const $=(s       )=>document.querySelector(s)       
const esc=(s    )=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const data=(window       ).LIB, all       =data.books
const simplify=(t       )=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const number=(n    )=>Number(n).toLocaleString('zh-CN')
const series=Object.fromEntries(all.map(w=>[w.id,w]))
const txt=(w     )=>[w.title,w.zh,w.author,...w.aliases,w.id].map(simplify).join(' ')
const index=new Map(all.map(w=>[w,txt(w)]))
const side=(x       )=>x<33?'左侧':x>66?'右侧':'中部'
const where=(c     )=>c.l?c.s+' · 第 '+c.l+' 层'+(c.x>=0?' · '+side(c.x):''):c.s+' · 具体位置待核'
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
 $('#filters').innerHTML='<nav>'+['','漫画','轻小说','杂志','画集','其他'].map(t=>'<button data-kind="'+t+'" aria-pressed="'+(ui.kind===t)+'">'+(t||'全部')+'</button>').join('')+'</nav><div>'+options('tag',ui.tag?'再选题材':'全部题材',tags.filter(t=>!ui.tag.split('|').includes(t)))+options('lang','实物语言',['中文','日文','待核'])+options('year','作品年代',years)+options('shelf','全部书架',codes)+(ui.shelf?options('layer','全部层位',['1','2','3','4','5','6','7','8']):'')+'</div>'
 $('#active').innerHTML=ui.tag.split('|').filter(Boolean).map(t=>'<button data-untag="'+esc(t)+'">'+esc(t)+' ×</button>').join('')+(Object.entries(ui).some(([k,v])=>k!=='page'&&v)||$('#q').value?'<button data-reset>清除检索条件 ×</button>':'')
}
function mapSVG(pick=''){
 const rows=[['J','D'],['K','E'],['L','F'],['M','G'],['N','H'],['O','I']]
 const block=(s,x,y,w=41,h=29)=>{if(data.map?.[s])[x,y]=data.map[s];return '<g class="cell '+(s===pick?'sel':'')+'" data-shelf="'+s+'" tabindex="0" role="button" aria-label="浏览 '+s+' 架"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4"/><text x="'+(x+w/2)+'" y="'+(y+h/2+4)+'">'+s+'</text></g>'}
 let s='<svg class="plan" viewBox="0 0 400 363" aria-label="馆内相对位置示意图"><path d="M65 8H6V356H394V8H128" fill="none" stroke="#98adaf" stroke-width="3"/><text x="97" y="16">入口 ↓</text>'
 for(let i=0;i<5;i++)s+=block('A'+(i+1),141+i*46,18,43)
 for(let i=0;i<3;i++)s+=block('B'+(3-i),16,18+i*32,34)
 for(let i=0;i<2;i++)s+=block('C'+(2-i),16,121+i*32,34)
 s+='<path d="M58 101H367" stroke="#b5c5c7" stroke-dasharray="3 6"/><text x="116" y="76">阅览区</text><g fill="#dce7e7"><circle cx="178" cy="72" r="11"/><circle cx="211" cy="72" r="11"/><rect x="286" y="60" width="74" height="22" rx="4"/></g><text x="323" y="76">服务台</text>'
 rows.forEach(([a,b],i)=>{
   let y=116+Math.floor(i/2)*77+(i%2)*31
   for(let j=0;j<2;j++)s+=block(a+(j+1),65+j*37,y,34)
   for(let j=0;j<5;j++)s+=block(b+(j+1),166+j*41,y,38)
 })
 return s+'<text transform="translate(30 263) rotate(-90)">窗　 边</text><text x="225" y="347">储 物 柜</text></svg>'
}
function guide(){
 return '<div class="maphead"><h2>馆内导览</h2><span>点架号看书</span></div>'+mapSVG(ui.shelf)+'<div class="otherzones">'+codes.filter(c=>!/^[A-O]\d$/.test(c)).map(c=>'<button data-shelf="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div><p class="hint">按照片绘制，非等比例。相邻两排是同一组书架的两面。面对书架，从上往下数层。</p>'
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
      const month=q.match(/^(\d{4})年?(\d{1,2})月?$/)
      if(month&&w.kind==='杂志'){
        const parts=c.v.match(/(\d{4})[年./-](\d{1,2})(月|$)/)
        if(parts&&month[1]===parts[1]&&Number(month[2])===Number(parts[2]))return true
      }
      const match=q.match(/^第?(\d+)[卷册期号]?$/)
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
 $('#count').innerHTML=(ui.shelf?esc(ui.shelf)+' 架':'馆藏书目')+' <small>'+number(results.length)+' 种</small>'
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
 const link='https://bgm.tv/'+(w.bgm?'subject/'+Number(w.bgm):'subject_search/'+encodeURIComponent(w.title)+'?cat=1')
 const ndl=/^https:\/\/ndlsearch\.ndl\.go\.jp\/books\/[\w-]+$/.test(w.ndl)?w.ndl:'https://ndlsearch.ndl.go.jp/search?keyword='+encodeURIComponent(w.title)
 const groups=new Map()
 const shown=w.copies.filter(a=>tester(w,a)||a===c)
 for(const a of shown.sort(order)){
   const label=[a.lang,a.imprint,a.pubyear].filter(Boolean).join(' · ')+' · '+a.s+(a.l?' 架 / 第 '+a.l+' 层':'')
   if(!groups.has(label))groups.set(label,[])
   groups.get(label).push(a)
 }
 const d=$('#detail')
 d.innerHTML=closeBtn+'<div class="spread"><div><p class="kicker">'+esc(w.kind)+'　'+esc(w.author||'作者待补')+'　'+esc(w.year||'年代待补')+'</p><h2>'+esc((w.zh||w.title)+(w.translated?'（暂译）':''))+'</h2><div class="original">'+esc(w.zh&&w.zh!==w.title?w.title:'')+'</div><div class="chips">'+w.tags.map(t=>'<button data-tag="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div><p>'+esc(w.summary||'简介待补充。')+'</p><div class="links"><a target="_blank" rel="noreferrer" href="'+esc(link)+'">Bangumi '+(w.bgm?'条目':'搜索')+' ↗</a><a target="_blank" rel="noreferrer" href="'+esc(ndl)+'">NDL '+(w.ndl?'书目':'搜索')+' ↗</a></div><button data-jump class="mobile outline">查看位置图 ↓</button><h3>馆藏位置 <small>'+shown.length+' 条</small></h3><div class="volumes">'+[...groups].map(([label,ar])=>'<h4>'+esc(label)+'</h4>'+ar.map(a=>'<button data-copy="'+w.copies.indexOf(a)+'" aria-pressed="'+(a===c)+'">'+esc(issueText(a.v,w.kind))+'</button>').join('')).join('')+'</div><div id="tools"></div></div><section id="position"></section></div>'
 if(!d.open)d.showModal()
 d.scrollTop=0;locate(c)
 
}
function locate(c){
 activeCopy=c
 history.replaceState(null,'','#'+chosen.id+'-'+chosen.copies.indexOf(c))
 for(const b of document.querySelectorAll('[data-copy]'))b.setAttribute('aria-pressed',String(chosen.copies[Number(b.getAttribute('data-copy'))]===c))
 $('#position').innerHTML='<strong>'+esc(where(c))+'</strong><div class="selected">'+esc(c.lang)+' · '+esc(!c.v||chosen.kind==='杂志'?issueText(c.v,chosen.kind):vol(c.v))+'</div>'+elevation(c)+(c.l?mapSVG(c.s):'<p>非编号区域，建议先向馆员确认。</p>')+'<p class="hint">按拍摄时的位置标注，无法反映实时借阅情况。</p>'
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
$('#about').onclick=()=>modal('<h2>怎么找书</h2><p>按中日文书名、作者或架号搜索，用空格分隔卷号。例如「灌篮高手 5」。选择一本书，再点卷号查看具体架位。卷号按摆放顺序显示，重复数字可能是复本。</p><p>地图按拍摄时的相对位置绘制。面向标牌，从上往下数层。黄色区域表示大致位置。未确认卷号不代表缺藏。</p><p>本索引由志愿者整理，非实时借阅系统。部分译名、题材和导读使用 AI 辅助整理，年份仅作作品年代参考。</p><p>资料参考 <a href="https://bgm.tv/book">Bangumi</a> 与 <a href="https://ndlsearch.ndl.go.jp/">日本国立国会图书馆</a>。部分书目信息经整理，NDL 自制书目依 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 使用。</p>')
render()
const [startBook,startIndex]=location.hash.slice(1).split('-')
const initial=Object.hasOwn(series,startBook)?series[startBook]:undefined
if(initial)openBook(initial,initial.copies[Number(startIndex)]||initial.copies[0])
