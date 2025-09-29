// Dead Concrete Store JavaScript

// ========================================
// CONFIGURATION - UPDATE YOUR KEYS HERE
// ========================================
        const CONFIG = {
            PAYSTACK_PUBLIC_KEY: 'pk_test_12142e51c5075835d527c6251f9d7e86dd6bcfdd', // Your Paystack public key
            CURRENCY: 'GHS', // Change to USD if not in Ghana
            COUNTRY: 'Ghana', // Change if not in Ghana
            EMAILJS_SERVICE_ID: 'service_dgdfxxq', // ✅ EmailJS Service ID
            EMAILJS_TEMPLATE_ID: 'template_yin8trn', // ✅ EmailJS Template ID
            EMAILJS_PUBLIC_KEY: '4xFLLYQV7bmpv2xZ_', // ✅ EmailJS Public Key
            CEO_EMAIL: 'Order.deadconcrete12@gmail.com' // CEO's email for notifications
        };

class DeadConcreteStore {
    constructor() {
        this.products = [];
        this.cart = [];
        this.currentUser = null;
        this.isGhanaUser = false;
        this.reviews = [];
        this.currentRating = 0;
        this.paystackPublicKey = CONFIG.PAYSTACK_PUBLIC_KEY;
        this.currentLanguage = 'en';
        this.notifications = [];
        this.currentProduct = null;
        this.orders = [];
        this.currentOrderFilter = 'all';
        this.translations = {
            en: {
                'nav.home': 'Home',
                'nav.products': 'Products',
                'nav.reviews': 'Reviews',
                'nav.about': 'About',
                'nav.contact': 'Contact',
                'notifications.title': 'Notifications',
                'notifications.settings': 'Notification Settings',
                'notifications.newArrivals': 'New Arrivals',
                'notifications.salesAlerts': 'Sales Alerts',
                'notifications.orderUpdates': 'Order Updates',
                'social.share': 'Share This Product',
                'social.copyLink': 'Copy Link',
                'social.copy': 'Copy',
                'nav.orders': 'My Orders',
                'orders.title': 'My Orders',
                'orders.all': 'All Orders',
                'orders.pending': 'Pending',
                'orders.processing': 'Processing',
                'orders.shipped': 'Shipped',
                'orders.delivered': 'Delivered',
                'orders.cancelled': 'Cancelled',
                'orders.noOrders': 'No orders found',
                'orders.noOrdersDesc': 'You haven\'t placed any orders yet. Start shopping to see your orders here.',
                'orders.startShopping': 'Start Shopping',
                'orderDetails.title': 'Order Details'
            },
            fr: {
                'nav.home': 'Accueil',
                'nav.products': 'Produits',
                'nav.reviews': 'Avis',
                'nav.about': 'À propos',
                'nav.contact': 'Contact',
                'notifications.title': 'Notifications',
                'notifications.settings': 'Paramètres de notification',
                'notifications.newArrivals': 'Nouveautés',
                'notifications.salesAlerts': 'Alertes de vente',
                'notifications.orderUpdates': 'Mises à jour de commande',
                'social.share': 'Partager ce produit',
                'social.copyLink': 'Copier le lien',
                'social.copy': 'Copier'
            },
            tw: {
                'nav.home': 'Fie',
                'nav.products': 'Nnwuma',
                'nav.reviews': 'Nsɛm',
                'nav.about': 'Ho asɛm',
                'nav.contact': 'Nkɔmmɔ',
                'notifications.title': 'Nkɔmmɔ',
                'notifications.settings': 'Nkɔmmɔ ho nsɛm',
                'notifications.newArrivals': 'Nnwuma foforo',
                'notifications.salesAlerts': 'Tɔn ho nkɔmmɔ',
                'notifications.orderUpdates': 'Tɔn ho nsɛm',
                'social.share': 'Fa nnwuma yi ka',
                'social.copyLink': 'Fa link yi nkɔ',
                'social.copy': 'Nkɔ'
            }
        };
        this.init();
    }

    init() {
        this.loadProducts();
        this.loadReviews();
        this.loadNotifications();
        this.loadOrders();
        this.loadLanguage();
        this.loadNotificationSettings();
        this.setupEventListeners();
        this.setupShowroomEventListeners();
        this.loadCart();
        this.checkAuthStatus();
        this.initCarousel();
        this.requestNotificationPermission();
        this.addDemoNotifications();
        this.updateOrdersUI();
        this.preventHorizontalScroll();
        this.initEmailJS();
    }

