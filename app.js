const chatLog = document.querySelector("#chatLog");
const chatForm = document.querySelector("#chatForm");
const messageInput = document.querySelector("#messageInput");
const intentCount = document.querySelector("#intentCount");
const handoffCount = document.querySelector("#handoffCount");
const sentimentLabel = document.querySelector("#sentimentLabel");
const ticketStatus = document.querySelector("#ticketStatus");

const intents = [
  {
    name: "Order tracking",
    keywords: ["order", "track", "tracking", "delivered", "delivery", "package", "where"],
    response:
      "I can help with that. Please share your order ID, and I will check the latest shipment status. If this were connected to a live system, I would call the order-tracking API here.",
  },
  {
    name: "Returns and refunds",
    keywords: ["return", "refund", "damaged", "broken", "replace", "exchange", "wrong item"],
    response:
      "I am sorry about the trouble. You can start a return within 7 days of delivery. For damaged or wrong items, I will mark the case as priority and ask for a photo during the return request.",
  },
  {
    name: "Account support",
    keywords: ["password", "login", "account", "reset", "otp", "email", "sign in"],
    response:
      "For account help, use the password reset link sent to your registered email. If you did not request a reset, I can lock the account and escalate it for security review.",
  },
  {
    name: "Payment and billing",
    keywords: ["payment", "paid", "card", "upi", "bill", "invoice", "charged", "transaction"],
    response:
      "Payment issues usually resolve within 24 hours. Please share the transaction ID so I can verify whether the payment was captured, refunded, or still pending.",
  },
  {
    name: "Shipping",
    keywords: ["shipping", "ship", "address", "late", "delay", "courier", "expected"],
    response:
      "Standard shipping takes 3 to 5 business days. If your estimated delivery date has passed, I can create a shipping delay ticket for the logistics team.",
  },
  {
    name: "Human handoff",
    keywords: ["human", "agent", "representative", "manager", "complaint", "escalate"],
    response:
      "I will connect you to a human support agent. I have created a summary ticket so the agent can continue without asking you to repeat everything.",
    handoff: true,
  },
];

const negativeWords = ["angry", "bad", "worst", "hate", "upset", "frustrated", "terrible", "complaint"];
const positiveWords = ["thanks", "thank", "great", "good", "helpful", "nice", "resolved"];

let matchedIntents = 0;
let handoffs = 0;
let ticketNumber = 1041;

function addMessage(sender, text, tone = "") {
  const message = document.createElement("article");
  message.className = `message ${sender} ${tone}`.trim();
  const label = sender === "bot" ? "Support Bot" : "Customer";
  message.innerHTML = `<small>${label}</small>${escapeHtml(text)}`;
  chatLog.appendChild(message);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return map[char];
  });
}

function analyzeSentiment(text) {
  const lower = text.toLowerCase();
  const negativeScore = negativeWords.filter((word) => lower.includes(word)).length;
  const positiveScore = positiveWords.filter((word) => lower.includes(word)).length;

  if (negativeScore > positiveScore) return "Frustrated";
  if (positiveScore > negativeScore) return "Positive";
  return "Neutral";
}

function findIntent(text) {
  const lower = text.toLowerCase();
  return intents
    .map((intent) => ({
      ...intent,
      score: intent.keywords.filter((keyword) => lower.includes(keyword)).length,
    }))
    .sort((a, b) => b.score - a.score)[0];
}

function createTicket(reason, customerMessage) {
  handoffs += 1;
  ticketNumber += 1;
  handoffCount.textContent = handoffs;
  ticketStatus.textContent = `Ticket #CS-${ticketNumber}: ${reason}. Customer said: "${customerMessage}"`;
}

function respondToCustomer(text) {
  const sentiment = analyzeSentiment(text);
  const intent = findIntent(text);
  sentimentLabel.textContent = sentiment;

  if (!intent || intent.score === 0) {
    addMessage(
      "bot",
      "I can help with orders, returns, payments, shipping, account access, or connecting you with an agent. Could you tell me which one you need?"
    );
    return;
  }

  matchedIntents += 1;
  intentCount.textContent = matchedIntents;

  const needsHandoff = intent.handoff || sentiment === "Frustrated";
  if (needsHandoff) {
    createTicket(intent.name, text);
    addMessage("bot", `${intent.response} Your escalation ticket is CS-${ticketNumber}.`, "warning");
    return;
  }

  addMessage("bot", `${intent.response} Matched intent: ${intent.name}.`);
}

function submitMessage(text) {
  const cleaned = text.trim();
  if (!cleaned) return;

  addMessage("user", cleaned);
  messageInput.value = "";

  window.setTimeout(() => {
    respondToCustomer(cleaned);
  }, 280);
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitMessage(messageInput.value);
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => submitMessage(button.dataset.prompt));
});

addMessage(
  "bot",
  "Hello! I am your customer service assistant. Ask me about order tracking, returns, refunds, account help, payments, shipping, or human support."
);
