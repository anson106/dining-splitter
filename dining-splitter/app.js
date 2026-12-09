// ==================== LocalStorage 鍵名與預設資料 ====================
const STORAGE_KEYS = {
  RESTAURANTS: "ds_restaurants",
  MEMBERS: "ds_members",
  ITEMS: "ds_items",
  SERVICE_RATE: "ds_service_rate",
  DISCOUNT: "ds_discount",
  THEME: "ds_theme"
};

const DEFAULT_RESTAURANTS = [
  { id: 1, name: "校門口雞腿便當", category: "台式小吃", budget: "$" },
  { id: 2, name: "濃厚豚骨拉麵", category: "日式料理", budget: "$$" },
  { id: 3, name: "韓式石鍋拌飯與炸雞", category: "韓式料理", budget: "$$" },
  { id: 4, name: "麥當勞 / 肯德基套餐", category: "美式速食", budget: "$$" },
  { id: 5, name: "招牌鍋貼與酸辣湯", category: "台式小吃", budget: "$" },
  { id: 6, name: "奶油培根義大利麵", category: "義式/異國", budget: "$$" },
  { id: 7, name: "韓式銅盤烤肉吃到飽", category: "韓式料理", budget: "$$$" },
  { id: 8, name: "迴轉壽司", category: "日式料理", budget: "$$$" }
];

const DEFAULT_MEMBERS = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
  { id: 3, name: "Charlie" }
];

const DEFAULT_ITEMS = [
  { id: 101, name: "招牌部隊鍋（共食）", price: 480, qty: 1, sharedBy: [1, 2, 3] },
  { id: 102, name: "蜂蜜芥末炸雞（Alice、Bob共食）", price: 240, qty: 1, sharedBy: [1, 2] },
  { id: 103, name: "水蜜桃氣泡飲（Charlie單點）", price: 80, qty: 1, sharedBy: [3] }
];

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

let restaurants = loadFromStorage(STORAGE_KEYS.RESTAURANTS, [...DEFAULT_RESTAURANTS]);
let members = loadFromStorage(STORAGE_KEYS.MEMBERS, [...DEFAULT_MEMBERS]);
let items = loadFromStorage(STORAGE_KEYS.ITEMS, JSON.parse(JSON.stringify(DEFAULT_ITEMS)));
let serviceRate = loadFromStorage(STORAGE_KEYS.SERVICE_RATE, 10);
let discountAmount = loadFromStorage(STORAGE_KEYS.DISCOUNT, 0);
let isDrawing = false;

function saveAllState() {
  localStorage.setItem(STORAGE_KEYS.RESTAURANTS, JSON.stringify(restaurants));
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  localStorage.setItem(STORAGE_KEYS.SERVICE_RATE, JSON.stringify(serviceRate));
  localStorage.setItem(STORAGE_KEYS.DISCOUNT, JSON.stringify(discountAmount));
}

// ==================== 深淺色主題切換 ====================
function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  const btn = document.getElementById("btn-theme");
  if (savedTheme === "dark") {
    document.documentElement.classList.add("dark");
    btn.textContent = "☀️ 淺色";
  } else {
    document.documentElement.classList.remove("dark");
    btn.textContent = "🌙 深色";
  }
}

function toggleTheme() {
  const htmlEl = document.documentElement;
  const btn = document.getElementById("btn-theme");
  const isDark = htmlEl.classList.toggle("dark");
  localStorage.setItem(STORAGE_KEYS.THEME, isDark ? "dark" : "light");
  btn.textContent = isDark ? "☀️ 淺色" : "🌙 深色";
}

// ==================== 分頁切換 ====================
function switchTab(tab) {
  const pickerSec = document.getElementById("section-picker");
  const splitterSec = document.getElementById("section-splitter");
  const pickerTab = document.getElementById("tab-picker");
  const splitterTab = document.getElementById("tab-splitter");

  const activeClass = "px-4 py-1.5 rounded-md text-sm font-medium bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow transition";
  const inactiveClass = "px-4 py-1.5 rounded-md text-sm font-medium text-indigo-100 hover:text-white transition";

  if (tab === "picker") {
    pickerSec.classList.remove("hidden");
    splitterSec.classList.add("hidden");
    pickerTab.className = activeClass;
    splitterTab.className = inactiveClass;
  } else {
    pickerSec.classList.add("hidden");
    splitterSec.classList.remove("hidden");
    splitterTab.className = activeClass;
    pickerTab.className = inactiveClass;
    renderSplitter();
  }
}

