import contextlib, io
out = io.StringIO()
with contextlib.redirect_stdout(out):
    print(json.dumps({"ok": 1}))
assert json.loads(out.getvalue()) == {"ok": 1}
