const input = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const chatArea = document.getElementById('chat-area');
const emptyState = document.getElementById('empty-state');

let isTyping = false;
let diagMode = false;
let msgCount = 0;

// Enable/disable send button
input.addEventListener('input', () => {
  sendBtn.disabled = input.value.trim() === '';
});

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) sendMessage();
  }
}

function toggleDiag() {
  diagMode = !diagMode;
  const btn = document.getElementById('diag-btn');
  btn.style.background = diagMode ? 'rgba(59,130,246,0.2)' : 'none';
  btn.style.borderColor = diagMode ? 'rgba(59,130,246,0.4)' : 'transparent';
  btn.style.color = diagMode ? 'var(--blue-bright)' : 'var(--text-3)';
}

function sendQuick(text) {
  input.value = text;
  autoResize(input);
  sendBtn.disabled = false;
  sendMessage();
}

function sendMessage() {
  const text = input.value.trim();
  if (!text || isTyping) return;

  if (emptyState) emptyState.style.display = 'none';

  appendUserMsg(text);
  input.value = '';
  input.style.height = 'auto';
  sendBtn.disabled = true;

  showTyping();
  isTyping = true;

  // Simulate AI response
  const delay = 1000 + Math.random() * 800;
  setTimeout(() => {
    removeTyping();
    const response = generateResponse(text);
    appendAiMsg(response);
    isTyping = false;
    updateStats();
  }, delay);
}

