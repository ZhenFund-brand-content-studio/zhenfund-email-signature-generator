'use strict';
const $=id=>document.getElementById(id);
const ids=['nameZh','nameEn','titleZh','titleEn','email','phone','wechat','address','addressEn','other'];
const addressPresets={
 beijing:{zh:'北京市朝阳区建外大街1号国贸写字楼1座',en:'Tower 1, China World Trade Center, No. 1 Jianguomenwai Avenue, Chaoyang District, Beijing'},
 shanghai:{zh:'上海市静安嘉里中心办公楼三座',en:"Office Tower 3, Jing An Kerry Centre, Shanghai"},
 shenzhen:{zh:'深圳市南山区科发路19号华润置地大厦D座',en:'Tower D, China Resources Land Building, No. 19 Kefa Road, Nanshan District, Shenzhen'}
};
const demo={nameZh:'小真',nameEn:'Zhen Xiao',titleZh:'品牌团队',titleEn:'Brand Team',email:'zhen@zhenfund.com',phone:'+86 138 0000 0000',wechat:'',address:addressPresets.beijing.zh,addressEn:addressPresets.beijing.en,other:''};
let lang='zh';
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const values=()=>Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]));
function buildSignature(data,mode,logoSource){
 const names=(mode==='zh'?[data.nameZh]:mode==='en'?[data.nameEn]:[data.nameEn,data.nameZh]).filter(Boolean);
 const titles=(mode==='zh'?[data.titleZh]:mode==='en'?[data.titleEn]:[data.titleEn,data.titleZh]).filter(Boolean);
 const font="'Sohne Leicht', 'HarmonyOS Sans SC Light', 'Microsoft YaHei', Arial, sans-serif";
 const headingFont="'Sohne Buch', 'HarmonyOS Sans SC Medium', 'Microsoft YaHei', Arial, sans-serif";
 const row=(content,style='')=>'<tr><td style="padding:0;'+style+'">'+content+'</td></tr>';
 let rows='';
 if(names.length) rows+=row(names.map(escapeHTML).join(' &nbsp; '),'font-family:'+headingFont+';font-size:17px;line-height:25px;font-weight:400;color:#171311;');
 if(titles.length) rows+=row(titles.map(escapeHTML).join(' · '),'padding-top:3px;font-size:13px;line-height:21px;color:#665e58;');
 const contacts=[];
 if(data.email)contacts.push('<a href="mailto:'+escapeHTML(data.email)+'" style="color:#5c5550;text-decoration:none;">'+escapeHTML(data.email)+'</a>');
 if(data.phone)contacts.push('<a href="tel:'+escapeHTML(data.phone.replace(/[^+0-9]/g,''))+'" style="color:#5c5550;text-decoration:none;">'+escapeHTML(data.phone)+'</a>');
 if(data.wechat)contacts.push((mode==='en'?'WeChat: ':'微信：')+escapeHTML(data.wechat));
 const addresses=(mode==='zh'?[data.address]:mode==='en'?[data.addressEn]:[data.addressEn,data.address]).filter(Boolean);
 addresses.forEach(address=>contacts.push(escapeHTML(address)));
 if(data.other)contacts.push(escapeHTML(data.other).replace(/\r\n|\r|\n/g,'<br>'));
 if(contacts.length) rows+=row(contacts.join('<br>'),'padding-top:9px;font-size:12px;line-height:20px;color:#5c5550;overflow-wrap:anywhere;');
 const logo=window.LOGOS[mode],width=154,height=Math.round(width*logo.height/logo.width);
 rows+=row('<img src="'+escapeHTML(logoSource||logo.src)+'" alt="'+(mode==='en'?'ZhenFund':'真格基金 ZhenFund')+'" width="'+width+'" height="'+height+'" style="display:block;width:'+width+'px;height:'+height+'px;border:0;" />','padding-top:18px;');
 return '<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-family:'+font+';font-weight:300;max-width:100%;background:#ffffff;"><tbody>'+rows+'</tbody></table>';
}
function render(){
 [['address','addressPresetZh','zh'],['addressEn','addressPresetEn','en']].forEach(([field,select,language])=>{
  $(select).value=Object.keys(addressPresets).find(key=>addressPresets[key][language]===$(field).value.trim())||'custom';
 });
 document.querySelectorAll('[data-field]').forEach(el=>el.hidden=lang!=='bi'&&el.dataset.field!==lang);
 $('signature').innerHTML=buildSignature(values(),lang);
 $('versionLabel').textContent={zh:'中文版 · 中文logo',en:'英文版 · 英文logo',bi:'中英文版 · 中英文logo'}[lang];
 $('status').textContent='复制后，粘贴到邮箱设置中的「签名」区域。';
}
function validate(){
 const v=values(),needed=lang==='zh'?['nameZh']:lang==='en'?['nameEn']:['nameZh','nameEn'];
 const missing=needed.find(id=>!v[id]);
 if(missing){$(missing).focus();$('status').textContent='请先填写当前语言版本所需的姓名。';return false;}
 if(!$('email').checkValidity()){$('email').reportValidity();return false;}
 return true;
}
document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>{
 lang=button.dataset.lang;
 document.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});render();
}));
['addressPresetZh','addressPresetEn'].forEach(id=>$(id).addEventListener('change',()=>{
 const preset=addressPresets[$(id).value];
 if(preset){$('address').value=preset.zh;$('addressEn').value=preset.en;render();}
 else{const field=id==='addressPresetZh'?'address':'addressEn';$(field).value='';render();$(field).focus();}
}));
$('form').addEventListener('input',event=>{if(event.target.tagName!=='SELECT')render();});
$('form').addEventListener('submit',e=>e.preventDefault());
$('reset').addEventListener('click',()=>{ids.forEach(id=>$(id).value=demo[id]);render();});
['desktop','mobile'].forEach(id=>$(id).addEventListener('click',()=>{$('mail').classList.toggle('mobile',id==='mobile');['desktop','mobile'].forEach(k=>{$(k).classList.toggle('active',k===id);$(k).setAttribute('aria-pressed',String(k===id));});}));
$('copy').addEventListener('click',async()=>{
 if(!validate())return;
 document.querySelector('details.help').open=true;
 const html=buildSignature(values(),lang),plain=$('signature').innerText;
 try{
 if(navigator.clipboard&&window.ClipboardItem&&window.isSecureContext){
 await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})})]);
 }else{
 const selection=window.getSelection(),range=document.createRange();range.selectNodeContents($('signature'));selection.removeAllRanges();selection.addRange(range);
 const ok=document.execCommand('copy');selection.removeAllRanges();if(!ok)throw new Error('copy unavailable');
 }
 $('status').textContent='已复制签名。请粘贴到邮箱的签名编辑框，并发送测试邮件。';
 }catch(error){
 const selection=window.getSelection(),range=document.createRange();range.selectNodeContents($('signature'));selection.removeAllRanges();selection.addRange(range);
 $('status').textContent='自动复制不可用，已选中签名。请按 Ctrl+C（Mac 用 ⌘C）复制。';
 }
});
ids.forEach(id=>$(id).value=demo[id]);render();

