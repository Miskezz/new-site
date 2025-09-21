
const goods = {
    "2001" : {
        "id" : "2001",
        "title": "iPhone 16",
        "price":"45,999",
        "image": "iphone_16.png"
    },
    "4040" : {
        "id" : "4040",
        "title": "iPhone 16 Pro",
        "price":"59,699",
        "image": "iphone-16-pro.png"
    },
    "7071" : {
        "id" : "7071",
        "title": "iPhone 16 Pro Max",
        "price":"67,699",
        "image": "iphone-16-pro_max.png"
    },
};

// допоміжні функції
function parsePrice(priceStr) {
    // повертає число (грн) з рядка типу "45,999"
    return parseInt(String(priceStr).replace(/\D/g, ''), 10) || 0;
}
function formatPrice(num) {
    // просте форматування з пропуском тисяч
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// cart з localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || {}; // {id: qty}

// DOM елементи
const cartToggle = document.querySelector('.cart-toggle');
const cartDropdown = document.querySelector('.cart-dropdown');
const cartItemsWrap = document.querySelector('.cart-items');
const cartCountEl = document.querySelector('.cart-count');
const totalSumEl = document.querySelector('.total-sum');
const clearCartBtn = document.querySelector('.clear-cart');
const checkoutBtn = document.querySelector('.checkout');

// показ/приховування корзини
cartToggle.addEventListener('click', () => {
    cartDropdown.classList.toggle('hidden');
    renderCart();
});

// Придбати — додаємо обробник на всі кнопки .button-1
document.querySelectorAll('.service').forEach(service => {
    const btn = service.querySelector('.button-1');
    const id = service.dataset.id;
    btn?.addEventListener('click', () => {
        addToCart(id, 1);
    });
});

// додати у корзину
function addToCart(id, qty = 1) {
    if(!goods[id]) return;
    cart[id] = (cart[id] || 0) + qty;
    saveCart();
    renderCartSmall();
    // показати користувачу підсказку (легкий ефект)
    cartDropdown.classList.remove('hidden');
    renderCart();
}

// зберегти cart
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// рендер маленького віджета — кількість
function renderCartSmall() {
    const totalCount = Object.values(cart).reduce((s, q) => s + q, 0);
    cartCountEl.textContent = totalCount;
}

// рендер повної корзини у випадашці
function renderCart() {
    cartItemsWrap.innerHTML = '';
    let sum = 0;
    if(Object.keys(cart).length === 0) {
        cartItemsWrap.innerHTML = '<p style="color:#bdbdbd; padding:6px 0;">Корзина порожня</p>';
    } else {
        for (const id in cart) {
            const qty = cart[id];
            const g = goods[id];
            if(!g) continue;
            const priceNum = parsePrice(g.price);
            const itemSum = priceNum * qty;
            sum += itemSum;

            const item = document.createElement('div');
            item.className = 'cart-item';
            item.innerHTML = `
                <img src="${g.image}" alt="${g.title}">
                <div style="flex:1">
                  <div class="title">${g.title}</div>
                  <div style="font-size:13px; color:#bdbdbd;">Ціна: ${formatPrice(priceNum)} грн</div>
                </div>
                <div class="qty">
                  <button class="dec" data-id="${id}">−</button>
                  <span class="count" style="min-width:22px; text-align:center;">${qty}</span>
                  <button class="inc" data-id="${id}">+</button>
                </div>
                <div style="margin-left:8px; min-width:70px; text-align:right;">
                  <div style="font-weight:bold;">${formatPrice(itemSum)} грн</div>
                  <button class="remove" data-id="${id}" style="margin-top:6px; font-size:12px;">Видалити</button>
                </div>
            `;
            cartItemsWrap.appendChild(item);
        }
    }

    totalSumEl.textContent = formatPrice(sum);
    renderCartSmall();

    // прив'язати події інк/дек/видалити
    cartItemsWrap.querySelectorAll('.inc').forEach(b => {
        b.addEventListener('click', () => {
            const id = b.dataset.id;
            addToCart(id, 1);
            renderCart();
        });
    });
    cartItemsWrap.querySelectorAll('.dec').forEach(b => {
        b.addEventListener('click', () => {
            const id = b.dataset.id;
            if(!cart[id]) return;
            cart[id]--;
            if(cart[id] <= 0) delete cart[id];
            saveCart();
            renderCart();
        });
    });
    cartItemsWrap.querySelectorAll('.remove').forEach(b => {
        b.addEventListener('click', () => {
            const id = b.dataset.id;
            delete cart[id];
            saveCart();
            renderCart();
        });
    });
}

// Очистити корзину
clearCartBtn.addEventListener('click', () => {
    if(confirm('Очистити корзину?')) {
        cart = {};
        saveCart();
        renderCart();
    }
});

// Оформлення (поки що просто демонстрація)
checkoutBtn.addEventListener('click', () => {
    if(Object.keys(cart).length === 0) {
        alert('Корзина порожня');
        return;
    }
    // тут можна додати форму замовлення або перенаправлення
    alert('Дякуємо! Ваше замовлення прийнято (демо).');
    cart = {};
    saveCart();
    renderCart();
});

// початковий рендер
renderCartSmall();





// function getCardHTML(product) {
//     return `
//         <div class="my-card" style="">
//             <img src="img/${product.image}">
//             <h5 class="text-my-card">${product.title}</h5>
//             <p class="description-card">
//             ${product.description}
//            </p>
//             <p class="price-card">
//             <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-currency-hryvnia"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 7a2.64 2.64 0 0 1 2.562 -2h3.376a2.64 2.64 0 0 1 2.562 2a2.57 2.57 0 0 1 -1.344 2.922l-5.876 2.938a3.338 3.338 0 0 0 -1.78 3.64a3.11 3.11 0 0 0 3.05 2.5h2.888a2.64 2.64 0 0 0 2.562 -2" /><path d="M6 10h12" /><path d="M6 14h12" /></svg>
//             ${product.price}
//            </p>
//             <button type="button" class="cart-btn" data-product='${JSON.stringify(product)}'>
//             <svg class="bell" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-shopping-cart-plus"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 19a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" /><path d="M12.5 17h-6.5v-14h-2" /><path d="M6 5l14 1l-.86 6.017m-2.64 .983h-10.5" /><path d="M16 19h6" /><path d="M19 16v6" /></svg>
//             Купити</button>
//         </div>
//     `;
// }




// // Відображаємо товари на сторінці
// getProducts().then(function (products) {
//     let productsList = document.querySelector('.products-list')
//     if (productsList) {
//         products.forEach(function (product) {
//             productsList.innerHTML += getCardHTML(product)
//         })
//     }

//     // Отримуємо всі кнопки "Купити" на сторінці
//     let buyButtons = document.querySelectorAll('.products-list .cart-btn');
//     // Навішуємо обробник подій на кожну кнопку "Купити"
//     if (buyButtons) {
//         buyButtons.forEach(function (button) {
//             button.addEventListener('click', addToCart);
//         });
//     }
// })
