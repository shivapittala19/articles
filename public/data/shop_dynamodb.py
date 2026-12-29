# The small shop of the handbook in one DynamoDB table.
# https://handbook.shivapittala.com/learn/databases/dynamodb
# On your computer: docker run -p 8000:8000 amazon/dynamodb-local, and endpoint_url="http://localhost:8000" below.
import boto3

dynamo = boto3.resource("dynamodb")
table = dynamo.create_table(
    TableName="shop", BillingMode="PAY_PER_REQUEST",
    AttributeDefinitions=[{"AttributeName": n, "AttributeType": "S"} for n in ("PK", "SK", "GSI1PK", "GSI1SK")],
    KeySchema=[{"AttributeName": "PK", "KeyType": "HASH"}, {"AttributeName": "SK", "KeyType": "RANGE"}],
    GlobalSecondaryIndexes=[{"IndexName": "GSI1", "Projection": {"ProjectionType": "ALL"},
                             "KeySchema": [{"AttributeName": "GSI1PK", "KeyType": "HASH"}, {"AttributeName": "GSI1SK", "KeyType": "RANGE"}]}],
)
table.wait_until_exists()

with table.batch_writer() as batch:
    for n, name, email, city in [(1, "Asha Rao", "asha@example.com", "Bengaluru"), (2, "Ravi Kumar", "ravi@example.com", "Hyderabad"), (5, "Sara Khan", "sara@example.com", "Bengaluru")]:
        batch.put_item({"PK": f"C#{n}", "SK": "INFO", "name": name, "email": email, "city": city})
    for n, day, order, status, total in [(1, "2026-09-03", 101, "shipped", 1400), (2, "2026-09-17", 102, "shipped", 2400), (1, "2026-10-05", 103, "paid", 1440),
                                         (5, "2026-10-21", 105, "shipped", 1170), (1, "2026-11-02", 106, "shipped", 2620), (5, "2026-12-01", 108, "open", 2400)]:
        batch.put_item({"PK": f"C#{n}", "SK": f"ORDER#{day}#{order}", "status": status, "amount": total, "GSI1PK": f"STATUS#{status}", "GSI1SK": day})
    for n, name, category, price, stock in [(1, "Filter coffee 500 g", "grocery", 420, 35), (4, "Pressure cooker 5 L", "kitchen", 2400, 9), (5, "Desk lamp", "home", 1150, 14)]:
        batch.put_item({"PK": f"P#{n}", "SK": "INFO", "name": name, "price": price, "stock": stock, "GSI1PK": f"CATEGORY#{category}", "GSI1SK": name})
