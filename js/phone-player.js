/* One navigation owner: no wrapper chain, stale timers or video callbacks. */
(()=>{'use strict';
const scenes=['1:2666','1:1063','1:1417','1:1768','1:2114'];
const quizScreens=new Set(['1:439','1:6821','1:6872','1:3242']);
let quizResume='1:6872';const quizRewards=new Set();
const sheets=new Set(['1:154','1:281','1:56']);
const films={'1:3239':'签到成功','1:6724':'反馈5','1:3284':'反馈3','1:6819':'反馈4','1:6726':'反馈弹窗视频','1:6870':'票卷反馈1','1:6720':'抽奖奖励','1:6722':'答题奖励','1:1057':'终极大奖'};
const resultScene={'1:3153':'1:1063','1:3202':'1:1417','1:6780':'1:1768','1:6730':'1:2114','1:950':'1:2114','1:1008':'1:2114'};
const graph=new Map(window.PHONE_GRAPH.map(f=>[f.id,f]));
const png={...window.PHONE_PNGS,'1:2666':'坤坤主会场-clean','1:6670':'iPhone 13 mini - 495','1:1008':'iPhone 13 mini - 477'};
const viewport=document.querySelector('#viewport'),base=document.querySelector('#base'),modal=document.querySelector('#modal'),header=document.querySelector('#header'),home=document.querySelector('#home');
modal.setAttribute('role','dialog');modal.setAttribute('aria-label','活动弹窗');modal.setAttribute('aria-modal','true');modal.tabIndex=-1;
function focusModal(){modal.focus({preventScroll:true})}
const cache=new Map(),filmCache=new Map(),animations=new Set();let closingEpoch=0,epoch=0,current='1:2666',scene=current,baseId=current,activeVideo=null,modalReturn=null,question=0,selected=null,coins=6000;const log=[];
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const packedPages={"爆炸头":"p03.webp","薯条":"p02.webp","坤坤主会场-clean":"p01.webp","抽奖":"p06.webp","土豆子":"p04.webp","牛角包":"p05.webp","答题":"p07.webp","答题答错":"p08.webp","答题答对":"p09.webp","答题弹窗":"p10.webp","答题引导弹窗1":"p11.webp","答题引导弹窗2":"p12.webp","答题引导弹窗3":"p13.webp","排行榜":"p14.webp","任务":"p15.webp","商城":"p16.webp","主-签":"p17.webp","最后一道题可提交":"p18.webp","iPhone 13 mini - 477":"p19.webp","iPhone 13 mini - 499":"p20.webp","iPhone 13 mini - 502":"p21.webp","iPhone 13 mini - 500":"p22.webp","iPhone 13 mini - 507":"p23.webp","fallback-873":"p25.webp","iPhone 13 mini - 495":"p24.webp","fallback-3103":"p26.webp"};
const url=id=>'../images/phone/'+packedPages[png[id]];
async function image(id){const name=png[id];if(!name)return null;if(!cache.has(name)){const img=new Image();img.src=url(id);img.decoding='async';cache.set(name,img.decode().then(()=>img).catch(error=>{cache.delete(name);throw error}));}return cache.get(name)}
function button(root,label,x,y,w,h,action){const b=document.createElement('button');b.className='hotspot';b.type='button';b.setAttribute('aria-label',label);Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});b.onclick=e=>{e.stopPropagation();action()};root.append(b);return b}
const homeReturn=button(viewport,'返回小鸡首页',0,44,44,44,()=>go('1:2666'));homeReturn.classList.add('home-return');homeReturn.hidden=true;
function toast(message){document.querySelector('.toast')?.remove();const e=document.createElement('div');e.className='toast';e.textContent=message;viewport.append(e);setTimeout(()=>e.remove(),1800)}
function freeze(a){try{a.commitStyles()}catch{}a.cancel();animations.delete(a)}
function animate(el,frames,duration=300){const a=el.animate(frames,{duration:reduce()?1:duration,easing:'cubic-bezier(.22,.75,.25,1)',fill:'both'});animations.add(a);return a.finished.then(()=>freeze(a),()=>{}).finally(()=>animations.delete(a))}
function mountModal(nodes){
 let outgoing=null;if(!modal.hidden&&modal.childNodes.length){outgoing=document.createElement('div');outgoing.className='modal-outgoing';outgoing.inert=true;outgoing.setAttribute('aria-hidden','true');outgoing.append(...modal.childNodes);}
 modal.replaceChildren(...(outgoing?[outgoing]:[]),...nodes);modal.style.opacity='1';modal.hidden=false;modal.inert=false;focusModal();home.hidden=true;return outgoing;
}
function cancel(){for(const a of [...animations])freeze(a);animations.clear();activeVideo?.pause();if(activeVideo){activeVideo.onended=null;activeVideo.onerror=null;}activeVideo=null;base.querySelectorAll('.leaving').forEach(e=>e.remove());}
function setHeader(id){header.style.backgroundImage=id==='1:2666'?`url("${url(id)}")`:'';header.hidden=id!=='1:2666';home.hidden=id!=='1:2666'||!modal.hidden;}
function targetAction(a,id){if(!a)return;if(id==='1:370'){quizRewards.add(quizResume==='1:3242'?'dha':'vitamin');return go(quizResume)}if(resultScene[id])return go(resultScene[id]);if(a.type==='BACK'||a.type==='CLOSE')return closeModal();if(a.destinationId&&!(id==='1:3288'&&a.destinationId==='1:873'))return go(a.destinationId)}
function graphButtons(root,id){const f=graph.get(id);if(!f)return;for(const item of f.interactions)for(const r of item.reactions){const a=(r.actions||[r.action]).find(Boolean),box=item.bounds;if(r.trigger?.type!=='ON_CLICK'||!a?.destinationId||!box)continue;if(id==='1:3288'&&a.destinationId==='1:873')continue;if(id!=='1:2666'&&box.x-f.bounds.x<44&&box.y-f.bounds.y>=44&&box.y-f.bounds.y<88)continue;if(['1:439','1:6821','1:6872','1:3242'].includes(id))continue;button(root,item.name,box.x-f.bounds.x,box.y-f.bounds.y,box.width,box.height,()=>targetAction(a,id));}}
function sceneButtons(root,id){
 const i=scenes.indexOf(id);if(i<0)return;
 button(root,'答题游戏',0,665,65,52,()=>{question=0;selected=null;quizRewards.clear();quizResume='1:6872';go('1:2559')});
 button(root,'任务中心',310,665,65,52,()=>go('1:56'));
 for(let n=0;n<5;n++)button(root,['萌鸡纳福','薯趣食集','鲜蔬田园','萌厨时光','麦香工坊'][n],24+n*65,575,63,75,()=>go(scenes[n]));
}
// Keep the supplied question artwork and its original correct/incorrect states.
function quiz(root,id){
 if(!['1:439','1:6821','1:6872','1:3242'].includes(id))return;
 const final=id==='1:3242';
 // A/B use the exact exported states. C/D reuse their original text pixels.
 if(id==='1:6821'&&selected>1){
  const neutral=document.createElement('div');neutral.className='quiz-source-band';Object.assign(neutral.style,{left:'40px',top:'498px',width:'295px',height:'49px',backgroundImage:'url("'+url('1:439')+'")',backgroundPosition:'-40px -498px'});root.append(neutral);
  sourceSelection(root,'1:439',selected,false);
 }
 if(final&&selected!==null){sourceSelection(root,id,0,selected===0);if(selected>0)sourceSelection(root,id,selected,false);}
 ['A. 红色彩椒','B. 铁棍山药','C. 贝贝南瓜','D. 清香莴笋'].forEach((label,i)=>button(root,final?['A. 深海三文鱼','B. 鲜活花蛤','C. 海补大虾','D. 深海鱿鱼'][i]:label,42,450+i*51,291,43,()=>{selected=i;go(final?id:i===0?'1:6872':'1:6821')}));
 button(root,final?'提交':'下一题',238,710,120,39,()=>{if(selected===null&&id!=='1:6872'&&id!=='1:6821'){toast('请先选择一个答案');return}if(!final&&quizRewards.has('vitamin')){selected=null;return go('1:3242')}if(final&&quizRewards.has('dha')){toast('答题奖励已领取');return}quizResume=final?'1:3242':id;go('1:6722')});
 button(root,'上一题',18,710,120,39,()=>{selected=null;if(final)go('1:439');else go(scene)});
}
function sourceSelection(root,id,index,outlined){
 const top=(id==='1:3242'?445:449)+index*51;
 const mark=document.createElement('div');mark.className='quiz-source-selection '+(index===0?'source-correct':'source-incorrect');
 Object.assign(mark.style,{left:'40px',top:top+'px',width:'295px',height:'47px',backgroundImage:'url("'+url(id)+'")',backgroundPosition:'-40px -'+top+'px'});
 if(index>0||outlined)mark.classList.add('source-outlined');root.append(mark);
}
async function page(id){const root=document.createElement('div');root.className='page';root.dataset.page=id;
 const source=await image(id);if(source){const img=source.cloneNode();await img.decode();img.className='page-png';img.alt=graph.get(id)?.name||'活动页面';img.draggable=false;root.append(img);root.style.height=(id==='1:2666'?1352:812)+'px';if(id==='1:2666')root.style.setProperty('--page-source',`url("${url(id)}")`);}
 else if(window.PHONE_SCREENS[id]){root.innerHTML=window.PHONE_SCREENS[id];root.style.height='812px';}
 else throw Error('Missing screen '+id);
 graphButtons(root,id);sceneButtons(root,id);quiz(root,id);
 return root;
}
async function closeModal(){
 if(modal.hidden||closingEpoch===epoch)return false;const token=++epoch;closingEpoch=token;cancel();modal.inert=true;
 const panel=modal.querySelector(':scope > .sheet-motion'),shade=modal.querySelector(':scope > .scrim'),cross=modal.querySelector(':scope > .sheet-close');
 if(panel){const transform=getComputedStyle(panel).transform,opacity=getComputedStyle(shade).opacity;await Promise.all([animate(panel,[{transform},{transform:'translate3d(0,660px,0)'}],320),animate(shade,[{opacity},{opacity:0}],320),cross?animate(cross,[{opacity:getComputedStyle(cross).opacity},{opacity:0}],180):Promise.resolve()]);}
 else await animate(modal,[{opacity:getComputedStyle(modal).opacity},{opacity:0}],170);
 if(token!==epoch)return false;modal.hidden=true;modal.replaceChildren();modal.style.opacity='1';modal.inert=false;current=baseId;home.hidden=baseId!=='1:2666';closingEpoch=0;publish();return true;
}
function publish(){homeReturn.hidden=current==='1:2666';viewport.dataset.page=current;viewport.dataset.scene=scene;log.push({page:current,scene,time:performance.now()});if(log.length>100)log.shift();}
async function sheet(id,token){const root=await page(id);if(token!==epoch)return;const existingShade=modal.querySelector(':scope > .scrim'),shade=existingShade||document.createElement('button');const shadeStart=existingShade?getComputedStyle(shade).opacity:0;shade.className='scrim';shade.setAttribute('aria-label','关闭弹窗');shade.onclick=closeModal;
 root.classList.add('sheet-panel');root.style.clipPath=window.PHONE_SHEET_MASKS[id];root.querySelectorAll('.hotspot').forEach(e=>e.remove());
 if(id==='1:56')for(let n=0;n<6;n++)button(root,'任务 '+(n+1)+' 去完成',267,313+n*89,90,43,async()=>{if(!await closeModal())return;if(n===0)go({'1:2666':'1:3239','1:1063':'1:565','1:1417':'1:642','1:1768':'1:719','1:2114':'1:796'}[scene]);else if(n===1){question=0;selected=null;quizRewards.clear();quizResume='1:6872';go('1:2559')}else if(n===2)go('1:3288');else toast(n===5?'演示浏览任务已完成':'演示分享任务已完成')});
 if(id==='1:154'){const balance=document.createElement('span');balance.className='coin-balance';balance.textContent=coins;root.append(balance);const redeem=button(root,'兑换台湾凤梨',127,431,44,49,()=>{if(coins<5888)return toast('叮咚币不足');coins-=5888;balance.textContent=coins;redeem.classList.add('redeemed');toast('演示兑换成功');});if(coins<5888)redeem.classList.add('redeemed');for(const [x,y] of [[321,431],[321,628],[127,778],[321,778]])button(root,'查看兑换条件',x,y,44,46,()=>toast('当前不满足兑换条件'));}
 const motion=document.createElement('div');motion.className='sheet-motion';motion.append(root);if(existingShade){existingShade.remove();modal.querySelectorAll('.scrim').forEach(e=>e.remove());}const outgoing=mountModal([shade,motion]);const f=graph.get(id),item=f.interactions[0]?.bounds;button(modal,'关闭弹窗',item?item.x-f.bounds.x:329,item?item.y-f.bounds.y:124,32,32,closeModal).classList.add('sheet-close');
 current=id;publish();await Promise.all([existingShade?animate(motion,[{opacity:0},{opacity:1}],170):animate(motion,[{transform:'translate3d(0,660px,0)'},{transform:'translate3d(0,0,0)'}],460),animate(shade,[{opacity:shadeStart},{opacity:1}],existingShade?170:460)]);if(token===epoch)outgoing?.remove();
}
function warmFilm(id){if(!filmCache.has(id)){const video=document.createElement('video');video.className='film';video.src='../media/phone/'+({"反馈4":"clip02.mp4","反馈3":"clip01.mp4","反馈5":"clip03.mp4","反馈弹窗视频":"clip04.mp4","抽奖奖励":"clip05.mp4","票卷反馈1":"clip06.mp4","答题奖励":"clip07.mp4","签到成功":"clip08.mp4","终极大奖":"clip09.mp4"})[films[id]];video.muted=true;video.playsInline=true;video.preload='auto';video.setAttribute('aria-label','奖励动效');video.load();filmCache.set(id,video);}return filmCache.get(id)}
async function film(id,token){
 const video=warmFilm(id),target=graph.get(id)?.interactions.flatMap(i=>i.reactions).find(r=>r.trigger?.type==='AFTER_TIMEOUT');
 const destination=(target?.actions||[target?.action]||[])[0]?.destinationId;
 const live=()=>token===epoch;
 const result=()=>{if(live()&&destination)go(destination)};
 const bounded=(promise,ms)=>new Promise(resolve=>{const timer=setTimeout(()=>resolve(false),ms);Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value)},()=>{clearTimeout(timer);resolve(false)});});
 await image(destination);if(!live())return;
 // Attach completion/failure handlers before starting playback, including startup failures.
 activeVideo=video;video.onended=result;video.onerror=result;video.poster=url(destination);
 if(video.readyState<2){const ready=await new Promise(resolve=>{let timer;const done=()=>{clearTimeout(timer);video.removeEventListener('loadeddata',done);video.removeEventListener('error',done);resolve(!video.error&&video.readyState>=2&&video.videoWidth>0)};timer=setTimeout(done,3000);video.addEventListener('loadeddata',done,{once:true});video.addEventListener('error',done,{once:true});});if(!live())return;if(!ready){result();return}}
 if(video.error||!video.videoWidth){result();return}
 if(video.currentTime>0.01){const sought=await new Promise(resolve=>{let timer;const done=()=>{clearTimeout(timer);video.removeEventListener('seeked',done);resolve(!video.seeking&&video.currentTime<0.25)};timer=setTimeout(done,1500);video.addEventListener('seeked',done,{once:true});video.currentTime=0;});if(!live())return;if(!sought){result();return}}
 // A timeout is a failure, never permission to expose an unpainted black video.
 let frameCallback;const frame=video.requestVideoFrameCallback?new Promise(resolve=>{frameCallback=video.requestVideoFrameCallback(()=>resolve(true))}):Promise.resolve(true);
 let played;try{played=await bounded(video.play().then(()=>true),2000)}catch{played=false}
 if(!live()){if(frameCallback!==undefined)video.cancelVideoFrameCallback?.(frameCallback);return}
 const painted=played&&await bounded(frame,1500);if(frameCallback!==undefined)video.cancelVideoFrameCallback?.(frameCallback);
 if(!live())return;if(!painted||video.error||video.readyState<2||video.ended){result();return}
 const status=document.createElement('div');status.className='video-status';status.style.backgroundImage='url("'+url(destination)+'")';const outgoing=mountModal([video,status]);current=id;publish();requestAnimationFrame(()=>{if(live())outgoing?.remove()});
 // The viewport-level back control always returns to the first chicken page.
}
async function go(id,push=true){if(!graph.has(id))return false;if(base.firstElementChild&&id===current&&closingEpoch!==epoch&&(scenes.includes(id)||sheets.has(id)))return true;const fromGuide=['1:2559','1:2454','1:3020'].includes(current);const rewardReturn=!modal.hidden&&((Boolean(resultScene[current])&&scenes.includes(id))||quizScreens.has(id));const token=++epoch;cancel();modal.inert=false;try{
 if(sheets.has(id)){await sheet(id,token);return token===epoch}
 if(films[id]){await film(id,token);return true}
 const root=await page(id);if(token!==epoch)return false;
 if(scenes.includes(id)||id==='1:3288'||['1:439','1:6821','1:6872','1:3242'].includes(id)){
  const old=base.firstElementChild,previous=baseId;if(scenes.includes(id))scene=id;baseId=id;if(!rewardReturn){modal.replaceChildren();modal.hidden=true;}current=id;base.scrollTop=0;base.append(root);setHeader(id);publish();
  if(rewardReturn){old?.remove();modal.inert=true;if(!fromGuide)await animate(modal,[{opacity:1},{opacity:0}],170);if(token!==epoch)return false;modal.hidden=true;modal.replaceChildren();modal.style.opacity='1';modal.inert=false;home.hidden=id!=='1:2666';return true;}
  if(old){old.classList.add('leaving');old.inert=true;old.setAttribute('aria-hidden','true');old.style.pointerEvents='none';root.style.zIndex='2';if(scenes.includes(previous)&&scenes.includes(id)&&id!==previous){const dir=scenes.indexOf(id)>scenes.indexOf(previous)?1:-1;await Promise.all([animate(root,[{transform:`translate3d(${dir*375}px,0,0)`},{transform:'translate3d(0,0,0)'}],420),animate(old,[{transform:'translate3d(0,0,0)'},{transform:`translate3d(${-dir*100}px,0,0)`,opacity:.6}],420)]);}else if(!(quizScreens.has(previous)&&quizScreens.has(id)))await animate(root,[{opacity:0},{opacity:1}],140);old.remove();root.style.zIndex='';}
 }else{root.style.zIndex='2';const outgoing=mountModal([root]);modalReturn=resultScene[id]||scene;current=id;publish();if(!fromGuide||!['1:2559','1:2454','1:3020'].includes(id))await animate(root,[{opacity:0},{opacity:1}],170);if(token===epoch)outgoing?.remove();}
 return true;
 }catch(error){if(token!==epoch)return false;console.error(error);toast('页面暂未加载，请重试');return false;}}
 window.go=go;window.dismissSheet=closeModal;window.phonePlayer={go,close:closeModal,preload:image,get state(){return {current,scene,baseId,epoch,question,modal:!modal.hidden,log:[...log]}},graph,png,films};
 document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;event.preventDefault();if(!modal.hidden)closeModal();else if(window.parent!==window)window.parent.postMessage({type:'phone-demo-close'},'*')});
 document.addEventListener('visibilitychange',()=>{if(!activeVideo)return;if(document.hidden)activeVideo.pause();else activeVideo.play().catch(()=>{})});
 go(current,false);setTimeout(()=>{[...scenes,...sheets,...Object.keys(resultScene)].reduce((p,id)=>p.then(()=>image(id).catch(()=>null)),Promise.resolve());Object.keys(films).forEach(warmFilm)},500);
})();
