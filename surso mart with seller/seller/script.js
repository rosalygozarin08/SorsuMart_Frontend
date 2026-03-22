// Shared storage keys
const PRODUCTS_KEY = 'sursomart-products';
const ORDERS_KEY = 'sursomart-orders';

let products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [{ name: 'Burger', price: 120, description: 'Classic beef burger', image: 'https://via.placeholder.com/80x80/ddd?text=Burger' }, { name: 'Milk Tea', price: 90, description: 'Creamy milk tea', image: 'https://via.placeholder.com/80x80/ddd?text=MilkTea' }];
let orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];

function saveProducts() {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function saveOrders() {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function showPage(page, e) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById(page).classList.remove('hidden');
    document.getElementById('title').innerText = page;

    document.querySelectorAll('.sidebar button').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
}

function renderProducts() {
    let list = document.getElementById('productList');
    list.innerHTML = '';

    products.forEach((p, i) => {
                const shortDesc = p.description ? p.description.substring(0, 80) + (p.description.length > 80 ? '...' : '') : '';
                list.innerHTML += `<div class="product">
            <img src="${p.image || 'https://via.placeholder.com/80x80?text=No+Image'}" alt="${p.name}" class="product-img">
            <div class="product-info">
                <b>${p.name}</b>
                <p>₱${p.price}</p>
                ${shortDesc ? `<small>${shortDesc}</small>` : ''}
            </div>
            <button class="btn" onclick="deleteProduct(${i})">Delete</button>
        </div>`;
    });

    document.getElementById('totalProducts').innerText = products.length;
    saveProducts();
}

function openAddModal() {
    document.getElementById('addProductModal').classList.remove('hidden');
    document.getElementById('productForm').reset();
    clearErrors();
    document.getElementById('imagePreview').classList.add('hidden');
}

function closeAddModal() {
    document.getElementById('addProductModal').classList.add('hidden');
}

function clearErrors() {
    ['nameError', 'priceError', 'imageError'].forEach(id => {
        document.getElementById(id).textContent = '';
    });
    document.querySelectorAll('.form-group input, .form-group textarea').forEach(el => {
        el.classList.remove('error');
    });
}

function showError(id, msg) {
    document.getElementById(id).textContent = msg;
    document.getElementById(id).previousElementSibling.classList.add('error');
}

function addProduct(e) {
    e.preventDefault();
    clearErrors();

    const name = document.getElementById('pname').value.trim();
    const price = parseFloat(document.getElementById('pprice').value);
    const desc = document.getElementById('pdesc').value.trim();
    const imageFile = document.getElementById('pimage').files[0];

    let valid = true;

    if (!name) {
        showError('nameError', 'Product name is required');
        valid = false;
    }
    if (isNaN(price) || price <= 0) {
        showError('priceError', 'Valid price greater than 0 is required');
        valid = false;
    }
    if (!imageFile) {
        showError('imageError', 'Product image is required');
        valid = false;
    }

    if (!valid) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        products.push({
            name,
            price,
            description: desc || '',
            image: e.target.result // base64
        });
        renderProducts();
        closeAddModal();
    };
    reader.readAsDataURL(imageFile);
}

function deleteProduct(i) {
    products.splice(i, 1);
    renderProducts();
}

function renderOrders() {
    let list = document.getElementById('orderList');
    list.innerHTML = '';

    orders.forEach((o, i) => {
        const itemsText = Array.isArray(o.items) ? o.items.map(item => item.name).join(', ') : o.product || 'Items';
        list.innerHTML += `<tr>
      <td>${o.customer}</td>
      <td>${itemsText}</td>
      <td>${o.status}</td>
      <td>
        <select onchange="updateStatus(${i},this.value)">
          <option ${o.status==='Pending'?'selected':''}>Pending</option>
          <option ${o.status==='Processing'?'selected':''}>Processing</option>
          <option ${o.status==='Ready for Pickup'?'selected':''}>Ready for Pickup</option>
          <option ${o.status==='Completed'?'selected':''}>Completed</option>
          <option ${o.status==='Cancelled'?'selected':''}>Cancelled</option>
        </select>
      </td>
    </tr>`;
    });

    document.getElementById('totalOrders').innerText = orders.length;
}

function updateStatus(i, val) {
    orders[i].status = val;
    saveOrders();
    renderOrders();
}

// Image preview
document.addEventListener('DOMContentLoaded', function() {
    const imageInput = document.getElementById('pimage');
    if (imageInput) {
        imageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    document.getElementById('imagePreview').src = e.target.result;
                    document.getElementById('imagePreview').classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Form submit
    const form = document.getElementById('productForm');
    if (form) {
        form.addEventListener('submit', addProduct);
    }

    renderProducts();
    renderOrders();
});

// Listen for storage changes (products + orders)
window.addEventListener('storage', (e) => {
    if (e.key === ORDERS_KEY) {
        orders = JSON.parse(e.newValue || '[]');
        renderOrders();
    }
    if (e.key === PRODUCTS_KEY) {
        products = JSON.parse(e.newValue || '[]');
        renderProducts();
    }
});