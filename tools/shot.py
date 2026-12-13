import asyncio, json, sys, base64, urllib.request, urllib.parse, websockets
url, out = sys.argv[1], sys.argv[2]; wait = float(sys.argv[3]) if len(sys.argv) > 3 else 6; js = sys.argv[4] if len(sys.argv) > 4 else None
async def main():
    req = urllib.request.Request('http://localhost:29229/json/new?' + urllib.parse.quote(url, safe=''), method='PUT')
    tab = json.load(urllib.request.urlopen(req))
    async with websockets.connect(tab['webSocketDebuggerUrl'], max_size=None) as ws:
        n = 0
        async def cmd(m, p=None):
            nonlocal n; n += 1; await ws.send(json.dumps({'id': n, 'method': m, 'params': p or {}}))
            while True:
                r = json.loads(await ws.recv())
                if r.get('id') == n: return r
                if r.get('method') in ('Runtime.exceptionThrown', 'Runtime.consoleAPICalled', 'Log.entryAdded'): print(json.dumps(r['params'])[:600])
        await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Page.enable'); await cmd('Page.reload', {'ignoreCache': True})
        end = asyncio.get_event_loop().time() + wait
        while asyncio.get_event_loop().time() < end:
            try:
                r = json.loads(await asyncio.wait_for(ws.recv(), 0.5))
                if r.get('method') in ('Runtime.exceptionThrown', 'Runtime.consoleAPICalled', 'Log.entryAdded'): print(json.dumps(r['params'])[:600])
            except asyncio.TimeoutError: pass
        if js:
            r = await cmd('Runtime.evaluate', {'expression': js, 'returnByValue': True}); print(json.dumps(r.get('result'))[:1500])
        r = await cmd('Page.captureScreenshot', {'format': 'png'})
        open(out, 'wb').write(base64.b64decode(r['result']['data']))
    urllib.request.urlopen('http://localhost:29229/json/close/' + tab['id'])
asyncio.run(main())
