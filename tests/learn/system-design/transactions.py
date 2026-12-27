assert withdraw("Asha", 100) and not withdraw("Asha", 450) and read("Asha") == (400, 0)
b, v = read("Asha"); assert write_if_unchanged("Asha", b - 50, v) and not write_if_unchanged("Asha", b - 10, v) and read("Asha") == (350, 1)
