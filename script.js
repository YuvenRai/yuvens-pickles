const cartCount = document.querySelector("#cartCount");
const toast = document.querySelector("#toast");
const cartButton = document.querySelector("#cartButton");
const cartDrawer = document.querySelector("#cartDrawer");
const cartOverlay = document.querySelector("#cartOverlay");
const drawerClose = document.querySelector("#drawerClose");
const cartItems = document.querySelector("#cartItems");
const cartFooter = document.querySelector("#cartFooter");
const drawerCount = document.querySelector("#drawerCount");
const cartTotal = document.querySelector("#cartTotal");
const checkoutButton = document.querySelector("#checkoutButton");
const checkoutOverlay = document.querySelector("#checkoutOverlay");
const checkoutClose = document.querySelector("#checkoutClose");
const checkoutItems = document.querySelector("#checkoutItems");
const checkoutTotal = document.querySelector("#checkoutTotal");
const continueShopping = document.querySelector("#continueShopping");
const approvalForm = document.querySelector("#approvalForm");
const checkoutEmail = document.querySelector("#checkoutEmail");
const demoLinkResult = document.querySelector("#demoLinkResult");
const couponForm = document.querySelector("#couponForm");
const couponCode = document.querySelector("#couponCode");
const couponMessage = document.querySelector("#couponMessage");
const discountRow = document.querySelector("#discountRow");
const discountAmount = document.querySelector("#discountAmount");
const discountLabel = document.querySelector("#discountLabel");
const appliedCouponList = document.querySelector("#appliedCouponList");
const ownerButton = document.querySelector("#ownerButton");
const ownerOverlay = document.querySelector("#ownerOverlay");
const ownerClose = document.querySelector("#ownerClose");
const pinView = document.querySelector("#pinView");
const pinForm = document.querySelector("#pinForm");
const ownerPin = document.querySelector("#ownerPin");
const pinMessage = document.querySelector("#pinMessage");
const ownerDashboard = document.querySelector("#ownerDashboard");
const couponCreateForm = document.querySelector("#couponCreateForm");
const couponPercent = document.querySelector("#couponPercent");
const couponQuantity = document.querySelector("#couponQuantity");
const couponCountInput = document.querySelector("#couponCountInput");
const generatedCoupon = document.querySelector("#generatedCoupon");
const generatedCouponCode = document.querySelector("#generatedCouponCode");
const copyCoupon = document.querySelector("#copyCoupon");
const activeCoupons = document.querySelector("#activeCoupons");
const visitCount = document.querySelector("#visitCount");
const sessionCount = document.querySelector("#sessionCount");
const productCount = document.querySelector("#productCount");
const notificationButton = document.querySelector("#notificationButton");
const notificationCount = document.querySelector("#notificationCount");
const messageModalOverlay = document.querySelector("#messageModalOverlay");
const messageModalClose = document.querySelector("#messageModalClose");
const shopMessageThread = document.querySelector("#shopMessageThread");
const shopMessageForm = document.querySelector("#shopMessageForm");
const shopMessageInput = document.querySelector("#shopMessageInput");
const ownerMessageThreads = document.querySelector("#ownerMessageThreads");
const shopCustomerId = document.querySelector("#shopCustomerId");
const deleteTestConversations = document.querySelector("#deleteTestConversations");
const siteAnnouncement = document.querySelector("#siteAnnouncement");
const siteHeroHeading = document.querySelector("#siteHeroHeading");
const siteHeroText = document.querySelector("#siteHeroText");
const siteHeroButton = document.querySelector("#siteHeroButton");
const siteNavLinks = document.querySelector("#siteNavLinks");
const siteCustomizeForm = document.querySelector("#siteCustomizeForm");
const siteAnnouncementInput = document.querySelector("#siteAnnouncementInput");
const siteHeroHeadingInput = document.querySelector("#siteHeroHeadingInput");
const siteHeroTextInput = document.querySelector("#siteHeroTextInput");
const siteHeroButtonTextInput = document.querySelector("#siteHeroButtonTextInput");
const siteHeroButtonLinkInput = document.querySelector("#siteHeroButtonLinkInput");
const siteNavLabelInput = document.querySelector("#siteNavLabelInput");
const siteNavLinkInput = document.querySelector("#siteNavLinkInput");
const sitePrimaryColorInput = document.querySelector("#sitePrimaryColorInput");
const siteAccentColorInput = document.querySelector("#siteAccentColorInput");
const siteCustomizeMessage = document.querySelector("#siteCustomizeMessage");
const siteResetButton = document.querySelector("#siteResetButton");
const safetySessionList = document.querySelector("#safetySessionList");
const activeVisitorCount = document.querySelector("#activeVisitorCount");
const blockedVisitorCount = document.querySelector("#blockedVisitorCount");

const SUPABASE_URL = "https://cvuvpdgxsdnvvfabtohx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HDPpQFrcGOVhQT8bsxCsvA_yEXj3flP";

const prices = {
  "Classic Dill": 12,
  "Sweet Heat": 14,
  "Bread & Butter": 13,
};
const icons = {
  "Classic Dill": "🥒",
  "Sweet Heat": "🌶️",
  "Bread & Butter": "🥒",
};
const cart = {};
let coupons = { YUVEN10: 10 };
let couponRemaining = { YUVEN10: 1000000 };
let appliedCoupons = [];
let analytics = { visits: 0, sessions: 0, cartAdds: 0 };
let ownerDashboardUnlocked = false;
let lastOwnerMessagesKey = "";
let lastOwnerUnread = null;
let blockedSessionIds = new Set();
let blockedSessions = [];
let ownerVisitorSessions = [];
let openSafetySessionId = null;
window.ownerCartSessions = {};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getDeletedMessageIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem("yuvenDeletedMessages") || "[]"));
  } catch {
    return new Set();
  }
}

function saveDeletedMessageId(messageId) {
  const deletedIds = getDeletedMessageIds();
  deletedIds.add(messageId);
  localStorage.setItem(
    "yuvenDeletedMessages",
    JSON.stringify([...deletedIds].slice(-500)),
  );
}

function isDeletedMessage(message) {
  return Boolean(message?.id && getDeletedMessageIds().has(message.id));
}

