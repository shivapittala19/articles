assert first == "Asha" and list(line) == ["Ravi"]
q = Queue()
q.push(1); q.push(2)
assert q.pop() == 1
q.push(3)
assert q.pop() == 2 and q.pop() == 3
