/* email-hint.js: a light "Did you mean ...?" under every email field (FB-2691, 2026-12-03). Same rules as the worker's
   email-typo.js suggestEmailFix (repeated .com/.net/.org, .con/.cpm/.comm/.ocm/.vom/.xom, big-provider misspellings);
   never touches .co, .com.au, .co.uk. A hint only: the visitor decides, the form is never blocked, and the worker
   still corrects a clear typo server-side. Sends nothing anywhere. */
(function(w,d){
  var P={gmial:'gmail',gmai:'gmail',gamil:'gmail',gnail:'gmail',gmal:'gmail',yaho:'yahoo',yahooo:'yahoo',yhoo:'yahoo',
         hotmial:'hotmail',hotmai:'hotmail',hotmal:'hotmail',outlok:'outlook',outloo:'outlook',iclod:'icloud',icoud:'icloud'};
  var T={con:1,cpm:1,comm:1,ocm:1,vom:1,xom:1}, R=/\.(com|net|org)\.\1$/;
  function fix(email){
    var e=String(email||'').trim().toLowerCase(), at=e.lastIndexOf('@');
    if(at<1||at!==e.indexOf('@')) return null;
    var local=e.slice(0,at), dom=e.slice(at+1), orig=dom, n=0;
    if(!/^[a-z0-9.-]+\.[a-z]{2,24}$/.test(dom)||dom.indexOf('..')>-1) return null;
    while(R.test(dom)){ dom=dom.replace(/\.(com|net|org)$/,''); n++; }
    var l=dom.split('.');
    if(T[l[l.length-1]]&&l.length>=2){ l[l.length-1]='com'; n++; }
    if(l.length===2&&l[1]==='com'&&P[l[0]]){ l[0]=P[l[0]]; n++; }
    dom=l.join('.');
    return n&&dom!==orig ? local+'@'+dom : null;
  }
  w.sfEmailHint=fix;
  if(!d||!d.querySelectorAll) return;
  function attach(inp){
    if(inp.__sfHint) return; inp.__sfHint=1;
    var box=d.createElement('p'); box.className='sf-email-hint'; box.hidden=true; box.setAttribute('aria-live','polite');
    box.style.cssText='margin:6px 0 0;font-size:.92em;';
    inp.insertAdjacentElement('afterend',box);
    function check(){
      var s=fix(inp.value);
      if(!s){ box.hidden=true; box.textContent=''; return; }
      box.textContent='Did you mean ';
      var b=d.createElement('button'); b.type='button'; b.textContent=s;
      b.style.cssText='background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer;font-weight:600;';
      b.addEventListener('click',function(){ inp.value=s; box.hidden=true; box.textContent=''; try{inp.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){} try{inp.focus();}catch(e){} });
      box.appendChild(b); box.appendChild(d.createTextNode('?')); box.hidden=false;
    }
    inp.addEventListener('blur',check); inp.addEventListener('change',check);
    inp.addEventListener('input',function(){ if(!box.hidden) check(); });
  }
  function all(){ [].forEach.call(d.querySelectorAll('input[type=email]'),attach); }
  if(d.readyState==='loading') d.addEventListener('DOMContentLoaded',all); else all();
})(window,typeof document!=='undefined'?document:undefined);
