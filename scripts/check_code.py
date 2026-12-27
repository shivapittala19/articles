"""Runs every Python block in the articles, then the matching file in tests/ if there is one.

Blocks on one page share their names, so later blocks can use earlier ones.
Usage: python3 scripts/check_code.py
"""
import pathlib
import re
import sys

root = pathlib.Path(__file__).parent.parent
failed = tested = 0
for page in sorted((root / "content").rglob("*.mdx")):
    code = "\n\n".join(re.findall(r"^```python\n(.*?)^```", page.read_text(), re.S | re.M))
    if not code:
        continue
    kind = page.relative_to(root / "content").parts
    name = re.sub(r"^\d+-", "", page.stem) + ".py"
    folder = "/".join(kind[:2]) if kind[0] == "learn" else kind[0]
    test = root / "tests" / folder / name
    limit = sys.getrecursionlimit()
    try:
        space = {"__name__": "article"}
        exec(compile(code, str(page), "exec"), space)
        if test.exists():
            exec(compile(test.read_text(), str(test), "exec"), space)
            tested += 1
        else:
            print(f"no test   {page.relative_to(root)}")
    except Exception as e:
        failed += 1
        print(f"FAILED    {page.relative_to(root)}: {type(e).__name__}: {e} (line {e.__traceback__.tb_next.tb_lineno if e.__traceback__.tb_next else '?'})")
    finally:
        sys.setrecursionlimit(limit)
print(f"{tested} pages tested, {failed} failed")
sys.exit(bool(failed))
