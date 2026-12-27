out, up = [], [False]
def send(b):
    if not up[0]: raise ConnectionError
    out.append(b)
a = Agent(send); [a.write(f"i{i}") for i in range(12_000)]; assert not a.flush() and a.dropped == 2000; a.write("boom", "error"); assert a.dropped == 2001
up[0] = True; assert a.flush() and sum(map(len, out)) == 10_000 and len(out) == 100 and out[0][0] == "i1" and out[-1][-1] == "boom"
assert clean('{"password": "x1", "n": 1}') == '{"password": "[hidden]", "n": 1}' and clean("card 4111 1111 1111 1111 ok").startswith("card [card]") and clean("order 9876543210") == "order 9876543210"
assert parse("hello") == {"message": "hello"} and parse('{"a":1}') == {"a": 1} and parse("5") == {"message": "5"}
n = sum(keep(str(i), "info", 5) for i in range(20_000)); assert 800 < n < 1200 and keep("x", "error", 1) and keep("x", "info", 1001)
