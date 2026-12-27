k = b"k"; assert search_mark("+91 98450-12345", k) == search_mark("9845012345", k) != search_mark("9845012345", b"x")
assert find_secrets('password = "hunter2hunter2"') == ["password in code"] and find_secrets("AKIA" + "ABCDEFGH12345678") == ["AWS key"] and find_secrets("x = 1\nprint('hello world')") == []
assert "random-looking text" in find_secrets("k: q7Zp0XbV9tLr3mWcY8uKs2DfGh5JnA1eTiO6")
