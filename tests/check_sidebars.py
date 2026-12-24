"""Browser checks (Chromium/Chrome) for all sidebar patterns. Usage: python3 tests/check_sidebars.py [chrome executable]."""
import json, os, re, subprocess, sys, tempfile
from html import unescape
from pathlib import Path
root=Path(__file__).resolve().parent.parent
chrome=sys.argv[1] if len(sys.argv)>1 else '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
html=(root/'index.html').read_text()
probe=r"""
<script>
(() => {
 const results=[], check=(name,pass)=>results.push({name,pass:!!pass});
 const sidebars=[...document.querySelectorAll('[data-gd-sidebar]')];
 const [standard,tree,dual]=sidebars;
 const visible=el=>!el.hidden&&el.getClientRects().length>0;
 const q=(el,s)=>el.querySelector(s);
 const qa=(el,s)=>[...el.querySelectorAll(s)];
 const size=el=>el.getBoundingClientRect();
 const testLayout=()=>{
   check('three visible examples',sidebars.length===3&&sidebars.every(visible));
   check('all samples fit available document width',sidebars.every(el=>size(el).left>=0&&size(el).right<=innerWidth+1));
   check('each body and rail fit their shell',sidebars.every(el=>size(q(el,'.gd-sidebar__body')).width<=size(el).width&&q(el,'.gd-sidebar__body').scrollWidth<=q(el,'.gd-sidebar__body').clientWidth+1));
   check('body scrolls independently',sidebars.every(el=>getComputedStyle(q(el,'.gd-sidebar__body')).overflowY==='auto'));
   check('footer stays inside shell',sidebars.every(el=>size(q(el,'.gd-sidebar__footer')).bottom<=size(el).bottom));
   check('all visible row labels fit',sidebars.every(el=>qa(el,'.gd-sidebar__text').filter(visible).every(t=>t.scrollWidth<=t.clientWidth+1)));
 };
 check('appearance applied', document.documentElement.dataset.theme === (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
 testLayout();
 const input=q(standard,'[data-gd-search]');
 input.value='个人';input.dispatchEvent(new Event('input'));
 check('search finds only matching row',qa(standard,'[data-gd-item]').filter(visible).map(n=>q(n,'.gd-sidebar__text').textContent).join()==='个人生活');
 input.value='no-match';input.dispatchEvent(new Event('input'));
 check('search has empty state',visible(q(standard,'[data-gd-empty]')));
 input.value='';input.dispatchEvent(new Event('input'));
 check('clear restores six navigation items',qa(standard,'[data-gd-item]').filter(visible).length===6);
 const all=qa(standard,'[data-gd-item]');
 all[1].focus();all[1].click();
 check('selection and accessible current',q(standard,'[data-gd-current]').textContent==='收集箱'&&qa(standard,'[aria-current="page"]').length===1&&document.activeElement===all[1]);
 const folder=q(tree,'details');
 q(folder,'summary').click();check('tree collapses children',!folder.open);
 q(folder,'summary').click();check('tree reopens children',folder.open&&visible(q(folder,'[data-gd-item]')));
 const nested=qa(folder,'[data-gd-item]')[1];nested.click();
 check('tree selection',q(tree,'[data-gd-current]').textContent==='开发记录'&&nested.getAttribute('aria-current')==='page');
 const rail=qa(dual,'[data-gd-module]');
 rail[1].focus();rail[1].click();
 check('module swaps content and keeps focus',visible(q(dual,'#gd-module-data'))&&!visible(q(dual,'#gd-module-map'))&&rail[1].getAttribute('aria-pressed')==='true'&&document.activeElement===rail[1]);
 const resource=qa(q(dual,'#gd-module-data'),'[data-gd-item]')[1];resource.click();
 rail[0].click();rail[1].click();
 check('module remembers resource selection',q(dual,'[data-gd-current]').textContent==='资源目录'&&resource.getAttribute('aria-current')==='page');
 rail[0].click();
 check('original module restored',q(dual,'[data-gd-current]').textContent==='工作地图'&&qa(dual,'[data-gd-module][aria-pressed="true"]').length===1);
 testLayout();
 const pre=document.createElement('pre');pre.id='sidebar-check';pre.textContent=JSON.stringify(results);document.body.append(pre);
})();
</script>
"""
# Run against full source, not a rebuilt mock. File is a temporary sibling for relative asset paths.
test=root/'.sidebar-check.html'
try:
 test.write_text(html.replace('</body>',probe+'</body>'),encoding='utf-8')
 total=0
 for w,h in [(1440,1000),(1100,900),(768,900),(390,844),(320,700)]:
  for dark in [False,True]:
   with tempfile.TemporaryDirectory(prefix='gd-chrome-') as profile:
    cmd=[chrome,'--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--hide-scrollbars','--user-data-dir='+profile,'--window-size='+str(w)+','+str(h),'--force-device-scale-factor=1','--dump-dom']
    if dark:cmd+=['--force-dark-mode']
    # Chrome desktop window may enforce a minimum physical size. Emulate the CSS viewport with a test iframe instead.
    wrapper=root/'.sidebar-check-wrapper.html'
    wrapper.write_text('<!doctype html><html><body style="margin:0"><iframe id="probe" style="width:'+str(w)+'px;height:'+str(h)+'px;border:0" src=".sidebar-check.html#sidebars"></iframe><script>const f=document.querySelector("iframe");f.onload=()=>{let p=document.createElement("pre");p.id="outer-check";p.textContent=f.contentDocument.querySelector("#sidebar-check").textContent;document.body.append(p)}</script></body></html>',encoding='utf-8')
    result=subprocess.run(cmd+['--allow-file-access-from-files',wrapper.as_uri()],capture_output=True,text=True,timeout=30)
    m=re.search(r'<pre id="outer-check">(.*?)</pre>',result.stdout,re.S)
    if not m: raise RuntimeError(f'{w}/{dark}: missing probe output: {result.stderr[-600:]}')
    checks=json.loads(unescape(m.group(1)))
    failed=[x['name'] for x in checks if not x['pass']]
    if failed: raise AssertionError(f'{w}/{dark}: {failed}')
    total+=len(checks)
    print(f'{w}px / {"dark" if dark else "light"}: {len(checks)} passed')
 print(f'OK: {total} browser assertions')
finally:
 test.unlink(missing_ok=True)
 (root/'.sidebar-check-wrapper.html').unlink(missing_ok=True)
