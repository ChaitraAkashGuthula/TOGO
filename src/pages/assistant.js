// ============================================
// TOGO — Assistant Page
// ============================================

import { processQuery } from '../assistant/engine.js';
import { navigate } from '../router.js';

let messages = [];

const SUGGESTIONS = [
  "What's today's revenue?",
  "How many orders today?",
  "Show low-stock products",
  "Where are the AirPods kept?",
  "Which brand has the most stock?",
  "Show urgent orders",
];

export function renderAssistant() {
  const container = document.getElementById('page-content');

  container.innerHTML = `
    <div class="page-enter">
      <div class="assistant-header">
        <h1>
          <i data-lucide="bot" style="width:28px;height:28px;color:var(--deep-blue)"></i>
          TOGO Assistant
        </h1>
        <p>Ask anything about your warehouse — stock, orders, revenue, and more.</p>
      </div>

      <div class="assistant-chat">
        <div class="assistant-messages" id="assistant-messages">
          ${messages.length === 0 ? renderWelcome() : renderMessages()}
        </div>
        <div class="assistant-input-area">
          <input type="text" class="assistant-input" id="assistant-input" placeholder="Ask TOGO anything..." autocomplete="off" />
          <button class="assistant-send-btn" id="assistant-send">
            <i data-lucide="send" style="width:18px;height:18px"></i>
          </button>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
  bindAssistantEvents();
}

function renderWelcome() {
  return `
    <div class="assistant-welcome">
      <div class="assistant-welcome-icon">
        <i data-lucide="bot" style="width:28px;height:28px"></i>
      </div>
      <h3>Hi! I'm TOGO Assistant.</h3>
      <p>I can help you with warehouse information — stock levels, orders, revenue, product locations, and more.</p>
      <div class="assistant-suggestions">
        ${SUGGESTIONS.map(s => `<button class="assistant-suggestion" data-query="${s}">${s}</button>`).join('')}
      </div>
    </div>
  `;
}

function renderMessages() {
  return messages.map(m => renderMessage(m)).join('');
}

function renderMessage(msg) {
  if (msg.role === 'user') {
    return `
      <div class="message user slide-up">
        <div class="message-avatar">A</div>
        <div class="message-content">${escapeHtml(msg.text)}</div>
      </div>
    `;
  }

  // Assistant message — render markdown-like formatting
  let html = msg.text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n• /g, '<br>• ')
    .replace(/\n/g, '<br>');

  let actionHtml = '';
  if (msg.action) {
    actionHtml = `<button class="message-action-btn" data-action='${JSON.stringify(msg.action)}'>
      <i data-lucide="external-link" style="width:12px;height:12px"></i>
      Open ${msg.action.path?.replace('/', '') || ''}
    </button>`;
  }

  return `
    <div class="message assistant slide-up">
      <div class="message-avatar">T</div>
      <div class="message-content">
        <p>${html}</p>
        ${actionHtml}
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function bindAssistantEvents() {
  const input = document.getElementById('assistant-input');
  const sendBtn = document.getElementById('assistant-send');
  const messagesEl = document.getElementById('assistant-messages');

  function sendMessage() {
    const query = input.value.trim();
    if (!query) return;

    // Add user message
    messages.push({ role: 'user', text: query });
    input.value = '';

    // Process
    const response = processQuery(query);
    messages.push({ role: 'assistant', text: response.text, action: response.action });

    // Re-render messages
    messagesEl.innerHTML = renderMessages();
    if (window.lucide) window.lucide.createIcons({ nodes: [messagesEl] });

    // Scroll to bottom
    messagesEl.scrollTop = messagesEl.scrollHeight;

    // Bind action buttons
    bindActionButtons(messagesEl);
  }

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  sendBtn?.addEventListener('click', sendMessage);

  // Suggestions
  document.querySelectorAll('.assistant-suggestion').forEach(btn => {
    btn.addEventListener('click', () => {
      input.value = btn.dataset.query;
      sendMessage();
    });
  });
}

function bindActionButtons(container) {
  container.querySelectorAll('.message-action-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      try {
        const action = JSON.parse(btn.dataset.action);
        if (action.type === 'navigate' && action.path) {
          navigate(action.path);
        }
      } catch (e) {}
    });
  });
}
