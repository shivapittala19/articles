s, c = start(); assert fits(s, c) and not fits(s + "x", c)
k = b"key"; t = make_token({"iss": "me", "aud": "shop", "sub": 7, "exp": 100}, k); assert read_token(t, k, "me", "shop", 50)["sub"] == 7
h, b, g = t.split("."); none = b64(b'{"alg":"none"}')
for bad, kw in [(t, dict(now=100)), (t, dict(audience="other")), (f"{none}.{b}.", {}), (f"{h}.{b64(json.dumps({'sub': 1, 'iss': 'me', 'aud': 'shop', 'exp': 999}).encode())}.{g}", {}), ("junk", {})]:
    try: read_token(bad, k, **{"issuer": "me", "audience": "shop", "now": 50, **kw}); assert False, bad
    except BadToken: pass
