'use strict';
const $=id=>document.getElementById(id);
const ids=['nameZh','nameEn','titleZh','titleEn','email','phone','wechat','address','addressEn','other'];
const addressPresets={
 beijing:{zh:'北京市朝阳区建外大街1号国贸写字楼1座',en:'Tower 1, China World Trade Center, No. 1 Jianguomenwai Avenue, Chaoyang District, Beijing'},
 shanghai:{zh:'上海市静安嘉里中心办公楼三座',en:"Office Tower 3, Jing An Kerry Centre, Shanghai"},
 shenzhen:{zh:'深圳市南山区科发路19号华润置地大厦D座',en:'Tower D, China Resources Land Building, No. 19 Kefa Road, Nanshan District, Shenzhen'}
};
const demo={nameZh:'小真',nameEn:'Zhen Xiao',titleZh:'品牌团队',titleEn:'Brand Team',email:'zhen@zhenfund.com',phone:'',wechat:'',address:addressPresets.beijing.zh,addressEn:addressPresets.beijing.en,other:''};
let lang='zh';
const manualEnglish=new Set();
const titleTranslations={'品牌团队':'Brand Team','投资团队':'Investment Team','技术团队':'IT Team','运营团队':'Operations Team','财务团队':'Finance Team','法务团队':'Legal Team','人力资源团队':'Human Resources Team','行政团队':'Administration Team','合伙人':'Partner','管理合伙人':'Managing Partner','创始合伙人':'Founding Partner','投资经理':'Investment Manager','投资总监':'Investment Director','投资分析师':'Investment Analyst','分析师':'Analyst','投资副总裁':'Vice President','品牌经理':'Brand Manager','品牌总监':'Brand Director','实习生':'Intern'};
const compoundSurnames='欧阳 司马 上官 诸葛 东方 皇甫 尉迟 公孙 慕容 司徒 司空 夏侯 令狐 宇文 长孙 端木 南宫 独孤 轩辕 百里 闻人 澹台 钟离'.split(' ');
function englishName(name){
 name=name.trim().replace(/\s+/g,'');
 if(!name)return '';
 if(!/^[\p{Script=Han}]{2,8}$/u.test(name)||!window.pinyinPro)return null;
 const length=compoundSurnames.some(s=>name.startsWith(s))?2:1;
 const roman=(part,surname)=>window.pinyinPro.pinyin(part,{toneType:'none',type:'array',surname}).join('');
 const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
 return cap(roman(name.slice(length),'off'))+' '+cap(roman(name.slice(0,length),'all'));
}
function syncEnglish(source){
 const target={nameZh:'nameEn',titleZh:'titleEn',address:'addressEn'}[source];
 if(!target||manualEnglish.has(target))return;
 const value=$(source).value.trim();
 const translated=source==='nameZh'?englishName(value):source==='titleZh'?(value?titleTranslations[value]??null:''):(value?Object.values(addressPresets).find(p=>p.zh===value)?.en??null:'');
 $(target).value=translated??'';
 $(target).placeholder=translated===null?'请填写对应英文':'';
}
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const values=()=>Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]));
const signatureFonts={
 zh:{body:"'HarmonyOS Sans SC Light', 'HarmonyOS Sans SC', 'Microsoft YaHei', sans-serif",heading:"'HarmonyOS Sans SC Bold', 'HarmonyOS Sans SC', 'Microsoft YaHei', sans-serif"},
 en:{body:"'Söhne Leicht', 'Sohne Leicht', 'Söhne', Arial, sans-serif",heading:"'Söhne Halbfett', 'Söhne', Arial, sans-serif"}
};
function signatureText(text,heading=false){
 return (String(text).match(/[\x20-\x7e\u00c0-\u024f]+|[^\x20-\x7e\u00c0-\u024f]+/g)||[]).map(part=>{
  const language=/[\p{Script=Han}\u3000-\u303f\uff00-\uffef]/u.test(part)?'zh':'en';
  const tag=heading?'b':'span';
  return '<'+tag+' style="font-family:'+signatureFonts[language][heading?'heading':'body']+';font-weight:'+(heading?(language==='zh'?'700':'600'):'normal')+';">'+escapeHTML(part).replace(/\r\n|\r|\n/g,'<br>')+'</'+tag+'>';
 }).join('');
}
function buildSignature(data,mode,logoSource){
 const names=(mode==='zh'?[data.nameZh]:mode==='en'?[data.nameEn]:[data.nameEn,data.nameZh]).filter(Boolean);
 const titles=(mode==='zh'?[data.titleZh]:mode==='en'?[data.titleEn]:[data.titleEn,data.titleZh]).filter(Boolean);
 const font=signatureFonts[mode==='en'?'en':'zh'].body;
 const headingFont=signatureFonts[mode==='en'?'en':'zh'].heading;
 const row=(content,style='')=>'<tr><td style="padding:0;'+style+'">'+content+'</td></tr>';
 let rows='';
 if(names.length) rows+=row(names.map(name=>signatureText(name,true)).join(' &nbsp; '),'font-family:'+headingFont+';font-size:14px;line-height:21px;font-weight:700;color:#171311;');
 if(titles.length) rows+=row(titles.map(title=>signatureText(title)).join(' · '),'font-size:14px;line-height:21px;font-weight:normal;color:#665e58;');
 const contacts=[];
 if(data.email)contacts.push('<a href="mailto:'+escapeHTML(data.email)+'" style="font-weight:normal;color:#5c5550;text-decoration:none;">'+signatureText(data.email)+'</a>');
 if(data.phone)contacts.push('<a href="tel:'+escapeHTML(data.phone.replace(/[^+0-9]/g,''))+'" style="font-weight:normal;color:#5c5550;text-decoration:none;">'+signatureText(data.phone)+'</a>');
 if(data.wechat)contacts.push(signatureText((mode==='en'?'WeChat: ':'微信：')+data.wechat));
 const addresses=(mode==='zh'?[data.address]:mode==='en'?[data.addressEn]:[data.addressEn,data.address]).filter(Boolean);
 addresses.forEach(address=>contacts.push(signatureText(address)));
 if(data.other)contacts.push(signatureText(data.other));
 if(contacts.length) rows+=row(contacts.join('<br>'),'font-size:14px;line-height:21px;font-weight:normal;color:#5c5550;overflow-wrap:anywhere;');
 const logo=window.LOGOS[mode],width=154,height=Math.round(width*logo.height/logo.width);
 rows+=row('<img src="'+escapeHTML(logoSource||logo.src)+'" alt="'+(mode==='en'?'ZhenFund':'真格基金 ZhenFund')+'" width="'+width+'" height="'+height+'" style="display:block;width:'+width+'px;height:'+height+'px;border:0;" />','padding-top:18px;');
 return '<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-family:'+font+';font-size:14px;line-height:21px;font-weight:normal;max-width:100%;background:#ffffff;"><tbody>'+rows+'</tbody></table>';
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
 if(preset){manualEnglish.delete('addressEn');$('address').value=preset.zh;$('addressEn').value=preset.en;render();}
 else{const field=id==='addressPresetZh'?'address':'addressEn';$(field).value='';if(field==='address')syncEnglish(field);else manualEnglish.add(field);render();$(field).focus();}
}));
$('form').addEventListener('input',event=>{
 if(event.target.tagName==='SELECT'||event.isComposing)return;
 const id=event.target.id;
 if(['nameEn','titleEn','addressEn'].includes(id))manualEnglish.add(id);
 syncEnglish(id);render();
});
$('form').addEventListener('compositionend',event=>{syncEnglish(event.target.id);render();});
$('form').addEventListener('submit',e=>e.preventDefault());
$('reset').addEventListener('click',()=>{manualEnglish.clear();ids.forEach(id=>{$(id).value=demo[id];if(['nameEn','titleEn','addressEn'].includes(id))$(id).placeholder='';});render();});
['desktop','mobile'].forEach(id=>$(id).addEventListener('click',()=>{$('mail').classList.toggle('mobile',id==='mobile');['desktop','mobile'].forEach(k=>{$(k).classList.toggle('active',k===id);$(k).setAttribute('aria-pressed',String(k===id));});}));
const copyToast=document.createElement('div');
copyToast.id='copy-toast';copyToast.setAttribute('role','status');copyToast.setAttribute('aria-live','polite');copyToast.setAttribute('aria-atomic','true');
copyToast.style.cssText='position:fixed;bottom:28px;left:50%;transform:translateX(-50%);z-index:1000;padding:12px 22px;border-radius:10px;background:#292523;color:#fff;font-size:15px;box-shadow:0 4px 20px #0002;pointer-events:none;max-width:calc(100vw - 32px);text-align:center;';
copyToast.hidden=true;document.body.append(copyToast);
let copyToastTimer;
function hideCopyToast(){clearTimeout(copyToastTimer);copyToast.hidden=true;copyToast.textContent='';}
function showCopyToast(){hideCopyToast();copyToast.hidden=false;copyToast.textContent='✓ 复制成功';copyToastTimer=setTimeout(hideCopyToast,2500);}
$('copy').addEventListener('click',async()=>{
 hideCopyToast();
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
 showCopyToast();
 }catch(error){
 const selection=window.getSelection(),range=document.createRange();range.selectNodeContents($('signature'));selection.removeAllRanges();selection.addRange(range);
 $('status').textContent='自动复制不可用，已选中签名。请按 Ctrl+C（Mac 用 ⌘C）复制。';
 }
});
ids.forEach(id=>$(id).value=demo[id]);render();