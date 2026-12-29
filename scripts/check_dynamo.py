"""Runs the DynamoDB examples in the articles, on moto, an imitation of the service that needs no account.

    ```py dynamo
    table.get_item(Key={"PK": "C#1", "SK": "INFO"})["Item"]
    ```
    ```text out
    ```

python3 scripts/check_dynamo.py             compare every page
python3 scripts/check_dynamo.py --write X   run the pages whose path contains X and fill in the results

Every expression is printed, as in Python's shell. Blocks of a page follow each other. "error" after "dynamo" means that
it's supposed to fail. `db` is the client, `dynamo` the resource, and Key and Attr are there.
It needs: pip install boto3 "moto[dynamodb]". Without them nothing is checked.
"""
import ast, contextlib, io, os, pathlib, pprint, re, sys
from decimal import Decimal

root = pathlib.Path(__file__).parent.parent
BLOCK = re.compile(r"^```py dynamo([^\n]*)\n(.*?)^```\n(?:\n?```text out[^\n]*\n(.*?)^```\n)?", re.S | re.M)


def plain(v):
    if isinstance(v, Decimal): return int(v) if v == int(v) else float(v)
    if isinstance(v, dict): return {k: plain(x) for k, x in v.items() if k != "ResponseMetadata"}
    if isinstance(v, (list, tuple)): return type(v)(plain(x) for x in v)
    return v


def show(v):
    if v is None: return
    if (v := plain(v)) == {}: return
    if isinstance(v, str): print(v); return
    if isinstance(v, list) and v and all(isinstance(x, dict) for x in v): print("\n".join(pprint.pformat(x, width=110, sort_dicts=False) for x in v)); return
    print(pprint.pformat(v, width=110, sort_dicts=False))


def run(code, space, error):
    out = io.StringIO(); space["__show"] = show; failed = False
    tree = ast.parse(code)
    for i, n in enumerate(tree.body):
        if isinstance(n, ast.Expr): tree.body[i] = ast.copy_location(ast.Expr(ast.Call(ast.Name("__show", ast.Load()), [n.value], [])), n)
    ast.fix_missing_locations(tree)
    with contextlib.redirect_stdout(out):
        try: exec(compile(tree, "page", "exec"), space)
        except Exception as e:
            if not error: raise
            failed = True; print(f"{type(e).__name__}: {e}")
    if error and not failed: raise SystemExit(f"should have failed:\n{code}")
    return out.getvalue().strip()


def main():
    try:
        import boto3
        from boto3.dynamodb.conditions import Attr, Key
        from moto import mock_aws
    except ImportError: print("boto3 and moto aren't installed, so the DynamoDB examples weren't run"); return 0
    os.environ.update(AWS_ACCESS_KEY_ID="test", AWS_SECRET_ACCESS_KEY="test", AWS_DEFAULT_REGION="ap-south-1")
    write = "--write" in sys.argv; only = next((x for x in sys.argv[1:] if not x.startswith("--")), "")
    count = bad = 0
    for path in sorted(root.glob("content/**/*.mdx")):
        name = str(path.relative_to(root)); text = path.read_text()
        if only not in name or "```py dynamo" not in text: continue
        with mock_aws():
            space = {"db": boto3.client("dynamodb"), "dynamo": boto3.resource("dynamodb"), "boto3": boto3, "Key": Key, "Attr": Attr}
            exec((root / "public/data/shop_dynamodb.py").read_text(), space)

            def do(m):
                nonlocal count, bad
                count += 1; now = run(m[2], space, "error" in m[1])
                if m[3] is None:
                    if now: bad += 1; print(f"{name}\n  has no \"out\" block:\n{m[2]}gives:\n{now}")
                    return m[0]
                if now != m[3].strip() and not write: bad += 1; print(f"{name}\n  other result for:\n{m[2]}now:\n{now}")
                return f"```py dynamo{m[1]}\n{m[2]}```\n```text out\n{now + chr(10) if now else ''}```\n"
            fresh = BLOCK.sub(do, text)
        if write and fresh != text: path.write_text(fresh)
    print(f"{count} DynamoDB examples run, {bad} problems")
    return 1 if bad else 0


sys.exit(main())