    // Prevent horizontal scrolling on mobile - CRITICAL for mobile users
    preventHorizontalScroll() {
        // Set viewport width
        const setViewportWidth = () => {
            document.documentElement.style.setProperty('--vw', `${window.innerWidth}px`);
        };
        
        // Initial set
        setViewportWidth();
        
        // Update on resize
        window.addEventListener('resize', setViewportWidth);
        
        // Aggressive horizontal scroll prevention
        const preventHorizontalScroll = (e) => {
            // Prevent any horizontal scrolling
            if (e.deltaX !== 0) {
                e.preventDefault();
            }
        };
        
        // Prevent horizontal scroll on touch devices
        let startX = 0;
        let startY = 0;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });
        
        document.addEventListener('touchmove', (e) => {
            const currentX = e.touches[0].clientX;
            const currentY = e.touches[0].clientY;
            const diffX = Math.abs(startX - currentX);
            const diffY = Math.abs(startY - currentY);
            
            // If horizontal movement is greater than vertical, prevent it
            if (diffX > diffY) {
                e.preventDefault();
            }
        }, { passive: false });
        
        // Ensure no element exceeds viewport width - more aggressive
        const checkOverflow = () => {
            const elements = document.querySelectorAll('*');
            elements.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.width > window.innerWidth) {
                    el.style.maxWidth = '100vw';
                    el.style.overflowX = 'hidden';
                    el.style.width = '100%';
                }
            });
        };
        
        // Check on load and resize
        checkOverflow();
        window.addEventListener('resize', checkOverflow);
        
        // Additional mobile-specific fixes
        if (window.innerWidth <= 768) {
            // Force all elements to fit within viewport
            document.body.style.overflowX = 'hidden';
            document.documentElement.style.overflowX = 'hidden';
            
            // Prevent zoom on double tap
            let lastTouchEnd = 0;
            document.addEventListener('touchend', (e) => {
                const now = (new Date()).getTime();
                if (now - lastTouchEnd <= 300) {
                    e.preventDefault();
                }
                lastTouchEnd = now;
            }, false);
        }
    }

    // Initialize EmailJS
    initEmailJS() {
        // Initialize EmailJS with your public key
        if (typeof emailjs !== 'undefined' && CONFIG.EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
            emailjs.init(CONFIG.EMAILJS_PUBLIC_KEY);
            console.log('✅ EmailJS initialized successfully');
            console.log('📧 Service ID:', CONFIG.EMAILJS_SERVICE_ID);
            console.log('📧 Template ID:', CONFIG.EMAILJS_TEMPLATE_ID);
            console.log('📧 Public Key:', CONFIG.EMAILJS_PUBLIC_KEY);
        } else {
            console.log('❌ EmailJS not configured - skipping initialization');
            console.log('📧 Make sure EmailJS script is loaded and keys are set');
        }
    }

    // Test email function - you can call this from browser console
    async testEmail() {
        console.log('🧪 Testing email system...');
        
        if (CONFIG.EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
            console.log('❌ EmailJS not configured');
            return;
        }

        try {
            const testParams = {
                to_email: CONFIG.CEO_EMAIL,
                to_name: 'CEO',
                order_id: 'TEST123',
                customer_name: 'Test Customer',
                customer_email: 'test@example.com',
                customer_phone: '123456789',
                order_total: 'GHS 100',
                payment_method: 'Test Payment',
                order_date: new Date().toLocaleDateString(),
                order_time: new Date().toLocaleTimeString(),
                items_list: '• Test Product - Qty: 1 - GHS 100',
                delivery_address: 'Location:\nStreet: 123 Test Street\nArea: Test Area\nLandmark: Near Test Mall\nCity: Accra\nRegion: Greater Accra',
                tracking_number: 'TEST123456'
            };

            const response = await emailjs.send(
                CONFIG.EMAILJS_SERVICE_ID,
                CONFIG.EMAILJS_TEMPLATE_ID,
                testParams
            );

            console.log('✅ Test email sent successfully:', response);
            return true;

        } catch (error) {
            console.error('❌ Test email failed:', error);
            return false;
        }
    }

    // Send email notification to CEO when order is placed
    async sendOrderNotificationEmail(order) {
        // Skip if EmailJS is not configured
        if (CONFIG.EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY' || 
            CONFIG.EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID' || 
            CONFIG.EMAILJS_TEMPLATE_ID === 'YOUR_TEMPLATE_ID') {
            console.log('EmailJS not configured - skipping email notification');
            return false;
        }

        try {
            // Format delivery address for CEO email with clear location details
            const deliveryAddressParts = [];
            if (order.customerInfo.streetAddress) deliveryAddressParts.push(`Street: ${order.customerInfo.streetAddress}`);
            if (order.customerInfo.area) deliveryAddressParts.push(`Area: ${order.customerInfo.area}`);
            if (order.customerInfo.landmark) deliveryAddressParts.push(`Landmark: ${order.customerInfo.landmark}`);
            if (order.customerInfo.city) deliveryAddressParts.push(`City: ${order.customerInfo.city}`);
            if (order.customerInfo.region) deliveryAddressParts.push(`Region: ${order.customerInfo.region}`);
            
            const formattedDeliveryAddress = deliveryAddressParts.length > 0 
                ? `Location:\n${deliveryAddressParts.join('\n')}`
                : 'Location: Not provided';

            // Prepare email template parameters - Simple order notification format
            const templateParams = {
                to_email: CONFIG.CEO_EMAIL,
                to_name: 'Dead Concrete Team',
                subject: `New Order #DC-${order.id.toString().slice(-6)} - ${order.customerInfo.name}`,
                order_id: `#DC-${order.id.toString().slice(-6)}`,
                customer_name: order.customerInfo.name,
                customer_email: order.customerInfo.email,
                customer_phone: order.customerInfo.phone,
                order_total: `${order.currency} ${order.total.toFixed(2)}`,
                payment_method: order.paymentMethod,
                order_date: new Date(order.date).toLocaleDateString(),
                order_time: new Date(order.date).toLocaleTimeString(),
                items_list: order.items.map(item => 
                    `• ${item.name} (${item.variant}) - Qty: ${item.quantity} - ${item.currency} ${item.price}`
                ).join('\n'),
                delivery_address: formattedDeliveryAddress,
                customer_address: order.customerInfo.address || 'Not provided',
                customer_street: order.customerInfo.streetAddress || 'Not provided',
                customer_area: order.customerInfo.area || 'Not provided',
                customer_landmark: order.customerInfo.landmark || 'Not provided',
                customer_city: order.customerInfo.city || 'Not provided',
                customer_region: order.customerInfo.region || 'Not provided',
                delivery_instructions: order.customerInfo.deliveryInstructions || 'None',
                delivery_date: order.customerInfo.deliveryDate || 'Not specified',
                delivery_time: order.customerInfo.deliveryTime || 'Any time',
                message: `New order received from ${order.customerInfo.name}. Please process and arrange delivery.`
            };

            // Send email using EmailJS
            const response = await emailjs.send(
                CONFIG.EMAILJS_SERVICE_ID,
                CONFIG.EMAILJS_TEMPLATE_ID,
                templateParams
            );

            console.log('Order notification email sent successfully:', response);
            return true;

        } catch (error) {
            console.error('Failed to send order notification email:', error);
            return false;
        }
    }

    // Send customer confirmation email
    async sendCustomerConfirmationEmail(order) {
        // Skip if EmailJS is not configured
        if (CONFIG.EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY' || 
            CONFIG.EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID' || 
            CONFIG.EMAILJS_TEMPLATE_ID === 'YOUR_TEMPLATE_ID') {
            console.log('EmailJS not configured - skipping customer email');
            return false;
        }

        try {
            // Prepare customer confirmation email parameters
            const templateParams = {
                to_email: order.customerInfo.email,
                to_name: order.customerInfo.name,
                order_id: order.id,
                order_total: `${order.currency} ${order.total.toFixed(2)}`,
                payment_method: order.paymentMethod,
                order_date: new Date(order.date).toLocaleDateString(),
                items_list: order.items.map(item => 
                    `• ${item.name} (${item.variant}) - Qty: ${item.quantity} - ${item.currency} ${item.price}`
                ).join('\n'),
                tracking_number: order.trackingNumber,
                company_name: 'Dead Concrete',
                company_email: CONFIG.CEO_EMAIL,
                company_phone: '+233 257 440 091'
            };

            // Send customer confirmation email
            const response = await emailjs.send(
                CONFIG.EMAILJS_SERVICE_ID,
                'customer_confirmation_template', // Different template for customer
                templateParams
            );

            console.log('Customer confirmation email sent successfully:', response);
            return true;

        } catch (error) {
            console.error('Failed to send customer confirmation email:', error);
            return false;
        }
    }

    // Phone number detection for Ghana vs Foreign
    detectPhoneNumberCountry(phoneNumber) {
        // Remove all non-digit characters
        const cleanNumber = phoneNumber.replace(/\D/g, '');
        
        // Ghana phone number patterns
        const ghanaPatterns = [
            /^233[0-9]{9}$/, // +233 format
            /^0[0-9]{9}$/,   // Local format starting with 0
            /^[0-9]{10}$/    // 10 digits without country code
        ];
        
        // Check if it matches Ghana patterns
        const isGhana = ghanaPatterns.some(pattern => pattern.test(cleanNumber));
        
        return {
            isGhana: isGhana,
            cleanNumber: cleanNumber,
            formattedNumber: this.formatPhoneNumber(cleanNumber, isGhana)
        };
    }

    formatPhoneNumber(number, isGhana) {
        if (isGhana) {
            if (number.startsWith('233')) {
                return `+${number}`;
            } else if (number.startsWith('0')) {
                return `+233${number.substring(1)}`;
            } else if (number.length === 10) {
                return `+233${number}`;
            }
        }
        return `+${number}`;
    }

    // Product data
    loadProducts() {
        this.products = [
            {
                id: 1,
                name: "Classic T-Shirt",
                category: "tops",
                description: "Premium cotton t-shirt with our signature logo",
                price: { ghana: 200, foreign: 50 },
                sizes: ["S", "M", "L", "XL"],
                colors: ["Black", "White", "Gray"],
                stock: 50,
                image: "1.jpg"
            },
            {
                id: 2,
                name: "Hoodie",
                category: "tops",
                description: "Heavyweight hoodie with Dead Concrete branding",
                price: { ghana: 200, foreign: 65 },
                sizes: ["S", "M", "L", "XL"],
                colors: ["Black", "Charcoal"],
                stock: 30,
                image: "2.jpg"
            },
            {
                id: 3,
                name: "Classic Baseball Cap",
                category: "caps",
                description: "Premium adjustable baseball cap with embroidered Dead Concrete logo",
                price: { ghana: 80, foreign: 55 },
                sizes: ["One Size"],
                colors: ["Black", "White", "Red"],
                stock: 75,
                image: "cap1.jpeg"
            },
            {
                id: 4,
                name: "Tank Top",
                category: "tops",
                description: "Lightweight tank top perfect for summer",
                price: { ghana: 200, foreign: 45 },
                sizes: ["S", "M", "L", "XL"],
                colors: ["Black", "White"],
                stock: 40,
                image: "4.jpg"
            },
            {
                id: 5,
                name: "Urban Snapback Cap",
                category: "caps",
                description: "Classic snapback cap with flat brim and Dead Concrete branding",
                price: { ghana: 80, foreign: 60 },
                sizes: ["One Size"],
                colors: ["Black", "White", "Navy"],
                stock: 60,
                image: "cap2.jpeg"
            },
            {
                id: 6,
                name: "Long Sleeve T-Shirt",
                category: "tops",
                description: "Long sleeve tee with side logo placement",
                price: { ghana: 200, foreign: 52 },
                sizes: ["S", "M", "L", "XL"],
                colors: ["Black", "Gray"],
                stock: 35,
                image: "6.jpg"
            },
            {
                id: 7,
                name: "Premium Street Cap",
                category: "caps",
                description: "High-quality street cap with bold Dead Concrete design",
                price: { ghana: 80, foreign: 65 },
                sizes: ["One Size"],
                colors: ["Black", "White", "Gray"],
                stock: 45,
                image: "cap3.jpeg"
            }
        ];
    }

    // Event Listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.scrollToSection(targetId);
            });
        });

        // Auth Modal
        const authBtn = document.getElementById('authBtn');
        const authModal = document.getElementById('authModal');
        const closeAuth = document.getElementById('closeAuth');

        if (authBtn) {
            authBtn.addEventListener('click', () => {
                console.log('Auth button clicked!');
                authModal.style.display = 'block';
            });
        } else {
            console.error('Auth button not found!');
        }

        closeAuth.addEventListener('click', () => {
            authModal.style.display = 'none';
        });

        // Auth Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchAuthTab(btn.dataset.tab);
            });
        });

        // Auth Forms
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin(e.target);
        });

        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister(e.target);
        });

        // Phone number input for country detection
        const phoneInput = document.getElementById('phoneInput');
        phoneInput.addEventListener('input', (e) => {
            this.handlePhoneInput(e.target.value);
        });

        // Cart Modal
        const cartBtn = document.getElementById('cartBtn');
        const cartModal = document.getElementById('cartModal');
        const closeCart = document.getElementById('closeCart');

        if (cartBtn) {
            cartBtn.addEventListener('click', () => {
                console.log('Cart button clicked!');
                cartModal.style.display = 'block';
                this.updateCartDisplay();
            });
        } else {
            console.error('Cart button not found!');
        }

        closeCart.addEventListener('click', () => {
            cartModal.style.display = 'none';
        });

        // Checkout Button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.proceedToCheckout();
            });
        }

        // Product Filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterProducts(btn.dataset.category);
                this.updateActiveFilter(btn);
            });
        });

        // Contact Form
        document.getElementById('contactForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleContactForm(e.target);
        });

        // Mobile Menu
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        const mobileMenuClose = document.getElementById('mobileMenuClose');
        
        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                mobileMenu.classList.add('active');
            });
        }
        
        if (mobileMenuClose && mobileMenu) {
            mobileMenuClose.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                mobileMenu.classList.remove('active');
            });
        }

        // Close mobile menu when clicking on links
        if (mobileMenu) {
            mobileMenu.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    mobileMenu.classList.remove('active');
                });
            });
        }
        
        // Close mobile menu when clicking outside or on overlay
        if (mobileMenu) {
            // Click on the menu itself (not on links) to close
            mobileMenu.addEventListener('click', (e) => {
                if (e.target === mobileMenu) {
                    mobileMenu.classList.remove('active');
                }
            });
            
            // Click anywhere outside the menu to close
            document.addEventListener('click', (e) => {
                if (mobileMenu.classList.contains('active') && 
                    !mobileMenu.contains(e.target) && 
                    !mobileMenuBtn.contains(e.target)) {
                    mobileMenu.classList.remove('active');
                }
            });
        }

        // Mobile login button (in dropdown)
        const mobileAuthBtn = document.getElementById('mobileAuthBtn');
        if (mobileAuthBtn) {
            mobileAuthBtn.addEventListener('click', () => {
                this.showAuthModal();
                // Close mobile menu after opening auth modal
                mobileMenu.classList.remove('active');
                mobileDropdownMenu?.classList.remove('show');
            });
        }

        // Mobile notification buttons (both dropdown and menu)
        const mobileNotificationBtn = document.getElementById('mobileNotificationBtn');
        const mobileDropdownNotificationBtn = document.getElementById('mobileDropdownNotificationBtn');
        const mobileNotificationBadge = document.getElementById('mobileNotificationBadge');
        const mobileDropdownNotificationBadge = document.getElementById('mobileDropdownNotificationBadge');
        
        if (mobileNotificationBtn) {
            mobileNotificationBtn.addEventListener('click', () => {
                document.getElementById('notificationsModal').style.display = 'block';
                this.displayNotifications();
                mobileMenu.classList.remove('active');
            });
        }
        
        if (mobileDropdownNotificationBtn) {
            mobileDropdownNotificationBtn.addEventListener('click', () => {
                document.getElementById('notificationsModal').style.display = 'block';
                this.displayNotifications();
                mobileMenu.classList.remove('active');
                mobileDropdownMenu?.classList.remove('show');
            });
        }

        // Mobile cart buttons (both dropdown and menu)
        const mobileCartBtn = document.getElementById('mobileCartBtn');
        const mobileDropdownCartBtn = document.getElementById('mobileDropdownCartBtn');
        const mobileCartCount = document.getElementById('mobileCartCount');
        const mobileDropdownCartCount = document.getElementById('mobileDropdownCartCount');
        
        if (mobileCartBtn) {
            mobileCartBtn.addEventListener('click', () => {
                document.getElementById('cartModal').style.display = 'block';
                this.updateCartDisplay();
                mobileMenu.classList.remove('active');
            });
        }
        
        if (mobileDropdownCartBtn) {
            mobileDropdownCartBtn.addEventListener('click', () => {
                document.getElementById('cartModal').style.display = 'block';
                this.updateCartDisplay();
                mobileMenu.classList.remove('active');
                mobileDropdownMenu?.classList.remove('show');
            });
        }

        // Mobile language switcher
        const mobileLanguageSelect = document.getElementById('mobileLanguageSelect');
        if (mobileLanguageSelect) {
            mobileLanguageSelect.addEventListener('change', (e) => {
                this.switchLanguage(e.target.value);
            });
        }

        // Mobile orders link
        const mobileOrdersLink = document.getElementById('mobileOrdersLink');
        if (mobileOrdersLink) {
            mobileOrdersLink.addEventListener('click', () => {
                this.scrollToSection('orders');
                mobileMenu.classList.remove('active');
            });
        }

        // Mobile actions dropdown
        const mobileActionsBtn = document.getElementById('mobileActionsBtn');
        const mobileDropdownMenu = document.getElementById('mobileDropdownMenu');

        if (mobileActionsBtn && mobileDropdownMenu) {
            mobileActionsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                console.log('Mobile actions button clicked!');
                mobileDropdownMenu.classList.toggle('show');
            });
        } else {
            console.error('Mobile actions button or dropdown not found!');
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (mobileDropdownMenu && !mobileActionsBtn?.contains(e.target) && !mobileDropdownMenu.contains(e.target)) {
                mobileDropdownMenu.classList.remove('show');
            }
        });

        // Review form event listeners
        const reviewModal = document.getElementById('reviewModal');
        const closeReview = document.getElementById('closeReview');
        const reviewForm = document.getElementById('reviewForm');
        const starRating = document.getElementById('starRating');

        if (closeReview) {
            closeReview.addEventListener('click', () => {
                reviewModal.style.display = 'none';
            });
        }

        if (starRating) {
            starRating.addEventListener('click', (e) => {
                if (e.target.classList.contains('star')) {
                    this.currentRating = parseInt(e.target.dataset.rating);
                    this.updateStarDisplay();
                }
            });
        }

        if (reviewForm) {
            reviewForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitReview();
            });
        }

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Language switcher
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.addEventListener('change', (e) => {
                this.switchLanguage(e.target.value);
            });
        }

        // Notification button
        const notificationBtn = document.getElementById('notificationBtn');
        const notificationsModal = document.getElementById('notificationsModal');
        const closeNotifications = document.getElementById('closeNotifications');

        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                console.log('Notification button clicked!');
                notificationsModal.style.display = 'block';
                this.displayNotifications();
            });
        } else {
            console.error('Notification button not found!');
        }

        if (closeNotifications) {
            closeNotifications.addEventListener('click', () => {
                notificationsModal.style.display = 'none';
            });
        }

        // Social sharing modal
        const socialShareModal = document.getElementById('socialShareModal');
        const closeSocialShare = document.getElementById('closeSocialShare');

        if (closeSocialShare) {
            closeSocialShare.addEventListener('click', () => {
                socialShareModal.style.display = 'none';
            });
        }

        // Social sharing buttons
        document.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const platform = e.currentTarget.dataset.platform;
                if (this.currentProduct) {
                    this.shareProduct(this.currentProduct, platform);
                }
            });
        });

        // Copy URL button
        const copyUrlBtn = document.querySelector('.copy-url-btn');
        if (copyUrlBtn) {
            copyUrlBtn.addEventListener('click', () => {
                const shareUrl = document.getElementById('shareUrl');
                if (shareUrl) {
                    navigator.clipboard.writeText(shareUrl.value).then(() => {
                        this.showNotification('Link Copied!', 'Product link has been copied to clipboard.');
                    });
                }
            });
        }

        // Notification settings
        document.querySelectorAll('#notificationsModal input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.saveNotificationSettings();
            });
        });

        // Order management event listeners
        this.setupOrderEventListeners();
    }

    setupOrderEventListeners() {
        // Order filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentOrderFilter = e.target.dataset.status;
                this.updateOrdersUI();
            });
        });

        // Order details modal
        const orderDetailsModal = document.getElementById('orderDetailsModal');
        const closeOrderDetails = document.getElementById('closeOrderDetails');
        
        if (closeOrderDetails) {
            closeOrderDetails.addEventListener('click', () => {
                orderDetailsModal.style.display = 'none';
            });
        }

        // Show orders link when user is logged in
        this.updateAuthUI();
    }

    updateAuthUI() {
        const ordersLink = document.getElementById('ordersLink');
        
        if (ordersLink) {
            ordersLink.style.display = this.currentUser ? 'block' : 'none';
        }
        
        // Update orders UI when auth status changes
        this.updateOrdersUI();
    }

    // Phone number handling
    handlePhoneInput(phoneNumber) {
        const phoneInfo = this.detectPhoneNumberCountry(phoneNumber);
        this.isGhanaUser = phoneInfo.isGhana;
        
        // Update UI to show detected country
        const phoneInput = document.getElementById('phoneInput');
        if (phoneNumber.length > 5) {
            phoneInput.style.borderColor = phoneInfo.isGhana ? '#4CAF50' : '#FF9800';
            phoneInput.title = phoneInfo.isGhana ? 'Ghana Number Detected' : 'Foreign Number Detected';
        }
    }

    // Authentication
    switchAuthTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        document.querySelectorAll('.tab-content').forEach(content => {
            content.style.display = 'none';
        });
        document.getElementById(`${tab}Tab`).style.display = 'block';
    }

    handleLogin(form) {
        const formData = new FormData(form);
        const email = form.querySelector('input[type="email"]').value;
        const password = form.querySelector('input[type="password"]').value;

        // Simulate login (in real app, this would be an API call)
        const user = this.getUserByEmail(email);
        if (user && user.password === password) {
            this.currentUser = user;
            this.isGhanaUser = user.isGhana;
            this.updateAuthUI();
            this.closeModal('authModal');
            this.showNotification('Login successful!', 'success');
        } else {
            this.showNotification('Invalid credentials', 'error');
        }
    }

    handleRegister(form) {
        const formData = new FormData(form);
        const name = form.querySelector('input[placeholder="Full Name"]').value;
        const email = form.querySelector('input[type="email"]').value;
        const phone = form.querySelector('input[type="tel"]').value;
        const password = form.querySelector('input[type="password"]').value;
        const confirmPassword = form.querySelector('input[placeholder="Confirm Password"]').value;

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        const phoneInfo = this.detectPhoneNumberCountry(phone);
        
        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            phone: phoneInfo.formattedNumber,
            password: password,
            isGhana: phoneInfo.isGhana,
            orders: [],
            addresses: []
        };

        this.saveUser(newUser);
        this.currentUser = newUser;
        this.isGhanaUser = phoneInfo.isGhana;
        this.updateAuthUI();
        this.closeModal('authModal');
        this.showNotification('Registration successful!', 'success');
    }

    // Product Management
    filterProducts(category) {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) {
            console.error('Products grid not found');
            return;
        }
        
        productsGrid.innerHTML = '';

        const filteredProducts = category === 'all' 
            ? this.products 
            : this.products.filter(product => product.category === category);

        if (filteredProducts.length === 0) {
            productsGrid.innerHTML = '<div class="no-products">No products found in this category.</div>';
            return;
        }

        filteredProducts.forEach(product => {
            const productCard = this.createProductCard(product);
            productsGrid.appendChild(productCard);
        });
    }

    updateActiveFilter(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }

    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.dataset.productId = product.id;

        // Only show price if user is logged in
        let priceDisplay = '';
        if (this.currentUser) {
            const currentPrice = this.isGhanaUser ? product.price.ghana : product.price.foreign;
            const currency = this.isGhanaUser ? 'GHS' : 'USD';
            priceDisplay = `<div class="product-price">${currency} ${currentPrice}</div>`;
        } else {
            priceDisplay = '<div class="product-price login-required">Login to see prices</div>';
        }

        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="product-image-placeholder" style="display: none;">
                    <span>${product.name}</span>
                </div>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                ${priceDisplay}
                <div class="product-actions">
                    <button class="btn-primary" onclick="store.addToCart(${product.id})">Add to Cart</button>
                    <button class="btn-secondary" onclick="store.viewProduct(${product.id})">View Details</button>
                </div>
            </div>
        `;

        return card;
    }

    // Cart Management
    addToCart(productId, variant) {
        if (!this.currentUser) {
            this.showNotification('Please login to add items to cart', 'warning');
            document.getElementById('authModal').style.display = 'block';
            return;
        }

        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        // Parse variant if provided (format: "Size - Color")
        let size = 'M'; // Default size
        let color = product.colors ? product.colors[0] : 'Black'; // Default color
        
        if (variant && typeof variant === 'string') {
            const parts = variant.split(' - ');
            if (parts.length === 2) {
                size = parts[0].trim();
                color = parts[1].trim();
            }
        }

        // Check if item with same product, size, and color already exists
        const existingItem = this.cart.find(item => 
            item.productId === productId && 
            item.size === size && 
            item.color === color
        );
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                productId: productId,
                quantity: 1,
                size: size,
                color: color
            });
        }

        this.saveCart();
        this.updateCartCount();
        this.updateCartDisplay();
        this.showNotification(`${product.name} (${size}, ${color}) added to cart!`, 'success');
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.productId !== productId);
        this.saveCart();
        this.updateCartCount();
        this.updateCartDisplay();
    }

    updateCartQuantity(productId, newQuantity) {
        const item = this.cart.find(item => item.productId === productId);
        if (item) {
            if (newQuantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = newQuantity;
                this.saveCart();
                this.updateCartCount();
                this.updateCartDisplay();
            }
        }
    }

    updateCartDisplay() {
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');
        const cartSubtotal = document.getElementById('cartSubtotal');
        const cartSummary = document.getElementById('cartSummary');
        const emptyCart = document.getElementById('emptyCart');
        
        // Safety check - return if elements don't exist
        if (!cartItems || !cartTotal || !cartSubtotal || !cartSummary || !emptyCart) {
            // Silently skip if cart modal is not open
            return;
        }
        
        let total = 0;
        
        if (this.cart.length === 0) {
            cartItems.innerHTML = '';
            emptyCart.style.display = 'block';
            cartSummary.style.display = 'none';
            cartTotal.textContent = '0.00';
            cartSubtotal.textContent = '0.00';
            return;
        }
        
        // Hide empty cart and show summary
        emptyCart.style.display = 'none';
        cartSummary.style.display = 'block';
        cartItems.innerHTML = '';
        
        this.cart.forEach(cartItem => {
            const product = this.products.find(p => p.id === cartItem.productId);
            if (product) {
                const currentPrice = this.isGhanaUser ? product.price.ghana : product.price.foreign;
                const currency = this.isGhanaUser ? 'GHS' : 'USD';
                const itemTotal = currentPrice * cartItem.quantity;
                total += itemTotal;

                const itemElement = document.createElement('div');
                itemElement.className = 'cart-item';
                itemElement.innerHTML = `
                    <div class="cart-item-image">
                        <img src="${product.image}" alt="${product.name}" onerror="this.style.display='none';">
                    </div>
                    <div class="cart-item-info">
                        <div class="cart-item-name">${product.name}</div>
                        <div class="cart-item-price">${currency} ${currentPrice} each</div>
                    </div>
                    <div class="cart-item-total">${currency} ${itemTotal.toFixed(2)}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="store.updateCartQuantity(${product.id}, ${cartItem.quantity - 1})">-</button>
                        <span class="quantity-number">${cartItem.quantity}</span>
                        <button class="quantity-btn" onclick="store.updateCartQuantity(${product.id}, ${cartItem.quantity + 1})">+</button>
                        <button class="remove-btn" onclick="store.removeFromCart(${product.id})" title="Remove item">×</button>
                    </div>
                `;
                cartItems.appendChild(itemElement);
            }
        });

        const currency = this.isGhanaUser ? 'GHS' : 'USD';
        cartTotal.textContent = `${currency} ${total.toFixed(2)}`;
        cartSubtotal.textContent = `${currency} ${total.toFixed(2)}`;
    }

    updateCartCount() {
        const cartCount = document.getElementById('cartCount');
        const mobileCartCount = document.getElementById('mobileCartCount');
        const mobileDropdownCartCount = document.getElementById('mobileDropdownCartCount');
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        
        if (cartCount) cartCount.textContent = totalItems;
        if (mobileCartCount) mobileCartCount.textContent = totalItems;
        if (mobileDropdownCartCount) mobileDropdownCartCount.textContent = totalItems;
    }

    // Product Details
    viewProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const modal = document.getElementById('productModal');
        const productDetail = document.getElementById('productDetail');
        
        // Only show price if user is logged in
        let priceDisplay = '';
        if (this.currentUser) {
            const currentPrice = this.isGhanaUser ? product.price.ghana : product.price.foreign;
            const currency = this.isGhanaUser ? 'GHS' : 'USD';
            priceDisplay = `<div class="product-detail-price">${currency} ${currentPrice}</div>`;
        } else {
            priceDisplay = '<div class="product-detail-price login-required">Login to see prices</div>';
        }

        productDetail.innerHTML = `
            <div class="product-detail-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="product-detail-placeholder" style="display: none;">
                    <span>${product.name}</span>
                </div>
            </div>
            <div class="product-detail-info">
                <h2>${product.name}</h2>
                <p>${product.description}</p>
                ${priceDisplay}
                
                <div class="product-sizes">
                    <h3>Size</h3>
                    <div class="size-options">
                        ${product.sizes.map(size => 
                            `<button class="size-btn" data-size="${size}">${size}</button>`
                        ).join('')}
                    </div>
                </div>
                
                <div class="product-colors">
                    <h3>Color</h3>
                    <div class="color-options">
                        ${product.colors.map(color => 
                            `<button class="color-btn" data-color="${color}" style="background-color: ${color.toLowerCase()}">${color}</button>`
                        ).join('')}
                    </div>
                </div>
                
                <button class="btn-primary" onclick="store.addToCart(${product.id}); store.closeModal('productModal')">
                    Add to Cart
                </button>
            </div>
        `;

        modal.style.display = 'block';
        
        // Add event listeners for size and color selection
        productDetail.querySelectorAll('.size-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                productDetail.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
            });
        });
    }

    // Checkout Process
    proceedToCheckout() {
        if (!this.currentUser) {
            this.showNotification('Please login to proceed with checkout', 'warning');
            document.getElementById('authModal').style.display = 'block';
            return;
        }

        if (this.cart.length === 0) {
            this.showNotification('Your cart is empty', 'warning');
            return;
        }

        // Close cart modal and open checkout modal
        document.getElementById('cartModal').style.display = 'none';
        document.getElementById('checkoutModal').style.display = 'block';
        this.loadOrderDetails();
        this.setupCheckoutEventListeners();
    }


    proceedToPayment() {
        // Move to step 2
        document.getElementById('checkoutStep1').style.display = 'none';
        document.getElementById('checkoutStep2').style.display = 'block';
        document.getElementById('step1').classList.remove('active');
        document.getElementById('step2').classList.add('active');
        
        // Auto-select payment method based on user location
        if (this.isGhanaUser) {
            this.selectPaymentMethod('momo');
        } else {
            this.selectPaymentMethod('fidelity');
        }
    }

    selectPaymentMethod(method) {
        const paymentDetails = document.getElementById('paymentDetails');
        const paymentInstructions = document.getElementById('paymentInstructions');
        
        // Remove previous selections
        document.querySelectorAll('.payment-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Add selection to clicked option
        event.currentTarget.classList.add('selected');
        
        const currency = this.isGhanaUser ? 'GHS' : 'USD';
        const total = this.cart.reduce((sum, item) => {
            const product = this.products.find(p => p.id === item.productId);
            const price = this.isGhanaUser ? product.price.ghana : product.price.foreign;
            return sum + (price * item.quantity);
        }, 0);
        const shipping = this.isGhanaUser ? 20 : 5;
        const finalTotal = total + shipping;
        
        if (method === 'momo') {
            paymentInstructions.innerHTML = `
                <div class="payment-info">
                    <h5>MTN Mobile Money Payment</h5>
                    <div class="payment-details-text">
                        <p><strong>Amount:</strong> ${currency} ${finalTotal.toFixed(2)}</p>
                        <p><strong>Recipient Name:</strong> Dead Concrete</p>
                        <p><strong>MTN Number:</strong> 0257440091</p>
                        <p><strong>Reference:</strong> DC${Date.now().toString().slice(-6)}</p>
                    </div>
                    <div class="payment-steps">
                        <h6>How to pay with MTN Mobile Money:</h6>
                        <ol>
                            <li>Dial <strong>*170#</strong> on your MTN number</li>
                            <li>Select <strong>"Transfer Money"</strong></li>
                            <li>Choose <strong>"Mobile Money"</strong></li>
                            <li>Select <strong>"Transfer to Mobile Money"</strong></li>
                            <li>Enter MTN number: <strong>0257440091</strong></li>
                            <li>Enter amount: <strong>${currency} ${finalTotal.toFixed(2)}</strong></li>
                            <li>Enter reference: <strong>DC${Date.now().toString().slice(-6)}</strong></li>
                            <li>Enter your PIN to confirm</li>
                        </ol>
                        <div class="payment-note">
                            <strong>Note:</strong> Keep the transaction receipt for your records.
                        </div>
                    </div>
                </div>
            `;
        } else {
            paymentInstructions.innerHTML = `
                <div class="payment-info">
                    <h5>Fidelity Bank International Transfer</h5>
                    <div class="payment-details-text">
                        <p><strong>Amount:</strong> ${currency} ${finalTotal.toFixed(2)}</p>
                        <p><strong>Bank Name:</strong> Fidelity Bank Ghana</p>
                        <p><strong>Account Name:</strong> Dead Concrete</p>
                        <p><strong>Account Number:</strong> 2030376828419</p>
                        <p><strong>SWIFT Code:</strong> FBLIGHAC</p>
                        <p><strong>Reference:</strong> DC${Date.now().toString().slice(-6)}</p>
                    </div>
                    <div class="payment-steps">
                        <h6>How to make international bank transfer to Fidelity Bank:</h6>
                        <ol>
                            <li>Go to your bank or online banking</li>
                            <li>Select <strong>"International Transfer"</strong> or <strong>"Wire Transfer"</strong></li>
                            <li>Enter bank details above</li>
                            <li>Enter amount: <strong>${currency} ${finalTotal.toFixed(2)}</strong></li>
                            <li>Enter reference: <strong>DC${Date.now().toString().slice(-6)}</strong></li>
                            <li>Select currency: <strong>USD</strong></li>
                            <li>Confirm and submit transfer</li>
                        </ol>
                        <div class="payment-note">
                            <strong>Note:</strong> International transfers may take 2-5 business days. Keep your transfer receipt.
                        </div>
                    </div>
                </div>
            `;
        }
        
        paymentDetails.style.display = 'block';
    }

    completePayment() {
        // Move to step 3
        document.getElementById('checkoutStep2').style.display = 'none';
        document.getElementById('checkoutStep3').style.display = 'block';
        document.getElementById('step2').classList.remove('active');
        document.getElementById('step3').classList.add('active');
        
        // Complete the order
        this.completeOrder();
    }

    completeOrder() {
        const total = this.cart.reduce((sum, item) => {
            const product = this.products.find(p => p.id === item.productId);
            const price = this.isGhanaUser ? product.price.ghana : product.price.foreign;
            return sum + (price * item.quantity);
        }, 0);
        const shipping = this.isGhanaUser ? 20 : 5;
        const finalTotal = total + shipping;
        
        const order = {
            id: Date.now(),
            date: new Date().toISOString(),
            items: [...this.cart],
            subtotal: total,
            shipping: shipping,
            total: finalTotal,
            status: 'completed'
        };

        this.currentUser.orders.push(order);
        this.saveUser(this.currentUser);
        
        this.cart = [];
        this.saveCart();
        this.updateCartCount();
        
        this.showNotification('Order completed successfully!', 'success');
    }

    // Utility Functions
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start',
                inline: 'nearest'
            });
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }

    updateAuthUI() {
        const authBtn = document.getElementById('authBtn');
        const mobileAuthBtn = document.getElementById('mobileAuthBtn');
        const ordersLink = document.getElementById('ordersLink');
        const mobileOrdersLink = document.getElementById('mobileOrdersLink');
        
        if (this.currentUser) {
            if (authBtn) {
                authBtn.textContent = this.currentUser.name;
                authBtn.onclick = () => this.showUserDashboard();
            }
            if (mobileAuthBtn) {
                mobileAuthBtn.textContent = this.currentUser.name;
                mobileAuthBtn.onclick = () => this.showUserDashboard();
            }
            if (ordersLink) ordersLink.style.display = 'block';
            if (mobileOrdersLink) mobileOrdersLink.style.display = 'block';
            // Refresh product display to show prices
            this.filterProducts('all');
        } else {
            if (authBtn) {
                authBtn.textContent = 'Login';
                authBtn.onclick = () => {
                    document.getElementById('authModal').style.display = 'block';
                };
            }
            if (mobileAuthBtn) {
                mobileAuthBtn.textContent = 'Login';
                mobileAuthBtn.onclick = () => {
                    this.showAuthModal();
                };
            }
            if (ordersLink) ordersLink.style.display = 'none';
            if (mobileOrdersLink) mobileOrdersLink.style.display = 'none';
            // Refresh product display to hide prices
            this.filterProducts('all');
        }
    }

    showUserDashboard() {
        // Create user dashboard modal
        const dashboardModal = document.createElement('div');
        dashboardModal.className = 'modal';
        dashboardModal.id = 'dashboardModal';
        dashboardModal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="store.closeModal('dashboardModal')">&times;</span>
                <h2>Welcome, ${this.currentUser.name}</h2>
                <div class="user-info">
                    <p>Email: ${this.currentUser.email}</p>
                    <p>Phone: ${this.currentUser.phone}</p>
                    <p>Location: ${this.isGhanaUser ? 'Ghana' : 'International'}</p>
                </div>
                
                <div class="dashboard-tabs">
                    <button class="tab-btn active" onclick="store.switchDashboardTab('orders')">Orders</button>
                    <button class="tab-btn" onclick="store.switchDashboardTab('addresses')">Addresses</button>
                    <button class="tab-btn" onclick="store.switchDashboardTab('reviews')">Reviews</button>
                </div>
                
                <div class="dashboard-content" id="ordersTab">
                    <h3>Order History</h3>
                    <div class="orders-list">
                        ${this.currentUser.orders.length > 0 
                            ? this.currentUser.orders.map(order => `
                                <div class="order-item">
                                    <div>Order #${order.id}</div>
                                    <div>Date: ${new Date(order.date).toLocaleDateString()}</div>
                                    <div>Total: ${this.isGhanaUser ? 'GHS' : 'USD'} ${order.total}</div>
                                    <div>Status: ${order.status}</div>
                                </div>
                            `).join('')
                            : '<p>No orders yet</p>'
                        }
                    </div>
                </div>
                
                <button class="logout-btn" onclick="store.logout()">Logout</button>
            </div>
        `;

        document.body.appendChild(dashboardModal);
        dashboardModal.style.display = 'block';
    }

    logout() {
        this.currentUser = null;
        this.isGhanaUser = false;
        this.updateAuthUI();
        this.closeModal('dashboardModal');
        this.showNotification('Logged out successfully', 'info');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : type === 'warning' ? '#ff9800' : '#2196F3'};
            color: white;
            padding: 1rem 2rem;
            border-radius: 5px;
            z-index: 3000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    handleContactForm(form) {
        const formData = new FormData(form);
        // Simulate form submission
        this.showNotification('Message sent successfully!', 'success');
        form.reset();
    }

    // Local Storage Functions
    saveCart() {
        localStorage.setItem('deadConcreteCart', JSON.stringify(this.cart));
    }

    loadCart() {
        const savedCart = localStorage.getItem('deadConcreteCart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
            this.updateCartCount();
        }
    }

    saveUser(user) {
        const users = this.getUsers();
        const existingUserIndex = users.findIndex(u => u.id === user.id);
        
        if (existingUserIndex >= 0) {
            users[existingUserIndex] = user;
        } else {
            users.push(user);
        }
        
        localStorage.setItem('deadConcreteUsers', JSON.stringify(users));
    }

    getUsers() {
        const users = localStorage.getItem('deadConcreteUsers');
        return users ? JSON.parse(users) : [];
    }

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(user => user.email === email);
    }

    checkAuthStatus() {
        // Check if user is logged in (simplified)
        const lastUser = localStorage.getItem('deadConcreteLastUser');
        if (lastUser) {
            const user = this.getUserByEmail(JSON.parse(lastUser).email);
            if (user) {
                this.currentUser = user;
                this.isGhanaUser = user.isGhana;
                this.updateAuthUI();
            }
        }
    }

    // Reviews functionality
    loadReviews() {
        // Clear any existing fake reviews from localStorage
        localStorage.removeItem('deadConcreteReviews');
        
        // Start with empty reviews array - only real customer reviews
        this.reviews = [];
        this.saveReviews();
        this.displayReviews();
    }

    saveReviews() {
        localStorage.setItem('deadConcreteReviews', JSON.stringify(this.reviews));
    }

    displayReviews() {
        const reviewsGrid = document.getElementById('reviewsGrid');
        if (!reviewsGrid) return;

        reviewsGrid.innerHTML = '';
        
        if (this.reviews.length === 0) {
            // Show message when no reviews yet
            reviewsGrid.innerHTML = `
                <div class="no-reviews-message">
                    <div class="no-reviews-icon">⭐</div>
                    <h3>No Reviews Yet</h3>
                    <p>Be the first to review our products after your purchase!</p>
                    <p>Your feedback helps other customers make informed decisions.</p>
                </div>
            `;
            return;
        }
        
        // Show first 6 reviews
        const reviewsToShow = this.reviews.slice(0, 6);
        
        reviewsToShow.forEach(review => {
            const reviewCard = this.createReviewCard(review);
            reviewsGrid.appendChild(reviewCard);
        });
        
        // Update rating statistics
        this.updateRatingStats();
    }
    
    updateRatingStats() {
        const ratingNumber = document.querySelector('.rating-number');
        const ratingText = document.querySelector('.rating-text');
        const ratingBars = document.querySelectorAll('.rating-bar .fill');
        
        if (this.reviews.length === 0) {
            if (ratingNumber) ratingNumber.textContent = '0.0';
            if (ratingText) ratingText.textContent = 'No reviews yet';
            if (ratingBars) {
                ratingBars.forEach(bar => bar.style.width = '0%');
            }
            return;
        }
        
        // Calculate average rating
        const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = (totalRating / this.reviews.length).toFixed(1);
        
        // Update rating display
        if (ratingNumber) ratingNumber.textContent = averageRating;
        if (ratingText) ratingText.textContent = `Based on ${this.reviews.length} review${this.reviews.length === 1 ? '' : 's'}`;
        
        // Calculate rating breakdown
        const ratingCounts = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0};
        this.reviews.forEach(review => {
            ratingCounts[review.rating]++;
        });
        
        // Update rating bars
        if (ratingBars) {
            const bars = Array.from(ratingBars);
            [5, 4, 3, 2, 1].forEach((rating, index) => {
                if (bars[index]) {
                    const percentage = this.reviews.length > 0 ? (ratingCounts[rating] / this.reviews.length) * 100 : 0;
                    bars[index].style.width = `${percentage}%`;
                }
            });
        }
    }

    createReviewCard(review) {
        const card = document.createElement('div');
        card.className = 'review-card';
        
        const stars = '★'.repeat(review.rating);
        const initials = review.reviewerName.split(' ').map(n => n[0]).join('').toUpperCase();
        
        card.innerHTML = `
            <div class="review-header">
                <div class="reviewer-info">
                    <div class="reviewer-avatar">${initials}</div>
                    <div class="reviewer-details">
                        <h4>${review.reviewerName}</h4>
                        <p>Verified Purchase</p>
                    </div>
                </div>
                <div class="review-rating">${stars}</div>
            </div>
            <div class="review-product">${review.productName}</div>
            <div class="review-title">${review.title}</div>
            <div class="review-text">${review.text}</div>
            <div class="review-date">${new Date(review.date).toLocaleDateString()}</div>
        `;
        
        return card;
    }

    showReviewForm() {
        const modal = document.getElementById('reviewModal');
        const productSelect = document.getElementById('reviewProduct');
        
        // Populate product select
        productSelect.innerHTML = '<option value="">Choose a product...</option>';
        this.products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = product.name;
            productSelect.appendChild(option);
        });
        
        // Reset form
        document.getElementById('reviewForm').reset();
        this.currentRating = 0;
        this.updateStarDisplay();
        
        modal.style.display = 'block';
    }

    updateStarDisplay() {
        const stars = document.querySelectorAll('#starRating .star');
        stars.forEach((star, index) => {
            if (index < this.currentRating) {
                star.classList.add('rated');
            } else {
                star.classList.remove('rated');
            }
        });
    }

    loadMoreReviews() {
        // This would load more reviews in a real implementation
        alert('Loading more reviews...');
    }

    submitReview() {
        const productId = parseInt(document.getElementById('reviewProduct').value);
        const title = document.getElementById('reviewTitle').value;
        const text = document.getElementById('reviewText').value;
        const reviewerName = document.getElementById('reviewerName').value;
        const reviewerEmail = document.getElementById('reviewerEmail').value;

        if (!productId || !title || !text || !reviewerName || this.currentRating === 0) {
            alert('Please fill in all required fields and select a rating.');
            return;
        }

        const product = this.products.find(p => p.id === productId);
        if (!product) {
            alert('Please select a valid product.');
            return;
        }

        const newReview = {
            id: this.reviews.length + 1,
            productId: productId,
            productName: product.name,
            reviewerName: reviewerName,
            reviewerEmail: reviewerEmail,
            rating: this.currentRating,
            title: title,
            text: text,
            date: new Date().toISOString().split('T')[0]
        };

        this.reviews.unshift(newReview); // Add to beginning
        this.saveReviews();
        this.displayReviews();
        
        // Close modal
        document.getElementById('reviewModal').style.display = 'none';
        
        // Show success message
        alert('Thank you for your review! It has been submitted successfully.');
    }

    // Payment Integration Methods
    initializePaystack() {
        // This would be called when Paystack is selected
        console.log('Paystack initialized');
    }

    processPaystackPayment(amount, email, currency = CONFIG.CURRENCY) {
        if (typeof PaystackPop === 'undefined') {
            console.error('Paystack is not loaded');
            this.showNotification('Payment system not available. Please try again later.', 'error');
            return;
        }
        
        if (!this.paystackPublicKey) {
            console.error('Paystack public key not configured');
            this.showNotification('Payment configuration error. Please contact support.', 'error');
            return;
        }
        
        try {
            const handler = PaystackPop.setup({
                key: this.paystackPublicKey,
                email: email,
                amount: amount * 100, // Convert to kobo/pesewas
                currency: currency,
                ref: 'DC_' + Math.floor((Math.random() * 1000000000) + 1),
                callback: (response) => {
                    this.handlePaymentSuccess(response, 'paystack');
                },
                onClose: () => {
                    console.log('Payment cancelled');
                }
            });
            handler.openIframe();
        } catch (error) {
            console.error('Error setting up Paystack payment:', error);
            this.showNotification('Payment setup failed. Please try again.', 'error');
        }
    }

    processMTNMobileMoney(amount, phoneNumber) {
        // This would integrate with MTN Mobile Money API
        // For now, we'll show instructions
        const instructions = `
            <h4>MTN Mobile Money Payment</h4>
            <p><strong>Amount:</strong> GHS ${amount}</p>
            <p><strong>Phone Number:</strong> ${phoneNumber}</p>
            <p><strong>Steps:</strong></p>
            <ol>
                <li>Dial *170# on your MTN number</li>
                <li>Select "Send Money"</li>
                <li>Enter merchant number: 0257440091</li>
                <li>Enter amount: GHS ${amount}</li>
                <li>Enter reference: DC${Date.now()}</li>
                <li>Complete transaction</li>
            </ol>
            <p><strong>Reference Code:</strong> DC${Date.now()}</p>
        `;
        
        document.getElementById('paymentInstructions').innerHTML = instructions;
        document.getElementById('paymentDetails').style.display = 'block';
    }

    async handlePaymentSuccess(response, method, customerInfo = null) {
        console.log('Payment successful:', response);
        
        // Create order
        let order;
        if (customerInfo) {
            order = this.createOrder(this.cart, customerInfo, method);
        } else {
            // Fallback customer info
            const fallbackInfo = this.getCustomerInfo();
            order = this.createOrder(this.cart, fallbackInfo, method);
        }
        
        // Send email notifications
        try {
            // Send notification to CEO
            await this.sendOrderNotificationEmail(order);
            
            // Customer confirmation email disabled - CEO email contains all info
            
            console.log('Email notifications sent successfully');
        } catch (error) {
            console.error('Failed to send email notifications:', error);
        }
        
        // Close checkout modal
        this.closeCheckout();
        
        // Show success message
        alert(`Payment successful! Transaction ID: ${response.reference}\nOrder confirmation emails sent!`);
        
        // Clear cart
        this.cart = [];
        this.saveCart();
        this.updateCartDisplay();
        
        // Redirect to orders section
        this.scrollToSection('orders');
    }

    showOrderConfirmation(orderId, paymentMethod) {
        // This would show a confirmation modal or redirect to success page
        console.log(`Order ${orderId} confirmed via ${paymentMethod}`);
    }

    processSelectedPayment() {
        const selectedMethod = document.querySelector('.payment-option.selected');
        if (!selectedMethod) {
            alert('Please select a payment method');
            return;
        }

        const method = selectedMethod.dataset.method;
        const totalAmount = this.calculateCartTotal();
        const userEmail = this.currentUser ? this.currentUser.email : 'customer@deadconcrete.com';
        const userPhone = this.currentUser ? this.currentUser.phone : '';

        switch(method) {
            case 'paystack':
                this.processPaystackPayment(totalAmount, userEmail, this.isGhanaUser ? 'GHS' : 'USD');
                break;
            case 'momo':
                this.processMTNMobileMoney(totalAmount, userPhone);
                break;
            case 'bank':
                this.showBankTransferInstructions(totalAmount);
                break;
            default:
                alert('Payment method not implemented yet');
        }
    }

    showBankTransferInstructions(amount) {
        const instructions = `
            <h4>Bank Transfer Instructions</h4>
            <p><strong>Amount:</strong> GHS ${amount}</p>
            <p><strong>Bank Details:</strong></p>
            <ul>
                <li><strong>Bank:</strong> Ghana Commercial Bank</li>
                <li><strong>Account Name:</strong> Dead Concrete Ltd</li>
                <li><strong>Account Number:</strong> 1234567890</li>
                <li><strong>Reference:</strong> DC${Date.now()}</li>
            </ul>
            <p><strong>Note:</strong> Please include the reference code in your transfer description and send proof of payment to info@deadconcrete.com</p>
        `;
        
        document.getElementById('paymentInstructions').innerHTML = instructions;
        document.getElementById('paymentDetails').style.display = 'block';
    }

    // Modern Carousel functionality
    initCarousel() {
        this.currentSlide = 0;
        this.totalSlides = 6;
        this.slides = document.querySelectorAll('.carousel-slide');
        this.indicators = document.getElementById('carouselIndicators');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        
        // Check if carousel elements exist
        if (!this.slides.length || !this.indicators || !this.prevBtn || !this.nextBtn) {
            console.warn('Carousel elements not found, skipping carousel initialization');
            return;
        }
        
        this.createIndicators();
        this.updateSlideVisibility();
        this.startAutoSlide();
        this.setupCarouselEvents();
    }

    createIndicators() {
        this.indicators.innerHTML = '';
        for (let i = 0; i < this.totalSlides; i++) {
            const indicator = document.createElement('div');
            indicator.className = 'carousel-indicator';
            if (i === 0) indicator.classList.add('active');
            indicator.addEventListener('click', () => this.goToSlide(i));
            this.indicators.appendChild(indicator);
        }
    }

    goToSlide(slideIndex) {
        // Remove active class from current slide
        this.slides[this.currentSlide].classList.remove('active');
        this.slides[this.currentSlide].classList.remove('prev');
        
        // Update current slide
        this.currentSlide = slideIndex;
        
        // Add active class to new slide
        this.slides[this.currentSlide].classList.add('active');
        
        // Update indicators
        document.querySelectorAll('.carousel-indicator').forEach((indicator, index) => {
            indicator.classList.toggle('active', index === slideIndex);
        });
        
        // Update navigation buttons
        this.updateNavigationButtons();
    }

    nextSlide() {
        const nextIndex = (this.currentSlide + 1) % this.totalSlides;
        this.goToSlide(nextIndex);
    }

    prevSlide() {
        const prevIndex = this.currentSlide === 0 ? this.totalSlides - 1 : this.currentSlide - 1;
        this.goToSlide(prevIndex);
    }

    updateSlideVisibility() {
        this.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev');
            if (index === this.currentSlide) {
                slide.classList.add('active');
            }
        });
    }

    updateNavigationButtons() {
        // Navigation buttons are always enabled in this modern design
        // But we can add visual feedback if needed
    }

    startAutoSlide() {
        this.carouselInterval = setInterval(() => {
            this.nextSlide();
        }, 4000); // Change slide every 4 seconds
    }

    stopAutoSlide() {
        if (this.carouselInterval) {
            clearInterval(this.carouselInterval);
        }
    }

    setupCarouselEvents() {
        const carousel = document.querySelector('.modern-carousel');
        
        if (!carousel) {
            console.warn('Carousel container not found, skipping event setup');
            return;
        }
        
        // Navigation button events
        this.prevBtn.addEventListener('click', () => {
            this.prevSlide();
            this.stopAutoSlide();
            setTimeout(() => this.startAutoSlide(), 2000);
        });
        
        this.nextBtn.addEventListener('click', () => {
            this.nextSlide();
            this.stopAutoSlide();
            setTimeout(() => this.startAutoSlide(), 2000);
        });
        
        // Pause on hover
        carousel.addEventListener('mouseenter', () => {
            this.stopAutoSlide();
        });
        
        // Resume on mouse leave
        carousel.addEventListener('mouseleave', () => {
            this.startAutoSlide();
        });
        
        // Touch/swipe support for mobile
        let startX = 0;
        let startY = 0;
        let isDragging = false;
        
        carousel.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            isDragging = false;
            this.stopAutoSlide();
        });
        
        carousel.addEventListener('touchmove', (e) => {
            if (!startX || !startY) return;
            
            const currentX = e.touches[0].clientX;
            const currentY = e.touches[0].clientY;
            const diffX = startX - currentX;
            const diffY = startY - currentY;
            
            // Check if this is a horizontal swipe
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
                isDragging = true;
                e.preventDefault();
            }
        });
        
        carousel.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = startX - endX;
            const diffY = startY - endY;
            
            // Only trigger if horizontal swipe is more significant than vertical
            if (isDragging && Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                if (diffX > 50) {
                    // Swipe left - next slide
                    this.nextSlide();
                } else if (diffX < -50) {
                    // Swipe right - previous slide
                    this.prevSlide();
                }
            }
            
            // Resume auto-slide after touch
            setTimeout(() => {
                this.startAutoSlide();
            }, 2000);
            
            startX = 0;
            startY = 0;
            isDragging = false;
        });
    }

    // Language switching functionality
    switchLanguage(language) {
        this.currentLanguage = language;
        this.updateLanguageElements();
        localStorage.setItem('deadConcreteLanguage', language);
    }

    updateLanguageElements() {
        const elements = document.querySelectorAll('[data-key]');
        elements.forEach(element => {
            const key = element.getAttribute('data-key');
            if (this.translations[this.currentLanguage] && this.translations[this.currentLanguage][key]) {
                element.textContent = this.translations[this.currentLanguage][key];
            }
        });
    }

    // Push Notifications functionality
    requestNotificationPermission() {
        if ('Notification' in window) {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.showNotification('Welcome to Dead Concrete!', 'You will now receive updates about new arrivals and sales.');
                }
            });
        }
    }

    showNotification(title, message, type = 'info') {
        // Browser notification
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: message,
                icon: 'logo.jpg',
                badge: 'logo.jpg'
            });
        }

        // In-app notification
        const notification = {
            id: Date.now(),
            title,
            message,
            type,
            timestamp: new Date(),
            read: false
        };

        this.notifications.unshift(notification);
        this.updateNotificationBadge();
        this.saveNotifications();
        this.displayNotifications();
    }

    updateNotificationBadge() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        const badge = document.getElementById('notificationBadge');
        const mobileBadge = document.getElementById('mobileNotificationBadge');
        const mobileDropdownBadge = document.getElementById('mobileDropdownNotificationBadge');
        
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'flex' : 'none';
        }
        if (mobileBadge) {
            mobileBadge.textContent = unreadCount;
            mobileBadge.style.display = unreadCount > 0 ? 'flex' : 'none';
        }
        if (mobileDropdownBadge) {
            mobileDropdownBadge.textContent = unreadCount;
            mobileDropdownBadge.style.display = unreadCount > 0 ? 'flex' : 'none';
        }
    }

    displayNotifications() {
        const container = document.getElementById('notificationsList');
        if (!container) return;

        container.innerHTML = '';
        this.notifications.forEach(notification => {
            const notificationElement = document.createElement('div');
            notificationElement.className = `notification-item ${notification.read ? '' : 'unread'}`;
            notificationElement.innerHTML = `
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-time">${this.formatTime(notification.timestamp)}</div>
            `;
            notificationElement.addEventListener('click', () => {
                notification.read = true;
                this.updateNotificationBadge();
                this.saveNotifications();
                this.displayNotifications();
            });
            container.appendChild(notificationElement);
        });
    }

    formatTime(timestamp) {
        const now = new Date();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    }

    saveNotifications() {
        localStorage.setItem('deadConcreteNotifications', JSON.stringify(this.notifications));
    }

    loadNotifications() {
        const saved = localStorage.getItem('deadConcreteNotifications');
        if (saved) {
            this.notifications = JSON.parse(saved);
            this.updateNotificationBadge();
        }
    }

    loadLanguage() {
        const saved = localStorage.getItem('deadConcreteLanguage');
        if (saved && this.translations[saved]) {
            this.currentLanguage = saved;
            document.getElementById('languageSelect').value = saved;
            this.updateLanguageElements();
        }
    }

    saveNotificationSettings() {
        const settings = {
            newArrivals: document.getElementById('newArrivals').checked,
            salesAlerts: document.getElementById('salesAlerts').checked,
            orderUpdates: document.getElementById('orderUpdates').checked
        };
        localStorage.setItem('deadConcreteNotificationSettings', JSON.stringify(settings));
    }

    loadNotificationSettings() {
        const saved = localStorage.getItem('deadConcreteNotificationSettings');
        if (saved) {
            const settings = JSON.parse(saved);
            document.getElementById('newArrivals').checked = settings.newArrivals;
            document.getElementById('salesAlerts').checked = settings.salesAlerts;
            document.getElementById('orderUpdates').checked = settings.orderUpdates;
        }
    }

    addDemoNotifications() {
        // Add some demo notifications if none exist
        if (this.notifications.length === 0) {
            const demoNotifications = [
                {
                    id: Date.now() - 3600000,
                    title: 'New Arrivals!',
                    message: 'Check out our latest Dead Concrete collection',
                    type: 'new',
                    timestamp: new Date(Date.now() - 3600000),
                    read: false
                },
                {
                    id: Date.now() - 7200000,
                    title: 'Flash Sale!',
                    message: '50% off on all caps - Limited time offer',
                    type: 'sale',
                    timestamp: new Date(Date.now() - 7200000),
                    read: false
                },
                {
                    id: Date.now() - 86400000,
                    title: 'Welcome to Dead Concrete!',
                    message: 'Thanks for joining our streetwear community',
                    type: 'welcome',
                    timestamp: new Date(Date.now() - 86400000),
                    read: true
                }
            ];
            
            this.notifications = demoNotifications;
            this.updateNotificationBadge();
            this.saveNotifications();
        }
    }

    // Social sharing functionality
    shareProduct(product, platform) {
        const url = window.location.href;
        const title = `Check out ${product.name} from Dead Concrete!`;
        const description = product.description;
        const image = product.image;

        let shareUrl = '';

        switch (platform) {
            case 'instagram':
                // Instagram doesn't support direct URL sharing, so we'll copy the content for manual posting
                const instagramText = `📷 Check out ${product.name} from Dead Concrete!\n\n${product.description}\n\n${url}`;
                navigator.clipboard.writeText(instagramText).then(() => {
                    this.showNotification('Instagram Content Copied!', 'Product details copied for Instagram posting.');
                });
                return;
            case 'tiktok':
                // TikTok doesn't support direct URL sharing, so we'll copy the content for manual posting
                const tiktokText = `🎵 Check out ${product.name} from Dead Concrete!\n\n${product.description}\n\n${url}`;
                navigator.clipboard.writeText(tiktokText).then(() => {
                    this.showNotification('TikTok Content Copied!', 'Product details copied for TikTok posting.');
                });
                return;
            case 'copy':
                navigator.clipboard.writeText(url).then(() => {
                    this.showNotification('Link Copied!', 'Product link has been copied to clipboard.');
                });
                return;
        }

        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400');
        }
    }

    openSocialShare(product) {
        this.currentProduct = product;
        const modal = document.getElementById('socialShareModal');
        const shareUrl = document.getElementById('shareUrl');
        
        if (shareUrl) {
            shareUrl.value = window.location.href;
        }
        
        modal.style.display = 'block';
    }

    // Product Showroom functionality
    openShowroom(product) {
        this.currentProduct = product;
        const modal = document.getElementById('showroomModal');
        
        // Update showroom content
        document.getElementById('showroomProductName').textContent = product.name;
        document.getElementById('showroomDescription').textContent = product.description;
        
        // Update price
        const currentPrice = this.isGhanaUser ? product.price.ghana : product.price.foreign;
        const currency = this.isGhanaUser ? 'GHS' : 'USD';
        document.getElementById('showroomPrice').textContent = `${currency} ${currentPrice}`;
        
        // Set main image (front view)
        const mainImage = document.getElementById('showroomMainImage');
        mainImage.src = product.image;
        mainImage.alt = `${product.name} - Front View`;
        
        // Set thumbnail images (for now, using same image for both front and back)
        const thumbnails = document.querySelectorAll('.thumbnail img');
        thumbnails.forEach(thumb => {
            thumb.src = product.image;
        });
        
        // Load sizes
        this.loadShowroomSizes(product.sizes);
        
        // Load colors
        this.loadShowroomColors(product.colors);
        
        // Reset quantity
        document.getElementById('showroomQuantity').textContent = '1';
        
        // Reset rotation
        this.currentRotation = 0;
        document.getElementById('rotationSlider').value = 0;
        document.getElementById('rotationValue').textContent = '0°';
        
        // Reset view to front
        this.setShowroomView('front');
        
        modal.style.display = 'block';
    }

    loadShowroomSizes(sizes) {
        const sizesContainer = document.getElementById('showroomSizes');
        sizesContainer.innerHTML = '';
        
        sizes.forEach((size, index) => {
            const sizeOption = document.createElement('div');
            sizeOption.className = 'size-option';
            if (index === 0) sizeOption.classList.add('selected');
            sizeOption.textContent = size;
            sizeOption.onclick = (e) => {
                e.stopPropagation();
                this.selectSize(sizeOption);
            };
            sizesContainer.appendChild(sizeOption);
        });
        
        // Ensure at least one size is selected
        if (sizes.length > 0) {
            this.selectedSize = sizes[0];
        }
    }

    loadShowroomColors(colors) {
        const colorsContainer = document.getElementById('showroomColors');
        colorsContainer.innerHTML = '';
        
        colors.forEach((color, index) => {
            const colorOption = document.createElement('div');
            colorOption.className = `color-option ${color.toLowerCase()}`;
            if (index === 0) colorOption.classList.add('selected');
            colorOption.onclick = (e) => {
                e.stopPropagation();
                this.selectColor(colorOption);
            };
            colorsContainer.appendChild(colorOption);
        });
        
        // Ensure at least one color is selected
        if (colors.length > 0) {
            this.selectedColor = colors[0];
        }
    }

    selectSize(selectedOption) {
        document.querySelectorAll('.size-option').forEach(option => {
            option.classList.remove('selected');
        });
        selectedOption.classList.add('selected');
        this.selectedSize = selectedOption.textContent;
        
        // Show visual feedback
        selectedOption.style.transform = 'scale(1.05)';
        setTimeout(() => {
            selectedOption.style.transform = 'scale(1)';
        }, 150);
    }

    selectColor(selectedOption) {
        document.querySelectorAll('.color-option').forEach(option => {
            option.classList.remove('selected');
        });
        selectedOption.classList.add('selected');
        this.selectedColor = selectedOption.className.split(' ')[1];
        
        // Show visual feedback
        selectedOption.style.transform = 'scale(1.1)';
        setTimeout(() => {
            selectedOption.style.transform = 'scale(1)';
        }, 150);
    }

    setShowroomView(view) {
        let viewText = '';
        switch(view) {
            case 'front':
                viewText = 'Front View';
                break;
            case 'back':
                viewText = 'Back View';
                break;
            case 'side':
                viewText = 'Side View';
                break;
            default:
                viewText = 'Front View';
        }
        
        document.getElementById('currentView').textContent = viewText;
        
        document.querySelectorAll('.thumbnail').forEach(thumb => {
            thumb.classList.remove('active');
        });
        
        const activeThumb = document.querySelector(`[data-view="${view}"]`);
        if (activeThumb) {
            activeThumb.classList.add('active');
        }
        
        // For now, we'll use the same image for all views
        // In a real implementation, you would have separate images for each view
        const mainImage = document.getElementById('showroomMainImage');
        mainImage.src = this.currentProduct.image;
        mainImage.alt = `${this.currentProduct.name} - ${viewText}`;
        
        // Reset rotation when changing views
        this.currentRotation = 0;
        document.getElementById('rotationSlider').value = 0;
        document.getElementById('rotationValue').textContent = '0°';
        this.applyRotation(0);
    }

    applyRotation(degrees) {
        const mainImage = document.getElementById('showroomMainImage');
        mainImage.style.transform = `rotateY(${degrees}deg)`;
    }

    setupShowroomEventListeners() {
        // Close showroom modal
        document.getElementById('closeShowroom').addEventListener('click', () => {
            document.getElementById('showroomModal').style.display = 'none';
        });

        // Thumbnail clicks
        document.querySelectorAll('.thumbnail').forEach(thumb => {
            thumb.addEventListener('click', () => {
                const view = thumb.dataset.view;
                this.setShowroomView(view);
            });
        });

        // Quantity controls
        document.getElementById('decreaseQty').addEventListener('click', () => {
            const qtyElement = document.getElementById('showroomQuantity');
            let qty = parseInt(qtyElement.textContent);
            if (qty > 1) {
                qtyElement.textContent = qty - 1;
            }
        });

        document.getElementById('increaseQty').addEventListener('click', () => {
            const qtyElement = document.getElementById('showroomQuantity');
            let qty = parseInt(qtyElement.textContent);
            if (qty < 10) { // Max quantity limit
                qtyElement.textContent = qty + 1;
            }
        });

        // Rotation controls
        document.getElementById('rotateLeft').addEventListener('click', () => {
            this.currentRotation = (this.currentRotation - 15 + 360) % 360;
            document.getElementById('rotationSlider').value = this.currentRotation;
            document.getElementById('rotationValue').textContent = `${this.currentRotation}°`;
            this.applyRotation(this.currentRotation);
        });

        document.getElementById('rotateRight').addEventListener('click', () => {
            this.currentRotation = (this.currentRotation + 15) % 360;
            document.getElementById('rotationSlider').value = this.currentRotation;
            document.getElementById('rotationValue').textContent = `${this.currentRotation}°`;
            this.applyRotation(this.currentRotation);
        });

        // Rotation slider
        document.getElementById('rotationSlider').addEventListener('input', (e) => {
            this.currentRotation = parseInt(e.target.value);
            document.getElementById('rotationValue').textContent = `${this.currentRotation}°`;
            this.applyRotation(this.currentRotation);
        });

        // Add to cart from showroom
        document.getElementById('addToCartFromShowroom').addEventListener('click', () => {
            const quantity = parseInt(document.getElementById('showroomQuantity').textContent);
            const selectedSize = this.selectedSize || this.currentProduct.sizes[0];
            const selectedColor = this.selectedColor || this.currentProduct.colors[0];
            
            // Add variant info to the product
            const variant = `${selectedSize} - ${selectedColor}`;
            
            for (let i = 0; i < quantity; i++) {
                this.addToCart(this.currentProduct.id, variant);
            }
            
            this.showNotification('Added to Cart!', `${quantity}x ${this.currentProduct.name} (${variant}) added to cart.`);
            document.getElementById('showroomModal').style.display = 'none';
        });

        // Buy now from showroom
        document.getElementById('buyNowFromShowroom').addEventListener('click', () => {
            const quantity = parseInt(document.getElementById('showroomQuantity').textContent);
            const selectedSize = this.selectedSize || this.currentProduct.sizes[0];
            const selectedColor = this.selectedColor || this.currentProduct.colors[0];
            
            // Add variant info to the product
            const variant = `${selectedSize} - ${selectedColor}`;
            
            // Clear cart and add this item
            this.cart = [];
            for (let i = 0; i < quantity; i++) {
                this.addToCart(this.currentProduct.id, variant);
            }
            
            document.getElementById('showroomModal').style.display = 'none';
            this.showCart();
        });

        // Close modal when clicking outside
        document.getElementById('showroomModal').addEventListener('click', (e) => {
            if (e.target.id === 'showroomModal') {
                document.getElementById('showroomModal').style.display = 'none';
            }
        });
    }

    // Enhanced product card with social sharing
    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.style.cursor = 'pointer';
        card.onclick = () => this.openShowroom(product);
        
        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                <button class="product-share-btn" onclick="event.stopPropagation(); store.openSocialShare(${JSON.stringify(product).replace(/"/g, '&quot;')})" title="Share">
                    📤
                </button>
                <div class="product-overlay">
                    <span class="view-product-text">View Product</span>
                </div>
            </div>
            <div class="product-info">
                <p class="product-description">${product.description}</p>
                ${this.currentUser ? 
                    `<div class="product-price">${this.isGhanaUser ? 'GHS' : 'USD'} ${this.isGhanaUser ? product.price.ghana : product.price.foreign}</div>` :
                    '<div class="product-price login-required">Login to see prices</div>'
                }
                <div class="product-actions">
                    <button class="btn-primary" onclick="event.stopPropagation(); store.addToCart(${product.id})">Add to Cart</button>
                </div>
            </div>
        `;
        return card;
    }

    // Order Management System
    createOrder(cartItems, customerInfo, paymentMethod) {
        const orderId = 'DC' + Date.now();
        const order = {
            id: orderId,
            customerId: this.currentUser ? this.currentUser.id : 'guest',
            customerInfo: customerInfo,
            items: cartItems.map(item => {
                const product = this.products.find(p => p.id === item.productId);
                if (!product) {
                    console.error('Product not found for cart item:', item);
                    return null;
                }
                
                return {
                    productId: item.productId,
                    name: product.name,
                    image: product.image,
                    price: this.isGhanaUser ? product.price.ghana : product.price.foreign,
                    currency: this.isGhanaUser ? 'GHS' : 'USD',
                    quantity: item.quantity,
                    variant: `${item.size || 'M'} - ${item.color || 'Default'}`
                };
            }).filter(item => item !== null),
            status: 'pending',
            paymentMethod: paymentMethod,
            total: this.calculateOrderTotal(cartItems),
            currency: this.isGhanaUser ? 'GHS' : 'USD',
            createdAt: new Date(),
            updatedAt: new Date(),
            trackingNumber: this.generateTrackingNumber(),
            shippingAddress: customerInfo.shippingAddress,
            billingAddress: customerInfo.billingAddress
        };

        this.orders.unshift(order);
        this.saveOrders();
        this.updateOrdersUI();
        this.showOrderConfirmation(orderId, paymentMethod);
        
        return order; // Return the order object for email notifications
        
        // Clear cart after successful order
        this.cart = [];
        this.saveCart();
        this.updateCartUI();
        
        // Show notification
        this.showNotification('Order Placed!', `Your order #${orderId} has been placed successfully.`);
        
        return order;
    }

    calculateOrderTotal(cartItems) {
        return cartItems.reduce((total, item) => {
            const product = this.products.find(p => p.id === item.productId);
            if (!product) return total;
            
            const price = this.isGhanaUser ? product.price.ghana : product.price.foreign;
            return total + (price * item.quantity);
        }, 0);
    }

    generateTrackingNumber() {
        return 'TRK' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    saveOrders() {
        localStorage.setItem('deadConcreteOrders', JSON.stringify(this.orders));
    }

    loadOrders() {
        const saved = localStorage.getItem('deadConcreteOrders');
        if (saved) {
            this.orders = JSON.parse(saved);
        }
    }

    updateOrdersUI() {
        const ordersList = document.getElementById('ordersList');
        const noOrders = document.getElementById('noOrders');
        
        if (!ordersList) return;

        console.log('🔄 Updating orders UI...');
        console.log('Current user:', this.currentUser);

        // If no user is logged in, show login message
        if (!this.currentUser) {
            console.log('❌ No user logged in, showing login message');
            ordersList.style.display = 'none';
            noOrders.style.display = 'block';
            noOrders.innerHTML = `
                <div class="no-orders-icon">🔒</div>
                <h3>Please Login to View Orders</h3>
                <p>You need to be logged in to view your order history.</p>
                <button class="btn-primary" onclick="store.showAuthModal()">Login / Register</button>
            `;
            return;
        }

        const filteredOrders = this.getFilteredOrders();
        console.log('Filtered orders for user:', filteredOrders);
        
        if (filteredOrders.length === 0) {
            console.log('📦 No orders found for user');
            ordersList.style.display = 'none';
            noOrders.style.display = 'block';
            noOrders.innerHTML = `
                <div class="no-orders-icon">📦</div>
                <h3>No orders found</h3>
                <p>You haven't placed any orders yet. Start shopping to see your orders here.</p>
                <button class="btn-primary" onclick="scrollToProducts()">Start Shopping</button>
            `;
        } else {
            console.log('✅ Showing orders for user');
            ordersList.style.display = 'block';
            noOrders.style.display = 'none';
            
            ordersList.innerHTML = '';
            filteredOrders.forEach(order => {
                const orderCard = this.createOrderCard(order);
                ordersList.appendChild(orderCard);
            });
        }
    }

    getFilteredOrders() {
        console.log('🔍 Getting filtered orders...');
        console.log('Current user:', this.currentUser);
        console.log('All orders:', this.orders);
        
        // First filter by current user
        const userOrders = this.orders.filter(order => {
            const matches = order.customerInfo && order.customerInfo.email === this.currentUser?.email;
            console.log(`Order ${order.id}: customer email ${order.customerInfo?.email} matches user email ${this.currentUser?.email}: ${matches}`);
            return matches;
        });
        
        console.log('User orders:', userOrders);
        
        // Then filter by status if not 'all'
        if (this.currentOrderFilter === 'all') {
            return userOrders;
        }
        return userOrders.filter(order => order.status === this.currentOrderFilter);
    }

    createOrderCard(order) {
        const card = document.createElement('div');
        card.className = 'order-card';
        
        const statusClass = order.status.toLowerCase();
        const statusText = order.status.charAt(0).toUpperCase() + order.status.slice(1);
        
        card.innerHTML = `
            <div class="order-header">
                <div class="order-info">
                    <div class="order-number">Order #${order.id}</div>
                    <div class="order-date">${this.formatDate(order.createdAt)}</div>
                </div>
                <div class="order-status ${statusClass}">${statusText}</div>
            </div>
            
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <img src="${item.image}" alt="${item.name}" class="order-item-image">
                        <div class="order-item-details">
                            <div class="order-item-name">${item.name}</div>
                            <div class="order-item-variant">${item.variant}</div>
                            <div class="order-item-price">${item.currency} ${item.price}</div>
                        </div>
                        <div class="order-item-quantity">Qty: ${item.quantity}</div>
                    </div>
                `).join('')}
            </div>
            
            <div class="order-summary">
                <div class="order-total">Total: ${order.currency} ${order.total}</div>
                <div class="order-actions">
                    <button class="order-action-btn" onclick="store.viewOrderDetails('${order.id}')">View Details</button>
                    ${order.status === 'pending' ? `<button class="order-action-btn primary" onclick="store.cancelOrder('${order.id}')">Cancel Order</button>` : ''}
                    ${order.status === 'delivered' ? `<button class="order-action-btn" onclick="store.reorderItems('${order.id}')">Reorder</button>` : ''}
                </div>
            </div>
        `;
        
        return card;
    }

    viewOrderDetails(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        const modal = document.getElementById('orderDetailsModal');
        const content = document.getElementById('orderDetailsContent');
        
        content.innerHTML = `
            <div class="order-details-section">
                <h3>Order Information</h3>
                <div class="order-details-grid">
                    <div class="order-details-item">
                        <div class="order-details-label">Order Number</div>
                        <div class="order-details-value">#${order.id}</div>
                    </div>
                    <div class="order-details-item">
                        <div class="order-details-label">Order Date</div>
                        <div class="order-details-value">${this.formatDate(order.createdAt)}</div>
                    </div>
                    <div class="order-details-item">
                        <div class="order-details-label">Status</div>
                        <div class="order-details-value">
                            <span class="order-status ${order.status.toLowerCase()}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                        </div>
                    </div>
                    <div class="order-details-item">
                        <div class="order-details-label">Tracking Number</div>
                        <div class="order-details-value">${order.trackingNumber}</div>
                    </div>
                    <div class="order-details-item">
                        <div class="order-details-label">Payment Method</div>
                        <div class="order-details-value">${order.paymentMethod}</div>
                    </div>
                    <div class="order-details-item">
                        <div class="order-details-label">Total Amount</div>
                        <div class="order-details-value">${order.currency} ${order.total}</div>
                    </div>
                </div>
            </div>
            
            <div class="order-details-section">
                <h3>Order Items</h3>
                ${order.items.map(item => `
                    <div class="order-item">
                        <img src="${item.image}" alt="${item.name}" class="order-item-image">
                        <div class="order-item-details">
                            <div class="order-item-name">${item.name}</div>
                            <div class="order-item-variant">${item.variant}</div>
                            <div class="order-item-price">${item.currency} ${item.price} x ${item.quantity}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div class="order-details-section">
                <h3>Shipping Address</h3>
                <div class="order-details-grid">
                    <div class="order-details-item">
                        <div class="order-details-label">Name</div>
                        <div class="order-details-value">${order.shippingAddress.name}</div>
                    </div>
                    <div class="order-details-item">
                        <div class="order-details-label">Phone</div>
                        <div class="order-details-value">${order.shippingAddress.phone}</div>
                    </div>
                    <div class="order-details-item">
                        <div class="order-details-label">Address</div>
                        <div class="order-details-value">${order.shippingAddress.address}</div>
                    </div>
                    <div class="order-details-item">
                        <div class="order-details-label">City</div>
                        <div class="order-details-value">${order.shippingAddress.city}</div>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    cancelOrder(orderId) {
        if (confirm('Are you sure you want to cancel this order?')) {
            const order = this.orders.find(o => o.id === orderId);
            if (order && order.status === 'pending') {
                order.status = 'cancelled';
                order.updatedAt = new Date();
                this.saveOrders();
                this.updateOrdersUI();
                this.showNotification('Order Cancelled', `Order #${orderId} has been cancelled.`);
            }
        }
    }

    reorderItems(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        // Add items back to cart
        order.items.forEach(item => {
            const product = this.products.find(p => p.id === item.productId);
            if (product) {
                this.addToCart(product.id, item.quantity);
            }
        });

        this.showNotification('Items Added to Cart', 'All items from this order have been added to your cart.');
        this.scrollToSection('products');
    }

    formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }


    // Enhanced cart functions
    closeCart() {
        document.getElementById('cartModal').style.display = 'none';
    }

    closeCheckout() {
        document.getElementById('checkoutModal').style.display = 'none';
    }

    showCheckoutModal() {
        document.getElementById('checkoutModal').style.display = 'block';
        this.loadOrderDetails();
        this.setupCheckoutEventListeners();
        
        // Re-setup customer form event listeners since they might not exist when page loads
        setTimeout(() => {
            this.setupCustomerFormEventListeners();
        }, 100);
    }

    loadOrderDetails() {
        const orderItems = document.getElementById('orderItems');
        const orderSubtotal = document.getElementById('orderSubtotal');
        const orderTotal = document.getElementById('orderTotal');
        
        let total = 0;
        const currency = this.isGhanaUser ? 'GHS' : 'USD';
        
        orderItems.innerHTML = '';
        
        this.cart.forEach(cartItem => {
            const product = this.products.find(p => p.id === cartItem.productId);
            if (product) {
                const currentPrice = this.isGhanaUser ? product.price.ghana : product.price.foreign;
                const itemTotal = currentPrice * cartItem.quantity;
                total += itemTotal;

                const itemElement = document.createElement('div');
                itemElement.className = 'order-item';
                itemElement.innerHTML = `
                    <div class="cart-item-image">
                        <img src="${product.image}" alt="${product.name}" onerror="this.style.display='none';">
                    </div>
                    <div class="item-details">
                        <div class="item-name">${product.name}</div>
                        <div class="item-qty">Qty: ${cartItem.quantity}</div>
                    </div>
                    <div class="item-price">${currency} ${itemTotal.toFixed(2)}</div>
                `;
                orderItems.appendChild(itemElement);
            }
        });

        orderSubtotal.textContent = `${currency} ${total.toFixed(2)}`;
        orderTotal.textContent = `${currency} ${total.toFixed(2)}`;
    }

    setupCheckoutEventListeners() {
        // Proceed to customer details button
        const proceedBtn = document.getElementById('proceedPaymentBtn');
        if (proceedBtn) {
            proceedBtn.onclick = () => this.showCustomerDetailsStep();
        }

        // Back to order button
        const backToOrderBtn = document.getElementById('backToOrderBtn');
        if (backToOrderBtn) {
            backToOrderBtn.onclick = () => this.showOrderStep();
        }

        // Customer form submission
        const customerForm = document.getElementById('customerForm');
        if (customerForm) {
            console.log('📝 Customer form found, adding event listener');
            customerForm.addEventListener('submit', (e) => {
                console.log('📝 Form submit event triggered');
                e.preventDefault();
                this.handleCustomerFormSubmit();
            });
        } else {
            console.log('❌ Customer form not found!');
        }

        // Fallback: Direct button click handler for proceed to payment
        document.addEventListener('click', (e) => {
            if (e.target && e.target.textContent === 'Proceed to Payment' && 
                e.target.type === 'submit' && e.target.closest('#customerForm')) {
                console.log('📝 Proceed to Payment button clicked (fallback)');
                e.preventDefault();
                this.handleCustomerFormSubmit();
            }
        });

        // Payment option selection
        document.querySelectorAll('.payment-option').forEach(option => {
            option.onclick = () => {
                const method = option.dataset.method;
                this.selectPaymentMethod(method);
            };
        });

        // Complete payment button
        const completeBtn = document.getElementById('completePaymentBtn');
        if (completeBtn) {
            completeBtn.onclick = async () => {
                try {
                    await this.completeOrder();
                } catch (error) {
                    console.error('Error completing order:', error);
                }
            };
        }
    }

    showCustomerDetailsStep() {
        document.getElementById('step1').style.display = 'none';
        document.getElementById('step2').style.display = 'block';
    }

    showOrderStep() {
        document.getElementById('step2').style.display = 'none';
        document.getElementById('step1').style.display = 'block';
    }

    handleCustomerFormSubmit() {
        console.log('📝 Customer form submission started');
        
        // Check if form elements exist
        const nameField = document.getElementById('customerName');
        const emailField = document.getElementById('customerEmail');
        const phoneField = document.getElementById('customerPhone');
        
        if (!nameField || !emailField || !phoneField) {
            console.log('❌ Form elements not found!');
            alert('Form elements not found. Please refresh the page and try again.');
            return;
        }
        
        // Collect customer information with enhanced location details
        const streetAddress = document.getElementById('streetAddress')?.value || '';
        const area = document.getElementById('area')?.value || '';
        const landmark = document.getElementById('landmark')?.value || '';
        const city = document.getElementById('city')?.value || '';
        const region = document.getElementById('region')?.value || '';
        
        // Auto-generate complete delivery address
        const completeAddress = `${streetAddress}, ${area}, ${landmark}, ${city}, ${region}`.replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '');
        
        // Update the delivery address field with the complete address
        const deliveryAddressField = document.getElementById('deliveryAddress');
        if (deliveryAddressField) {
            deliveryAddressField.value = completeAddress;
        }
        
        const customerInfo = {
            name: nameField.value,
            email: emailField.value,
            phone: phoneField.value,
            altPhone: document.getElementById('customerAltPhone')?.value || '',
            address: completeAddress,
            streetAddress: streetAddress,
            area: area,
            landmark: landmark,
            city: city,
            region: region,
            deliveryInstructions: document.getElementById('deliveryInstructions')?.value || '',
            preferredDeliveryDate: document.getElementById('deliveryDate')?.value || '',
            preferredDeliveryTime: document.getElementById('deliveryTime')?.value || ''
        };

        console.log('📝 Collected customer info:', customerInfo);

        // Validate required fields
        if (!customerInfo.name || !customerInfo.email || !customerInfo.phone || 
            !customerInfo.address || !customerInfo.city || !customerInfo.region) {
            console.log('❌ Validation failed - missing required fields');
            alert('Please fill in all required fields (*)');
            return;
        }

        console.log('✅ Validation passed');

        // Store customer info for later use
        this.currentCustomerInfo = customerInfo;
        console.log('💾 Customer info stored');
        
        // Show payment step
        console.log('🔄 Showing payment step');
        this.showPaymentStep();
    }

    showPaymentStep() {
        // Update step indicators
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
        });
        const step2 = document.querySelector('[data-step="2"]');
        if (step2) step2.classList.add('active');

        // Show payment step
        document.getElementById('step2').style.display = 'none';
        document.getElementById('step3').style.display = 'block';

        // Auto-select payment method based on user location
        if (this.isGhanaUser) {
            this.selectPaymentMethod('momo');
        } else {
            this.selectPaymentMethod('bank');
        }
    }

    selectPaymentMethod(method) {
        // Remove previous selections
        document.querySelectorAll('.payment-option').forEach(option => {
            option.classList.remove('selected');
        });

        // Select current method
        const selectedOption = document.querySelector(`[data-method="${method}"]`);
        if (selectedOption) selectedOption.classList.add('selected');

        // Show payment details
        const paymentDetails = document.getElementById('paymentDetails');
        if (paymentDetails) paymentDetails.style.display = 'block';

        this.displayPaymentInstructions(method);
    }

    displayPaymentInstructions(method) {
        const instructions = document.getElementById('paymentInstructions');
        const steps = document.getElementById('paymentSteps');
        const currency = this.isGhanaUser ? 'GHS' : 'USD';
        const total = this.cart.reduce((sum, item) => {
            const product = this.products.find(p => p.id === item.productId);
            const price = this.isGhanaUser ? product.price.ghana : product.price.foreign;
            return sum + (price * item.quantity);
        }, 0);

        if (instructions && steps) {
            if (method === 'momo') {
                instructions.innerHTML = `
                    <p><strong>MTN Mobile Money Payment</strong></p>
                    <p><strong>Number:</strong> 0257440091</p>
                    <p><strong>Name:</strong> Dead Concrete</p>
                    <p><strong>Amount:</strong> ${currency} ${total.toFixed(2)}</p>
                    <p><strong>Reference:</strong> DC-${Date.now().toString().slice(-6)}</p>
                `;
                
                steps.innerHTML = `
                    <li>Open your MTN Mobile Money app</li>
                    <li>Select "Send Money"</li>
                    <li>Enter the number: <strong>0257440091</strong></li>
                    <li>Enter the amount: <strong>${currency} ${total.toFixed(2)}</strong></li>
                    <li>Add reference: <strong>DC-${Date.now().toString().slice(-6)}</strong></li>
                    <li>Complete the transaction</li>
                    <li>Take a screenshot of the payment confirmation</li>
                `;
            } else {
                instructions.innerHTML = `
                    <p><strong>Fidelity Bank Transfer</strong></p>
                    <p><strong>Account Number:</strong> 2030376828419</p>
                    <p><strong>Account Name:</strong> Dead Concrete</p>
                    <p><strong>Bank:</strong> Fidelity Bank Ghana</p>
                    <p><strong>SWIFT Code:</strong> FBLIGHAC</p>
                    <p><strong>Amount:</strong> ${currency} ${total.toFixed(2)}</p>
                    <p><strong>Reference:</strong> DC-${Date.now().toString().slice(-6)}</p>
                `;
                
                steps.innerHTML = `
                    <li>Log into your bank's online banking or mobile app</li>
                    <li>Select "International Transfer" or "Wire Transfer"</li>
                    <li>Enter account number: <strong>2030376828419</strong></li>
                    <li>Enter SWIFT code: <strong>FBLIGHAC</strong></li>
                    <li>Enter amount: <strong>${currency} ${total.toFixed(2)}</strong></li>
                    <li>Add reference: <strong>DC-${Date.now().toString().slice(-6)}</strong></li>
                    <li>Complete the transfer</li>
                    <li>Save the transaction receipt</li>
                `;
            }
        }
    }

    async completeOrder() {
        // Prevent duplicate orders
        if (this.isProcessingOrder) {
            console.log('Order already being processed, skipping...');
            return;
        }
        this.isProcessingOrder = true;
        
        try {
            // Get payment method
            const selectedMethod = document.querySelector('.payment-option.selected');
            const paymentMethod = selectedMethod ? selectedMethod.dataset.method : 'unknown';
            
            // Create order with customer information
            const order = this.createOrder(this.cart, this.currentCustomerInfo, paymentMethod);
            
            // Send email notifications
            try {
                console.log('📧 Sending email notifications for order:', order.id);
                await this.sendOrderNotificationEmail(order);
                // Customer confirmation email disabled - CEO email contains all info
                console.log('✅ Email notifications sent successfully');
            } catch (error) {
                console.error('❌ Failed to send email notifications:', error);
            }
            
            // Update step indicators
            document.querySelectorAll('.step').forEach(step => {
                step.classList.remove('active');
            });
            const step3 = document.querySelector('[data-step="3"]');
            if (step3) step3.classList.add('active');

            // Show completion step
            document.getElementById('step2').style.display = 'none';
            document.getElementById('step3').style.display = 'block';

            // Update order info
            const orderId = document.getElementById('orderId');
            const finalTotal = document.getElementById('finalOrderTotal');
            const paymentMethodDisplay = document.getElementById('selectedPaymentMethod');
            
            if (orderId) orderId.textContent = `#DC-${order.id.toString().slice(-6)}`;
            if (finalTotal) finalTotal.textContent = document.getElementById('orderTotal').textContent;
            if (paymentMethodDisplay) {
                paymentMethodDisplay.textContent = paymentMethod === 'momo' ? 'MTN Mobile Money' : 
                                                 paymentMethod === 'paystack' ? 'Paystack (Card/Mobile Money)' : 
                                                 paymentMethod === 'bank' ? 'Bank Transfer' : 'Unknown';
            }

            // Clear cart
            this.cart = [];
            this.saveCart();
            this.updateCartDisplay();
            this.updateCartCount();

            this.showNotification('Order placed successfully! Check your email for confirmation.', 'success');
            
            // Show order details to customer
            setTimeout(() => {
                alert(`🎉 Order Confirmed!\n\nOrder ID: #DC-${order.id.toString().slice(-6)}\nTotal: ${order.currency} ${order.total.toFixed(2)}\nPayment: ${paymentMethod.toUpperCase()}\n\nYou will receive a confirmation email shortly.\n\nThank you for shopping with Dead Concrete!`);
            }, 1000);
        } finally {
            this.isProcessingOrder = false;
        }
    }

    setupCustomerFormEventListeners() {
        console.log('🔧 Setting up customer form event listeners');
        
        // Customer form submission
        const customerForm = document.getElementById('customerForm');
        if (customerForm) {
            console.log('📝 Customer form found, adding event listener');
            
            // Remove existing event listeners to avoid duplicates
            customerForm.removeEventListener('submit', this.handleCustomerFormSubmit.bind(this));
            
            customerForm.addEventListener('submit', (e) => {
                console.log('📝 Form submit event triggered');
                e.preventDefault();
                this.handleCustomerFormSubmit();
            });
        } else {
            console.log('❌ Customer form not found during setup!');
        }

        // Back to order button
        const backToOrderBtn = document.getElementById('backToOrderBtn');
        if (backToOrderBtn) {
            console.log('⬅️ Back to order button found');
            backToOrderBtn.onclick = () => this.showOrderStep();
        }
        
        // Add real-time address generation for location fields
        this.setupAddressGeneration();
    }
    
    setupAddressGeneration() {
        // Get all location input fields
        const streetAddressField = document.getElementById('streetAddress');
        const areaField = document.getElementById('area');
        const landmarkField = document.getElementById('landmark');
        const cityField = document.getElementById('city');
        const regionField = document.getElementById('region');
        const deliveryAddressField = document.getElementById('deliveryAddress');
        
        // Function to update the complete address
        const updateCompleteAddress = () => {
            if (!deliveryAddressField) return;
            
            const streetAddress = streetAddressField?.value || '';
            const area = areaField?.value || '';
            const landmark = landmarkField?.value || '';
            const city = cityField?.value || '';
            const region = regionField?.value || '';
            
            // Generate complete address
            const completeAddress = `${streetAddress}, ${area}, ${landmark}, ${city}, ${region}`
                .replace(/,\s*,/g, ',')  // Remove multiple commas
                .replace(/^,\s*|,\s*$/g, '')  // Remove leading/trailing commas
                .trim();
            
            deliveryAddressField.value = completeAddress;
        };
        
        // Add event listeners to all location fields
        [streetAddressField, areaField, landmarkField, cityField, regionField].forEach(field => {
            if (field) {
                field.addEventListener('input', updateCompleteAddress);
                field.addEventListener('change', updateCompleteAddress);
            }
        });
    }
    
    // Test function to create a sample order for debugging
    testCreateOrder() {
        console.log('🧪 Creating test order...');
        
        if (!this.currentUser) {
            console.log('❌ No user logged in - please login first');
            return;
        }
        
        const testCustomerInfo = {
            name: this.currentUser.name,
            email: this.currentUser.email,
            phone: '+233123456789',
            address: 'Test Address, Accra, Greater Accra',
            city: 'Accra',
            region: 'Greater Accra'
        };
        
        const testCartItems = [{
            productId: 1,
            quantity: 1,
            size: 'M',
            color: 'Black'
        }];
        
        const order = this.createOrder(testCartItems, testCustomerInfo, 'test');
        console.log('✅ Test order created:', order);
        console.log('Current user email:', this.currentUser.email);
        console.log('Order customer email:', order.customerInfo.email);
        console.log('Emails match:', this.currentUser.email === order.customerInfo.email);
        
        return order;
    }
}

