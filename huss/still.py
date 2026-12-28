"""python3 still.py PAGE.html OUT.jpg [js expression]  - opens http://localhost:8123/huss/PAGE.html, waits for window.ok, evaluates the expression, saves the page's first canvas as jpg. Prints page errors."""
import sys,base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text) if m.type=='error' else None)
    g.goto('http://localhost:8123/huss/'+sys.argv[1]);g.wait_for_function('window.ok',timeout=120000)
    if len(sys.argv)>3:g.evaluate(sys.argv[3])
    d=g.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.92)");open(sys.argv[2],'wb').write(base64.b64decode(d.split(',')[1]));b.close()
