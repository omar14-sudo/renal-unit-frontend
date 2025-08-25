// --- الدوال المشتركة ---
function showToast(message, isError = false) {
    const toastDiv = document.getElementById("toast");
    if(toastDiv) {
        toastDiv.textContent = message;
        toastDiv.style.backgroundColor = isError ? "var(--danger-color)" : "var(--success-color)";
        toastDiv.classList.add('show');
        setTimeout(() => { toastDiv.classList.remove('show'); }, 3000);
    }
}

function getUserFromToken() {
    const token = localStorage.getItem('authToken');
    if (!token) return null;
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
        return null;
    }
}

function logout() {
    localStorage.removeItem('authToken');
    window.location.href = 'login.html';
}

// --- دالة تهيئة الهيدر الديناميكية ---
function initializeHeader() {
    const currentUser = getUserFromToken();

    if (currentUser) {
        const headerContainer = document.querySelector('.main-header .container');
        if (headerContainer) {
            const userActionsContainer = document.createElement('div');
            userActionsContainer.className = 'user-actions';
            userActionsContainer.innerHTML = `
                <div class="user-info">
                    <span>${currentUser.full_name}</span>
                    <small>${currentUser.role}</small>
                </div>
                <button class="logout-btn" title="تسجيل الخروج" onclick="logout()">
                    <i data-feather="log-out" style="width: 20px; height: 20px;"></i>
                </button>
            `;
            // إضافة معلومات المستخدم بجانب الساعة
            const clock = document.getElementById('live-clock-container');
            if (clock) {
                headerContainer.insertBefore(userActionsContainer, clock);
            } else {
                headerContainer.appendChild(userActionsContainer);
            }
        }

        if (currentUser.role === 'admin') {
            const navUl = document.querySelector('.main-nav ul');
            if (navUl) {
                const adminLi = document.createElement('li');
                adminLi.innerHTML = `<a href="users.html"><i data-feather="users"></i> إدارة المستخدمين</a>`;
                navUl.appendChild(adminLi);
            }
        }
    }
    
    // إعادة تفعيل أيقونات Feather
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

// دالة الساعة
function initializeClock() {
    const timeElement = document.getElementById('live-time');
    const dateElement = document.getElementById('live-date');
    function updateClock() {
        const now = new Date();
        if(timeElement) timeElement.textContent = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
        if(dateElement) dateElement.textContent = now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
    }
    if (timeElement && dateElement) {
        updateClock();
        setInterval(updateClock, 1000);
    }
}

// دالة تحميل الهيكل والفوتر المشتركة
async function loadLayout() {
    await Promise.all([
        fetch('includes/header.html').then(res => res.text()),
        fetch('includes/footer.html').then(res => res.text())
    ]).then(([headerHtml, footerHtml]) => {
        if (document.getElementById('header-placeholder')) document.getElementById('header-placeholder').innerHTML = headerHtml;
        if (document.getElementById('footer-placeholder')) document.getElementById('footer-placeholder').innerHTML = footerHtml;
        
        // بعد تحميل الهيدر، قم بتشغيل دوال تهيئته
        initializeClock();
        initializeHeader();
    });
}
// في ملف public/js/main.js

// ... (بعد دالة logout)

// دالة لإنشاء طلبات API مع إرسال التوكن
async function fetchWithAuth(url, options = {}) {
    const token = localStorage.getItem('authToken');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
        // إذا انتهت صلاحية التوكن، قم بتسجيل الخروج
        logout();
        return;
    }
    return response;
}