const defaultSiteSettings = {
  announcement: "Free shipping on orders $45+ • Use YUVEN10 for 10% off • Small-batch & brined fresh",
  heroHeading: "Big crunch. Bright brine.",
  heroText: "Bold, fridge-cold pickles made in small batches with garden-fresh ingredients and a little extra dill.",
  heroButtonText: "Shop the pickles",
  heroButtonLink: "#shop",
  navLabel: "",
  navLink: "#shop",
  primaryColor: "#123f2d",
  accentColor: "#c7df58",
};

function applySiteSettings(settings) {
  const value = { ...defaultSiteSettings, ...(settings || {}) };
  siteAnnouncement.textContent = value.announcement;
  siteHeroHeading.textContent = value.heroHeading;
  siteHeroText.textContent = value.heroText;
  siteHeroButton.innerHTML = `${escapeHtml(value.heroButtonText)} <span>→</span>`;
  siteHeroButton.href = value.heroButtonLink || "#shop";
  document.documentElement.style.setProperty("--green", value.primaryColor);
  document.documentElement.style.setProperty("--lime", value.accentColor);

  const existing = siteNavLinks.querySelector("[data-owner-custom]");
  if (existing) existing.remove();
  if (value.navLabel.trim()) {
    const link = document.createElement("a");
    link.dataset.ownerCustom = "true";
    link.href = value.navLink || "#shop";
    link.textContent = value.navLabel;
    siteNavLinks.appendChild(link);
  }

  siteAnnouncementInput.value = value.announcement;
  siteHeroHeadingInput.value = value.heroHeading;
  siteHeroTextInput.value = value.heroText;
  siteHeroButtonTextInput.value = value.heroButtonText;
  siteHeroButtonLinkInput.value = value.heroButtonLink;
  siteNavLabelInput.value = value.navLabel;
  siteNavLinkInput.value = value.navLink;
  sitePrimaryColorInput.value = value.primaryColor;
  siteAccentColorInput.value = value.accentColor;
}

async function loadSiteSettings() {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "site_settings_get" }),
    });
    if (response.ok) {
      const result = await response.json();
      applySiteSettings(result.settings);
    }
  } catch {
    applySiteSettings(defaultSiteSettings);
  }
}

let customerBlocked = false;
let customerBlockReason = "";

function getCustomerBlockNotices() {
  try {
    return JSON.parse(localStorage.getItem("yuvenCustomerBlockNotices") || "[]");
  } catch {
    return [];
  }
}

function getBlockNoticeCode(timestamp) {
  const noticeDate = timestamp ? new Date(timestamp) : new Date();
  const year = Number.isNaN(noticeDate.getTime())
    ? new Date().getFullYear()
    : noticeDate.getFullYear();
  return `${year}-72-BLOCK:90:444.527Q6`;
}

function generateBlockReply(text, reason = "") {
  const original = String(text).trim();
  const normalized = original.toLowerCase();
  if (!normalized) return "Hi! What would you like to talk about?";
  if (/^(thanks?|thank you|ty)\b/.test(normalized)) {
    return "You're welcome! I'm glad I could help.";
  }
  if (/^(hi|hello|hey)\b/.test(normalized)) {
    return "Hi, I'm Block. I block people when the owner tells me to block them through the system.";
  }
  if (/^(sorry|apologies)\b/.test(normalized)) {
    return "No worries — thanks for reaching out.";
  }
  if (/^(why|reason|blocked)\b/.test(normalized) || normalized.includes("why am i blocked")) {
    return reason
      ? `I understand you're asking why you were blocked. The reason is: ${reason}`
      : "I understand you're asking why you were blocked. The owner did not provide a reason.";
  }
  if (/\b(unblock|remove block|let me back)\b/.test(normalized)) {
    return "I understand — you want to be unblocked. Your request has been noted for the owner to review.";
  }
  if (/\b(ok|okay|sure|fine)\b/.test(normalized)) {
    return "Got it. I'm here if you need anything else.";
  }
  if (/[?!]$/.test(original)) {
    return `You said: "${original}" I understand your concern, and I've noted it for the owner.`;
  }
  return `You said: "${original}" I've noted your message and will keep this chat available for the owner to review.`;
}

function saveCustomerBlockNotice(type, reason = "") {
  const sessionId = getOrCreateAnalyticsSession();
  const notices = getCustomerBlockNotices();
  const latest = notices
    .filter((notice) => notice.sessionId === sessionId)
    .slice(-1)[0];
  if (latest?.type === type) {
    if (type === "blocked" && reason && latest.reason !== reason) {
      latest.reason = reason;
      localStorage.setItem(
        "yuvenCustomerBlockNotices",
        JSON.stringify(notices.slice(-100)),
      );
    }
    return;
  }
  notices.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    sessionId,
    type,
    reason,
    timestamp: new Date().toISOString(),
  });
  localStorage.setItem(
    "yuvenCustomerBlockNotices",
    JSON.stringify(notices.slice(-100)),
  );
}

async function loadBlockStatus() {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "block_status",
        sessionId: getOrCreateAnalyticsSession(),
      }),
    });
    if (response.ok) {
      const result = await response.json();
      customerBlocked = Boolean(
        result.blocked &&
        (!result.blocked.blocked_until ||
          new Date(result.blocked.blocked_until).getTime() > Date.now()),
      );
      const reason = String(result.blocked?.reason || "").trim();
      customerBlockReason = customerBlocked && reason && reason !== "Blocked by owner"
        ? reason
        : "";
      let previouslyBlocked = false;
      try {
        previouslyBlocked = localStorage.getItem("yuvenCustomerWasBlocked") === "true";
      } catch {
        previouslyBlocked = false;
      }
      if (customerBlocked) {
        if (!previouslyBlocked) {
          saveCustomerBlockNotice("blocked", customerBlockReason);
        }
      } else if (previouslyBlocked) {
        saveCustomerBlockNotice("unblocked");
        toast.textContent = "You have been unblocked by the owner.";
        toast.classList.add("show");
      }
      try {
        localStorage.setItem("yuvenCustomerWasBlocked", customerBlocked ? "true" : "false");
      } catch {
        // Block status remains available in memory for this page.
      }
      shopMessageInput.disabled = customerBlocked;
      shopMessageInput.placeholder = customerBlocked
        ? "Chat is disabled for this blocked session."
        : "Write a message...";
      if (customerBlocked) {
        const blockMessage = customerBlockReason
          ? `You have been blocked by the owner. Reason: ${customerBlockReason}`
          : "You have been blocked by the owner.";
        toast.textContent = blockMessage;
        toast.classList.add("show");
        Object.keys(cart).forEach((name) => delete cart[name]);
        appliedCoupons = [];
        renderCart();
        renderAppliedCoupons();
      }
      renderShopMessages();
    }
  } catch {
    // Keep the current in-page state if the block check fails.
  }
}

