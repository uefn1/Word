(()=> {
const editor=document.getElementById('editor'),name=document.getElementById('docname'),status=document.getElementById('saveStatus');
const key='word-editor-document-v1';let zoom=100,focus=false;
function count(){const t=editor.innerText.trim();const words=t.match(/[A-Za-z0-9]+|[^\\s\\x00-\\x7F]/g)||[];document.getElementById('wordCount').textContent=words.length+' 文字・単語';}
function save(){try{localStorage.setItem(key,JSON.stringify({name:name.value,html:editor.innerHTML}));status.textContent='保存済み';}catch(e){status.textContent='保存できません';}count();}
try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved){name.value=saved.name||name.value;editor.innerHTML=saved.html||editor.innerHTML;}}catch(e){}
editor.addEventListener('input',save);name.addEventListener('input',save);count();
document.querySelectorAll('[data-cmd]').forEach(b=>b.addEventListener('click',()=>{editor.focus();document.execCommand(b.dataset.cmd,false,null);save();}));
document.getElementById('blockFormat').addEventListener('change',e=>{editor.focus();document.execCommand('formatBlock',false,e.target.value);save();});
document.getElementById('fontSize').addEventListener('change',e=>{editor.focus();document.execCommand('fontSize',false,e.target.value);save();});
document.getElementById('clearFormat').onclick=()=>{editor.focus();document.execCommand('removeFormat');save();};
function show(which){['homeTools','insertTools','viewTools'].forEach(id=>document.getElementById(id).hidden=id!==which);document.querySelectorAll('.tab').forEach(t=>t.classList.remove('selected'));}
document.querySelector('.tab').onclick=()=>show('homeTools');document.getElementById('insertTab').onclick=()=>show('insertTools');document.getElementById('viewTab').onclick=()=>show('viewTools');
document.getElementById('linkBtn').onclick=()=>{const u=prompt('リンク先URL');if(u){editor.focus();document.execCommand('createLink',false,u);save();}};
document.getElementById('dateBtn').onclick=()=>{editor.focus();document.execCommand('insertText',false,new Intl.DateTimeFormat('ja-JP').format(new Date()));save();};
document.getElementById('ruleBtn').onclick=()=>{editor.focus();document.execCommand('insertHorizontalRule');save();};
document.getElementById('zoomIn').onclick=()=>{zoom=Math.min(150,zoom+10);editor.style.zoom=zoom+'%';};
document.getElementById('zoomOut').onclick=()=>{zoom=Math.max(60,zoom-10);editor.style.zoom=zoom+'%';};
document.getElementById('focusBtn').onclick=()=>{focus=!focus;document.querySelector('.topbar').hidden=focus;document.querySelector('.ribbon').hidden=focus;document.querySelectorAll('.side').forEach(el=>el.hidden=focus);};
document.getElementById('printBtn').onclick=()=>window.print();
document.getElementById('downloadBtn').onclick=()=>{const safeName=name.value.replace(/[&<>"]/g,'');const blob=new Blob(['<!doctype html><meta charset="utf-8"><title>'+safeName+'</title><style>body{max-width:800px;margin:60px auto;font:16px/1.8 Calibri,Meiryo,sans-serif}</style>'+editor.innerHTML],{type:'text/html;charset=utf-8'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download=(name.value||'document')+'.html';a.click();URL.revokeObjectURL(url);};
document.getElementById('newBtn').onclick=()=>{if(confirm('現在の文書を空にして新規作成しますか？')){name.value='ドキュメント';editor.innerHTML='<p><br></p>';save();}};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['s','S'].includes(e.key)){e.preventDefault();save();}});
})();