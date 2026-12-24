"""Browser regression for outer gutters, panel boundaries and responsive drawer."""
import json,re,subprocess,sys,tempfile
from html import unescape
from pathlib import Path
root=Path(__file__).resolve().parent.parent
chrome=sys.argv[1] if len(sys.argv)>1 else '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
source=(root/'index.html').read_text()
probe=r"""
<script>
(async()=>{
 const results=[],ck=(name,pass,detail='')=>results.push({name,pass:!!pass,detail:String(detail)});
 const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],r=e=>e.getBoundingClientRect();
 const px=(v)=>Number.parseFloat(v), root=getComputedStyle(document.documentElement);
 const g=px(root.getPropertyValue('--layout-gutter')||12); // resolve token aliases through actual computed app padding
 const app=q('.app'), sidebar=q('.sidebar'), main=q('.main'), topbar=q('.topbar'), page=q('.page');
 const pad=px(getComputedStyle(app).paddingLeft), narrow=innerWidth<=960;
 ck('outer gutters',pad===(narrow?8:12),pad);
 ck('topbar full border',px(getComputedStyle(topbar).borderTopWidth)===1&&px(getComputedStyle(topbar).borderLeftWidth)===1);
 ck('sidebar full border',px(getComputedStyle(sidebar).borderLeftWidth)===1);
 ck('topbar and body aligned',Math.abs(r(topbar).left-r(page).left)<1&&Math.abs(r(topbar).right-r(page).right)<1);
 ck('topbar inset from right',Math.abs(innerWidth-r(topbar).right-pad)<2,innerWidth-r(topbar).right);
 const cards=qa('.view[data-view="overview"] > .doc-section');
 ck('all sections have full independent border',cards.every(c=>px(getComputedStyle(c).borderTopWidth)===1&&px(getComputedStyle(c).borderRightWidth)===1));
 ck('consistent gap between every section',cards.slice(1).every((c,i)=>Math.abs(r(c).top-r(cards[i]).bottom-(narrow?12:16))<2));
 ck('section inner padding consistent',cards.every(c=>px(getComputedStyle(c).paddingLeft)===(innerWidth<=480?12:narrow?16:24)));
 ck('sections share left-right alignment',cards.every(c=>Math.abs(r(c).left-r(page).left)<1&&Math.abs(r(c).right-r(page).right)<1));
 ck('no document horizontal overflow',document.documentElement.scrollWidth<=innerWidth+1,document.documentElement.scrollWidth+'/'+innerWidth);
 ck('section inner grid does not overflow',cards.every(c=>c.scrollWidth<=c.clientWidth+1),cards.filter(c=>c.scrollWidth>c.clientWidth+1).map(c=>c.id).join(','));
 if(!narrow){
   ck('sidebar has window gutter',Math.abs(r(sidebar).left-pad)<1&&Math.abs(r(sidebar).top-pad)<1);
   ck('sidebar and main separated by gutter',Math.abs((r(main).left-r(sidebar).right)-pad)<1);
   ck('sidebar height leaves bottom gutter',Math.abs(innerHeight-r(sidebar).bottom-pad)<2);
 }else{
   ck('closed sidebar inert',sidebar.inert);
   const trigger=q('.toc-trigger');sidebar.style.transition='none';trigger.focus();trigger.click();
   // Reduced motion emulation or wait for drawer transition.
   await new Promise(resolve=>setTimeout(resolve,220));
   ck('drawer has dialog state',sidebar.getAttribute('aria-modal')==='true'&&!sidebar.inert);
   ck('drawer inset on every side',Math.abs(r(sidebar).left-pad)<2&&Math.abs(r(sidebar).top-pad)<2&&Math.abs(innerHeight-r(sidebar).bottom-pad)<2,r(sidebar).left);
   q('.sidebar__close').click();
   ck('drawer restores focus',document.activeElement===trigger&&sidebar.inert);
 }
 const target=q('#sidebars');
 target.scrollIntoView();
 await new Promise(resolve=>setTimeout(resolve,30));
 ck('anchor clears sticky topbar',r(target).top>=r(topbar).bottom-1,r(target).top+'/'+r(topbar).bottom);
 syncToc();
 ck('correct sidebar link selected',q('.toc__link[href="#sidebars"]').classList.contains('is-active'));
 for(const name of ['login','user-center','user-admin','scheduler','task-detail','skill']){
   location.hash='#/'+name;renderRoute();
   const view=q('.view[data-view="'+name+'"]');
   ck(name+' active and aligned',!view.hidden&&r(view).left>=r(page).left-1&&r(view).right<=r(page).right+1);
   ck(name+' no document horizontal overflow',document.documentElement.scrollWidth<=innerWidth+1,document.documentElement.scrollWidth+'/'+innerWidth);
 }
 const pre=document.createElement('pre');pre.id='layout-probe';pre.textContent=JSON.stringify(results);document.body.append(pre);
})();
</script>
"""
file=root/'.layout-check.html'; wrapper=root/'.layout-frame.html'
try:
 # Execute identical source plus assertions in a viewport-sized iframe.
 file.write_text(source.replace('</body>',probe+'</body>'))
 N=0
 for width,height in [(1440,900),(1120,850),(960,850),(768,850),(390,844),(320,700)]:
  for dark in [False,True]:
   wrapper.write_text(f'<!doctype html><meta charset="utf-8"><body style="margin:0"><iframe style="width:{width}px;height:{height}px;border:0" src=".layout-check.html"></iframe><script>let timer=setInterval(()=>{{const f=document.querySelector("iframe");let p=f.contentDocument?.querySelector("#layout-probe");if(p){{clearInterval(timer);let o=document.createElement("pre");o.id="out";o.textContent=p.textContent;document.body.append(o)}}}},20)</script>')
   with tempfile.TemporaryDirectory(prefix='gd-layout-chrome-') as profile:
    cmd=[chrome,'--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--user-data-dir='+profile,'--allow-file-access-from-files','--window-size='+str(width)+','+str(height),'--virtual-time-budget=2000','--dump-dom']
    if dark: cmd.append('--force-dark-mode')
    result=subprocess.run(cmd+[wrapper.as_uri()],capture_output=True,text=True,timeout=40)
   m=re.search(r'<pre id="out">(.*?)</pre>',result.stdout,re.S)
   if not m: raise RuntimeError(f'{width}/{dark}: missing probe/check, {result.stderr[-400:]}')
   checks=json.loads(unescape(m.group(1)))
   failed=[f'{c["name"]}: {c["detail"]}' for c in checks if not c['pass']]
   if failed: raise AssertionError(f'{width}/{dark}: {failed}')
   N+=len(checks);print(f'{width}px / {"dark" if dark else "light"}: {len(checks)} passed')
 print(f'OK: {N} gutter/layout assertions')
finally:
 file.unlink(missing_ok=True);wrapper.unlink(missing_ok=True)
