const apiInput = document.getElementById("apiBaseUrl");
const nodeInput = document.getElementById("nodeInput");
const submitBtn = document.getElementById("submitBtn");
const sampleBtn = document.getElementById("sampleBtn");
const clearBtn = document.getElementById("clearBtn");
const jsonOutput = document.getElementById("jsonOutput");
const errorBox = document.getElementById("errorBox");
const responseBadge = document.getElementById("responseBadge");
const cards = document.getElementById("cards");

const SAMPLE = `A->B, A->C, B->D, C->E, E->F,
X->Y, Y->Z, Z->X,
P->Q, Q->R,
G->H, G->H, G->I,
hello, 1->2, A->`;

const savedBaseUrl = localStorage.getItem("bfhlApiBaseUrl");
if (savedBaseUrl) {
  apiInput.value = savedBaseUrl;
}

function parseNodeList(rawText) {
  return rawText
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function setStatus(text, type) {
  responseBadge.textContent = text;
  responseBadge.className = `badge ${type || ""}`.trim();
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
  setStatus("Failed", "fail");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function renderCards(response) {
  cards.innerHTML = "";

  if (!response || !Array.isArray(response.hierarchies)) return;

  const summary = document.createElement("div");
  summary.className = "card";
  summary.innerHTML = `
    <div class="card-title"><span>Summary</span></div>
    <div>Total trees: <strong>${response.summary?.total_trees ?? 0}</strong></div>
    <div>Total cycles: <strong>${response.summary?.total_cycles ?? 0}</strong></div>
    <div>Largest tree root: <strong>${response.summary?.largest_tree_root || "None"}</strong></div>
  `;
  cards.appendChild(summary);

  response.hierarchies.forEach((hierarchy) => {
    const card = document.createElement("div");
    card.className = "card";
    const badge = hierarchy.has_cycle ? "Cycle detected" : `Depth ${hierarchy.depth}`;
    card.innerHTML = `
      <div class="card-title">
        <span>Root: ${hierarchy.root}</span>
        <span class="badge ${hierarchy.has_cycle ? "fail" : "success"}">${badge}</span>
      </div>
      <code>${JSON.stringify(hierarchy.tree, null, 2)}</code>
    `;
    cards.appendChild(card);
  });
}

submitBtn.addEventListener("click", async () => {
  clearError();
  cards.innerHTML = "";

  const baseUrl = apiInput.value.trim().replace(/\/+$/, "");
  const data = parseNodeList(nodeInput.value);

  if (!baseUrl) {
    showError("Please enter your backend API base URL first.");
    return;
  }

  if (data.length === 0) {
    showError("Please enter at least one node edge, for example A->B.");
    return;
  }

  localStorage.setItem("bfhlApiBaseUrl", baseUrl);
  setStatus("Calling API...", "");
  jsonOutput.textContent = "Loading...";

  try {
    const response = await fetch(`${baseUrl}/bfhl`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ data }),
    });

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(json.error || `API returned status ${response.status}`);
    }

    setStatus("Success", "success");
    jsonOutput.textContent = JSON.stringify(json, null, 2);
    renderCards(json);
  } catch (error) {
    jsonOutput.textContent = "No successful response yet.";
    showError(error.message || "API call failed. Check URL, deployment, and CORS.");
  }
});

sampleBtn.addEventListener("click", () => {
  nodeInput.value = SAMPLE;
});

clearBtn.addEventListener("click", () => {
  nodeInput.value = "";
  jsonOutput.textContent = "Submit to see response...";
  cards.innerHTML = "";
  clearError();
  setStatus("Waiting", "");
});
