
/* ---------------------- DATA LAYER (mock / demo) ---------------------- */
const ORDERS = {
  NS1001: { customerName:'John',  product:'Wireless Headphones', status:'Processing',       expectedDelivery:'August 16, 2026' },
  NS1002: { customerName:'Sarah', product:'Running Shoes',        status:'Shipped',           expectedDelivery:'August 15, 2026' },
  NS1003: { customerName:'David', product:'Laptop Backpack',      status:'Delivered',         deliveryDate:'August 12, 2026' },
  NS1004: { customerName:'Grace', product:'Smart Watch',          status:'Out for Delivery',  expectedDelivery:'August 13, 2026' },
  NS1005: { customerName:'James', product:'USB-C Charger',        status:'Processing',        expectedDelivery:'August 17, 2026' },
  NS1006: { customerName:'Martin Mawut', product:'School Bag',        status:'Processing',        expectedDelivery:'August 16, 2026' },
  NS1007: { customerName:'Thomas', product:'iphone-17',        status:'Processing',        expectedDelivery:'August 17, 2026' },
  NS1008: { customerName:'Linda', product:'Suit-Case',        status:'Processing',        expectedDelivery:'August 18, 2026' },
   NS1009: { customerName:'John', product:'Ear-phone',        status:'Processing',        expectedDelivery:'August 19, 2026' },
   NS1010: { customerName:'Amjuma', product:'Smart-speaker',        status:'Processing',        expectedDelivery:'August 20, 2026' },
    NS1011: { customerName:'Allah Manyual', product:'Shoes',        status:'Processing',        expectedDelivery:'August 21, 2026' },
};

let RETURN_REQUESTS = []; // demo/session store: { returnId, orderId, product, reason, status, createdAt }
let returnCounter = 10001;

/* ---------------------- SERVICE FUNCTIONS -----------------------------
   These are the seams where a real Northstar backend would be wired in.
   Today they all read/write the mock data above.
   ------------------------------------------------------------------- */
function getOrderStatus(orderId){
  if(!orderId) return null;
  const key = orderId.trim().toUpperCase();
  return ORDERS[key] ? { orderId:key, ...ORDERS[key] } : null;
}

function createReturnRequest(orderId, reason){
  const order = getOrderStatus(orderId);
  if(!order) return null;
  const returnId = 'RET-' + (returnCounter++);
  const request = {
    returnId,
    orderId: order.orderId,
    product: order.product,
    reason: reason || 'Sample MVP demo reason',
    status: 'Submitted (Demo)',
    createdAt: new Date().toISOString(),
  };
  RETURN_REQUESTS.push(request);
  return request;
}

function getReturnInformation(){
  return {
    steps: [
      'Sign in to your Northstar account.',
      'Open your order history.',
      'Select the order containing the item.',
      'Select Request Return.',
      'Choose the reason for the return.',
      'Follow the return instructions provided.',
    ],
  };
}

function getRefundInformation(){
  return {
    message: "Once your returned item has been received and approved, your refund will be processed according to Northstar's refund policy.",
    isSample: true,
  };
}

function getReturnEligibility(){
  return {
    message: "For this MVP demonstration, eligible items are assumed to be unused products returned according to the applicable Northstar return policy. Actual eligibility rules should be connected to Northstar's approved production policy before deployment.",
    isSample: true,
  };
}