// Initialize the store when page loads
let store;
document.addEventListener('DOMContentLoaded', () => {
    store = new DeadConcreteStore();
    
    // Load products on page load
    store.filterProducts('all');
    
    // Initialize new features
    store.initializeNewFeatures();
});

// Global functions for onclick handlers
function scrollToProducts() {
    store.scrollToSection('products');
}

// ========================================
// NEW FEATURES IMPLEMENTATION
// ========================================

// Size Guide Modal Functionality
DeadConcreteStore.prototype.initializeSizeGuide = function() {
    // Size guide modal elements
    const sizeGuideModal = document.getElementById('sizeGuideModal');
    const sizeGuideBtn = document.getElementById('sizeGuideBtn');
    const closeSizeGuide = document.getElementById('closeSizeGuide');
    const sizeTabBtns = document.querySelectorAll('.size-tab-btn');
    const sizeCharts = document.querySelectorAll('.size-chart');

    // Open size guide modal
    if (sizeGuideBtn) {
        sizeGuideBtn.addEventListener('click', () => {
            sizeGuideModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        });
    }

    // Close size guide modal
    if (closeSizeGuide) {
        closeSizeGuide.addEventListener('click', () => {
            sizeGuideModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    }

    // Size guide tab switching
    sizeTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            
            // Update active tab
            sizeTabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update active chart
            sizeCharts.forEach(chart => {
                chart.classList.remove('active');
                if (chart.id === category + 'Chart') {
                    chart.classList.add('active');
                }
            });
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === sizeGuideModal) {
            sizeGuideModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
};

// Gift Wrapping Functionality
DeadConcreteStore.prototype.initializeGiftWrapping = function() {
    const giftWrappingCheckbox = document.getElementById('giftWrapping');
    const giftMessageCheckbox = document.getElementById('giftMessage');
    const giftMessageField = document.getElementById('giftMessageField');
    const giftMessageText = document.getElementById('giftMessageText');
    const giftMessageCount = document.getElementById('giftMessageCount');

    // Show/hide gift message field
    if (giftMessageCheckbox) {
        giftMessageCheckbox.addEventListener('change', () => {
            if (giftMessageCheckbox.checked) {
                giftMessageField.style.display = 'block';
            } else {
                giftMessageField.style.display = 'none';
                giftMessageText.value = '';
                giftMessageCount.textContent = '0';
            }
        });
    }

    // Character count for gift message
    if (giftMessageText) {
        giftMessageText.addEventListener('input', () => {
            const count = giftMessageText.value.length;
            giftMessageCount.textContent = count;
            
            if (count > 200) {
                giftMessageText.value = giftMessageText.value.substring(0, 200);
                giftMessageCount.textContent = '200';
            }
        });
    }

    // Update order total when gift wrapping is selected
    if (giftWrappingCheckbox) {
        giftWrappingCheckbox.addEventListener('change', () => {
            this.updateOrderTotal();
        });
    }
};

// Order Tracking Functionality
DeadConcreteStore.prototype.initializeOrderTracking = function() {
    const orderTrackingModal = document.getElementById('orderTrackingModal');
    const trackOrderBtnHeader = document.getElementById('trackOrderBtnHeader');
    const closeOrderTracking = document.getElementById('closeOrderTracking');
    const trackOrderBtn = document.getElementById('trackOrderBtn');
    const trackingNumber = document.getElementById('trackingNumber');
    const trackingResults = document.getElementById('trackingResults');
    const trackingError = document.getElementById('trackingError');

    // Open order tracking modal
    if (trackOrderBtnHeader) {
        trackOrderBtnHeader.addEventListener('click', () => {
            orderTrackingModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        });
    }

    // Close order tracking modal
    if (closeOrderTracking) {
        closeOrderTracking.addEventListener('click', () => {
            this.closeOrderTracking();
        });
    }

    // Track order functionality
    if (trackOrderBtn) {
        trackOrderBtn.addEventListener('click', () => {
            this.trackOrder(trackingNumber.value);
        });
    }

    // Track order on Enter key
    if (trackingNumber) {
        trackingNumber.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.trackOrder(trackingNumber.value);
            }
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === orderTrackingModal) {
            this.closeOrderTracking();
        }
    });
};

