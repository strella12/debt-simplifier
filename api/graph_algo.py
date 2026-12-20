import heapq
from collections import defaultdict
from typing import List, Dict

def simplify_debts(transactions: List[Dict]) -> Dict:
    """
    transactions: [{"from": "Budi", "to": "Andi", "amount": 50000}, ...]
    Artinya: Budi berutang ke Andi sebesar 50.000
    """
    # 1. Hitung Net Balance tiap node (vertex)
    balance = defaultdict(float)
    for tx in transactions:
        debtor = tx["from"]
        creditor = tx["to"]
        amount = float(tx["amount"])
        if debtor == creditor or amount <= 0:
            continue
        balance[debtor] -= amount
        balance[creditor] += amount

    # 2. Pisahkan ke Max-Heap (Creditors) dan Min-Heap (Debtors)
    creditors = []  # (-amount, name)
    debtors = []    # (amount, name) -> negatif

    for person, net in balance.items():
        if net > 0.01:
            heapq.heappush(creditors, (-net, person))
        elif net < -0.01:
            heapq.heappush(debtors, (net, person))

    # 3. Minimum Cash Flow (Greedy Matching)
    simplified_edges = []
    while creditors and debtors:
        cred_neg, creditor = heapq.heappop(creditors)
        debt_val, debtor = heapq.heappop(debtors)

        cred_val = -cred_neg
        settled_amount = min(cred_val, -debt_val)

        simplified_edges.append({
            "from": debtor,
            "to": creditor,
            "amount": round(settled_amount, 2)
        })

        rem_cred = cred_val - settled_amount
        rem_debt = debt_val + settled_amount

        if rem_cred > 0.01:
            heapq.heappush(creditors, (-rem_cred, creditor))
        if rem_debt < -0.01:
            heapq.heappush(debtors, (rem_debt, debtor))

    # 4. Hitung metrik efisiensi untuk laporan & demo
    initial_count = len(transactions)
    final_count = len(simplified_edges)
    reduction_pct = (
        round(((initial_count - final_count) / initial_count) * 100, 1)
        if initial_count > 0 else 0
    )

    return {
        "nodes": list(balance.keys()),
        "net_balances": {k: round(v, 2) for k, v in balance.items()},
        "initial_edges": transactions,
        "simplified_edges": simplified_edges,
        "metrics": {
            "initial_transactions": initial_count,
            "simplified_transactions": final_count,
            "saved_transactions": initial_count - final_count,
            "efficiency_percentage": reduction_pct
        }
    }