// ==================== 分頁一：美食決策抽籤 ====================
function getFilteredRestaurants() {
  const cat = document.getElementById("filter-category").value;
  const bud = document.getElementById("filter-budget").value;
  return restaurants.filter(r => {
    const matchCat = cat === "all" || r.category === cat;
    const matchBud = bud === "all" || r.budget === bud;
    return matchCat && matchBud;
  });
}

function renderRestaurants() {
  const listEl = document.getElementById("restaurant-list");
  const countEl = document.getElementById("restaurant-count");
  const filtered = getFilteredRestaurants();

  countEl.textContent = filtered.length;

  if (filtered.length === 0) {
    listEl.innerHTML = `<p class="col-span-full text-center text-sm text-slate-400 py-4">沒有符合條件的餐廳，請放寬篩選或新增餐廳！</p>`;
    return;
  }

  listEl.innerHTML = filtered.map(item => `
    <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 hover:bg-white dark:hover:bg-slate-700 transition">
      <div>
        <div class="font-semibold text-sm text-slate-800 dark:text-slate-100">${item.name}</div>
        <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          <span class="inline-block bg-indigo-50 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded mr-1">${item.category}</span>
          <span class="font-medium text-amber-600 dark:text-amber-400">${item.budget}</span>
        </div>
      </div>
      <button onclick="deleteRestaurant(${item.id})" title="刪除" class="text-slate-400 hover:text-rose-500 px-2 py-1 text-sm transition">
        ✕
      </button>
    </div>
  `).join("");
}

function addRestaurant(e) {
  e.preventDefault();
  const nameInput = document.getElementById("input-name");
  const categoryInput = document.getElementById("input-category");
  const budgetInput = document.getElementById("input-budget");

  const name = nameInput.value.trim();
  if (!name) return;

  if (restaurants.some(r => r.name === name)) {
    alert(`「${name}」已經在候選名單中囉！`);
    return;
  }

  restaurants.unshift({
    id: Date.now(),
    name: name,
    category: categoryInput.value,
    budget: budgetInput.value
  });

  nameInput.value = "";
  saveAllState();
  renderRestaurants();
}

function deleteRestaurant(id) {
  restaurants = restaurants.filter(r => r.id !== id);
  saveAllState();
  renderRestaurants();
}

function startDraw() {
  if (isDrawing) return;
  const pool = getFilteredRestaurants();
  const displayEl = document.getElementById("draw-display");
  const btnEl = document.getElementById("btn-draw");

  if (pool.length === 0) {
    alert("目前篩選條件下沒有餐廳可以抽籤喔！");
    return;
  }

  isDrawing = true;
  btnEl.disabled = true;
  btnEl.classList.add("opacity-50", "cursor-not-allowed");
  displayEl.classList.remove("winner-card");

  let count = 0;
  const totalTicks = 18;
  const timer = setInterval(() => {
    const randomItem = pool[Math.floor(Math.random() * pool.length)];
    displayEl.innerHTML = `
      <p class="text-xs text-indigo-500 dark:text-indigo-300 font-semibold mb-1">抽籤中...</p>
      <p class="text-2xl font-bold text-slate-700 dark:text-slate-100">${randomItem.name}</p>
    `;
    count++;

    if (count >= totalTicks) {
      clearInterval(timer);
      const winner = pool[Math.floor(Math.random() * pool.length)];
      displayEl.classList.add("winner-card");
      displayEl.innerHTML = `
        <p class="text-xs font-bold text-amber-700 dark:text-amber-300 mb-1">🎉 就是這家了！</p>
        <p class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">${winner.name}</p>
        <p class="text-xs text-slate-600 dark:text-slate-300 mt-1.5">${winner.category} ・ 預算 ${winner.budget}</p>
      `;
      isDrawing = false;
      btnEl.disabled = false;
      btnEl.classList.remove("opacity-50", "cursor-not-allowed");
    }
  }, 70);
}

