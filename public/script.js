const $ = (id) => document.getElementById(id);
const fmt = (d) => new Date(d).toLocaleString("fr-FR");

async function loadCurrent() {
  const res = await fetch("/api/readings/current");
  if (!res.ok) {
    $("temp").textContent = "--";
    $("hum").textContent = "--";
    $("time").textContent = "Aucune mesure";
    return;
  }
  const r = await res.json();
  $("temp").textContent = r.temperature;
  $("hum").textContent = r.humidity;
  $("time").textContent = "Mesuré le " + fmt(r.timestamp);
}

async function loadLast24() {
  const res = await fetch("/api/readings/last24");
  const rows = await res.json();
  const tbody = $("tbody");
  tbody.innerHTML = "";
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="4">Aucune mesure sur les dernières 24 h</td></tr>';
    return;
  }
  rows.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${fmt(r.timestamp)}</td><td>${r.temperature}</td><td>${r.humidity}</td>
      <td><button data-id="${r._id}">Supprimer</button></td>`;
    tbody.appendChild(tr);
  });
}

async function refresh() {
  await Promise.all([loadCurrent(), loadLast24()]);
}

$("fetchBtn").addEventListener("click", async () => {
  const btn = $("fetchBtn");
  btn.disabled = true;
  $("status").textContent = "Collecte en cours...";
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    if (!res.ok) throw new Error((await res.json()).error || "Erreur");
    $("status").textContent = "Nouvelle mesure enregistrée ✔";
    await refresh();
  } catch (e) {
    $("status").textContent = "Erreur : " + e.message;
  } finally {
    btn.disabled = false;
  }
});

$("tbody").addEventListener("click", async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  await fetch("/api/readings/" + id, { method: "DELETE" });
  refresh();
});

refresh();
