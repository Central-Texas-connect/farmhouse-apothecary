import os,hashlib
files=[]
for root,_,fs in os.walk('.'):
    if root.startswith('./screenshots') or root.startswith('./.git'): continue
    for f in fs:
        p=os.path.join(root,f)[2:]
        if p in ('sw.js','build-sw.py','README.md') or p.endswith('.txt') and 'fonts' not in p: continue
        files.append(p)
files.sort()
h=hashlib.sha1(b''.join(open(f,'rb').read() for f in files)).hexdigest()[:10]
lst=',\n  '.join('"./%s"'%f for f in files)
open('sw.js','w').write(f'''// Service worker: caches the whole app so it works offline.
const CACHE = "apothecary-{h}";
const FILES = [
  "./",
  {lst}
];
self.addEventListener("install", (e) => {{
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
}});
self.addEventListener("activate", (e) => {{
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
}});
self.addEventListener("fetch", (e) => {{
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, {{ ignoreSearch: true }}).then((hit) => hit || fetch(req).then((res) => {{
    if (res.ok) {{ const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }}
    return res;
  }}).catch(() => caches.match("./index.html"))));
}});
''')
print(len(files),h)
