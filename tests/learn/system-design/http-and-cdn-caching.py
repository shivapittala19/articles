s, h, b = respond(b"hello"); assert s == 200 and respond(b"hello", h["ETag"])[0::2] == (304, b"") and respond(b"hellO", h["ETag"])[0] == 200
assert respond(b"hello", 'W/' + h["ETag"] + ', "x"')[0] == 304
assert cache_key("https://S.ex/a?b=2&a=1&utm_source=x") == cache_key("https://s.ex/a?a=1&b=2&gclid=9") != cache_key("https://s.ex/a?a=1&b=2", ["hi"])
