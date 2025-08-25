// public/js/auth.js
function checkAuth() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        // إذا لم يوجد توكن، قم بإعادة توجيه المستخدم لصفحة تسجيل الدخول
        window.location.href = 'login.html';
    }
}

function logout() {
    // إزالة التوكن من التخزين
    localStorage.removeItem('authToken');
    // إعادة توجيه المستخدم لصفحة تسجيل الدخول
    window.location.href = 'login.html';
}