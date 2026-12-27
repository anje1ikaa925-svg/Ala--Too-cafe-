"use strict";

/* ==================================
   АЛА-ТОО КАФЕ
   JavaScript жана Fake API
================================== */

// 1. КООПСУЗ LOCAL STORAGE

const STORAGE_KEY = "alaTooCafeCart";

function readCart() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const data = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(data)) return [];

        return data.filter(item =>
            Number.isInteger(item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 &&
            Number.isFinite(item.price) &&
            item.price >= 0
        );
    } catch (error) {
        console.error("Корзинаны окууда ката:", error);
        return [];
    }
}

let cart = readCart();

function saveCart() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        return true;
    } catch (error) {
        console.error("Корзинаны сактоодо ката:", error);
        showMessage("Корзинаны сактоо мүмкүн болгон жок.", "danger");
        return false;
    }
}

// 2. ТАМАКТАРДЫН FAKE API МААЛЫМАТТАРЫ

const foods = [
    {
        id: 1,
        name: "Бешбармак",
        description: "Кыргыз элинин сыймыктуу улуттук тамагы.",
        price: 450,
        category: "Улуттук тамак",
        image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=600"
    },
    {
        id: 2,
        name: "Манты",
        description: "Даамдуу эттүү манты.",
        price: 280,
        category: "Улуттук тамак",
        image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600"
    },
    {
        id: 3,
        name: "Лагман",
        description: "Колго жасалган кесме жана эт.",
        price: 320,
        category: "Ысык тамак",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600"
    },
    {
        id: 4,
        name: "Палоо",
        description: "Эт, күрүч жана сабиз менен даярдалат.",
        price: 300,
        category: "Ысык тамак",
        image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600"
    },
    {
        id: 5,
        name: "Куурдак",
        description: "Салттуу кыргыз эт тамагы.",
        price: 420,
        category: "Улуттук тамак",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600"
    },
    {
        id: 6,
        name: "Самсы",
        description: "Духовкада бышырылган даамдуу самсы.",
        price: 100,
        category: "Камыр тамак",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600"
    },
    {
        id: 7,
        name: "Чучвара",
        description: "Даамдуу эттүү майда камыр тамак.",
        price: 270,
        category: "Ысык тамак",
        image: "https://images.unsplash.com/photo-1563379091339-03246963d51a?w=600"
    },
    {
        id: 8,
        name: "Боорсок",
        description: "Кыргыздын салттуу камыр тамагы.",
        price: 120,
        category: "Камыр тамак",
        image: "https://images.unsplash.com/photo-1608198093002-ad4e005484f4?w=600"
    }
];

// Fake API: маалымат серверден келгендей асинхрондук жүктөлөт.
async function getFoods() {
    await new Promise(resolve => setTimeout(resolve, 500));
    return foods;
}

// 3. МЕНЮНУ БАРАКЧАГА ЧЫГАРУУ

const menuGrid = document.getElementById("menuGrid");
const menuSearch = document.getElementById("menuSearch");
const menuError = document.getElementById("menuError");

let loadedFoods = [];

function renderMenu(items) {
    if (!menuGrid) return;

    if (items.length === 0) {
        menuGrid.innerHTML = `
            <div class="col-12 text-center">
                <p>Издегениңиз боюнча тамак табылган жок.</p>
            </div>
        `;
        return;
    }

    menuGrid.innerHTML = items.map(food => `
        <div class="col-sm-6 col-lg-3">
            <article class="food-card">
                <img
                    src="${food.image}"
                    alt="${food.name}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='https://placehold.co/600x400/f5ead8/352017?text=Ala-Too+Cafe';"
                >

                <div class="card-body">
                    <small class="text-muted">
                        ${food.category}
                    </small>

                    <h5>${food.name}</h5>

                    <p>${food.description}</p>

                    <div class="food-price">
                        ${food.price} сом
                    </div>

                    <button
                        class="btn btn-warning add-to-cart"
                        data-id="${food.id}"
                        type="button">
                        Корзинага кошуу
                    </button>
                </div>
            </article>
        </div>
    `).join("");
}