// ==================== 分頁二：聚餐智慧分帳 ====================
function addMember(e) {
  e.preventDefault();
  const input = document.getElementById("input-member-name");
  const name = input.value.trim();
  if (!name) return;

  // 防呆：避免新增同名成員
  if (members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
    alert(`成員「${name}」已存在，請使用不同名稱區分（例如：${name}2）！`);
    return;
  }

  members.push({ id: Date.now(), name });
  input.value = "";
  saveAllState();
  renderSplitter();
}

function deleteMember(id) {
  members = members.filter(m => m.id !== id);
  items.forEach(item => {
    item.sharedBy = item.sharedBy.filter(mId => mId !== id);
  });
  saveAllState();
  renderSplitter();
}

function addItem(e) {
  e.preventDefault();
  const nameInput = document.getElementById("input-item-name");
  const priceInput = document.getElementById("input-item-price");
  const qtyInput = document.getElementById("input-item-qty");

  const name = nameInput.value.trim();
  const price = parseFloat(priceInput.value);
  const qty = parseInt(qtyInput.value, 10);

  if (!name || isNaN(price) || price <= 0 || isNaN(qty) || qty <= 0) return;

  items.push({
    id: Date.now(),
    name,
    price,
    qty,
    sharedBy: members.map(m => m.id)
  });

  nameInput.value = "";
  priceInput.value = "";
  qtyInput.value = "1";
  saveAllState();
  renderSplitter();
}

function deleteItem(id) {
  items = items.filter(i => i.id !== id);
  saveAllState();
  renderSplitter();
}

function toggleItemMember(itemId, memberId) {
  const item = items.find(i => i.id === itemId);
  if (!item) return;

  if (item.sharedBy.includes(memberId)) {
    item.sharedBy = item.sharedBy.filter(id => id !== memberId);
  } else {
    item.sharedBy.push(memberId);
  }
  saveAllState();
  renderSplitter();
}

function setServiceRate(rate) {
  document.getElementById("input-service-rate").value = rate;
  updateExtraFees();
}

function updateExtraFees() {
  const rateVal = parseFloat(document.getElementById("input-service-rate").value);
  const discVal = parseFloat(document.getElementById("input-discount").value);
  serviceRate = isNaN(rateVal) || rateVal < 0 ? 0 : rateVal;
  discountAmount = isNaN(discVal) || discVal < 0 ? 0 : discVal;
  saveAllState();
  renderSettlement();
}

function loadDemoData() {
  members = [
    { id: 11, name: "陳同學(主揪)" },
    { id: 12, name: "林同學" },
    { id: 13, name: "王同學" },
    { id: 14, name: "張同學" }
  ];
  items = [
    { id: 201, name: "韓式厚切五花肉拼盤（4人共食）", price: 960, qty: 1, sharedBy: [11, 12, 13, 14] },
    { id: 202, name: "起司春川炒雞（3人共食）", price: 450, qty: 1, sharedBy: [11, 12, 13] },
    { id: 203, name: "海鮮煎餅（4人共食）", price: 280, qty: 1, sharedBy: [11, 12, 13, 14] },
    { id: 204, name: "真露燒酒＋啤酒組合（2人小酌）", price: 360, qty: 1, sharedBy: [11, 14] },
    { id: 205, name: "水蜜桃氣泡飲（2杯單點）", price: 90, qty: 2, sharedBy: [12, 13] }
  ];
  serviceRate = 10;
  discountAmount = 100;

  document.getElementById("input-service-rate").value = serviceRate;
  document.getElementById("input-discount").value = discountAmount;
  saveAllState();
  renderSplitter();
}

function resetAllData() {
  if (!confirm("確定要清空目前所有自訂餐廳與分帳紀錄，恢復初始狀態嗎？")) return;
  Object.values(STORAGE_KEYS).forEach(k => {
    if (k !== STORAGE_KEYS.THEME) localStorage.removeItem(k);
  });
  restaurants = [...DEFAULT_RESTAURANTS];
  members = [...DEFAULT_MEMBERS];
  items = JSON.parse(JSON.stringify(DEFAULT_ITEMS));
  serviceRate = 10;
  discountAmount = 0;

  document.getElementById("input-service-rate").value = serviceRate;
  document.getElementById("input-discount").value = discountAmount;
  saveAllState();
  renderRestaurants();
  renderSplitter();
}

