// ================= MENU DATA =================
const menuItems = [
  { name: "Signature Burger", price: 120, icon: "ph-hamburger" },
  { name: "Woodfire Pizza", price: 250, icon: "ph-pizza" },
  { name: "Creamy Pasta", price: 180, icon: "ph-bowl-food" },
  { name: "Club Sandwich", price: 100, icon: "ph-bread" },
  { name: "Cold Drink", price: 60, icon: "ph-martini" },
  { name: "Crispy Fries", price: 90, icon: "ph-french-fries" }
];

// ================= STATE =================
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ================= UTILS =================
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const countElements = document.querySelectorAll("#cartCount");
  const count = cart.reduce((acc, item) => acc + (item.qty || 1), 0); // Handle if we convert to grouping
  countElements.forEach(el => {
    el.textContent = cart.length; // Just counting distinct items added for now as per old logic
    // Actually old logic cart length is total items
    el.textContent = cart.length;
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerHTML = `<i class="ph-fill ph-check-circle" style="color: #10b981;"></i> <span>${message}</span>`;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

// Initialize
updateCartCount();

// ================= MENU PAGE =================
const menuDiv = document.getElementById("menu");

if (menuDiv) {
  menuItems.forEach(item => {
    const div = document.createElement("div");
    div.className = "card menu-item";

    div.innerHTML = `
      <div class="menu-item-icon">
        <i class="ph-duotone ${item.icon}"></i>
      </div>
      <div class="menu-item-info">
        <h3>${item.name}</h3>
        <p class="price">₹${item.price}</p>
      </div>
    `;

    const btn = document.createElement("button");
    btn.className = "btn btn-primary btn-block";
    btn.innerHTML = `<i class="ph-bold ph-plus"></i> Add to Cart`;

    btn.addEventListener("click", () => {
      cart.push({ name: item.name, price: item.price });
      saveCart();
      showToast(`${item.name} added to cart!`);
    });

    div.appendChild(btn);
    menuDiv.appendChild(div);
  });
}

// ================= CART PAGE =================
const cartTable = document.getElementById("cartTable");
const emptyCartDiv = document.getElementById("emptyCart");
const cartSummary = document.getElementById("cartSummary");

if (cartTable) {
  displayCart();
}

function displayCart() {
  if (cart.length === 0) {
    cartTable.parentElement.style.display = "none";
    cartSummary.style.display = "none";
    emptyCartDiv.style.display = "block";
    return;
  }

  cartTable.parentElement.style.display = "table";
  cartSummary.style.display = "block";
  emptyCartDiv.style.display = "none";
  
  cartTable.innerHTML = "";
  let subtotal = 0;
  const taxesAndFees = 50;

  // Create grouped data
  let grouped = {};
  cart.forEach(item => {
    if (grouped[item.name]) {
      grouped[item.name].qty++;
    } else {
      grouped[item.name] = { price: item.price, qty: 1 };
    }
  });

  const items = Object.entries(grouped);

  items.forEach(([name, data]) => {
    const itemTotal = data.price * data.qty;
    subtotal += itemTotal;

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td class="item-name">${name}</td>
      <td>₹${data.price}</td>
      <td>
        <div class="qty-control">
          <button class="btn-icon" onclick="removeOne('${name}')"><i class="ph-bold ph-minus"></i></button>
          <span>${data.qty}</span>
          <button class="btn-icon" onclick="addOne('${name}')"><i class="ph-bold ph-plus"></i></button>
        </div>
      </td>
      <td style="font-weight: 600;">₹${itemTotal}</td>
      <td>
        <button class="btn-icon danger" onclick="removeAll('${name}')">
          <i class="ph-bold ph-trash"></i>
        </button>
      </td>
    `;
    cartTable.appendChild(tr);
  });

  document.getElementById("subtotal").textContent = `₹${subtotal}`;
  document.getElementById("total").textContent = `₹${subtotal + taxesAndFees}`;
}

// Cart Actions
function addOne(name) {
  const item = cart.find(i => i.name === name);
  if (item) {
    cart.push({ ...item });
    saveCart();
    displayCart();
  }
}

function removeOne(name) {
  const index = cart.findIndex(i => i.name === name);
  if (index !== -1) {
    cart.splice(index, 1);
    saveCart();
    displayCart();
  }
}

function removeAll(name) {
  cart = cart.filter(i => i.name !== name);
  saveCart();
  displayCart();
  showToast(`${name} removed from cart`);
}

// ================= PLACE ORDER =================
function placeOrder() {
  if (cart.length === 0) return;

  const modal = document.getElementById("orderModal");
  if(modal) {
    modal.classList.add("active");
  }
  
  cart = [];
  saveCart();
}

function closeOrderModal() {
  document.getElementById("orderModal").classList.remove("active");
  window.location.href = "index.html";
}