function getMessages() {
  try {
    return JSON.parse(localStorage.getItem("yuvenMessages") || "[]");
  } catch {
    return [];
  }
}

function saveMessage(message) {
  const messages = getMessages();
  messages.push(message);
  localStorage.setItem("yuvenMessages", JSON.stringify(messages.slice(-200)));
  renderShopMessages();
  renderOwnerMessages();
  updateNotificationCount();
}

function renderShopMessages(serverMessages) {
  const sessionId = getOrCreateAnalyticsSession();
  const byId = new Map();
  [...(serverMessages || []), ...getMessages()].forEach((message) => {
    if (isDeletedMessage(message)) return;
    const messageSession = message.sessionId || message.session_id;
    if (message && message.id && (!messageSession || messageSession === sessionId)) {
      byId.set(message.id, message);
    }
  });
  const noticeMessages = getCustomerBlockNotices()
    .filter((notice) => notice.sessionId === sessionId)
    .map((notice) => ({ ...notice, sender: "block" }));
  const messages = [...byId.values(), ...noticeMessages].sort((a, b) =>
    String(a.timestamp || "").localeCompare(String(b.timestamp || ""))
  );
  shopMessageThread.innerHTML = messages.length
    ? messages.map((message) => {
        if (message.sender === "block") {
          if (message.text) {
            return `<div class="message-bubble blocked-message" role="status">
              <small>Block · ${getBlockNoticeCode(message.timestamp)}</small>
              <p>${escapeHtml(message.text)}</p>
            </div>`;
          }
          return message.type === "blocked"
            ? `<div class="message-bubble blocked-message" role="status">
                <small>Block · ${getBlockNoticeCode(message.timestamp)}</small>
                <p>You have been blocked by the owner.${message.reason ? `<br><strong>Reason:</strong> ${escapeHtml(message.reason)}` : ""}</p>
              </div>`
            : `<div class="message-bubble unblocked-message" role="status">
                <small>Block · ${getBlockNoticeCode(message.timestamp)}</small>
                <p>You have been unblocked by the owner.</p>
              </div>`;
        }
        return `
          <div class="message-bubble ${message.sender === "owner" ? "owner-message" : "shop-message"}">
            <small>${message.sender === "owner" ? "Owner" : "You"} · ${escapeHtml(message.timestamp)}</small>
            <p>${escapeHtml(message.text)}</p>
          </div>`;
      }).join("")
    : "<p class=\"message-empty\">Send a message and the owner can reply here.</p>";
  shopMessageThread.scrollTop = shopMessageThread.scrollHeight;
}

function renderOwnerMessages(serverMessages) {
  const localMessages = getMessages();
  const byId = new Map();
  [...(serverMessages || []), ...localMessages].forEach((message) => {
    if (isDeletedMessage(message)) return;
    if (message && message.id) byId.set(message.id, message);
  });
  const messages = [...byId.values()].sort((a, b) =>
    String(a.timestamp || "").localeCompare(String(b.timestamp || ""))
  );
  const grouped = {};
  messages.forEach((message) => {
    const sessionId = message.sessionId || message.session_id || "unknown";
    if (!grouped[sessionId]) grouped[sessionId] = [];
    grouped[sessionId].push(message);
  });

  const messagesKey = JSON.stringify(messages.map((message) => ({
    id: message.id,
    sessionId: message.sessionId || message.session_id,
    sender: message.sender,
    text: message.text,
    timestamp: message.timestamp,
  })));
  if (messagesKey === lastOwnerMessagesKey) return;
  lastOwnerMessagesKey = messagesKey;

  const ownerPanel = document.querySelector("#ownerDashboard");
  const ownerPanelScrollTop = ownerPanel ? ownerPanel.parentElement?.scrollTop : 0;
  ownerMessageThreads.innerHTML = Object.keys(grouped).length
    ? Object.entries(grouped).map(([sessionId, thread]) => `
      <article class="owner-message-thread">
        <div class="owner-thread-heading">
          <h4>Customer ${escapeHtml(sessionId.slice(0, 8))}</h4>
          <button type="button" class="owner-block-button ${blockedSessionIds.has(sessionId) ? "unblock" : ""}" data-block-session="${escapeHtml(sessionId)}">
            ${blockedSessionIds.has(sessionId) ? "Unblock" : "Block"}
          </button>
        </div>
        ${thread.map((message) => `
          <div class="owner-message-row ${message.sender === "owner" ? "sent" : ""}" data-message-row="${escapeHtml(message.id)}">
            <small>${message.sender === "owner" ? "Owner" : "Customer"} · ${escapeHtml(message.timestamp)}</small>
            <button type="button" class="owner-message-delete" data-delete-message="${escapeHtml(message.id)}" data-message-text="${escapeHtml(message.text)}" aria-label="Delete message">×</button>
            <p>${escapeHtml(message.text)}</p>
          </div>`).join("")}
        <form class="owner-reply-form" data-session="${escapeHtml(sessionId)}">
          <input maxlength="1000" placeholder="Reply to this customer..." required>
          <button type="submit">Reply</button>
        </form>
      </article>`).join("")
    : "<p class=\"coupon-message\">No customer messages yet.</p>";
  if (ownerPanel && ownerPanel.parentElement) {
    ownerPanel.parentElement.scrollTop = ownerPanelScrollTop || 0;
  }
}

function updateNotificationCount() {
  refreshCloudNotifications();
}

async function refreshCloudNotifications() {
  if (ownerDashboardUnlocked) return;
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "notifications",
        ...(ownerDashboardUnlocked ? { pin: "56990" } : {}),
        sessionId: getOrCreateAnalyticsSession(),
      }),
    });
    if (response.ok) {
      const result = await response.json();
      const unread = Array.isArray(result.notifications) ? result.notifications.length : 0;
      notificationCount.textContent = String(unread);
      notificationCount.hidden = unread === 0;
    }
  } catch {
    // The notification badge remains unchanged when cloud is unavailable.
  }
}

