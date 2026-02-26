const fetch = require("node-fetch");

async function getLocalLLMReply(prompt) {
  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3",
        prompt: prompt,
        stream: false,
      }),
      timeout: 15000,
    });

    if (!response.ok) throw new Error("Local LLM failed");

    const data = await response.json();
    return data.response?.trim() || "Local AI could not respond.";

  } catch (err) {
    return "Local AI unavailable.";
  }
}

module.exports = { getLocalLLMReply };