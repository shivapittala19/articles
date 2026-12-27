b, got = Bus(), []
@b.on("OrderPlaced")
def stock(order): got.append(("stock", order))
@b.on("OrderPlaced")
def points(order): raise ValueError("down")
@b.on("OrderPlaced")
def mail(order): got.append(("mail", order))
b.tell("OrderPlaced", order=7); assert got == [("stock", 7), ("mail", 7)] and b.broken[0][1] == "points"
