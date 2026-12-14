const find=s=>document.querySelector(s);
const stage=find('#stage'),feed=find('#feed'),dock=find('#dock'),panel=find('#panel'),content=find('#content');
const routes=['川西雪山自驾','挪威山湖的秘密','秋染帝都万千景','森溪牧歌漫峡湾','自驾公路向山行','草甸公路向山行','日照金山','峰峦雾绕青山','湖山公路赴雪峰'];
const categories=['景点玩乐','实惠营地','伴约自驾','寻找窝窝','房车租凭'],tabs=['营地攻略','热门窝点','车友推荐','打卡胜地'],cities=['桂林市','成都市','北京市','广州市'];
const saved=new Set(),plans=[],posts=[];
const art=find("#feed-limit").firstElementChild;
const fit=()=>stage.style.setProperty('--scale',Math.min(1,innerWidth/375,innerHeight/812));
fit();addEventListener('resize',fit);
function hit(parent,x,y,w,h,label,action){
 const button=document.createElement('button');button.className='hit';button.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';button.setAttribute('aria-label',label);button.dataset.do=action;parent.append(button);return button;
}
hit(art,14,53,61,38,'选择城市','city');
hit(art,85,54,275,36,'搜索物品','search');
categories.forEach((label,i)=>hit(art,i*75,103,75,57,label,'cat:'+i));
hit(art,16,174,167,161,'开始探索旅行地图','map');
hit(art,192,174,167,161,'开始行程规划','plan');
hit(art,16,352,343,310,routes[0],'route:0');
const heart=hit(art,323,354,35,38,'收藏川西雪山自驾','heart');heart.textContent='♥';heart.setAttribute('aria-pressed','false');
tabs.forEach((label,i)=>hit(art,[12,88,161,234][i],669,70,37,label,'tab:'+i));
[[16,715],[16,1000],[191,1000],[16,1285],[191,1285],[16,1570],[16,1854],[191,1762]].forEach(([x,y],i)=>hit(art,x,y,168,170,routes[i+1],'route:'+(i+1)));
['首页','动态','发布','商城','我的'].forEach((label,i)=>hit(dock,i*75,i===2?716:729,75,i===2?67:54,label,'nav:'+i));
let returnFocus;
const row=(label,action,primary=false)=>'<button class="row'+(primary?' primary':'')+'" data-do="'+action+'">'+label+'</button>';
const all=routes.map((_,i)=>i);
const list=indices=>indices.map(i=>row(routes[i],'route:'+i)).join('');
function show(title,markup){if(panel.hidden)returnFocus=document.activeElement;find('#title').textContent=title;content.innerHTML=markup;panel.hidden=false;tabPages[activeTab].inert=dock.inert=searchScreen.inert=true;(content.querySelector('input[type=search]')||panel.querySelector('header button')).focus()}
function close(){panel.hidden=true;searchScreen.inert=false;tabPages[activeTab].inert=dock.inert=!searchScreen.hidden;returnFocus?.focus({preventScroll:true})}
function toggle(i){if(saved.has(i))saved.delete(i);else saved.add(i);heart.setAttribute('aria-pressed',String(saved.has(0)))}
function detail(i){show(routes[i],(i===0?'<p>甘孜 · 川西高原 / 雪山自驾线</p><p>4.8 分 · 1100+ 人走过 · ¥5700 起</p>':'')+row(saved.has(i)?'取消收藏':'收藏路线','save:'+i)+row('加入行程','plan:'+i,true))}
function plan(index=0){show('行程规划','<label>路线<select id=route size=3>'+routes.map((r,i)=>'<option value='+i+'>'+r+'</option>').join('')+'</select></label><label>出发日期<input type=text id=date placeholder="YYYY-MM-DD" inputmode=numeric pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}"></label>'+row('保存行程','store',true)+'<div id=plans></div>');find('#route').value=index;renderPlans()}
function renderPlans(){find('#plans').replaceChildren(...plans.map(p=>{const el=document.createElement('p');el.textContent=routes[p.index]+(p.date?' · '+p.date:'');return el}))}
function activity(){show('动态','<div id=posts></div>'+list([1,2,3]));find('#posts').replaceChildren(...posts.map(post=>{
 const entry=document.createElement('article');
 const p=document.createElement('p');
 p.textContent=typeof post==='string'?post:post.text;
 entry.append(p);
 if(post.image){
  const image=document.createElement('img');
  image.src=post.image;
  image.alt='发布的图片';
  image.style.cssText='display:block;width:min(100%,160px);height:auto;border-radius:8px';
  entry.append(image);
 }
 return entry;
}))}
stage.addEventListener('click',e=>{
 if(e.target===panel){close();return}
 const button=e.target.closest('[data-do]');if(!button)return;
 const [key,value]=button.dataset.do.split(':'),i=Number(value);
 switch(key){
 case 'close':close();break;
 case 'city':show('选择城市',cities.map((c,j)=>row(c,'city-set:'+j)).join(''));break;
 case 'city-set':find('[data-node-id="3:17879"]').textContent=cities[i];close();break;
 case 'search':openSearch(button);break;
 case 'cat':if(i===2){openCompanion(button);break}show(categories[i],list([[1,2,3],[4,5,7],[0,5,8],[3,6,7],[0,4,8]][i]));break;
 case 'tab':if(i===0)feed.scrollTo({top:665,behavior:'smooth'});else show(tabs[i],list([[0],[1,3,7],[0,4,5],[2,6,8]][i]));break;
 case 'map':show('旅行地图','<p>选择自驾路线</p>'+list([0,1,5,8]));break;
 case 'plan':plan(i||0);break;
 case 'route':detail(i);break;
 case 'heart':toggle(0);break;
 case 'save':toggle(i);detail(i);break;
 case 'store':{const index=Number(find('#route').value),date=find('#date').value;if(!plans.some(p=>p.index===index&&p.date===date))plans.push({index,date});renderPlans();button.textContent='已保存';break}
 case 'nav':
  if(i===0){if(activeTab==='home')feed.scrollTo({top:0,behavior:'smooth'});else switchTab('home');break}
  if(i===1){switchTab('activity');break}
  if(i===2){openComposer(button);break}
  switchTab(i===3?'shop':'profile');
  break;
 case 'publish':{const field=find('#post');if(!field.value.trim()){field.focus();break}posts.unshift(field.value.trim());activity();break}
 }
});
stage.addEventListener('keydown',e=>{if(panel.hidden)return;if(e.key==='Escape'){e.preventDefault();close()}if(e.key==='Tab'){const els=[...panel.querySelectorAll('button,input,textarea,select')],first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
const companion=find('#companion'), companionScroll=find('#companion-scroll'), companionBack=find('#companion-back');
let companionEntry;
function openCompanion(entry){
 companionEntry=entry;
 feed.hidden=dock.hidden=true;
 companion.hidden=false;
 companionScroll.scrollTop=0;
 companionBack.focus({preventScroll:true});
}
function closeCompanion(){
 companion.hidden=true;
 feed.hidden=dock.hidden=false;
 companionEntry.focus({preventScroll:true});
}
companionBack.addEventListener('click',closeCompanion);
stage.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!companion.hidden&&panel.hidden){event.preventDefault();closeCompanion()}
});
companion.querySelectorAll('[data-background]').forEach(el=>{el.style.backgroundImage=el.dataset.background});
const tripDetail=find('#trip-detail'), detailBack=find('#detail-back'), detailScroll=find('#detail-scroll');
const firstTrip=hit(companion.querySelector('[data-node-id="17:1362"]'),16,253,343,138,'查看北疆环线自驾约伴详情','trip-detail');
function openTripDetail(){
 companion.inert=true;
 tripDetail.hidden=false;
 detailScroll.scrollTop=0;
 detailBack.focus({preventScroll:true});
}
function closeTripDetail(){
 tripDetail.hidden=true;
 companion.inert=false;
 firstTrip.focus({preventScroll:true});
}
firstTrip.addEventListener('click',openTripDetail);
detailBack.addEventListener('click',closeTripDetail);
tripDetail.addEventListener('keydown',event=>{
 if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeTripDetail()}
});
tripDetail.querySelectorAll('[data-background]').forEach(el=>{el.style.backgroundImage=el.dataset.background});
const dailyPage=find('#daily-page'),dailyScroll=find('#daily-scroll');
const dailyEntry=hit(tripDetail.querySelector('[data-node-id="3:18208"]'),62,782,88,38,'每日行程','daily-view');
const overviewEntry=hit(dailyPage.querySelector('[data-node-id="3:18776"]'),10,418,45,30,'总览','overview-view');
function openDaily(){tripDetail.inert=true;dailyPage.hidden=false;dailyScroll.scrollTop=0;find('#daily-back').focus({preventScroll:true})}
function closeDaily(){dailyPage.hidden=true;tripDetail.inert=false;dailyEntry.focus({preventScroll:true})}
dailyEntry.addEventListener('click',openDaily);
overviewEntry.addEventListener('click',closeDaily);
find('#daily-back').addEventListener('click',closeDaily);
dailyPage.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDaily()}});
const chatPage=find('#chat-page'),chatBack=find('#chat-back');
let chatOrigin,chatEntry;
function openChat(origin,entry){chatOrigin=origin;chatEntry=entry;origin.inert=true;chatPage.hidden=false;chatBack.focus({preventScroll:true})}
function closeChat(){chatPage.hidden=true;chatOrigin.inert=false;chatEntry.focus({preventScroll:true})}
const overviewChat=hit(tripDetail.querySelector('[data-node-id="3:18208"]'),16,2629,343,40,'开始聊天','open-chat');
const dailyChat=hit(dailyPage.querySelector('[data-node-id="3:18776"]'),16,1177,343,42,'开始聊天','open-chat');
overviewChat.addEventListener('click',()=>openChat(tripDetail,overviewChat));
dailyChat.addEventListener('click',()=>openChat(dailyPage,dailyChat));
chatBack.addEventListener('click',closeChat);
chatPage.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeChat()}});
chatPage.querySelectorAll('[data-background]').forEach(el=>el.style.backgroundImage=el.dataset.background);
chatPage.querySelectorAll('[data-mask]').forEach(el=>el.style.maskImage='url("'+el.dataset.mask+'")');
function floatChatButton(button,page){
 page.append(button);
 button.classList.remove('hit');
 button.classList.add('floating-chat');
 button.textContent='开始聊天';
}
floatChatButton(overviewChat,tripDetail);
floatChatButton(dailyChat,dailyPage);
const tabPages={home:feed,activity:find('#activity-page'),shop:find('#shop-page'),profile:find('#profile-page')};
const tabArt={activity:find('#activity-art'),shop:find('#shop-art'),profile:find('#profile-art')};
tabPages.shop.addEventListener('scroll', () => {
  const opacity = Math.max(0, 1 - tabPages.shop.scrollTop / 44);
  tabArt.shop.style.setProperty('--shop-status-tint', String(opacity));
}, {passive:true});
let activeTab='home';
function switchTab(name){
 if(activeTab===name)return;
 activeTab=name;
 stage.dataset.tab=name;
 for(const [key,page] of Object.entries(tabPages)){
  const selected=key===name;
  page.hidden=!selected;
  if(tabArt[key])tabArt[key].hidden=!selected;
 }
 for(const [index,key] of [[0,'home'],[1,'activity'],[3,'shop'],[4,'profile']]){
  dock.querySelector('[data-do="nav:'+index+'"]').setAttribute('aria-current',key===name?'page':'false');
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  tabPages[name].animate([{opacity:.72},{opacity:1}],{duration:150,easing:'ease-out'});
 }
}
for(const page of [tabPages.shop,tabPages.profile,tabPages.activity]){
 page.querySelectorAll('[data-background]').forEach(el=>el.style.backgroundImage=el.dataset.background);
 page.querySelectorAll('[data-mask]').forEach(el=>el.style.maskImage='url("'+el.dataset.mask+'")');
}

