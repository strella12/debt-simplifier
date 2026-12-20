from fastapi import FastAPI
from pydantic import BaseModel
from typing import List

try:
    from api.graph_algo import simplify_debts
except ImportError:
    from graph_algo import simplify_debts

app = FastAPI()

class Transaction(BaseModel):
    from_person: str
    to_person: str
    amount: float

class SimplifyRequest(BaseModel):
    transactions: List[Transaction]

@app.post("/api/simplify")
def api_simplify(payload: SimplifyRequest):
    tx_list = [
        {"from": t.from_person, "to": t.to_person, "amount": t.amount}
        for t in payload.transactions
    ]
    return simplify_debts(tx_list)
