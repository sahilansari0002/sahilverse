// Separate from canvas animation so trackpads and hybrid laptops always get feedback.
{
 const halo=document.getElementById('pointerHalo');
 const hide=()=>{halo.hidden=true};
 const move=e=>{
   if(e.pointerType==='touch'||e.target.closest?.('dialog,input,textarea')) return hide();
   halo.hidden=false;
   halo.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
   halo.classList.toggle('hot',!!e.target.closest?.('button,a,[role="button"]'));
 };
 window.addEventListener(window.PointerEvent?'pointermove':'mousemove',move,{capture:true,passive:true});
 document.documentElement.addEventListener('mouseleave',hide);
 window.addEventListener('blur',hide);
 window.addEventListener('pointercancel',hide);
 window.addEventListener('keydown',hide);
 document.addEventListener('visibilitychange',hide);
}
