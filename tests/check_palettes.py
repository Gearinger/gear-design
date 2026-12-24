"""Chromium acceptance test for optional palettes (including computed contrast)."""
import json, re, subprocess, sys, tempfile
from pathlib import Path
from html import unescape
root=Path(__file__).resolve().parent.parent
chrome=sys.argv[1] if len(sys.argv)>1 else '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
source=root/'index.html'
probe=r"""
<script>
(() => {
 const out=[];const ck=(name,ok,extras='')=>out.push({name,ok:!!ok,extras});
 const root=document.documentElement, menu=document.querySelector('.theme-menu');
 const color=(token,under='#ffffff')=>{
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});ctx.canvas.width=ctx.canvas.height=1;
  ctx.fillStyle=under;ctx.fillRect(0,0,1,1);
  const el=document.createElement('span');el.style.color='var('+token+')';document.body.append(el);
  ctx.fillStyle=getComputedStyle(el).color;ctx.fillRect(0,0,1,1);el.remove();
  return [...ctx.getImageData(0,0,1,1).data].slice(0,3);
 };
 const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
 const lum=c=>c.reduce((a,v,i)=>{v/=255; return a+(v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)*[0.2126,0.7152,0.0722][i]},0);
 const ratio=(a,b)=>{let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const checkContrast=(label,a,b,min)=>{const backing=color(b);const r=ratio(color(a,hex(backing)),backing);ck(label,r>=min,r.toFixed(2))};
 ck('default remains plant orange',root.dataset.accent==='orange');
 for(const palette of ['orange','green','blue','mist','apricot']) {
  const menuBtn=menu.querySelector('[data-accent-option="'+palette+'"]');
  menu.open=true;menuBtn.click();
  ck(palette+' selection & stored',root.dataset.accent===palette&&localStorage.getItem('gear-accent')===palette&&menuBtn.getAttribute('aria-pressed')==='true');
  ck(palette+' menu focus restored',document.activeElement===menu.querySelector('summary')&&!menu.open);
  for(const mode of ['light','dark']){
   menu.open=true;menu.querySelector('[data-theme-option="'+mode+'"]').click();
   ck(palette+'/'+mode+' theme applied',root.dataset.theme===mode);
   if(!['mist','apricot'].includes(palette))continue;
   for(const bg of ['--surface','--canvas','--panel','--subtle']) {
    for(const fg of ['--text','--text-2','--text-3','--brand']) checkContrast(palette+'/'+mode+' '+fg+'/'+bg,fg,bg,4.5);
    checkContrast(palette+'/'+mode+' focus/'+bg,'--focus',bg,3);
   }
   checkContrast(palette+'/'+mode+' button text','--on-brand','--brand-solid',4.5);
   checkContrast(palette+'/'+mode+' hover button','--on-brand','--brand-solid-hover',4.5);
   for(const token of ['--series-1','--series-2','--series-3']){
    checkContrast(palette+'/'+mode+' chart bar against track '+token,token,'--subtle',3);
    checkContrast(palette+'/'+mode+' chart bar against panel '+token,token,'--panel',3);
   }
   const tag=document.querySelector('.palette-example__tag--support');
   const rgb=getComputedStyle(tag).backgroundColor;
   ck(palette+'/'+mode+' tinted support tag',rgb!==getComputedStyle(document.querySelector('.palette-example__tag')).backgroundColor);
   const rect=tag.getBoundingClientRect();
   ck(palette+'/'+mode+' layout no overflow',rect.left>=0&&rect.right<=innerWidth+1);
  }
 }
 for(const palette of ['mist','apricot']){
  const button=document.querySelector('.palette-card [data-accent-option="'+palette+'"]');
  button.focus();button.click();
  ck(palette+' card activates without focus loss',root.dataset.accent===palette&&button.getAttribute('aria-pressed')==='true'&&document.activeElement===button);
  ck(palette+' card/menu state synced',menu.querySelector('[data-accent-option="'+palette+'"]').getAttribute('aria-pressed')==='true');
 }
 const pre=document.createElement('pre');pre.id='palette-result';pre.textContent=JSON.stringify(out);document.body.append(pre);
})();
</script>
"""
test=root/'.palette-check.html'
try:
 test.write_text(source.read_text().replace('</body>',probe+'</body>'))
 with tempfile.TemporaryDirectory(prefix='gd-theme-chrome-') as profile:
  result=subprocess.run([chrome,'--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--allow-file-access-from-files','--user-data-dir='+profile,'--window-size=1440,1000','--dump-dom',test.as_uri()+'#palettes'],capture_output=True,text=True,timeout=40)
 m=re.search(r'<pre id="palette-result">(.*?)</pre>',result.stdout,re.S)
 if not m: raise RuntimeError('Missing results: '+result.stderr[-600:])
 results=json.loads(unescape(m.group(1)))
 failed=[f"{x['name']}: {x['extras']}" for x in results if not x['ok']]
 if failed: raise AssertionError('\n'.join(failed))
 print(f"OK: {len(results)} browser and contrast assertions")
 print("Minimum tested contrast ratios (new palette text & marks):",min(float(x['extras']) for x in results if x['extras']))
finally:
 test.unlink(missing_ok=True)