// Track Order Method
DeadConcreteStore.prototype.trackOrder = function(orderNumber) {
    const trackingResults = document.getElementById('trackingResults');
    const trackingError = document.getElementById('trackingError');
    const trackedOrderNumber = document.getElementById('trackedOrderNumber');
    const trackedOrderStatus = document.getElementById('trackedOrderStatus');
    const trackedOrderDate = document.getElementById('trackedOrderDate');
    const orderTimeline = document.getElementById('orderTimeline');

    if (!orderNumber.trim()) {
        alert('Please enter an order number');
        return;
    }

    // Find the order
    const order = this.orders.find(o => o.id === orderNumber.toUpperCase());
    
    if (!order) {
        trackingResults.style.display = 'none';
        trackingError.style.display = 'block';
        return;
    }

    // Show order details
    trackedOrderNumber.textContent = order.id;
    trackedOrderStatus.textContent = order.status;
    trackedOrderStatus.className = `status-badge ${order.status}`;
    trackedOrderDate.textContent = new Date(order.date).toLocaleDateString();

    // Generate timeline
    this.generateOrderTimeline(order, orderTimeline);

    trackingError.style.display = 'none';
    trackingResults.style.display = 'block';
};

// Generate Order Timeline
DeadConcreteStore.prototype.generateOrderTimeline = function(order, timelineElement) {
    const timeline = [
        {
            title: 'Order Placed',
            description: 'Your order has been received and is being processed',
            date: new Date(order.date).toLocaleString(),
            status: 'completed'
        }
    ];

    if (order.status !== 'pending') {
        timeline.push({
            title: 'Order Confirmed',
            description: 'Your order has been confirmed and payment verified',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleString(),
            status: 'completed'
        });
    }

    if (order.status === 'processing' || order.status === 'shipped' || order.status === 'delivered') {
        timeline.push({
            title: 'Processing',
            description: 'Your order is being prepared for shipment',
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toLocaleString(),
            status: order.status === 'processing' ? 'current' : 'completed'
        });
    }

    if (order.status === 'shipped' || order.status === 'delivered') {
        timeline.push({
            title: 'Shipped',
            description: 'Your order has been shipped and is on its way',
            date: new Date(Date.now() - 12 * 60 * 60 * 1000).toLocaleString(),
            status: order.status === 'shipped' ? 'current' : 'completed'
        });
    }

    if (order.status === 'delivered') {
        timeline.push({
            title: 'Delivered',
            description: 'Your order has been successfully delivered',
            date: new Date().toLocaleString(),
            status: 'completed'
        });
    }

    // Render timeline
    timelineElement.innerHTML = timeline.map(item => `
        <div class="timeline-item ${item.status}">
            <div class="timeline-content">
                <div class="timeline-title">${item.title}</div>
                <div class="timeline-description">${item.description}</div>
                <div class="timeline-date">${item.date}</div>
            </div>
        </div>
    `).join('');
};