async function openMessages() {
  shopCustomerId.textContent = getOrCreateAnalyticsSession();
  await loadBlockStatus();
  renderShopMessages();
  notificationCount.textContent = "0";
  notificationCount.hidden = true;
  messageModalOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  shopMessageInput.focus();
  if (window.location.hash !== "#messages") {
    window.history.pushState(null, "", "#messages");
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "messages",
        sessionId: getOrCreateAnalyticsSession(),
      }),
    });
    if (response.ok) {
      const result = await response.json();
      renderShopMessages(result.messages || []);
    }
    await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "notifications_read",
        sessionId: getOrCreateAnalyticsSession(),
      }),
    });
  } catch {
    // The local conversation remains available.
  }
}

function closeMessages() {
  messageModalOverlay.hidden = true;
  document.body.style.overflow = "";
  if (window.location.hash === "#messages") {
    window.history.pushState(null, "", window.location.pathname + window.location.search);
  }
  notificationButton.focus();
}

async function refreshShopMessages() {
  if (ownerDashboardUnlocked) return;
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "messages",
        sessionId: getOrCreateAnalyticsSession(),
      }),
    });
    if (response.ok) {
      const result = await response.json();
      const serverMessages = result.messages || [];
      serverMessages.forEach((message) => {
        if (isDeletedMessage(message)) return;
        const localMessages = getMessages();
        if (!localMessages.some((local) => local.id === message.id)) {
          localMessages.push({
            id: message.id,
            sessionId: message.session_id,
            sender: message.sender,
            text: message.text,
            timestamp: message.timestamp,
            read: false,
          });
          localStorage.setItem("yuvenMessages", JSON.stringify(localMessages));
        }
      });
      renderShopMessages(serverMessages);
      renderOwnerMessages(serverMessages);
      updateNotificationCount();
      await loadBlockStatus();
    }
  } catch {
    // The local conversation remains available.
  }
}

async function refreshOwnerDashboard() {
  if (ownerDashboard.hidden) return;
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "stats", pin: "56990" }),
    });
    if (response.ok) {
      const result = await response.json();
      analytics = result;
      ownerVisitorSessions = Array.isArray(result.visitSessions) ? result.visitSessions : [];
      renderAnalytics();
      renderSafetySessions();
      if (Array.isArray(result.messages)) {
        renderOwnerMessages(result.messages);
      }
    }
    const notificationResponse = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "notifications", pin: "56990" }),
    });
    if (notificationResponse.ok) {
      const notificationResult = await notificationResponse.json();
      const unread = Array.isArray(notificationResult.notifications)
        ? notificationResult.notifications.length
        : 0;
      if (unread !== lastOwnerUnread) {
        lastOwnerUnread = unread;
        notificationCount.textContent = String(unread);
        notificationCount.hidden = unread === 0;
      }
    }
    const blockedResponse = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "blocked_sessions_list", pin: "56990" }),
    });
    if (blockedResponse.ok) {
      const blockedResult = await blockedResponse.json();
      blockedSessions = Array.isArray(blockedResult.blockedSessions)
        ? blockedResult.blockedSessions
        : [];
      blockedSessionIds = new Set(
        blockedSessions.map((item) => item.session_id),
      );
      lastOwnerMessagesKey = "";
      renderOwnerMessages();
      renderSafetySessions();
    }
    const cartsResponse = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "carts_list", pin: "56990" }),
    });
    if (cartsResponse.ok) {
      const cartsResult = await cartsResponse.json();
      window.ownerCartSessions = {};
      (cartsResult.carts || []).forEach((cart) => {
        window.ownerCartSessions[cart.session_id] = cart.items || {};
      });
      renderSafetySessions();
    }
  } catch {
    // The locally stored messages remain visible.
  }
}

async function sendAnalytics(action) {
  const sessionId = getOrCreateAnalyticsSession();
  try {
    await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action, sessionId }),
    });
  } catch {
    // The website still works if analytics is unavailable.
  }
}

function getOrCreateAnalyticsSession() {
  let sessionId = localStorage.getItem("yuvenAnalyticsSession");
  if (!sessionId) {
    sessionId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    localStorage.setItem("yuvenAnalyticsSession", sessionId);
  }
  return sessionId;
}

function readAnalytics() {
  if (!sessionStorage.getItem("yuvenVisitSent")) {
    sessionStorage.setItem("yuvenVisitSent", "true");
    sendAnalytics("visit");
  }
  renderAnalytics();
}

function saveAnalytics() {
  localStorage.setItem("yuvenAnalytics", JSON.stringify(analytics));
  renderAnalytics();
}

function renderAnalytics() {
  visitCount.textContent = analytics.visits;
  sessionCount.textContent = analytics.sessions;
  productCount.textContent = analytics.cartAdds;
}