async function loadMenu() {
    try {
        loadedFoods = await getFoods();

        renderMenu(loadedFoods);

        if (menuError) {
            menuError.classList.add("d-none");
        }
    } catch (error) {
        console.error("Меню жүктөлгөн жок:", error);

        if (menuError) {
            menuError.classList.remove("d-none");
            menuError.textContent =
                "Менюну жүктөөдө ката кетти.";
        }
    }
}

// 4. МЕНЮДАН ИЗДӨӨ

if (menuSearch) {
    menuSearch.addEventListener("input", function () {
        const searchText = this.value
            .trim()
            .toLocaleLowerCase("ky");

        const filtered = loadedFoods.filter(food =>
            food.name.toLocaleLowerCase("ky").includes(searchText)
        );

        renderMenu(filtered);
    });
}

// 5. КОРЗИНАГА ТОВАР КОШУУ

function addToCart(id) {
    const food = loadedFoods.find(item => item.id === id);

    if (!food) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: food.id,
            name: food.name,
            price: food.price,
            quantity: 1
        });
    }

    if (saveCart()) {
        renderCart();
        showMessage(
            food.name + " корзинага кошулду!",
            "success"
        );
    }
}

// Менюдагы баскычтарды иштетүү
if (menuGrid) {
    menuGrid.addEventListener("click", function (event) {
        const button = event.target.closest(".add-to-cart");

        if (!button) return;

        addToCart(Number(button.dataset.id));
    });
}

