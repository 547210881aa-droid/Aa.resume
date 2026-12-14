// Avoid compositing a static foreground portrait over the moving video portrait.
const transitionVideo=document.getElementById('transVid')||document.querySelector('video.trans');
const portrait=document.getElementById('cut');
if(transitionVideo&&portrait){const syncPortrait=()=>{const playing=Number(transitionVideo.style.opacity)>0;portrait.style.visibility=playing?'hidden':'';};new MutationObserver(syncPortrait).observe(transitionVideo,{attributes:true,attributeFilter:['style']});syncPortrait();}
