const chatbox = document.getElementById('chatbox');
const form = document.getElementById('chat-form');
const input = document.getElementById('message');
const sendBtn = document.getElementById('send');
const statusEl = document.getElementById('status');

const conversation = [];

/**
 * Adds a new message to the chatbox.
 * @param {string} role - The role of the sender ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The bubble element of the newly added message.
 */
function addMessage(role, text) {
  const messageEl = document.createElement('div');
  messageEl.className = `message ${role}`;

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;

  messageEl.appendChild(bubble);
  chatbox.appendChild(messageEl);

  // Scroll to the bottom of the chatbox
  chatbox.scrollTop = chatbox.scrollHeight;

  return bubble;
}

/**
 * Sends a message to the backend and handles the response.
 * @param {string} text - The user's message.
 */
async function sendMessage(text) {
  // Add user message to conversation history and UI
  conversation.push({ role: 'user', text });
  addMessage('user', text);

  // Add a temporary "Thinking..." message and get a reference to its bubble
  const thinkingBubble = addMessage('bot', 'Thinking...');
  thinkingBubble.parentElement.classList.add('thinking');

  sendBtn.disabled = true;
  statusEl.textContent = ''; // Clear previous status messages

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.message || 'Failed to get response from server.');
    }

    const reply = data?.result || 'Sorry, no response received.';

    // Update the "Thinking..." bubble with the actual reply
    thinkingBubble.textContent = reply;
    thinkingBubble.parentElement.classList.remove('thinking');

    // Add the final model response to the conversation history
    conversation.push({ role: 'model', text: reply });
  } catch (err) {
    // Update the "Thinking..." bubble with the error message
    thinkingBubble.textContent = err.message;
    thinkingBubble.parentElement.classList.remove('thinking');
    thinkingBubble.parentElement.classList.add('error');
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

// Handle form submission
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();

  if (!text) {
    statusEl.textContent = 'Please fill out this field.';
    return;
  }

  statusEl.textContent = '';
  input.value = '';
  sendMessage(text);
});
