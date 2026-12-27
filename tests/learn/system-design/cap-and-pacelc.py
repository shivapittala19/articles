assert two_cities(False) == 2 and two_cities(True) == 0
a, b = Copy(1, False), Copy(1, False); a.peers = [b]; assert a.buy() and b.seats == 0 and not b.buy()