function renderSafetySessions() {
  const messageCounts = {};
  (analytics.messages || []).forEach((message) => {
    const sessionId = message.session_id || message.sessionId;
    if (sessionId) messageCounts[sessionId] = (messageCounts[sessionId] || 0) + 1;
  });

  const sessionMap = new Map();
  ownerVisitorSessions.forEach((item) => sessionMap.set(item.sessionId, item));
  (analytics.messages || []).forEach((message) => {
    const sessionId = message.session_id || message.sessionId;
    if (sessionId && !sessionMap.has(sessionId)) {
      sessionMap.set(sessionId, { sessionId, visits: 0, cartAdds: 0 });
    }
  });
  blockedSessions.forEach((item) => {
    if (!sessionMap.has(item.session_id)) {
      sessionMap.set(item.session_id, { sessionId: item.session_id, visits: 0, cartAdds: 0 });
    }
  });

  activeVisitorCount.textContent = String(sessionMap.size);
  blockedVisitorCount.textContent = String(blockedSessions.length);
  if (!sessionMap.size) {
    safetySessionList.innerHTML = "<p class=\"coupon-message\">No visitor activity yet.</p>";
    return;
  }

  safetySessionList.innerHTML = [...sessionMap.values()].map((item) => {
    const sessionId = item.sessionId;
    const blocked = blockedSessions.find((entry) => entry.session_id === sessionId);
    const cloudCart = window.ownerCartSessions?.[sessionId] || {};
    const cartItems = Object.entries(cloudCart)
      .filter(([, quantity]) => Number(quantity) > 0)
      .map(([name, quantity]) => `${quantity} × ${escapeHtml(name)}`)
      .join(", ");
    const sessionMessages = (analytics.messages || []).filter((message) =>
      (message.session_id || message.sessionId) === sessionId
    );
    return `
      <article class="safety-session">
        <button type="button" class="safety-session-details" data-safety-details="${escapeHtml(sessionId)}">
          <span class="safety-chevron" aria-hidden="true">▼</span>
          <span>
          <strong title="${escapeHtml(sessionId)}">Session ${escapeHtml(sessionId)}</strong>
          <small>${item.visits} visits · ${item.cartAdds} cart additions · ${messageCounts[sessionId] || 0} messages</small>
          ${blocked ? `<small>Blocked: ${escapeHtml(blocked.reason || "No reason")}</small>` : ""}
          </span>
        </button>
        <button type="button" class="owner-block-button ${blocked ? "unblock" : ""}" data-safety-block="${escapeHtml(sessionId)}">
          ${blocked ? "Unblock" : "Block"}
        </button>
        <div class="safety-session-expanded" data-safety-expanded="${escapeHtml(sessionId)}" ${openSafetySessionId === sessionId ? "" : "hidden"}>
          <strong>Cart</strong>
          <p>${cartItems || "No cart items saved."}</p>
          <strong>Messages</strong>
          ${sessionMessages.length
            ? sessionMessages.map((message) => `<p>${message.sender === "owner" ? "Owner" : "Customer"}: ${escapeHtml(message.text)}</p>`).join("")
            : "<p>No messages.</p>"}
        </div>
      </article>`;
  }).join("");
}

coupons = { YUVEN10: 10 };
couponRemaining = { YUVEN10: 1000000 };

async function saveCloudCart() {
  try {
    await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "cart_save",
        sessionId: getOrCreateAnalyticsSession(),
        cart,
        appliedCoupons,
      }),
    });
  } catch {
    // The in-memory cart remains usable if cloud storage is unavailable.
  }
}

async function loadCloudState() {
  try {
    const cartResponse = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "cart_get",
        sessionId: getOrCreateAnalyticsSession(),
      }),
    });
    if (cartResponse.ok) {
      const result = await cartResponse.json();
      Object.keys(cart).forEach((name) => delete cart[name]);
      Object.assign(cart, result.cart || {});
      appliedCoupons = Array.isArray(result.appliedCoupons) ? result.appliedCoupons : [];
      if (result.blocked) customerBlocked = true;
      renderCart();
      renderAppliedCoupons();
    }

    const couponResponse = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "coupons_list" }),
    });
    if (couponResponse.ok) {
      const result = await couponResponse.json();
      coupons = { YUVEN10: 10 };
      couponRemaining = { YUVEN10: 1000000 };
      (result.coupons || []).forEach((coupon) => {
        coupons[coupon.code] = coupon.percent;
        couponRemaining[coupon.code] = coupon.remaining;
      });
      renderCart();
      renderAppliedCoupons();
      renderActiveCoupons();
    }
  } catch {
    // Defaults remain available if cloud storage is unavailable.
  }
}

function getCartSubtotal() {
  return Object.keys(cart).reduce((total, name) => total + prices[name] * cart[name], 0);
}

function getCartTotal() {
  let total = getCartSubtotal();
  appliedCoupons.forEach((code) => {
    const percent = coupons[code] || 0;
    total = Math.round(total * (100 - percent)) / 100;
  });
  return total;
}

function openCart() {
  cartOverlay.hidden = false;
  requestAnimationFrame(() => cartOverlay.classList.add("visible"));
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartOverlay.classList.remove("visible");
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  window.setTimeout(() => { cartOverlay.hidden = true; }, 250);
}