// Close Order Tracking
DeadConcreteStore.prototype.closeOrderTracking = function() {
    const orderTrackingModal = document.getElementById('orderTrackingModal');
    orderTrackingModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // Clear form
    const trackingNumber = document.getElementById('trackingNumber');
    const trackingResults = document.getElementById('trackingResults');
    const trackingError = document.getElementById('trackingError');
    
    if (trackingNumber) trackingNumber.value = '';
    if (trackingResults) trackingResults.style.display = 'none';
    if (trackingError) trackingError.style.display = 'none';
};

// Clear Tracking
DeadConcreteStore.prototype.clearTracking = function() {
    const trackingNumber = document.getElementById('trackingNumber');
    const trackingResults = document.getElementById('trackingResults');
    const trackingError = document.getElementById('trackingError');
    
    if (trackingNumber) trackingNumber.value = '';
    if (trackingResults) trackingResults.style.display = 'none';
    if (trackingError) trackingError.style.display = 'none';
    if (trackingNumber) trackingNumber.focus();
};

// Contact Support
DeadConcreteStore.prototype.contactSupport = function() {
    const phoneNumber = '+233257440091';
    const message = 'Hi, I need help with my order.';
    const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
};

// Abandoned Cart Recovery
DeadConcreteStore.prototype.initializeAbandonedCart = function() {
    // Set up abandoned cart timer (30 minutes)
    this.abandonedCartTimer = setTimeout(() => {
        this.checkAbandonedCart();
    }, 30 * 60 * 1000); // 30 minutes

    // Clear timer if user adds to cart
    this.originalAddToCart = this.addToCart;
    this.addToCart = (productId, variant) => {
        this.clearAbandonedCartTimer();
        return this.originalAddToCart.call(this, productId, variant);
    };
};