const personPage = find('#person-page');
const personBack = find('#person-back');
const personLink = find('#chat-person-link');
personPage.querySelectorAll('[data-background]').forEach(element => {
  element.style.backgroundImage = element.dataset.background;
});
personLink.addEventListener('click', () => {
  chatPage.inert = true;
  personPage.hidden = false;
  personBack.focus({ preventScroll: true });
});
function returnFromPersonPage() {
  personPage.hidden = true;
  chatPage.inert = false;
  personLink.focus({ preventScroll: true });
}
personBack.addEventListener('click', returnFromPersonPage);
personPage.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    returnFromPersonPage();
  }
});


const searchScreen = find('#search-page');
const searchScroll = find('#search-scroll');
const searchField = find('#search-field');
const searchBack = find('#search-back');
const searchMatches = find('#search-matches');
const searchHeaderArt = document.createElement('div');
searchHeaderArt.className = 'search-header-art';
searchHeaderArt.append(searchScreen.querySelector('[data-node-id="175:1867"]'));
searchBack.before(searchHeaderArt);
let searchOrigin;

for (const layer of searchScreen.querySelectorAll('[data-mask]')) {
  layer.style.maskImage = 'url("' + layer.dataset.mask + '")';
}

function openSearch(origin) {
  searchOrigin = origin;
  searchScreen.hidden = false;
  tabPages[activeTab].inert = dock.inert = true;
  searchBack.focus({ preventScroll: true });
}