function appendUserMsg(text) {
  msgCount++;
  const div = document.createElement('div');
  div.className = 'msg-user';
  div.innerHTML = `<div class="bubble">${escapeHTML(text)}</div>`;
  chatArea.appendChild(div);
  div.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'typing-indicator';
  div.id = 'typing';
  div.innerHTML = `
    <div class="ai-avatar">
      <svg viewBox="0 0 16 16"><path d="M8 1l2 4 4 .5-3 2.8.8 4.2L8 10.5l-3.8 2 .8-4.2L2 5.5 6 5z"/></svg>
    </div>
    <div class="typing-bubble">
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    </div>`;
  chatArea.appendChild(div);
  div.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function removeTyping() {
  const t = document.getElementById('typing');
  if (t) t.remove();
}

function appendAiMsg(content) {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const wrapper = document.createElement('div');
  wrapper.style.display = 'flex';
  wrapper.style.flexDirection = 'column';

  wrapper.innerHTML = `
    <div class="msg-ai">
      <div class="ai-avatar">
        <svg viewBox="0 0 16 16"><path d="M8 1l2 4 4 .5-3 2.8.8 4.2L8 10.5l-3.8 2 .8-4.2L2 5.5 6 5z"/></svg>
      </div>
      <div class="bubble">${content}</div>
    </div>
    <div class="msg-time">${time} · NetAssist AI</div>
    <div class="response-actions">
      <button class="action-btn" onclick="copyResponse(this)">
        <svg viewBox="0 0 12 12"><path d="M4 1h6v8H4V1zM2 3v8h6" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Copy
      </button>
      <button class="action-btn">
        <svg viewBox="0 0 12 12"><path d="M6 1v10M1 6l5-5 5 5" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Helpful
      </button>
      <button class="action-btn">
        <svg viewBox="0 0 12 12"><path d="M6 11V1M1 6l5 5 5-5" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Not helpful
      </button>
    </div>`;

  chatArea.appendChild(wrapper);
  wrapper.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function copyResponse(btn) {
  const bubble = btn.closest('[style]').querySelector('.bubble');
  if (bubble) {
    navigator.clipboard.writeText(bubble.innerText).then(() => {
      btn.textContent = '✓ Copied';
      setTimeout(() => { btn.innerHTML = '<svg viewBox="0 0 12 12" style="width:12px;height:12px"><path d="M4 1h6v8H4V1zM2 3v8h6" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg> Copy'; }, 1500);
    });
  }
}

function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function updateStats() {
  const el = document.getElementById('stat-resolved');
  const current = parseInt(el.textContent.replace(',',''));
  el.textContent = (current + 1).toLocaleString();

  const rttEl = document.getElementById('stat-rtt');
  const newRtt = (0.8 + Math.random() * 0.8).toFixed(1);
  rttEl.textContent = newRtt + 's';

  const latEl = document.getElementById('stat-latency');
  const newLat = Math.floor(12 + Math.random() * 20);
  latEl.textContent = newLat + 'ms';
}

function switchTab(tab, btn) {
  document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
}

function generateResponse(query) {
  const q = query.toLowerCase();

  if (q.includes('wifi') && (q.includes('connect') || q.includes('not'))) {
    return `I'll help you troubleshoot your WiFi connection. Let's go through this systematically.

<strong>Initial diagnostics:</strong>
<ul class="step-list">
  <li><span class="step-num">1</span>Confirm the WiFi adapter is enabled — check your system tray or run <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">ipconfig /all</code> on Windows or <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">ifconfig</code> on Linux/Mac.</li>
  <li><span class="step-num">2</span>Forget the network and reconnect fresh — stale credentials are a common cause.</li>
  <li><span class="step-num">3</span>Check if other devices can connect to confirm whether the issue is your device or the router.</li>
  <li><span class="step-num">4</span>Restart your router: unplug for 30 seconds, then power back on and wait 2 minutes.</li>
  <li><span class="step-num">5</span>Update your WiFi driver — outdated drivers cause authentication failures.</li>
</ul>

<strong>If none of the above work,</strong> try connecting via Ethernet to isolate whether it's a WiFi-specific issue. Let me know what you find and I'll narrow it down further.`;
  }

  if (q.includes('slow') || q.includes('speed')) {
    return `Slow internet can have several root causes. Let me help you isolate the bottleneck.

<strong>Run these diagnostics first:</strong>
<ul class="step-list">
  <li><span class="step-num">1</span>Test your actual speed at <strong>fast.com</strong> or <strong>speedtest.net</strong> and compare against your ISP's promised bandwidth.</li>
  <li><span class="step-num">2</span>Test speed wired vs wireless — if wired is fast but WiFi is slow, it's a signal or interference problem.</li>
  <li><span class="step-num">3</span>Check background apps — video calls, cloud sync (Dropbox, OneDrive), and updates silently consume bandwidth.</li>
  <li><span class="step-num">4</span>Check if the slowdown is time-based (evenings = ISP congestion, mornings = likely your hardware).</li>
</ul>

Share your speed test results and I can give you a more targeted fix.`;
  }

  if (q.includes('dns')) {
    return `DNS issues are very diagnosable. The fact that pinging IPs works but hostnames don't confirms the DNS resolver is the culprit.

<strong>Quick fix — try an alternative DNS server:</strong>
<ul class="step-list">
  <li><span class="step-num">1</span>Change your DNS to <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">1.1.1.1</code> (Cloudflare) or <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">8.8.8.8</code> (Google) in your network adapter settings.</li>
  <li><span class="step-num">2</span>Flush your DNS cache: run <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">ipconfig /flushdns</code> on Windows or <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">sudo dscacheutil -flushcache</code> on Mac.</li>
  <li><span class="step-num">3</span>Test if the issue is device-specific by checking DNS resolution on your phone.</li>
</ul>

If the issue persists after changing DNS servers, it may be a deeper TCP/IP stack problem — run <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">netsh winsock reset</code> and restart.`;
  }

  if (q.includes('security') || q.includes('hack') || q.includes('compromis')) {
    return `Network security concerns are serious. Here's how to audit your network for signs of intrusion.

<strong>Immediate checks:</strong>
<ul class="step-list">
  <li><span class="step-num">1</span>Log into your router admin panel (usually <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">192.168.1.1</code> or <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">192.168.0.1</code>) and check the connected devices list for anything unfamiliar.</li>
  <li><span class="step-num">2</span>Change your WiFi password to a strong passphrase and ensure WPA3 or WPA2 encryption is enabled.</li>
  <li><span class="step-num">3</span>Check if remote management is disabled on your router — it should be off by default.</li>
  <li><span class="step-num">4</span>Update your router's firmware — many security patches are delivered this way.</li>
  <li><span class="step-num">5</span>Run <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">arp -a</code> in your terminal to see all devices that have communicated on your local network recently.</li>
</ul>

<strong>If you suspect active intrusion,</strong> isolate the network immediately and change all account passwords from a different connection.`;
  }

  if (q.includes('router')) {
    return `Router issues can range from firmware bugs to hardware failure. Let's methodically identify the cause.

<strong>Diagnostic steps:</strong>
<ul class="step-list">
  <li><span class="step-num">1</span>Power cycle: unplug the router for 30 seconds. Wait for all LEDs to stabilize after reconnecting (usually 2–3 mins).</li>
  <li><span class="step-num">2</span>Check the admin panel at <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">192.168.1.1</code> — if it loads, the router is functional and the issue is upstream or config-related.</li>
  <li><span class="step-num">3</span>Look at the router's status LEDs: solid internet light = ISP issue, flashing power LED = firmware problem.</li>
  <li><span class="step-num">4</span>Update firmware via the admin panel under <strong>Administration → Firmware Update</strong>.</li>
</ul>

What LED pattern are you seeing? That'll tell me a lot.`;
  }

  if (q.includes('signal') || q.includes('weak') || q.includes('coverage')) {
    return `Weak signal issues are usually fixable without buying new hardware. Let me walk you through the options.

<strong>Signal improvement strategy:</strong>
<ul class="step-list">
  <li><span class="step-num">1</span>Router placement matters most — elevate it, keep it central, away from walls, microwaves, and other 2.4GHz devices.</li>
  <li><span class="step-num">2</span>Switch from 2.4GHz to 5GHz if you're close to the router — faster speeds but shorter range.</li>
  <li><span class="step-num">3</span>Change the WiFi channel in your router settings (channels 1, 6, or 11 for 2.4GHz) to avoid neighbor interference.</li>
  <li><span class="step-num">4</span>Consider a WiFi extender or better, a mesh system (TP-Link Deco or Eero) for whole-home coverage.</li>
</ul>

How large is the area you're trying to cover and what router do you currently have?`;
  }

  // Generic fallback
  return `I've received your network issue. Let me analyze what you're describing.

<strong>General network diagnostic approach:</strong>
<ul class="step-list">
  <li><span class="step-num">1</span>Start with a simple restart of your modem and router — it resolves ~40% of all home network issues.</li>
  <li><span class="step-num">2</span>Check whether the issue affects all devices or just one — this immediately tells us if it's network-wide or device-specific.</li>
  <li><span class="step-num">3</span>Run <code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px">ping 8.8.8.8</code> in your terminal to test basic internet connectivity versus DNS resolution.</li>
  <li><span class="step-num">4</span>Note when the issue started and any changes you made (new devices, software, router config).</li>
</ul>

Can you describe in more detail: when did this start, which devices are affected, and what error message (if any) are you seeing? I'll give you a precise diagnostic path.`;
}