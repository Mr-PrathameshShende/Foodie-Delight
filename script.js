// Food data
const foodData = [
    {
        id: 1,
        name: "Margherita Pizza",
        price: 250.00,
        category: "pizza",
        image: "img/food/p1.jpg",
        description: "Classic pizza with tomato sauce, mozzarella, and basil"
    },
    {
        id: 2,
        name: "Pepperoni Pizza",
        price: 275.00,
        category: "pizza",
        image: "img/category/pizza.jpg",
        description: "Pizza topped with pepperoni and mozzarella cheese"
    },
    {
        id: 3,
        name: "Cheeseburger",
        price: 250.00,
        category: "burger",
        image: "img/food/b1.jpg",
        description: "Juicy beef burger with cheese, lettuce, and tomato"
    },
    {
        id: 4,
        name: "Chicken Burger",
        price: 250.00,
        category: "burger",
        image: "img/category/burger.jpg",
        description: "Grilled chicken breast with special sauce"
    },
    {
        id: 5,
        name: "Club Sandwich",
        price: 250.00,
        category: "sandwich",
        image: "img/food/s1.jpg",
        description: "Triple-decker sandwich with turkey, bacon, and vegetables"
    },
    {
        id: 6,
        name: "Veggie Sandwich",
        price: 250.00,
        category: "sandwich",
        image: "img/category/sandwich.jpg",
        description: "Fresh vegetables with hummus and sprouts"
    }
];

// Cart array
let cart = [];

// DOM Elements
const cartLink = document.getElementById('cartLink');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.querySelector('.cart-count');
const featuredFoods = document.getElementById('featuredFoods');
const checkoutBtn = document.getElementById('checkoutBtn');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromLocalStorage();
    
    if(featuredFoods) {
        displayFeaturedFoods();
    }
    
    updateCartUI();
    
    // Event Listeners
    if (cartLink) {
        cartLink.addEventListener('click', function(e) {
            e.preventDefault();
            openCart();
        });
    }
    
    if(closeCart) {
        closeCart.addEventListener('click', closeCartModal);
    }
    
    if(checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }
    
    // Close cart modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === cartModal) {
            closeCartModal();
        }
    });

    // ==========================================
    // CHECKOUT MODAL EVENT LISTENERS
    // ==========================================
    const checkoutDetailsModal = document.getElementById('checkoutDetailsModal');
    const closeCheckoutDetails = document.getElementById('closeCheckoutDetails');
    const checkoutForm = document.getElementById('checkoutForm');

    // Close checkout modal via the "X" button
    if (closeCheckoutDetails) {
        closeCheckoutDetails.addEventListener('click', () => {
            checkoutDetailsModal.style.display = 'none';
        });
    }

    // Handle form submission
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault(); 
            
            // Safety check
            if (cart.length === 0) {
                alert("Your cart is empty! Please add items before placing an order.");
                checkoutDetailsModal.style.display = 'none';
                return;
            }

            // Gather customer details safely
            const customerDetails = {
                name: document.getElementById('customerName')?.value || 'N/A',
                mobile: document.getElementById('customerMobile')?.value || 'N/A',
                address: document.getElementById('customerAddress')?.value || 'N/A',
                paymentMethod: document.getElementById('paymentMethod')?.value || 'Pay on Delivery'
            };
            
            processFinalOrder(customerDetails);
        });
    }

    // Close checkout modal when clicking outside the box
    window.addEventListener('click', function(event) {
        if (event.target === checkoutDetailsModal) {
            checkoutDetailsModal.style.display = 'none';
        }
    });
});

// Display featured foods
function displayFeaturedFoods() {
    featuredFoods.innerHTML = '';
    
    // Get first 3 items as featured
    const featuredItems = foodData.slice(0, 3);
    
    featuredItems.forEach(food => {
        const foodCard = document.createElement('div');
        foodCard.className = 'food-card';
        foodCard.innerHTML = `
            <img src="${food.image}" alt="${food.name}">
            <div class="food-info">
                <h3>${food.name}</h3>
                <p>${food.description}</p>
                <span class="price">${food.price.toFixed(2)}</span>
                <button class="add-to-cart" data-id="${food.id}">Add to Cart</button>
            </div>
        `;
        featuredFoods.appendChild(foodCard);
    });
    
    // Add event listeners to add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            addToCart(foodId);
        });
    });
}

// Add item to cart
function addToCart(foodId) {
    const food = foodData.find(item => item.id === foodId);
    
    if (food) {
        // Check if item already in cart
        const existingItem = cart.find(item => item.id === foodId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: food.id,
                name: food.name,
                price: food.price,
                image: food.image,
                quantity: 1
            });
        }
        
        saveCartToLocalStorage();
        updateCartUI();
        
        // Show confirmation
        alert(`${food.name} added to cart!`);
    }
}