function renderCart() {
  const names = Object.keys(cart).filter((name) => cart[name] > 0);
  const count = names.reduce((total, name) => total + cart[name], 0);
  cartCount.textContent = count;
  drawerCount.textContent = `(${count})`;

  if (!names.length) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span>🥒</span>
        <h3>Your cart is empty</h3>
        <p>Add a jar of crunch.</p>
      </div>`;
    cartFooter.hidden = true;
    return;
  }

  let total = 0;
  cartItems.innerHTML = names.map((name) => {
    const quantity = cart[name];
    total += prices[name] * quantity;
    return `
      <div class="cart-row">
        <div class="cart-thumb">${icons[name]}</div>
        <div>
          <h3>${name}</h3>
          <p>$${prices[name]} each</p>
          <div class="quantity" aria-label="${name} quantity">
            <button data-action="decrease" data-name="${name}" aria-label="Decrease ${name}">−</button>
            <strong>${quantity}</strong>
            <button data-action="increase" data-name="${name}" aria-label="Increase ${name}">+</button>
          </div>
        </div>
        <button class="remove-button" data-action="remove" data-name="${name}">Remove</button>
      </div>`;
  }).join("");

  const subtotal = getCartSubtotal();
  const finalTotal = getCartTotal();
  cartTotal.textContent = `$${finalTotal}`;
  if (appliedCoupons.length) {
    discountAmount.textContent = `-$${Math.round((subtotal - finalTotal) * 100) / 100}`;
    discountLabel.textContent = appliedCoupons
      .map((code) => `${code} (${coupons[code]}% off)`)
      .join(" + ");
    discountRow.hidden = false;
  } else {
    discountRow.hidden = true;
  }
  cartFooter.hidden = false;
}

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    if (customerBlocked) {
      toast.textContent = "Your session is blocked. Cart actions are not allowed.";
      toast.classList.add("show");
      return;
    }
    const name = button.dataset.name;
    cart[name] = (cart[name] || 0) + 1;
    sendAnalytics("cart_add");
    renderCart();
    saveCloudCart();
    toast.textContent = `${name} added to cart`;
    toast.classList.add("show");
    window.clearTimeout(window.toastTimer);
    window.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
  });
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  if (customerBlocked) {
    toast.textContent = "Your session is blocked. Cart actions are not allowed.";
    toast.classList.add("show");
    return;
  }
  const name = button.dataset.name;
  if (button.dataset.action === "increase") cart[name] += 1;
  if (button.dataset.action === "decrease") cart[name] -= 1;
  if (button.dataset.action === "remove") cart[name] = 0;
  if (cart[name] <= 0) delete cart[name];
  renderCart();
  saveCloudCart();
});

cartButton.addEventListener("click", openCart);
drawerClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
notificationButton.addEventListener("click", openMessages);
messageModalClose.addEventListener("click", closeMessages);
messageModalOverlay.addEventListener("click", (event) => {
  if (event.target === messageModalOverlay) closeMessages();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeCheckout();
    if (!messageModalOverlay.hidden) closeMessages();
  }
});
checkoutButton.addEventListener("click", () => {
  if (customerBlocked) {
    closeCart();
    toast.textContent = "Your session is blocked. Checkout is not allowed.";
    toast.classList.add("show");
    return;
  }
  closeCart();
  openCheckout();
});

function openCheckout() {
  let subtotal = 0;
  checkoutItems.innerHTML = Object.keys(cart).map((name) => {
    const quantity = cart[name];
    const lineTotal = prices[name] * quantity;
    subtotal += lineTotal;
    return `<div class="checkout-summary-row"><span>${quantity} × ${name}</span><span>$${lineTotal}</span></div>`;
  }).join("");
  const finalTotal = getCartTotal();
  if (appliedCoupons.length) {
    const discount = Math.round((subtotal - finalTotal) * 100) / 100;
    appliedCoupons.forEach((code) => {
      checkoutItems.insertAdjacentHTML("beforeend", `
        <div class="checkout-summary-row checkout-discount">
          <span>${code} — ${coupons[code]}% off</span>
          <span>Applied</span>
        </div>`);
    });
    checkoutItems.insertAdjacentHTML("beforeend", `
      <div class="checkout-summary-row checkout-discount">
        <span>Combined discount</span>
        <span>-$${discount}</span>
      </div>`);
  }
  checkoutTotal.textContent = `$${finalTotal}`;
  approvalForm.reset();
  demoLinkResult.hidden = true;
  checkoutOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  checkoutClose.focus();
}

function closeCheckout() {
  checkoutOverlay.hidden = true;
  document.body.style.overflow = "";
}

checkoutClose.addEventListener("click", closeCheckout);
checkoutOverlay.addEventListener("click", (event) => {
  if (event.target === checkoutOverlay) closeCheckout();
});

continueShopping.addEventListener("click", () => {
  closeCheckout();
});

couponForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (customerBlocked) {
    couponMessage.textContent = "Coupon use is disabled for blocked sessions.";
    couponMessage.className = "coupon-message invalid";
    return;
  }
  const code = couponCode.value.trim().toUpperCase();
  if (!coupons[code] || (couponRemaining[code] !== undefined && couponRemaining[code] <= 0)) {
    couponMessage.textContent = "That coupon code is not valid.";
    couponMessage.className = "coupon-message invalid";
  } else {
    if (!appliedCoupons.includes(code)) appliedCoupons.push(code);
    couponMessage.textContent = `${code} applied — ${coupons[code]}% off.`;
    couponMessage.className = "coupon-message valid";
  }
  couponCode.value = "";
  renderAppliedCoupons();
  renderCart();
  saveCloudCart();
});

function renderAppliedCoupons() {
  appliedCouponList.innerHTML = appliedCoupons.map((code) => `
    <button type="button" class="applied-coupon" data-remove-applied="${code}" aria-label="Remove ${code}">
      ${code} · ${coupons[code]}% <span>×</span>
    </button>`).join("");
}

appliedCouponList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-applied]");
  if (!button) return;
  appliedCoupons = appliedCoupons.filter((code) => code !== button.dataset.removeApplied);
  renderAppliedCoupons();
  renderCart();
  saveCloudCart();
});

function openOwnerPanel() {
  ownerDashboardUnlocked = false;
  lastOwnerMessagesKey = "";
  lastOwnerUnread = null;
  ownerOverlay.hidden = false;
  pinView.hidden = false;
  ownerDashboard.hidden = true;
  pinForm.reset();
  pinMessage.textContent = "";
  ownerPin.focus();
}

function closeOwnerPanel() {
  ownerDashboardUnlocked = false;
  lastOwnerMessagesKey = "";
  lastOwnerUnread = null;
  ownerOverlay.hidden = true;
  ownerPin.value = "";
  pinMessage.textContent = "";
}

function saveCoupons() {
  Object.entries(coupons).forEach(([code, percent]) => {
    if (code === "YUVEN10") return;
    fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "coupon_create",
        pin: "56990",
        code,
        percent,
        remaining: couponRemaining[code],
      }),
    }).catch(() => {});
  });
}

function renderActiveCoupons() {
  const customCodes = Object.keys(coupons).filter((code) => code !== "YUVEN10");
  activeCoupons.innerHTML = customCodes.length
    ? customCodes.map((code) => `
      <div class="coupon-row">
        <strong>${code} — ${coupons[code]}% off — ${couponRemaining[code] || 0} left</strong>
        <button type="button" data-remove-coupon="${code}">Remove</button>
      </div>`).join("")
    : "<p class=\"coupon-message\">No custom coupons yet.</p>";
}

ownerButton.addEventListener("click", openOwnerPanel);
ownerClose.addEventListener("click", closeOwnerPanel);
ownerOverlay.addEventListener("click", (event) => {
  if (event.target === ownerOverlay) closeOwnerPanel();
});

document.querySelectorAll("[data-owner-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-owner-tab]").forEach((tab) => {
      tab.classList.toggle("active", tab === button);
    });
    document.querySelectorAll("[data-owner-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.ownerPanel !== button.dataset.ownerTab;
    });
    if (button.dataset.ownerTab === "safety") {
      renderSafetySessions();
      refreshOwnerDashboard();
    }
  });
});

safetySessionList.addEventListener("click", async (event) => {
  const detailsButton = event.target.closest("[data-safety-details]");
  if (detailsButton) {
    const sessionId = detailsButton.dataset.safetyDetails;
    openSafetySessionId = openSafetySessionId === sessionId ? null : sessionId;
    safetySessionList.querySelectorAll("[data-safety-expanded]").forEach((expanded) => {
      expanded.hidden = expanded.dataset.safetyExpanded !== openSafetySessionId;
    });
    safetySessionList.querySelectorAll("[data-safety-details]").forEach((button) => {
      button.classList.toggle(
        "expanded",
        openSafetySessionId === button.dataset.safetyDetails,
      );
    });
    return;
  }

  const button = event.target.closest("[data-safety-block]");
  if (!button) return;
  const targetSession = button.dataset.safetyBlock;
  const currentlyBlocked = blockedSessionIds.has(targetSession);
  let reason = "";
  if (!currentlyBlocked) {
    const reasonValue = window.prompt("Block reason (optional):", "");
    if (reasonValue === null) return;
    reason = reasonValue;
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: currentlyBlocked ? "unblock_session" : "block_session",
        pin: "56990",
        targetSession,
        reason,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Unable to update block");
    await refreshOwnerDashboard();
  } catch (error) {
    toast.textContent = error.message || "Unable to update block";
    toast.classList.add("show");
  }
});

pinForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (ownerPin.value !== "56990") {
    pinMessage.textContent = "Incorrect PIN.";
    ownerPin.select();
    return;
  }
  ownerDashboardUnlocked = true;
  pinView.hidden = true;
  ownerDashboard.hidden = false;
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "stats", pin: ownerPin.value }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.error || `Dashboard request failed (${response.status})`);
    }
    analytics = result;
    ownerVisitorSessions = Array.isArray(result.visitSessions) ? result.visitSessions : [];
    renderAnalytics();
    renderSafetySessions();
    renderOwnerMessages(analytics.messages || []);
    await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "notifications_read",
        pin: ownerPin.value,
      }),
    });
  } catch {
    renderAnalytics();
  }
  renderActiveCoupons();
  renderShopMessages();
  window.clearInterval(window.messageRefreshTimer);
  window.messageRefreshTimer = window.setInterval(refreshOwnerDashboard, 5000);
});

couponCreateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const percent = Math.min(99, Math.max(1, Number(couponPercent.value)));
  const quantity = Math.min(100000, Math.max(1, Number(couponQuantity.value)));
  const count = Math.min(100, Math.max(1, Number(couponCountInput.value)));
  const generatedCodes = [];

  for (let index = 0; index < count; index += 1) {
    let code;
    do {
      const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
      code = `YUVEN${randomPart}`;
    } while (coupons[code]);
    coupons[code] = percent;
    couponRemaining[code] = quantity;
    generatedCodes.push(code);
  }

  saveCoupons();
  generatedCouponCode.textContent = generatedCodes.join(", ");
  generatedCoupon.hidden = false;
  renderActiveCoupons();
});

copyCoupon.addEventListener("click", async () => {
  const code = generatedCouponCode.textContent;
  try {
    await navigator.clipboard.writeText(code);
    copyCoupon.textContent = "Copied";
  } catch {
    copyCoupon.textContent = code;
  }
});

activeCoupons.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-coupon]");
  if (!button) return;
  const code = button.dataset.removeCoupon;
  delete coupons[code];
  delete couponRemaining[code];
  appliedCoupons = appliedCoupons.filter((applied) => applied !== code);
  saveCoupons();
  renderActiveCoupons();
  renderCart();
  saveCloudCart();
  fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({ action: "coupon_remove", pin: "56990", code }),
  }).catch(() => {});
});

deleteTestConversations.addEventListener("click", async () => {
  if (!window.confirm("Delete messages for 32940e24, 5ba5435f, d91a0710, and 57829efc?")) return;

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "messages_delete",
        pin: "56990",
        sessionPrefixes: ["32940e24", "5ba5435f", "d91a0710", "57829efc"],
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Cloud deletion failed");

    const prefixes = ["32940e24", "5ba5435f", "d91a0710", "57829efc"];
    const localMessages = getMessages().filter((message) => {
      const sessionId = message.sessionId || message.session_id || "";
      return !prefixes.some((prefix) => sessionId.startsWith(prefix));
    });
    localStorage.setItem("yuvenMessages", JSON.stringify(localMessages));

    await refreshOwnerDashboard();
    renderShopMessages();
    renderOwnerMessages();
    toast.textContent = `Deleted ${result.deleted || 0} cloud records`;
    toast.classList.add("show");
    window.clearTimeout(window.toastTimer);
    window.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
  } catch (error) {
    toast.textContent = error.message || "Unable to delete conversations";
    toast.classList.add("show");
    window.clearTimeout(window.toastTimer);
    window.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
  }
});

shopMessageForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = shopMessageInput.value.trim();
  if (customerBlocked) {
    toast.textContent = customerBlockReason
      ? `You have been blocked by the owner. Reason: ${customerBlockReason}`
      : "You have been blocked by the owner.";
    toast.classList.add("show");
    return;
  }
  if (!text) return;

  const message = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    sessionId: getOrCreateAnalyticsSession(),
    sender: "customer",
    text,
    timestamp: new Date().toISOString(),
  };
  saveMessage(message);
  shopMessageInput.value = "";

  try {
    await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "message", pin: "56990", message }),
    });
  } catch {
    // The message remains available locally.
  }
});

ownerMessageThreads.addEventListener("submit", async (event) => {
  const form = event.target.closest(".owner-reply-form");
  if (!form) return;
  event.preventDefault();
  const input = form.querySelector("input");
  const text = input.value.trim();
  if (!text) return;

  const message = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    sessionId: form.dataset.session,
    sender: "owner",
    text,
    timestamp: new Date().toISOString(),
  };
  saveMessage(message);
  input.value = "";

  try {
    await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ action: "message", pin: "56990", message }),
    });
  } catch {
    // The reply remains available locally.
  }
});

ownerMessageThreads.addEventListener("click", async (event) => {
  const blockButton = event.target.closest("[data-block-session]");
  if (blockButton) {
    const targetSession = blockButton.dataset.blockSession;
    const currentlyBlocked = blockedSessionIds.has(targetSession);
    let reason = "";
    if (!currentlyBlocked) {
      const reasonValue = window.prompt("Block reason (optional):", "");
      if (reasonValue === null) return;
      reason = reasonValue;
    }

    const action = currentlyBlocked ? "unblock_session" : "block_session";
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({
          action,
          pin: "56990",
          targetSession,
          ...(currentlyBlocked ? {} : { reason }),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Unable to update block");
      if (currentlyBlocked) blockedSessionIds.delete(targetSession);
      else blockedSessionIds.add(targetSession);
      lastOwnerMessagesKey = "";
      renderOwnerMessages();
    } catch (error) {
      toast.textContent = error.message || "Unable to update block";
      toast.classList.add("show");
      window.clearTimeout(window.toastTimer);
      window.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
    }
    return;
  }

  const button = event.target.closest("[data-delete-message]");
  if (!button) return;
  const messageId = button.dataset.deleteMessage;
  const messageText = button.dataset.messageText;
  if (!messageId) return;
  if (!window.confirm("Delete this message?")) return;

  const row = button.closest("[data-message-row]");
  if (row) row.remove();

  const localMessages = getMessages().filter((message) => message.id !== messageId);
  localStorage.setItem("yuvenMessages", JSON.stringify(localMessages));
  saveDeletedMessageId(messageId);

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "message_delete",
        pin: "56990",
        messageId,
        text: messageText,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Cloud deletion failed");
  } catch (error) {
    toast.textContent = error.message || "Unable to delete message";
    toast.classList.add("show");
    window.clearTimeout(window.toastTimer);
    window.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
  }

  const thread = row ? row.closest(".owner-message-thread") : null;
  if (thread && !thread.querySelector("[data-message-row]")) {
    thread.remove();
  }
  renderOwnerMessages();
});

siteCustomizeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const settings = {
    announcement: siteAnnouncementInput.value.trim(),
    heroHeading: siteHeroHeadingInput.value.trim(),
    heroText: siteHeroTextInput.value.trim(),
    heroButtonText: siteHeroButtonTextInput.value.trim(),
    heroButtonLink: siteHeroButtonLinkInput.value.trim() || "#shop",
    navLabel: siteNavLabelInput.value.trim(),
    navLink: siteNavLinkInput.value.trim() || "#shop",
    primaryColor: sitePrimaryColorInput.value,
    accentColor: siteAccentColorInput.value,
  };
  applySiteSettings(settings);
  siteCustomizeMessage.textContent = "Saving...";

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "site_settings_save",
        pin: "56990",
        settings,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Unable to save website changes");
    siteCustomizeMessage.textContent = "Website changes saved.";
  } catch (error) {
    siteCustomizeMessage.textContent = error.message || "Unable to save website changes";
  }
});

siteResetButton.addEventListener("click", async () => {
  if (!window.confirm("Reset the website to its original appearance?")) return;
  applySiteSettings(defaultSiteSettings);
  siteCustomizeMessage.textContent = "Resetting...";

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        action: "site_settings_save",
        pin: "56990",
        settings: defaultSiteSettings,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Unable to reset website");
    siteCustomizeMessage.textContent = "Original website appearance restored.";
  } catch (error) {
    siteCustomizeMessage.textContent = error.message || "Unable to reset website";
  }
});

readAnalytics();
renderShopMessages();
renderOwnerMessages();
updateNotificationCount();
refreshShopMessages();
loadCloudState();
loadSiteSettings();
loadBlockStatus();
window.setInterval(() => {
  if (!ownerDashboardUnlocked) refreshShopMessages();
}, 5000);
window.setInterval(() => {
  if (!ownerDashboardUnlocked) refreshCloudNotifications();
}, 5000);

window.addEventListener("storage", (event) => {
  if (!["yuvenMessages", "yuvenCustomerBlockNotices"].includes(event.key)) return;
  renderShopMessages();
  renderOwnerMessages();
  updateNotificationCount();
});

window.addEventListener("hashchange", () => {
  if (window.location.hash === "#messages") {
    openMessages();
  } else if (!messageModalOverlay.hidden) {
    closeMessages();
  }
});

if (window.location.hash === "#messages") {
  openMessages();
}

approvalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (customerBlocked) {
    demoLinkResult.hidden = false;
    demoLinkResult.innerHTML = "<p><strong>Checkout is disabled</strong></p><p class=\"checkout-safety\">Your session is blocked.</p>";
    return;
  }
  if (!checkoutEmail.checkValidity()) {
    checkoutEmail.reportValidity();
    return;
  }

  const items = Object.keys(cart).map((name) => ({
    name,
    quantity: cart[name],
    unitPrice: prices[name],
  }));
  const submitButton = approvalForm.querySelector("button");
  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";

  try {
        const itemSummary = items
      .map((item) => `${item.quantity}x ${item.name} ($${item.quantity * item.unitPrice})`)
      .join(", ");

    const response = await fetch(`${SUPABASE_URL}/rest/v1/notifications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        "Prefer": "return=minimal",
      },
      body: JSON.stringify({
        id: crypto.randomUUID(),
        recipient: "owner",
        session_id: getOrCreateAnalyticsSession() || null,
        type: "order_preview",
        title: "New order preview",
        body: `${checkoutEmail.value.trim()} ordered: ${itemSummary}`,
      }),
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.message || result.error || "Submission failed");
    }

    appliedCoupons.forEach((code) => {
      if (code !== "YUVEN10" && couponRemaining[code] > 0) {


    appliedCoupons.forEach((code) => {
      if (code !== "YUVEN10" && couponRemaining[code] > 0) {
        couponRemaining[code] -= 1;
        if (couponRemaining[code] <= 0) {
          delete coupons[code];
          fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: SUPABASE_PUBLISHABLE_KEY,
            },
            body: JSON.stringify({ action: "coupon_remove", pin: "56990", code }),
          }).catch(() => {});
        } else {
          fetch(`${SUPABASE_URL}/functions/v1/track-analytics`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: SUPABASE_PUBLISHABLE_KEY,
            },
            body: JSON.stringify({
              action: "coupon_create",
              pin: "56990",
              code,
              percent: coupons[code],
              remaining: couponRemaining[code],
            }),
          }).catch(() => {});
        }
      }
    });
    saveCoupons();
    renderActiveCoupons();

    demoLinkResult.innerHTML = "<p><strong>Order preview submitted</strong></p><p class=\"checkout-safety\">No payment was made.</p>";
    demoLinkResult.hidden = false;
    submitButton.textContent = "Submit order preview";
  } catch (error) {
    demoLinkResult.hidden = false;
    demoLinkResult.innerHTML = `<p><strong>Unable to submit the order preview.</strong></p><p class="checkout-safety">${error.message || "Please try again later."}</p>`;
    submitButton.textContent = "Try again";
  } finally {
    submitButton.disabled = false;
  }
});