// 核心計算：加入「未指定分攤人」邊界偵測
function calculateSplit() {
  let totalRawSubtotal = 0;
  let assignedRawSubtotal = 0;
  let unassignedItems = [];

  const memberMap = {};
  members.forEach(m => {
    memberMap[m.id] = {
      id: m.id,
      name: m.name,
      rawSubtotal: 0,
      breakdown: [],
      finalAmount: 0
    };
  });

  items.forEach(item => {
    const itemTotal = item.price * item.qty;
    totalRawSubtotal += itemTotal;

    const validSharers = item.sharedBy.filter(id => memberMap[id]);
    if (validSharers.length > 0) {
      assignedRawSubtotal += itemTotal;
      const shareCost = itemTotal / validSharers.length;
      validSharers.forEach(mId => {
        memberMap[mId].rawSubtotal += shareCost;
        memberMap[mId].breakdown.push(`${item.name} ($${Math.round(shareCost)})`);
      });
    } else {
      unassignedItems.push({ name: item.name, total: itemTotal });
    }
  });

  const totalServiceCharge = totalRawSubtotal * (serviceRate / 100);
  const grandTotal = Math.max(0, Math.round(totalRawSubtotal + totalServiceCharge - discountAmount));

  // 以「已認領餐點總額」作為比例分母，確保已分配項目的服務費與折扣正確攤提
  const memberResults = Object.values(memberMap).map(m => {
    if (assignedRawSubtotal > 0 && m.rawSubtotal > 0) {
      const ratio = m.rawSubtotal / assignedRawSubtotal;
      const assignedService = assignedRawSubtotal * (serviceRate / 100);
      const adjusted = m.rawSubtotal + (assignedService * ratio) - (discountAmount * ratio);
      m.finalAmount = Math.max(0, Math.round(adjusted));
    } else {
      m.finalAmount = 0;
    }
    return m;
  });

  return {
    totalRawSubtotal: Math.round(totalRawSubtotal),
    totalServiceCharge: Math.round(totalServiceCharge),
    discountAmount: Math.round(discountAmount),
    grandTotal,
    unassignedItems,
    memberResults
  };
}

function renderSplitter() {
  document.getElementById("input-service-rate").value = serviceRate;
  document.getElementById("input-discount").value = discountAmount;

  const memberListEl = document.getElementById("member-list");
  if (members.length === 0) {
    memberListEl.innerHTML = `<p class="text-xs text-slate-400">尚未新增任何成員，請在上方輸入名字。</p>`;
  } else {
    memberListEl.innerHTML = members.map(m => `
      <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-700">
        👤 ${m.name}
        <button onclick="deleteMember(${m.id})" class="text-indigo-400 hover:text-rose-500 font-bold ml-1" title="移除成員">✕</button>
      </span>
    `).join("");
  }

  const itemListEl = document.getElementById("item-list");
  document.getElementById("item-count").textContent = items.length;

  if (items.length === 0) {
    itemListEl.innerHTML = `<p class="text-center text-sm text-slate-400 py-6">目前還沒有消費品項，請從上方新增餐點或點擊「一鍵載入範例」！</p>`;
  } else {
    itemListEl.innerHTML = items.map(item => {
      const itemTotal = item.price * item.qty;
      const validCount = item.sharedBy.filter(id => members.some(m => m.id === id)).length;
      const perPerson = validCount > 0 ? Math.round(itemTotal / validCount) : 0;

      const checkboxesHtml = members.map(m => {
        const checked = item.sharedBy.includes(m.id) ? "checked" : "";
        return `
          <label class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs cursor-pointer select-none transition ${checked ? 'bg-indigo-50 dark:bg-indigo-900/60 border-indigo-300 dark:border-indigo-600 text-indigo-700 dark:text-indigo-200 font-semibold' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400'}">
            <input type="checkbox" ${checked} onchange="toggleItemMember(${item.id}, ${m.id})" class="accent-indigo-600" />
            ${m.name}
          </label>
        `;
      }).join("");

      return `
        <div class="p-4 rounded-xl border ${validCount === 0 ? 'border-rose-300 dark:border-rose-700 bg-rose-50/40 dark:bg-rose-950/20' : 'border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/40'} space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="font-bold text-sm text-slate-800 dark:text-slate-100">${item.name}</span>
              <span class="text-xs text-slate-500 dark:text-slate-400 ml-2">$${item.price} × ${item.qty} = <strong class="text-slate-700 dark:text-slate-200">$${itemTotal}</strong></span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-xs font-medium ${validCount === 0 ? 'text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/60 px-2 py-0.5 rounded font-bold' : 'text-slate-500 dark:text-slate-400'}">
                ${validCount === 0 ? '⚠️ 未選分攤人' : `每人約 $${perPerson}`}
              </span>
              <button onclick="deleteItem(${item.id})" class="text-slate-400 hover:text-rose-500 text-sm px-1" title="刪除品項">✕</button>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5 pt-1">
            ${checkboxesHtml || '<span class="text-xs text-slate-400">請先新增聚餐成員</span>'}
          </div>
        </div>
      `;
    }).join("");
  }

  renderSettlement();
}

