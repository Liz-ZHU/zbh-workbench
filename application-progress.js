function applicationStatus(item){
 if(item.submittedMeetingId)return '已提交上会';
 return ({
  '待补充转阅':'退回待补充',
  '待选择下一步':'待提交',
  '待转阅':'待提交',
  '待提交审核':'待提交',
  '已通过':'待提交上会',
 })[item.status]??item.status;
}

function renderApplicationProgress(element,item){
 const status=applicationStatus(item),round=item.round||0;
 const transfers=(item.transfers||[]).filter(row=>(row.round||0)===round);
 const skipped=!item.collectionComplete&&!transfers.length;
 const complete=['已完成','done'],skip=['已跳过','skipped'];
 const awaitingConfirmation=transfers.length&&transfers.every(row=>row.result);
 const states={
  '草稿':[['待提交','pending'],['待征集','pending'],['待审核','pending']],
  '待提交':awaitingConfirmation?[['已提交','done'],complete,['待确认征集完毕','between']]:[['待提交','active'],['待征集','pending'],['待审核','pending']],
  '转阅中':[['已提交','done'],['征集中','active'],['待审核','pending']],
  '审核中':[['已提交','done'],skipped?skip:complete,['审核中','active']],
  '退回待补充':[['待补充','current-return'],['待征集','pending'],['已退回','pending']],
  '待提交上会':[['已提交','done'],skipped?skip:complete,['已通过','done'],['待提交上会','between']],
  '已提交上会':[['已提交','done'],skipped?skip:complete,['已通过','done'],['已提交上会','done']]
 };
 const stages=states[status]??states['草稿'];
 element.innerHTML=['提交','部门意向征集','审核','已提交上会'].map((name,index)=>{
  const [text,state]=stages[index]??['待提交上会','pending'];
  return '<li data-state="'+state+'" aria-label="'+name+'，'+text+'"'+
   (['active','current-return'].includes(state)?' aria-current="step"':'')+'><span>'+name+'</span></li>';
 }).join('');
}

function projectMaterialList(item,editable=false,showReplace=editable){
 return (item.files||[]).map(name=>{
  const url='./api/file?id='+encodeURIComponent(item.id)+'&name='+encodeURIComponent(name);
  return '<div class="material-file"><a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(name)+'</a>'+
   (showReplace?'<button type="button" data-replace-material="'+esc(name)+'" aria-label="替换 '+esc(name)+'">替换</button>':'')+
   (editable?'<button type="button" data-remove-material="'+esc(name)+'" aria-label="移除 '+esc(name)+'">移除</button>':'')+'</div>';
 }).join('')||'<p class="hint">暂无附件</p>';
}

function renderMaterialHistory(element,item){
 const rows=(item.materialHistory||[]).map(entry=>{
  const time=new Date(entry.at).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false});
  const actor=entry.role==='secretary'?'管理员':'申报人';
  const file=entry.previous&&entry.previous!==entry.name?entry.previous+' → '+entry.name:entry.name;
  return '<li><span>'+esc(actor+' '+entry.operator+' · '+entry.action+'《'+file+'》')+'</span>'+
   '<small>'+esc(time)+' · 第 '+entry.version+' 版</small></li>';
 }).join('');
 element.innerHTML=rows?'<ol>'+rows+'</ol>':'<p class="hint">暂无材料修改记录</p>';
}
