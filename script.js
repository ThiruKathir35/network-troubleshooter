const btn = document.getElementById("analyzeBtn");
const chatBox = document.getElementById("chatBox");
const input = document.getElementById("problem");

btn.addEventListener("click", sendMessage);

input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        sendMessage();
    }
});

// Card click
document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", () => {
        input.value = card.innerText;
        sendMessage();
    });
});

// Format response
function formatResponse(text) {
    if (!text) return "No response from server.";

    return text
        .replace(/\n/g, "<br>")
        .replace(/Causes:/gi, "<br><b>🔍 Causes:</b><br>")
        .replace(/Solutions:/gi, "<br><b>🛠 Solutions:</b><br>")
        .replace(/Priority Fix:/gi, "<br><b>⚡ Priority Fix:</b><br>");
}

async function sendMessage() {
    const problem = input.value.trim();
    if (!problem) return;

    chatBox.innerHTML += `<div class="user-msg">${problem}</div>`;

    const loadingId = "loading-" + Date.now();
    chatBox.innerHTML += `<div class="ai-msg" id="${loadingId}">⏳ Analyzing...</div>`;

    input.value = "";

    try {
        const response = await fetch("http://localhost:5000/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ problem })
        });

        const data = await response.json();
        console.log("Backend Response:", data);

        const loadingEl = document.getElementById(loadingId);
        if (loadingEl) loadingEl.remove();

        // ⚠️ IMPORTANT: adjust this if backend uses different key
        const resultText = data.response || data.answer || data.result;

        chatBox.innerHTML += `
        <div class="ai-msg">
            <h3>📡 ${data.category || "Result"}</h3>
            <p><b>Status:</b> ${data.network_status || "N/A"}</p>
            <hr>
            <div>${formatResponse(resultText)}</div>
        </div>
        `;

    } catch (error) {
        const loadingEl = document.getElementById(loadingId);
        if (loadingEl) {
            loadingEl.innerText = "⚠️ Server error. Try again.";
        }
        console.error(error);
    }

    chatBox.scrollTop = chatBox.scrollHeight;
}