function renderSettlement() {
  const result = calculateSplit();

  // 顯示或隱藏「未指定分攤人」防呆警告
  const warnEl = document.getElementById("unassigned-warning");
  if (result.unassignedItems.length > 0) {
    const unassignedTotal = result.unassignedItems.reduce((sum, i) => sum + i.total, 0);
    const names = result.unassignedItems.map(i => i.name).join("、");
    warnEl.innerHTML = `⚠️ <strong>帳務提醒：</strong>「${names}」（共 $${unassignedTotal}）尚未勾選任何分攤人，目前未計入個人應付金額！`;
    warnEl.classList.remove("hidden");
  } else {
    warnEl.classList.add("hidden");
  }

  document.getElementById("summary-subtotal").textContent = `$${result.totalRawSubtotal}`;
  document.getElementById("summary-rate-label").textContent = serviceRate;
  document.getElementById("summary-service").textContent = `+$${result.totalServiceCharge}`;
  document.getElementById("summary-discount").textContent = `-$${result.discountAmount}`;
  document.getElementById("summary-grand-total").textContent = `$${result.grandTotal}`;

  const settlementEl = document.getElementById("settlement-list");
  if (result.memberResults.length === 0) {
    settlementEl.innerHTML = `<p class="text-xs text-slate-400">無成員資料</p>`;
    return;
  }

  settlementEl.innerHTML = result.memberResults.map(m => `
    <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700/60 flex items-center justify-between gap-3">
      <div class="min-w-0">
        <div class="font-bold text-sm text-slate-800 dark:text-slate-100">👤 ${m.name}</div>
        <div class="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
          ${m.breakdown.length > 0 ? m.breakdown.join("、") : "未分攤任何品項"}
        </div>
      </div>
      <div class="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 shrink-0">
        $${m.finalAmount}
      </div>
    </div>
  `).join("");
}

function copySettlementText() {
  const result = calculateSplit();
  const lines = [
    "🧾 【聚餐智慧分帳結算明細】",
    `餐點小計：$${result.totalRawSubtotal}`,
    `服務費 (${serviceRate}%)：+$${result.totalServiceCharge}`,
    `整單折扣：-$${result.discountAmount}`,
    `💰 整桌總金額：$${result.grandTotal}`,
    "--------------------"
  ];

  result.memberResults.forEach(m => {
    lines.push(`👤 ${m.name}：$${m.finalAmount}`);
    if (m.breakdown.length > 0) {
      lines.push(`   └ ${m.breakdown.join("、")}`);
    }
  });

  const text = lines.join("\n");
  navigator.clipboard.writeText(text).then(() => {
    const toast = document.getElementById("copy-toast");
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 3000);
  }).catch(() => {
    alert("複製失敗，請手動選取文字複製：\n\n" + text);
  });
}

// 初始化畫面與主題
initTheme();
renderRestaurants();