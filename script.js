
// запуск після завантаження DOM
document.addEventListener('DOMContentLoaded', async function () {
    try {
        //запит до файлу json
        const response = await fetch('./store.db.json')
        //отримуємо дані у форматі json з файлу
        const data = await response.json()

        //знаходимо елемент з id services-list
        const servicesList = document.querySelector('#services-list')

        // створюємо об'єкт goods для сумісності з корзиною
        const goods = {}

        data.devices.forEach(device => {
            // додаємо у goods об'єкт
            goods[device.id] = {
                title: device.name,
                price: device.price,
                image: device.imageUrl,
            }

            // створюємо картки товарів
            const card = document.createElement('div')
            card.className = 'service'
            card.dataset.deviceId = device.id
            card.dataset.price = device.price
            card.dataset.name = device.name
            card.dataset.imageUrl = device.imageUrl

            const title = document.createElement('h3')
            title.textContent = device.name
            card.appendChild(title)

            const img = document.createElement('img')
            img.src = device.imageUrl
            img.alt = device.name
            img.className = 'services-img'
            card.appendChild(img)

            const p = document.createElement('p')
            p.className = 'price'
            p.textContent = `${device.price} грн`
            card.appendChild(p)

            const button = document.createElement('button')
            button.className = 'button-1'
            button.textContent = 'Купити'
            card.appendChild(button)

            servicesList.appendChild(card)
        })

        // Ініціалізуємо корзину з доступними товарами
        initializeCart(goods)
    } catch (error) {
        console.error('Error loading data:', error)
    }
})

function initializeCart(goods) {
    // cart з localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || {} // {id: qty}

    // DOM елементи
    const cartToggle = document.querySelector('.cart-toggle')
    const cartDropdown = document.querySelector('.cart-dropdown')
    const cartItemsWrap = document.querySelector('.cart-items')
    const cartCountEl = document.querySelector('.cart-count')
    const totalSumEl = document.querySelector('.total-sum')
    const clearCartBtn = document.querySelector('.clear-cart')
    const checkoutBtn = document.querySelector('.checkout')

    // допоміжні функції
    function parsePrice(priceStr) {
        // повертає число (грн) з рядка типу "45,999"
        return parseInt(String(priceStr).replace(/\D/g, ''), 10) || 0
    }
    function formatPrice(num) {
        // просте форматування з пропуском тисяч
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    }

    // зберегти cart
    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart))
    }

    // рендер маленького віджета — кількість
    function renderCartSmall() {
        const totalCount = Object.values(cart).reduce((s, q) => s + q, 0)
        if (cartCountEl) cartCountEl.textContent = totalCount
    }

    // додати у корзину
    function addToCart(id, qty = 1) {
        if (!goods[id]) return
        cart[id] = (cart[id] || 0) + qty
        saveCart()
        renderCartSmall()
        // показати користувачу підсказку (легкий ефект)
        if (cartDropdown) cartDropdown.classList.remove('hidden')
        renderCart()
    }

    // рендер повної корзини у випадашці
    function renderCart() {
        if (!cartItemsWrap) return

        cartItemsWrap.innerHTML = ''
        let sum = 0
        if (Object.keys(cart).length === 0) {
            cartItemsWrap.innerHTML =
                '<p style="color:#bdbdbd; padding:6px 0;">Корзина порожня</p>'
        } else {
            for (const id in cart) {
                const qty = cart[id]
                const g = goods[id]
                if (!g) continue
                const priceNum = parsePrice(g.price)
                const itemSum = priceNum * qty
                sum += itemSum

                const item = document.createElement('div')
                item.className = 'cart-item'
                item.innerHTML = `
                    <img src="${g.image}" alt="${g.title}">
                    <div style="flex:1">
                      <div class="title">${g.title}</div>
                      <div style="font-size:13px; color:#bdbdbd;">Ціна: ${formatPrice(
                    priceNum
                )} грн</div>
                    </div>
                    <div class="qty">
                      <button class="dec" data-id="${id}">−</button>
                      <span class="count" style="min-width:22px; text-align:center;">${qty}</span>
                      <button class="inc" data-id="${id}">+</button>
                    </div>
                    <div style="margin-left:8px; min-width:70px; text-align:right;">
                      <div style="font-weight:bold;">${formatPrice(
                    itemSum
                )} грн</div>
                      <button class="remove" data-id="${id}" style="margin-top:6px; font-size:12px;">Видалити</button>
                    </div>
                `
                cartItemsWrap.appendChild(item)
            }
        }

        if (totalSumEl) totalSumEl.textContent = formatPrice(sum)
        renderCartSmall()

        // прив'язати події інк/дек/видалити
        cartItemsWrap.querySelectorAll('.inc').forEach(b => {
            b.addEventListener('click', () => {
                const id = b.dataset.id
                addToCart(id, 1)
            })
        })
        cartItemsWrap.querySelectorAll('.dec').forEach(b => {
            b.addEventListener('click', () => {
                const id = b.dataset.id
                if (!cart[id]) return
                cart[id]--
                if (cart[id] <= 0) delete cart[id]
                saveCart()
                renderCart()
            })
        })
        cartItemsWrap.querySelectorAll('.remove').forEach(b => {
            b.addEventListener('click', () => {
                const id = b.dataset.id
                delete cart[id]
                saveCart()
                renderCart()
            })
        })
    }

    // показ/приховування корзини
    if (cartToggle) {
        cartToggle.addEventListener('click', () => {
            cartDropdown.classList.toggle('hidden')
            renderCart()
        })
    }

    // Очистити корзину
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (confirm('Очистити корзину?')) {
                cart = {}
                saveCart()
                renderCart()
            }
        })
    }

    // Оформлення (поки що просто демонстрація)
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (Object.keys(cart).length === 0) {
                alert('Корзина порожня')
                return
            }
            // тут можна додати форму замовлення або перенаправлення
            alert('Дякуємо! Ваше замовлення прийнято (демо).')
            cart = {}
            saveCart()
            renderCart()
        })
    }

    // Обробники кнопок "Купити"
    document.querySelectorAll('.service').forEach(service => {
        const btn = service.querySelector('.button-1')
        const id = service.dataset.deviceId

        btn?.addEventListener('click', () => {
            addToCart(id, 1)
        })
    })

    // початковий рендер
    renderCartSmall()
}


