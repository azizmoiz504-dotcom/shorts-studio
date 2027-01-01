"""python3 test_shot.py test_sets6.html OUT.jpg  - opens a test page that has window.sheet() and saves the picture"""
import sys,base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page();g.set_default_timeout(150000);g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:300]) if m.type=='error' else None)
    g.goto('http://localhost:8123/huss/'+sys.argv[1]);g.wait_for_function('window.ok');open(sys.argv[2],'wb').write(base64.b64decode(g.evaluate('sheet()').split(',')[1]));b.close()
