document.querySelector("#send-test").addEventListener("click", async () => {
  const status = document.querySelector("#network-status");
  const failure = new URLSearchParams(location.search).get("failure") === "1";
  status.textContent = "Запрос отправляется";
  try {
    const response = await fetch(`/api/demo-events${failure ? "?failure=1" : ""}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: "audit",
        action: "demo",
        marker: "study-01",
      }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    status.textContent = `Локальный приёмник подтвердил: ${result.received.marker}`;
    console.log("Ответ локального приёмника", result);
  } catch (error) {
    status.textContent = `Операция не подтверждена: ${error.message}`;
    console.error(error);
  }
});