/* ---------------------- CHAT ENGINE ------------------------------ */
const STAGES = ['Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
const STAGE_ICONS = { Processing:'⏳', Shipped:'🚚', 'Out for Delivery':'🛵', Delivered:'✅' };

let context = { state:'INIT', pendingReturnOrderId:null };
let currentButtons = [];
let msgIdCounter = 0;

function slug(s){ return s.toLowerCase().replace(/\s+/g,'-'); }
function escapeHtml(str){
  return str.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function timeNow(){
  return new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
}
function delay(ms){ return new Promise(res => setTimeout(res, ms)); }

/* ---- rendering ---- */
function pushMessage(sender, html, isCard){
  const messages = document.getElementById('messages');
  const wrap = document.createElement('div');
  wrap.className = 'msg ' + sender;
  const bubble = document.createElement('div');
  bubble.className = 'bubble' + (isCard ? ' card-bubble' : '');
  bubble.innerHTML = html;
  const time = document.createElement('div');
  time.className = 'msg-time';
  time.textContent = timeNow();
  wrap.appendChild(bubble);
  wrap.appendChild(time);
  messages.appendChild(wrap);
  scrollToBottom();
}

function scrollToBottom(){
  const messages = document.getElementById('messages');
  requestAnimationFrame(()=>{ messages.scrollTop = messages.scrollHeight; });
}

function showTyping(){
  const messages = document.getElementById('messages');
  const wrap = document.createElement('div');
  wrap.className = 'msg bot';
  wrap.id = 'typingIndicator';
  wrap.innerHTML = '<div class="typing-bubble"><span></span><span></span><span></span></div>';
  messages.appendChild(wrap);
  scrollToBottom();
}
function hideTyping(){
  const el = document.getElementById('typingIndicator');
  if(el) el.remove();
}

function setActions(buttons){
  currentButtons = buttons || [];
  const bar = document.getElementById('quickActions');
  bar.innerHTML = '';
  currentButtons.forEach((btn, i) => {
    const b = document.createElement('button');
    b.className = 'chip-btn' + (btn.secondary ? ' secondary' : '');
    b.textContent = btn.label;
    b.addEventListener('click', () => onActionClick(i));
    bar.appendChild(b);
  });
}

function onActionClick(i){
  const btn = currentButtons[i];
  if(!btn) return;
  addUserMessage(btn.label);
  setActions([]);
  btn.action();
}

function addUserMessage(text){
  pushMessage('user', escapeHtml(text));
}

function botSay(html, buttons, isCard){
  return new Promise(resolve => {
    showTyping();
    setTimeout(() => {
      hideTyping();
      pushMessage('bot', html, !!isCard);
      setActions(buttons || []);
      resolve();
    }, 550);
  });
}

/* ---- UI builders ---- */
function buildProgressRail(currentIndex){
  let html = '<div class="progress-rail">';
  STAGES.forEach((s, i) => {
    if(i > 0){
      html += `<div class="connector ${i <= currentIndex ? 'filled' : ''}"></div>`;
    }
    const cls = i < currentIndex ? 'done' : (i === currentIndex ? 'done current' : '');
    html += `<div class="stage-item ${cls}"><div class="stage-dot">${STAGE_ICONS[s]}</div><div class="stage-label">${s}</div></div>`;
  });
  html += '</div>';
  return html;
}

function buildOrderCard(order){
  const idx = STAGES.indexOf(order.status);
  const deliveryLabel = order.status === 'Delivered' ? 'Delivery date' : 'Expected delivery';
  const deliveryValue = order.status === 'Delivered' ? order.deliveryDate : order.expectedDelivery;
  return `
    <div class="order-card">
      <div class="order-card-head">
        <span class="order-id">Order #${order.orderId}</span>
        <span class="status-pill status-${slug(order.status)}">${STAGE_ICONS[order.status]} ${order.status}</span>
      </div>
      <div class="order-card-body">
        <div class="field"><span class="field-label">Product</span><span class="field-value">${order.product}</span></div>
        <div class="field"><span class="field-label">Customer</span><span class="field-value">${order.customerName}</span></div>
        <div class="field"><span class="field-label">${deliveryLabel}</span><span class="field-value">${deliveryValue}</span></div>
      </div>
      ${buildProgressRail(idx)}
    </div>`;
}

function buildLookupCard(order){
  return `
    <div class="order-card">
      <div class="order-card-head">
        <span class="order-id">Order #${order.orderId}</span>
        <span class="status-pill status-${slug(order.status)}">${STAGE_ICONS[order.status]} ${order.status}</span>
      </div>
      <div class="order-card-body" style="margin-bottom:0;">
        <div class="field"><span class="field-label">Product</span><span class="field-value">${order.product}</span></div>
      </div>
    </div>`;
}

/* ---- conversation flow ---- */
function showMainMenuOptions(){
  context.state = 'MAIN_MENU';
  botSay('What can I help you with?', [
    { label:'📦 Check Order Status', action: askOrderNumber },
    { label:'🔄 Returns & Refunds', action: showReturnsMenu },
  ]);
}

function askOrderNumber(){
  context.state = 'ORDER_ASK_NUMBER';
  botSay('Sure! Please enter your Northstar order number.', []);
}

function handleOrderNumberInput(text){
  const trimmed = (text || '').trim();
  if(!trimmed){
    botSay('Please enter your order number so I can check the status.', []);
    return;
  }
  const order = getOrderStatus(trimmed);
  if(!order){
    context.state = 'ORDER_NOT_FOUND';
    botSay("I couldn't find an order with that number. Please check the order number and try again.", [
      { label:'Try Again', action: askOrderNumber },
      { label:'Return to Main Menu', action: showMainMenuOptions, secondary:true },
    ]);
    return;
  }
  showOrderResult(order);
}

function showOrderResult(order){
  context.state = 'ORDER_RESULT';
  botSay(buildOrderCard(order), [], true).then(() => {
    botSay('Is there anything else I can help you with?', [
      { label:'Check Another Order', action: askOrderNumber },
      { label:'Returns & Refunds', action: showReturnsMenu },
      { label:'End Chat', action: endChat, secondary:true },
    ]);
  });
}

function showReturnsMenu(){
  context.state = 'RETURNS_MENU';
  botSay('I can help you with returns and refunds. What would you like to know?', [
    { label:'How do I return an item?', action: showReturnInstructions },
    { label:'When will I receive my refund?', action: showRefundInfo },
    { label:'What items can I return?', action: showEligibility },
    { label:'I want to start a return', action: startReturnAskOrder },
    { label:'Back to Main Menu', action: showMainMenuOptions, secondary:true },
  ]);
}

function showReturnInstructions(){
  context.state = 'RETURN_INSTRUCTIONS';
  const info = getReturnInformation();
  const list = info.steps.map(s => `<li>${s}</li>`).join('');
  botSay(`<strong>How to Return an Item</strong><ol class="steps-list" style="margin-top:8px;">${list}</ol>`, [], true).then(() => {
    botSay('Would you like help with anything else?', [
      { label:'Start a Return', action: startReturnAskOrder },
      { label:'Refund Information', action: showRefundInfo },
      { label:'Main Menu', action: showMainMenuOptions, secondary:true },
    ]);
  });
}

function showRefundInfo(){
  context.state = 'REFUND_INFO';
  const info = getRefundInformation();
  botSay(`<span class="tag">Sample / Policy Info</span><br>${info.message}<br><br><em>This is sample MVP information — it is not a live connection to Northstar's production refund system.</em>`, [
    { label:'Start a Return', action: startReturnAskOrder },
    { label:'Return Eligibility', action: showEligibility },
    { label:'Main Menu', action: showMainMenuOptions, secondary:true },
  ], true);
}

function showEligibility(){
  context.state = 'ELIGIBILITY_INFO';
  const info = getReturnEligibility();
  botSay(`<span class="tag">Sample MVP Policy</span><br>${info.message}`, [
    { label:'Start a Return', action: startReturnAskOrder },
    { label:'Main Menu', action: showMainMenuOptions, secondary:true },
  ], true);
}

function startReturnAskOrder(){
  context.state = 'START_RETURN_ASK_ORDER';
  botSay('Please enter your order number.', []);
}

function handleStartReturnOrderInput(text){
  const trimmed = (text || '').trim();
  if(!trimmed){
    botSay('Please enter your order number so I can look up your item.', []);
    return;
  }
  const order = getOrderStatus(trimmed);
  if(!order){
    botSay("I couldn't find an order with that number. Please check the order number and try again.", [
      { label:'Try Again', action: startReturnAskOrder },
      { label:'Return to Main Menu', action: showMainMenuOptions, secondary:true },
    ]);
    return;
  }
  context.pendingReturnOrderId = order.orderId;
  context.state = 'START_RETURN_CONFIRM';
  botSay(buildLookupCard(order), [], true).then(() => {
    botSay('Would you like to submit a sample return request?', [
      { label:'Yes, Submit Sample Request', action: submitSampleReturn },
      { label:'No, Cancel', action: showMainMenuOptions, secondary:true },
    ]);
  });
}

function submitSampleReturn(){
  const orderId = context.pendingReturnOrderId;
  const request = createReturnRequest(orderId, 'Sample MVP demo reason');
  context.state = 'START_RETURN_DONE';
  context.pendingReturnOrderId = null;
  if(!request){
    botSay("Something went wrong recording the sample request. Let's start over.", [
      { label:'Main Menu', action: showMainMenuOptions },
    ]);
    return;
  }
  botSay(`Your sample return request has been recorded successfully.<br><span class="tag" style="margin-top:10px;">Demo/MVP return reference</span><div class="ref-code">${request.returnId}</div>`, [
    { label:'Check Order Status', action: askOrderNumber },
    { label:'Returns & Refunds', action: showReturnsMenu },
    { label:'Main Menu', action: showMainMenuOptions, secondary:true },
  ], true);
}

function endChat(){
  context.state = 'ENDED';
  botSay('Thanks for chatting with Northstar Support! Have a great day. 👋', [
    { label:'Restart Chat', action: restartChat },
  ]);
}

/* ---- natural language routing ---- */
function handleFreeText(text){
  const trimmed = (text || '').trim();
  const orderNumberMatch = trimmed.match(/^NS-?\d{3,5}$/i);
  if(orderNumberMatch){
    askOrderNumber();
    // small delay so the "ask" bubble renders before we answer it directly
    setTimeout(() => handleOrderNumberInput(trimmed), 700);
    return;
  }

  const lower = trimmed.toLowerCase();
  const returnKeywords = ['return', 'refund', 'exchange', 'money back'];
  const orderKeywords = ['where is my order', 'track my order', 'track', 'shipped', 'ship', 'order status', 'my order', 'status of my order', 'order'];

  if(returnKeywords.some(k => lower.includes(k))){
    showReturnsMenu();
    return;
  }
  if(orderKeywords.some(k => lower.includes(k))){
    askOrderNumber();
    return;
  }

  botSay("I'm sorry, I can currently help with two areas: order status and returns/refunds.", [
    { label:'Check Order Status', action: askOrderNumber },
    { label:'Returns & Refunds', action: showReturnsMenu },
  ]);
}

function handleUserInput(text){
  if(!text || !text.trim()){
    return;
  }
  addUserMessage(text);
  setActions([]);
  switch(context.state){
    case 'ORDER_ASK_NUMBER':
    case 'ORDER_NOT_FOUND':
      handleOrderNumberInput(text);
      break;
    case 'START_RETURN_ASK_ORDER':
      handleStartReturnOrderInput(text);
      break;
    default:
      handleFreeText(text);
  }
}

/* ---------------------- SCREEN / APP CONTROL ---------------------- */
function resetChatState(){
  context = { state:'INIT', pendingReturnOrderId:null };
  document.getElementById('messages').innerHTML = '';
  setActions([]);
}

function showWelcome(){
  return botSay("Hi! I'm the Northstar Support Assistant. I can help you check your order status or answer questions about returns and refunds.", []);
}

function startChat(initialFlow){
  document.getElementById('landing').classList.add('visually-hidden');
  document.getElementById('chatScreen').classList.remove('visually-hidden');
  resetChatState();
  showWelcome().then(() => {
    if(initialFlow){
      addUserMessage(initialFlow.label);
      initialFlow.action();
    } else {
      showMainMenuOptions();
    }
  });
  document.getElementById('chatInput').focus();
}

function restartChat(){
  resetChatState();
  showWelcome().then(showMainMenuOptions);
}

function goToLanding(){
  document.getElementById('chatScreen').classList.add('visually-hidden');
  document.getElementById('landing').classList.remove('visually-hidden');
}

function handleSendClick(){
  const input = document.getElementById('chatInput');
  const val = input.value;
  input.value = '';
  handleUserInput(val);
}

document.getElementById('chatInput').addEventListener('keydown', (e) => {
  if(e.key === 'Enter'){
    handleSendClick();
  }
});

/* ---------------------- DEMO DATA PANEL ---------------------- */
function openDemo(){
  const ordersBody = document.getElementById('demoOrdersBody');
  ordersBody.innerHTML = Object.keys(ORDERS).map(id => {
    const o = ORDERS[id];
    const delivery = o.status === 'Delivered' ? o.deliveryDate : o.expectedDelivery;
    return `<tr><td><span style="font-family:var(--mono);">${id}</span></td><td>${o.customerName}</td><td>${o.product}</td><td>${STAGE_ICONS[o.status]} ${o.status}</td><td>${delivery}</td></tr>`;
  }).join('');

  const returnsBody = document.getElementById('demoReturnsBody');
  const emptyNote = document.getElementById('demoReturnsEmpty');
  const table = document.getElementById('demoReturnsTable');
  if(RETURN_REQUESTS.length === 0){
    table.style.display = 'none';
    emptyNote.style.display = 'block';
  } else {
    table.style.display = 'table';
    emptyNote.style.display = 'none';
    returnsBody.innerHTML = RETURN_REQUESTS.map(r =>
      `<tr><td><span style="font-family:var(--mono);">${r.returnId}</span></td><td>${r.orderId}</td><td>${r.product}</td><td>${r.status}</td></tr>`
    ).join('');
  }
  document.getElementById('demoModal').classList.remove('visually-hidden');
}
function closeDemo(){
  document.getElementById('demoModal').classList.add('visually-hidden');
}

function openReadiness(){
  document.getElementById('readinessModal').classList.remove('visually-hidden');
}
function closeReadiness(){
  document.getElementById('readinessModal').classList.add('visually-hidden');
}

/* Escape key closes any open modal */
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape'){
    closeDemo();
    closeReadiness();
  }
});

