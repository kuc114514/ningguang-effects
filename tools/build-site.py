from pathlib import Path
import shutil
root=Path(__file__).resolve().parents[1]
out=root/'_site'
if out.exists(): shutil.rmtree(out)
out.mkdir()
# Explicit public-only allowlist. No private paths, dependencies or credentials.
for name in ['index.html','archive','top-actions','src','site','demo','docs','tests','examples','README.md','README.en.md','CHANGELOG.md','LICENSE']:
    p=root/name
    if p.is_dir(): shutil.copytree(p,out/name)
    else: shutil.copy2(p,out/name)
(out/'.nojekyll').touch()
print('Built public static site:',out)