// Remove item from cart
function removeFromCart(foodId) {
    cart = cart.filter(item => item.id !== foodId);
    saveCartToLocalStorage();
    updateCartUI();
}

// Update item quantity
function updateQuantity(foodId, change) {
    const item = cart.find(item => item.id === foodId);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(foodId);
        } else {
            saveCartToLocalStorage();
            updateCartUI();
        }
    }
}

// Update cart UI
function updateCartUI() {
    // Update cart count
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    if(cartCount) cartCount.textContent = totalItems;
    
    // Update cart modal
    if (cart.length === 0) {
        if(cartItems) cartItems.innerHTML = '<p class="empty-cart-message">Your cart is empty</p>';
        if(cartTotal) cartTotal.textContent = '0.00';
        return;
    }
    
    if(cartItems) cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="item-info">
                <h4>${item.name}</h4>
                <p class="item-price">${item.price.toFixed(2)} each</p>
            </div>
            <div class="item-quantity">
                <button class="quantity-btn minus" data-id="${item.id}">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn plus" data-id="${item.id}">+</button>
            </div>
            <p class="item-total">${itemTotal.toFixed(2)}</p>
            <button class="remove-item" data-id="${item.id}">×</button>
        `;
        
        if(cartItems) cartItems.appendChild(cartItem);
    });
    
    if(cartTotal) cartTotal.textContent = total.toFixed(2);
    
    // Add event listeners to cart buttons
    document.querySelectorAll('.quantity-btn.minus').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            updateQuantity(foodId, -1);
        });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            updateQuantity(foodId, 1);
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            removeFromCart(foodId);
        });
    });
}

// Open cart modal
function openCart() {
    if(cartModal) cartModal.style.display = 'flex';
}

// Close cart modal
function closeCartModal() {
    if(cartModal) cartModal.style.display = 'none';
}

// ==========================================
// CHECKOUT LOGIC
// ==========================================

// 1. Checkout button click
function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    // Hide the cart modal and show the checkout details modal
    closeCartModal();
    const checkoutDetailsModal = document.getElementById('checkoutDetailsModal');
    
    if (checkoutDetailsModal) {
        checkoutDetailsModal.style.display = 'flex';
    } else {
        console.error("Checkout modal HTML is missing from this page!");
        alert("System error: Checkout form not found.");
    }
}

// 2. Process final order
function processFinalOrder(customerDetails) {
    // Calculate total safely directly from the cart array
    const calculatedTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Create a safe copy of items to ensure they aren't lost when we empty the cart
    const safeItems = cart.map(item => ({...item}));
    
    // Create the order object
    const order = {
        items: safeItems,
        total: calculatedTotal,
        timestamp: new Date().toISOString(),
        customer: customerDetails
    };
    
    // Save to localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Generate the bill preview BEFORE clearing the cart
    generateBillPreview(order);
    
    // Clear cart and reset UI
    cart = [];
    saveCartToLocalStorage();
    updateCartUI();
    
    const form = document.getElementById('checkoutForm');
    if (form) form.reset();
    
    document.getElementById('checkoutDetailsModal').style.display = 'none';
}

// 3. Generate Bill Preview
function generateBillPreview(order) {
    // Create bill content with customer details
    let billContent = `
=====================================
          FOODIE DELIGHT
      ORDER RECEIPT & BILL
=====================================

Date: ${new Date(order.timestamp).toLocaleString()}

CUSTOMER DETAILS:
Name:    ${order.customer.name}
Mobile:  ${order.customer.mobile}
Address: ${order.customer.address}
Payment: ${order.customer.paymentMethod}

ITEMS ORDERED:
-------------------------------------
`;
    
    if (!order.items || order.items.length === 0) {
        billContent += "Error: No items found in this order.\n";
    } else {
        order.items.forEach(item => {
            const itemTotal = (item.price * item.quantity).toFixed(2);
            billContent += `${item.name}\n  ${item.price.toFixed(2)} x ${item.quantity} = ${itemTotal}\n-------------------------------------\n`;
        });
    }
    
    billContent += `
TOTAL AMOUNT: ${order.total.toFixed(2)}

=====================================
    Thank you for your order!
  Visit us again at Foodie Delight
=====================================
`;
    
    // Show bill preview modal
    showBillPreview(billContent, order);
}

// 4. Show bill preview modal
function showBillPreview(billContent, order) {
    let billModal = document.getElementById('billModal');
    if (!billModal) {
        billModal = document.createElement('div');
        billModal.id = 'billModal';
        billModal.className = 'cart-modal';
        billModal.innerHTML = `
            <div class="cart-content" style="width: 90%; max-width: 700px;">
                <div class="cart-header">
                    <h2>Order Bill Preview</h2>
                    <span class="close-btn" id="closeBill">&times;</span>
                </div>
                <div class="cart-body" style="padding: 20px;">
                    <div id="billPreview" style="white-space: pre-wrap; font-family: monospace; background: #f8f9fa; padding: 20px; border-radius: 5px; margin-bottom: 20px; max-height: 400px; overflow-y: auto;">
                        </div>
                    <div class="cart-footer" style="display: flex; gap: 10px; justify-content: center;">
                        <button class="btn-primary" id="downloadTxt" style="background: #28a745;">Download as TXT</button>
                        <button class="btn-primary" id="downloadPdf" style="background: #dc3545;">Print / PDF</button>
                        <button class="btn-primary" id="closeBillBtn">Close</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(billModal);
        
        // Add event listeners
        document.getElementById('closeBill').addEventListener('click', () => {
            billModal.style.display = 'none';
        });
        
        document.getElementById('closeBillBtn').addEventListener('click', () => {
            billModal.style.display = 'none';
        });
        
        document.getElementById('downloadTxt').addEventListener('click', () => {
            downloadBillAsTxt(billContent, order);
        });
        
        document.getElementById('downloadPdf').addEventListener('click', () => {
            downloadBillAsPdf(billContent, order);
        });
    }
    
    // Update bill content
    document.getElementById('billPreview').textContent = billContent;
    
    // Show modal
    billModal.style.display = 'flex';
}

