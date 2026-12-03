function issueSearchTerms(text) {
 return text.normalize('NFKC').toLowerCase().split(/[\s,、]+/).filter(Boolean);
}
function issueSearchMatches(keywords, fields) {
 const normalized=fields.map(value=>String(value??'').normalize('NFKC').toLowerCase().replace(/\s+/g,''));
 return keywords.every(keyword=>normalized.some(value=>value.includes(keyword)));
}
function mountIssueSearch(container, issues, {onRequest,onOpen}={}) {
 const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 container.innerHTML='<div class="issue-filters"><label>关键词<input type="search" placeholder="汇报人、议题名称、部门、期数，多个词用空格分隔"></label>'+
  '<label>召开日期<input type="date"></label></div><div class="issue-table-wrap"><table><thead><tr>'+
  '<th>议题名称</th><th>汇报人</th><th>部门</th><th>召开时间</th><th>期数</th>'+
  (onRequest?'<th>操作</th>':'')+'</tr></thead><tbody id="issueRows"></tbody></table></div>';
 const keyword=container.querySelector('[type=search]'),date=container.querySelector('[type=date]'),body=container.querySelector('tbody');
 function render(){
  const keywords=issueSearchTerms(keyword.value),day=date.value;
  body.innerHTML=issues.map((item,index)=>({item,index})).filter(({item})=>{
   if(day&&item.meetingDate!==day)return false;
   if(!keywords.length)return true;
   return issueSearchMatches(keywords,[item.presenter,item.title,item.department,item.meetingIssue,
    item.meetingIssue?'第'+item.meetingIssue+'期':'']);
  }).map(({item,index})=>
   '<tr'+(onRequest||onOpen?' data-wb-row="[data-issue-index]"':'')+'><td>'+(onOpen?'<button type="button" class="issue-title-button" data-issue-index="'+index+'">'+escapeText(item.title||'—')+'</button>':
    escapeText(item.title||'—'))+'</td><td>'+escapeText(item.presenter||'—')+'</td><td>'+
   escapeText(item.department||'—')+'</td><td>'+escapeText([item.meetingDate,item.meetingTime].filter(Boolean).join(' ')||'—')+
   '</td><td>'+escapeText(item.meetingIssue?'第'+item.meetingIssue+'期':'—')+'</td>'+
   (onRequest?'<td><button type="button" class="apply-button" data-issue-index="'+index+'">申请查阅</button></td>':'')+
   '</tr>').join('')||'<tr><td colspan="'+(onRequest?6:5)+'">未找到符合条件的议题</td></tr>';
 }
 keyword.addEventListener('input',render);
 date.addEventListener('input',render);
 const select=onRequest||onOpen;
 if(select)body.addEventListener('click',event=>{
  const button=event.target.closest('[data-issue-index]');
  if(button)select(issues[Number(button.dataset.issueIndex)]);
 });
 render();
 return rows=>{issues=rows;render()};
}
