from pathlib import Path
from zipfile import ZipFile,ZIP_STORED
import os
os.chdir(Path(__file__).resolve().parent)
p=Path('Source')
out=Path('Exports')
out.mkdir(exist_ok=True)
html=(p/'index.html').read_text(encoding='utf-8')
html=html.replace('<link rel="stylesheet" href="aurel.css">','<style>'+(p/'aurel.css').read_text(encoding='utf-8')+'</style>')
for script in ['creator.js','geo.js','network.js','planner.js','booking.js','coach.js']:
 text=(p/script).read_text(encoding='utf-8').replace('</script>',r'<\/script>')
 html=html.replace(f'<script src="{script}"></script>','<script>'+text+'</script>')
(out/'Aurel-Booking.html').write_text(html,encoding='utf-8')
with ZipFile(out/'Aurel-Website.zip','w',ZIP_STORED) as z:
 for name in ['index.html','aurel.css','coach.js','main.js','coach3d.js','lettering.js','creator.js','geo.js','network.js','planner.js','booking.js','three.mjs','rounded.js','qa.py','server.py','README.txt','beach.jpg','city.jpg','ridge.jpg','metro.jpg','plain.jpg','hills.jpg','THREE-LICENSE.txt','panorama.jpg','asphalt_02_diff.jpg','asphalt_02_nor_gl.jpg','dark_wood_diff.jpg','dark_wood_nor_gl.jpg','weave.jpg','fabric_pattern_07_nor_gl.jpg','social-preview.jpg']:
  z.write(p/name)
 for name in ['Start Aurel.cmd','pack.py','standalone.py','README.md','build-static.mjs','vercel.json','netlify.toml','verify_static.py','.gitignore']:
  z.write(name)
with ZipFile(out/'Aurel-Website.zip') as z:assert z.testzip() is None
