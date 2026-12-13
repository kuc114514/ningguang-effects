from pathlib import Path
import hashlib,json,re,subprocess,tempfile
D=Path(__file__).resolve().parent
T=D.parent
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
expected='72336a0581815a78dc315ed6dc5cd9885eda18082c4e2b1b8707b6317de41e64'
assert sha(T/'confirmed-v3.html')==expected,'v3 base changed'
s=(T/'confirmed-v3.html').read_text()
s=re.sub(r'<title>.*?</title>','<title>凝光 v4 · 按钮材质预览（Web近似）</title>',s,count=1)
a='function activate(which){if(destroyed)return;wake();'
b="function activate(which){if(destroyed)return;if(window.refinement?.scene==='content'&&which==='search'){document.querySelector('#status').textContent='分享演示 · 未发送任何内容';return;}wake();"
assert s.count(a)==1
s=s.replace(a,b)+'\n<style>'+(D/'refinement.css').read_text()+'</style>\n<script>'+(D/'refinement.js').read_text()+'</script>'
s=s.replace('凝光 · 连贯材质候选','凝光 v4 · 按钮材质预览').replace('非原生 · 未发布','Web近似 · v1.3.0-preview.1').replace('B · 候选','B · v4')
with tempfile.TemporaryDirectory() as tmp:
 for i,js in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)):
  p=Path(tmp)/f'{i}.js';p.write_text(js);subprocess.run(['node','--check',str(p)],check=True,capture_output=True)
(T/'confirmed-v4.html').write_text(s)
m={'version':'v1.3.0-preview.1','nativeEquivalent':False,'baseSHA256':expected,'outputSHA256':sha(T/'confirmed-v4.html'),'inputs':{n:sha(D/n) for n in ['build.py','refinement.js','refinement.css']},'inlineScripts':i+1}
(D/'manifest.json').write_text(json.dumps(m,indent=2)+'\n');print(json.dumps(m,indent=2))