// 6. КОРЗИНАНЫ ЧЫГАРУУ

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function renderCart() {
    if (!cartItems) return;

    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <tr>
                <td colspan="5">
                    Корзина азырынча бош.
                </td>
            </tr>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => {
            const subtotal = item.price * item.quantity;

            total += subtotal;
            count += item.quantity;

            return `
                <tr>
                    <td>${item.name}</td>

                    <td>${item.price} сом</td>

                    <td>
                        <button
                            class="btn btn-sm btn-outline-secondary cart-minus"
                            data-id="${item.id}"
                            type="button">−</button>

                        <span class="mx-2">
                            ${item.quantity}
                        </span>

                        <button
                            class="btn btn-sm btn-outline-secondary cart-plus"
                            data-id="${item.id}"
                            type="button">+</button>
                    </td>

                    <td>${subtotal} сом</td>

                    <td>
                        <button
                            class="btn btn-sm btn-danger cart-remove"
                            data-id="${item.id}"
                            type="button">
                            Өчүрүү
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
    }

    if (cartCount) cartCount.textContent = count;
    if (cartTotal) cartTotal.textContent = total;
}

// 7. КОРЗИНАНЫ БАШКАРУУ

if (cartItems) {
    cartItems.addEventListener("click", function (event) {
        const button = event.target.closest("button");

        if (!button) return;

        const id = Number(button.dataset.id);
        const item = cart.find(product => product.id === id);

        if (!item) return;

        if (button.classList.contains("cart-plus")) {
            item.quantity++;
        }

        if (button.classList.contains("cart-minus")) {
            item.quantity--;

            if (item.quantity <= 0) {
                cart = cart.filter(product => product.id !== id);
            }
        }

        if (button.classList.contains("cart-remove")) {
            cart = cart.filter(product => product.id !== id);
        }

        if (saveCart()) {
            renderCart();
        }
    });
}

// 8. КОРЗИНАНЫ ТАЗАЛОО

const clearCartButton = document.getElementById("clearCart");

if (clearCartButton) {
    clearCartButton.addEventListener("click", function () {
        cart = [];

        if (saveCart()) {
            renderCart();
            showMessage(
                "Корзина тазаланды!",
                "success"
            );
        }
    });
}

// 9. ЗАКАЗ БЕРҮҮ ФОРМАСЫ

const orderForm = document.getElementById("orderForm");
const orderMessage = document.getElementById("orderMessage");

if (orderForm) {
    orderForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!orderForm.reportValidity()) return;

        if (cart.length === 0) {
            showFormMessage(
                orderMessage,
                "Адегенде корзинага тамак кошуңуз.",
                "warning"
            );
            return;
        }

        const name = document.getElementById("orderName").value.trim();
        const phone = document.getElementById("orderPhone").value.trim();
        const address = document.getElementById("orderAddress").value.trim();

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const order = {
            name,
            phone,
            address,
            items: cart.map(item => ({ ...item })),
            total,
            date: new Date().toISOString()
        };

        try {
            const previousOrders = JSON.parse(
                localStorage.getItem("alaTooCafeOrders") || "[]"
            );

            if (!Array.isArray(previousOrders)) {
                throw new Error("Заказдар тизмеси туура эмес");
            }

            previousOrders.push(order);

            localStorage.setItem(
                "alaTooCafeOrders",
                JSON.stringify(previousOrders)
            );

            cart = [];
            saveCart();
            renderCart();

            orderForm.reset();

            showFormMessage(
                orderMessage,
                "Рахмат, " + name +
                "! Заказыңыз кабыл алынды. Жалпы сумма: " +
                total + " сом. Бул окуу долбоорундагы демо-заказ.",
                "success"
            );

        } catch (error) {
            console.error("Заказ сакталган жок:", error);

            showFormMessage(
                orderMessage,
                "Заказды сактоо мүмкүн болгон жок. Кайра аракет кылыңыз.",
                "danger"
            );
        }
    });
}

// 10. СТОЛ БРОНДОО

const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");

if (bookingForm) {
    const dateInput = document.getElementById("bookingDate");

    if (dateInput) {
        const today = new Date();
        const localDate = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        dateInput.min = localDate;
    }

    bookingForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!bookingForm.reportValidity()) return;

        const booking = {
            name: document.getElementById("bookingName").value.trim(),
            phone: document.getElementById("bookingPhone").value.trim(),
            date: document.getElementById("bookingDate").value,
            guests: Number(
                document.getElementById("bookingGuests").value
            )
        };

        try {
            const bookings = JSON.parse(
                localStorage.getItem("alaTooCafeBookings") || "[]"
            );

            if (!Array.isArray(bookings)) {
                throw new Error("Брондоо тизмеси туура эмес");
            }

            bookings.push(booking);

            localStorage.setItem(
                "alaTooCafeBookings",
                JSON.stringify(bookings)
            );

            bookingForm.reset();

            showFormMessage(
                bookingMessage,
                "Рахмат! Стол брондоо өтүнүчүңүз сакталды.",
                "success"
            );

        } catch (error) {
            console.error("Брондоо катасы:", error);

            showFormMessage(
                bookingMessage,
                "Маалыматты сактоо мүмкүн болгон жок.",
                "danger"
            );
        }
    });
}

// 11. БИЛДИРҮҮЛӨР

function showFormMessage(element, message, type) {
    if (!element) return;

    element.className = "alert alert-" + type + " mt-3";
    element.textContent = message;
}

function showMessage(message, type) {
    let alertBox = document.getElementById("siteNotification");

    if (!alertBox) {
        alertBox = document.createElement("div");
        alertBox.id = "siteNotification";
        alertBox.className = "alert position-fixed top-0 end-0 m-3";
        alertBox.style.zIndex = "2000";
        alertBox.style.maxWidth = "90%";
        alertBox.setAttribute("role", "status");

        document.body.appendChild(alertBox);
    }

    alertBox.className =
        "alert alert-" + type +
        " position-fixed top-0 end-0 m-3";

    alertBox.style.zIndex = "2000";
    alertBox.style.maxWidth = "90%";
    alertBox.textContent = message;

    setTimeout(() => {
        alertBox.remove();
    }, 3000);
}

// 12. САЙТТЫ ИШКЕ КИРГИЗҮҮ

document.addEventListener("DOMContentLoaded", function () {
    renderCart();
    loadMenu();
});