function closeSearch() {
  searchScreen.hidden = true;
  tabPages[activeTab].inert = dock.inert = false;
  searchOrigin.focus({ preventScroll: true });
}

function renderSearchResults() {
  const term = searchField.value.trim();
  searchMatches.hidden = !term;
  searchArt.inert = Boolean(term);
  searchMatches.innerHTML = term
    ? list(all.filter(index => routes[index].includes(term))) || '<p>没有找到相关路线</p>'
    : '';
}

searchBack.addEventListener('click', closeSearch);
searchField.addEventListener('input', renderSearchResults);
searchField.addEventListener('keydown', event => {
  if (event.key === 'Enter') event.preventDefault();
});
searchScreen.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  closeSearch();
});

const searchArt = searchScroll.querySelector('[data-node-id="175:1612"]');
const searchChips = [
  [16,134,44,'1629'], [66,134,92,'1632'], [164,134,140,'1635'],
  [16,170,104,'1639'], [126,170,104,'1642'],
  [16,250,104,'1652'], [126,250,104,'1655'],
  [16,286,104,'1658'], [126,286,114,'1661']
];
for (const [left, top, width, id] of searchChips) {
  const label = searchArt.querySelector('[data-node-id="175:'+id+'"]').textContent.trim();
  const chip = hit(searchArt, left, top, width, 24, label, 'choose-search');
  chip.addEventListener('click', () => {
    searchField.value = label;
    renderSearchResults();
    searchField.focus({preventScroll:true});
  });
}

