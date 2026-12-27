t = [0.0]; c = lambda: t[0]
try:
    with span("checkout", c) as a:
        with span("pay", c):
            t[0] += 1.5; log("failed", reason="timeout"); raise TimeoutError
except TimeoutError: pass
assert [s["name"] for s in spans] == ["pay", "checkout"] and spans[0]["parent"] == a.id and spans[0]["ms"] == 1500 and spans[0]["error"] and spans[1]["parent"] is None
assert json.loads(lines[0])["trace"] == a.trace and current.get() is None
