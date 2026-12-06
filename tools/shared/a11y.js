/* MH a11y: gives every unlabeled form control and icon-only button an accessible name (aria-label), re-run on every render. */
(function(){
  var busy=false;
  function txt(n){return (n&&n.textContent||'').replace(/\s+/g,' ').trim()}
  function nameFor(e){
    var t=e.getAttribute('title'); if(t) return t;
    var p=e.getAttribute('placeholder'); if(p) return p;
    var td=e.closest('td');
    if(td){var tr=td.parentElement,idx=Array.prototype.indexOf.call(tr.children,td),tb=e.closest('table'),th=tb&&tb.querySelectorAll('thead th')[idx];
      var h=txt(th);if(h){var rows=tb.querySelectorAll('tbody tr'),ri=Array.prototype.indexOf.call(rows,tr)+1;return h+(ri>0?' #'+ri:'')}}
    var w=e.closest('.fld,.field,.f,.row,.g,div,label');
    for(var i=0;i<3&&w;i++,w=w.parentElement){
      var l=w.querySelector('label,.lbl,.lab,b,strong,span');
      if(l&&!l.contains(e)){var s=txt(l);if(s&&s.length<120)return s}
    }
    var pv=e.previousElementSibling; if(pv&&txt(pv)&&txt(pv).length<120) return txt(pv);
    return '';
  }
  function run(){
    if(busy)return;busy=true;
    try{document.querySelectorAll('input:not([type=hidden]),select,textarea,button,[role=button]').forEach(function(e){
      if(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby'))return;
      if(e.labels&&e.labels.length)return;
      if(/^(BUTTON|A)$/.test(e.tagName)&&txt(e))return;
      var n=nameFor(e)||(e.tagName==='BUTTON'?(e.getAttribute('data-act')||e.className||''):'');
      if(n)e.setAttribute('aria-label',n);
    })}catch(x){}
    busy=false;
  }
  var tm;function later(){clearTimeout(tm);tm=setTimeout(run,80)}
  function start(){run();try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}catch(x){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
