s = Shop(); assert s.buy("mug", lambda: True) == "thank you" and s.buy("cup", lambda: False) == "card declined"
n = [0]
def flaky(job):
    n[0] += 1
    if n[0] < 3: raise ConnectionError
s.work(flaky); assert s.sent == [("receipt", "mug")] and not s.queue
def dead(job): raise ConnectionError
s.buy("pen", lambda: True); s.work(dead); assert len(s.queue) == 1