// ==========================================
// UTILITY & PAGE SPECIFIC FUNCTIONS
// ==========================================

// Download bill as TXT
function downloadBillAsTxt(billContent, order) {
    const blob = new Blob([billContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foodie-delight-bill-${new Date(order.timestamp).getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Download bill as PDF (Print)
function downloadBillAsPdf(billContent, order) {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>Foodie Delight Bill</title>
            <style>
                body { font-family: monospace; margin: 20px; }
                pre { white-space: pre-wrap; }
            </style>
        </head>
        <body>
            <pre>${billContent}</pre>
            <script>
                window.onload = function() {
                    window.print();
                }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// Save cart to localStorage
function saveCartToLocalStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCartFromLocalStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Menu page functions
function displayMenuFoods(category = 'all') {
    const menuFoods = document.getElementById('menuFoods');
    if (!menuFoods) return;
    
    menuFoods.innerHTML = '';
    
    const filteredFoods = category === 'all' 
        ? foodData 
        : foodData.filter(food => food.category === category);
    
    filteredFoods.forEach(food => {
        const foodCard = document.createElement('div');
        foodCard.className = 'food-card';
        foodCard.innerHTML = `
            <img src="${food.image}" alt="${food.name}">
            <div class="food-info">
                <h3>${food.name}</h3>
                <p>${food.description}</p>
                <span class="price">${food.price.toFixed(2)}</span>
                <button class="add-to-cart" data-id="${food.id}">Add to Cart</button>
            </div>
        `;
        menuFoods.appendChild(foodCard);
    });
    
    // Add event listeners to add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const foodId = parseInt(this.getAttribute('data-id'));
            addToCart(foodId);
        });
    });
}

// Filter functionality for menu page
function setupFilterButtons() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get category and display foods
            const category = this.getAttribute('data-category');
            displayMenuFoods(category);
        });
    });
}

// Initialize specific pages
// Initialize specific pages
if (document.querySelector('.menu-page')) {
    document.addEventListener('DOMContentLoaded', function() {
        // Check URL for a specific category parameter (e.g., ?category=pizza)
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        
        if (categoryParam) {
            // Load specific category
            displayMenuFoods(categoryParam);
            
            // Update the active state of the filter buttons
            const filterButtons = document.querySelectorAll('.filter-btn');
            filterButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-category') === categoryParam) {
                    btn.classList.add('active');
                }
            });
        } else {
            // Load all items by default
            displayMenuFoods();
        }
        
        setupFilterButtons();
    });
}

if (document.querySelector('.contact-page')) {
    document.addEventListener('DOMContentLoaded', function() {
        // Form submission
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const name = document.getElementById('name').value;
                const email = document.getElementById('email').value;
                const message = document.getElementById('message').value;
                
                const contactMessage = {
                    name: name,
                    email: email,
                    message: message,
                    timestamp: new Date().toISOString()
                };
                
                const messages = JSON.parse(localStorage.getItem('contactMessages')) || [];
                messages.push(contactMessage);
                localStorage.setItem('contactMessages', JSON.stringify(messages));
                
                contactForm.reset();
                alert('Thank you for your message! We will get back to you soon.');
            });
        }
    });
}