// Check Abandoned Cart
DeadConcreteStore.prototype.checkAbandonedCart = function() {
    if (this.cart.length > 0 && !this.currentUser) {
        this.showAbandonedCartNotification();
    }
};

// Show Abandoned Cart Notification
DeadConcreteStore.prototype.showAbandonedCartNotification = function() {
    const notification = {
        id: 'abandoned-cart-' + Date.now(),
        type: 'abandoned-cart',
        title: '🛒 Don\'t forget your items!',
        message: `You have ${this.cart.length} item(s) in your cart. Complete your order now!`,
        timestamp: new Date(),
        read: false,
        action: 'view-cart'
    };

    this.notifications.push(notification);
    this.updateNotificationBadge();
    this.showNotification(notification);
};

// Clear Abandoned Cart Timer
DeadConcreteStore.prototype.clearAbandonedCartTimer = function() {
    if (this.abandonedCartTimer) {
        clearTimeout(this.abandonedCartTimer);
        this.abandonedCartTimer = null;
    }
};

// Update Order Total with Gift Wrapping
DeadConcreteStore.prototype.updateOrderTotal = function() {
    const giftWrappingCheckbox = document.getElementById('giftWrapping');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartTotal = document.getElementById('cartTotal');
    const orderSubtotal = document.getElementById('orderSubtotal');
    const orderTotal = document.getElementById('orderTotal');

    // Calculate subtotal from cart items
    let subtotal = 0;
    this.cart.forEach(cartItem => {
        const product = this.products.find(p => p.id === cartItem.productId);
        if (product) {
            subtotal += product.price * cartItem.quantity;
        } else {
            console.warn('Product not found for cart item in updateOrderTotal:', cartItem);
        }
    });

    // Add gift wrapping cost if selected
    let giftWrappingCost = 0;
    if (giftWrappingCheckbox && giftWrappingCheckbox.checked) {
        giftWrappingCost = 15;
    }
    
    let total = subtotal + giftWrappingCost;

    // Update cart totals
    if (cartSubtotal) cartSubtotal.textContent = `GHS ${subtotal.toFixed(2)}`;
    if (cartTotal) cartTotal.textContent = `GHS ${total.toFixed(2)}`;

    // Update order totals
    if (orderSubtotal) orderSubtotal.textContent = `GHS ${subtotal.toFixed(2)}`;
    if (orderTotal) orderTotal.textContent = `GHS ${total.toFixed(2)}`;
};