const clearHistory = hit(searchArt, 337, 96, 29, 31, '清空搜索历史', 'clear-search-history');
clearHistory.addEventListener('click', () => {
  searchArt.querySelector('[data-node-id="175:1868"]').style.display = 'none';
  for (const chip of searchArt.querySelectorAll('[data-do="choose-search"]')) {
    if (parseFloat(chip.style.top) < 200) chip.hidden = true;
  }
  clearHistory.hidden = true;
  searchField.focus({preventScroll:true});
});


const composePage = find('#compose-page');
const composeTabs = [...composePage.querySelectorAll('[role="tab"]')];
const composeViews = [...composePage.querySelectorAll('[role="tabpanel"]')];
const composeClose = find('#compose-close');
const composeFile = find('#compose-image-file');
const composePhoto = find('#compose-photo img');
const composePictures = ['', ''];
let composeMode = 0;
let composeOrigin;
let composeUnderlying;

composePage.querySelectorAll('[data-background]').forEach(layer => {
  layer.style.backgroundImage = layer.dataset.background;
});
function renderComposePhoto() {
  const source = composePictures[composeMode];
  composePhoto.hidden = !source;
  if (source) composePhoto.src = source;
  else composePhoto.removeAttribute('src');
}
function selectComposeMode(index) {
  composeMode = index;
  composeTabs.forEach((tab, tabIndex) => {
    tab.setAttribute('aria-selected', String(tabIndex === index));
    tab.tabIndex = tabIndex === index ? 0 : -1;
    composeViews[tabIndex].hidden = tabIndex !== index;
  });
  renderComposePhoto();
}
function openComposer(origin) {
  composeOrigin = origin;
  composeUnderlying = tabPages[activeTab];
  composeUnderlying.inert = dock.inert = true;
  composePage.hidden = false;
  selectComposeMode(0);
  composeClose.focus({preventScroll:true});
}
function closeComposer() {
  composePage.hidden = true;
  composeUnderlying.inert = dock.inert = false;
  composeOrigin.focus({preventScroll:true});
}
composeTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectComposeMode(index));
  tab.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    selectComposeMode(1-index);
    composeTabs[1-index].focus();
  });
});
composeClose.addEventListener('click', closeComposer);
composePage.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  closeComposer();
});
find('#compose-photo').addEventListener('click', () => composeFile.click());
composeFile.addEventListener('change', () => {
  const photo = composeFile.files[0];
  if (!photo || !photo.type.startsWith('image/')) return;
  if (composePictures[composeMode]) URL.revokeObjectURL(composePictures[composeMode]);
  composePictures[composeMode] = URL.createObjectURL(photo);
  composeFile.value = '';
  renderComposePhoto();
});
find('#compose-submit').addEventListener('click', () => {
  const field = composeViews[composeMode].querySelector('textarea');
  const text = field.value.trim();
  const image = composePictures[composeMode];
  if (!text && !image) { field.focus(); return; }
  posts.unshift({text,image});
  field.value = '';
  composePictures[composeMode] = '';
  renderComposePhoto();
  closeComposer();
  activity();
});


