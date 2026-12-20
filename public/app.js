let transactions = [];
let cyBefore = null;
let cyAfter = null;

const formatRp = (num) => "Rp" + Number(num).toLocaleString("id-ID");

function renderTxList() {
  const list = document.getElementById("tx-list");
  list.innerHTML = transactions
    .map(
      (t, i) => `
      <li>
        <span><strong>${t.from_person}</strong> berutang ke <strong>${t.to_person}</strong> sebesar <strong>${formatRp(t.amount)}</strong></span>
        <button class="secondary danger" onclick="removeTx(${i})">Hapus</button>
      </li>`
    )
    .join("");
}

function removeTx(index) {
  transactions.splice(index, 1);
  renderTxList();
}

function drawGraph(containerId, edges, edgeColor) {
  const nodesSet = new Set();
  edges.forEach((e) => {
    nodesSet.add(e.from);
    nodesSet.add(e.to);
  });

  const elements = [
    ...Array.from(nodesSet).map((name) => ({ data: { id: name, label: name } })),
    ...edges.map((e, i) => ({
      data: {
        id: `e${i}`,
        source: e.from,
        target: e.to,
        label: formatRp(e.amount),
      },
    })),
  ];

  return cytoscape({
    container: document.getElementById(containerId),
    elements,
    layout: { name: "circle", padding: 30 },
    style: [
      {
        selector: "node",
        style: {
          "background-color": "#38bdf8",
          label: "data(label)",
          color: "#f8fafc",
          "text-valign": "bottom",
          "text-margin-y": 6,
          "font-size": "12px",
        },
      },
      {
        selector: "edge",
        style: {
          width: 2.5,
          "line-color": edgeColor,
          "target-arrow-color": edgeColor,
          "target-arrow-shape": "triangle",
          "curve-style": "bezier",
          label: "data(label)",
          color: "#f8fafc",
          "font-size": "10px",
          "text-background-color": "#0f172a",
          "text-background-opacity": 1,
          "text-background-padding": 2,
        },
      },
    ],
  });
}

document.getElementById("tx-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const from_person = document.getElementById("from-person").value.trim();
  const to_person = document.getElementById("to-person").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  if (!from_person || !to_person || from_person === to_person || amount <= 0) return;
  transactions.push({ from_person, to_person, amount });
  renderTxList();
  e.target.reset();
});

document.getElementById("btn-preset").addEventListener("click", () => {
  transactions = [
    { from_person: "Budi", to_person: "Andi", amount: 50000 },
    { from_person: "Citra", to_person: "Budi", amount: 50000 },
    { from_person: "Dina", to_person: "Citra", amount: 30000 },
    { from_person: "Andi", to_person: "Dina", amount: 20000 },
    { from_person: "Dina", to_person: "Andi", amount: 40000 },
  ];
  renderTxList();
});

document.getElementById("btn-clear").addEventListener("click", () => {
  transactions = [];
  renderTxList();
  document.getElementById("metrics-card").classList.add("hidden");
  document.getElementById("result-card").classList.add("hidden");
  if (cyBefore) cyBefore.destroy();
  if (cyAfter) cyAfter.destroy();
});

document.getElementById("btn-simplify").addEventListener("click", async () => {
  if (transactions.length === 0) {
    alert("Tambahkan minimal 1 transaksi terlebih dahulu!");
    return;
  }

  const res = await fetch("/api/simplify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ transactions }),
  });

  if (!res.ok) {
    alert("Gagal memproses data ke API Python. Pastikan folder api/ sudah ada di GitHub.");
    return;
  }

  const data = await res.json();

  document.getElementById("metrics-card").classList.remove("hidden");
  document.getElementById("result-card").classList.remove("hidden");
  document.getElementById("m-initial").textContent = data.metrics.initial_transactions;
  document.getElementById("m-final").textContent = data.metrics.simplified_transactions;
  document.getElementById("m-saved").textContent = `${data.metrics.efficiency_percentage}%`;

  document.getElementById("result-list").innerHTML = data.simplified_edges
    .map(
      (e) => `<li><span><strong>${e.from}</strong> transfer ke <strong>${e.to}</strong> sebesar <strong>${formatRp(e.amount)}</strong></span></li>`
    )
    .join("");

  if (cyBefore) cyBefore.destroy();
  if (cyAfter) cyAfter.destroy();
  cyBefore = drawGraph("cy-before", data.initial_edges, "#f87171");
  cyAfter = drawGraph("cy-after", data.simplified_edges, "#22c55e");
});