// Override the existing updateCartDisplay method to include gift wrapping
DeadConcreteStore.prototype.updateCartDisplay = function() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartSummary = document.getElementById('cartSummary');
    const emptyCart = document.getElementById('emptyCart');
    const cartCount = document.getElementById('cartCount');
    
    // Safety check - return if elements don't exist
    if (!cartItems || !cartTotal || !cartSubtotal || !cartSummary || !emptyCart) {
        return;
    }
    
    let subtotal = 0;
    
    if (this.cart.length === 0) {
        cartItems.innerHTML = '';
        emptyCart.style.display = 'block';
        cartSummary.style.display = 'none';
        if (cartCount) cartCount.textContent = '0';
        cartTotal.textContent = 'GHS 0.00';
        cartSubtotal.textContent = 'GHS 0.00';
        return;
    }
    
    // Hide empty cart and show summary
    emptyCart.style.display = 'none';
    cartSummary.style.display = 'block';
    if (cartCount) cartCount.textContent = this.cart.length;
    cartItems.innerHTML = '';
    
    this.cart.forEach(cartItem => {
        const product = this.products.find(p => p.id === cartItem.productId);
        if (!product) {
            console.warn('Product not found for cart item:', cartItem);
            return;
        }
        
        const itemTotal = product.price * cartItem.quantity;
        subtotal += itemTotal;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        cartItemElement.innerHTML = `
            <div class="cart-item-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="cart-item-details">
                <h4>${product.name}</h4>
                <p>Size: ${cartItem.size || 'N/A'} | Color: ${cartItem.color || 'N/A'}</p>
                <div class="cart-item-price">GHS ${product.price.toFixed(2)}</div>
            </div>
            <div class="cart-item-quantity">
                <button onclick="store.updateCartQuantity('${cartItem.productId}', -1)">-</button>
                <span>${cartItem.quantity}</span>
                <button onclick="store.updateCartQuantity('${cartItem.productId}', 1)">+</button>
            </div>
            <button class="remove-item" onclick="store.removeFromCart('${cartItem.productId}')">×</button>
        `;
        cartItems.appendChild(cartItemElement);
    });
    
    // Update totals with gift wrapping
    this.updateOrderTotal();
};

// Initialize new features when store is created
DeadConcreteStore.prototype.initializeNewFeatures = function() {
    this.initializeSizeGuide();
    this.initializeGiftWrapping();
    this.initializeOrderTracking();
    this.initializeAbandonedCart();
};