// The controls travel with their page. Clip the portion crossing the status bar.
function bindScrollingControls(scroller, controls) {
  for (const [control, top] of controls) {
    control.setAttribute('data-scroll-nav', '');
    control.style.setProperty('--nav-top', top + 'px');
  }
  function updateClip() {
    scroller.style.setProperty('--page-scroll', scroller.scrollTop + 'px');
  }
  scroller.addEventListener('scroll', updateClip, {passive:true});
  updateClip();
}

const detailToolbar = find('#detail-toolbar');
detailScroll.querySelector('.detail-limit').append(detailToolbar);
bindScrollingControls(detailScroll, [[detailToolbar, 44]]);

companionScroll.querySelector('.companion-limit').append(companionBack);
bindScrollingControls(companionScroll, [[companionBack, 44]]);

const dailyBackButton = find('#daily-back');
dailyScroll.querySelector('.daily-limit').append(dailyBackButton);
bindScrollingControls(dailyScroll, [[dailyBackButton, 44]]);

const searchHeader = searchScreen.querySelector('.search-header');
searchScroll.querySelector('.search-scroll-canvas').append(searchMatches, searchHeader);
bindScrollingControls(searchScroll, [[searchHeader, 44]]);



const statusBar = find('#stage>.status');
const statusItems = [...statusBar.children];
const photoSource = /^(?:data:image\/(?:jpeg|png|webp);)|\.(?:jpe?g|png|webp)$/i;
const scrollPhotos = new Map([
  ...Object.values(tabPages), companionScroll, detailScroll, dailyScroll, searchScroll,
].map(scroller => [
  scroller,
  [...scroller.querySelectorAll('img[src]')].filter(image => photoSource.test(image.getAttribute('src'))),
]));

function photoUnderStatus(image, itemBoxes, y, scale) {
  let {left, right, top, bottom, width, height} = image.getBoundingClientRect();
  if (width < 90 * scale || height < 64 * scale || y < top || y >= bottom) return false;
  if (image.closest('[hidden],[inert]')) return false;

  // The artwork often crops a larger source image to a smaller tile.
  for (let parent = image.parentElement; parent !== stage; parent = parent.parentElement) {
    const {overflowX, overflowY} = getComputedStyle(parent);
    if (overflowX === 'visible' && overflowY === 'visible') continue;
    const clip = parent.getBoundingClientRect();
    if (overflowY !== 'visible' && (y < clip.top || y >= clip.bottom)) return false;
    if (overflowX !== 'visible') {
      left = Math.max(left, clip.left);
      right = Math.min(right, clip.right);
    }
  }
  return itemBoxes.some(box => Math.min(box.right, right) - Math.max(box.left, left) > 10 * scale);
}

let statusFrame = 0;
function queueStatusGradient() {
  if (statusFrame) return;
  statusFrame = requestAnimationFrame(() => {
    statusFrame = 0;
    const activeScroller = [...scrollPhotos.keys()].find(scroller => (
      scroller.scrollTop > 0 && !scroller.closest('[hidden],[inert]')
    ));
    const box = statusBar.getBoundingClientRect();
    const y = box.top + box.height / 2;
    const scale = box.height / statusBar.offsetHeight;
    const itemBoxes = statusItems.map(item => item.getBoundingClientRect());
    const photoBehind = panel.hidden && activeScroller && scrollPhotos.get(activeScroller)
      .some(image => photoUnderStatus(image, itemBoxes, y, scale));
    if (photoBehind) {
      statusBar.dataset.photoBehind = activeScroller === feed || activeScroller === tabPages.activity ? 'feed' : 'page';
    } else {
      delete statusBar.dataset.photoBehind;
    }
  });
}

stage.addEventListener('scroll', queueStatusGradient, {capture: true, passive: true});
new MutationObserver(queueStatusGradient).observe(stage, {
  subtree: true, attributes: true, attributeFilter: ['hidden', 'inert'],
});
addEventListener('resize', queueStatusGradient);
queueStatusGradient();
