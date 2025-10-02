document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('registerForm');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm_password');
    const termsCheckbox = document.getElementById('terms');
    const errorContainer = document.getElementById('form-error');

    // Terms Popup Elements
    const termsLink = document.getElementById('termsLink');
    const privacyLink = document.getElementById('privacyLink');
    const termsPopup = document.getElementById('termsPopup');
    const closeTermsPopup = document.getElementById('closeTermsPopup');
    const popupOverlay = document.getElementById('popupOverlay');

    // Simulate loading initial data from a database file
    await initializeUserDatabase();

    // Setup password visibility toggles
    setupPasswordToggles();

    form.addEventListener('submit', (event) => {
        event.preventDefault(); // Prevent default form submission
        clearErrors();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // --- Validation ---
        let errors = [];

        // 0. Check if user already exists (simulated with localStorage)
        const existingUsers = JSON.parse(localStorage.getItem('users')) || [];
        const isUsernameTaken = existingUsers.some(user => user.username.toLowerCase() === data.username.toLowerCase());
        const isEmailTaken = existingUsers.some(user => user.email.toLowerCase() === data.email.toLowerCase());

        if (isUsernameTaken) {
            errors.push('Username already exists. Please <a href="login.html">login</a>.');
        }

        if (isEmailTaken) {
            errors.push('An account with this email already exists. Please <a href="login.html">login</a>.');
        }

        // 1. Check for any empty required fields
        let hasEmptyFields = false;
        for (const key in data) {
            // The 'terms' checkbox is handled separately
            if (key !== 'terms' && !data[key]) hasEmptyFields = true;
        }

        if (hasEmptyFields) errors.push('Please fill out all required fields.');

        // 2. Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (data.email && !emailRegex.test(data.email)) {
            errors.push('Please enter a valid email address.');
        }

        // 3. Password match validation
        if (passwordInput.value !== confirmPasswordInput.value) {
            errors.push('Passwords do not match.');
        }

        // 4. Terms and conditions checkbox validation
        if (!termsCheckbox.checked) {
            errors.push('You must agree to the Terms of Service & Privacy Policy to register.');
        }

        // --- Handle validation results ---
        if (errors.length > 0) {
            // Use a Set to only show unique error messages
            const uniqueErrors = [...new Set(errors)];
            showErrors(uniqueErrors);
        } else {
            // On success
            console.log('Form submitted successfully!', data);
            // Save the new user to our simulated database (localStorage)
            const newUser = { username: data.username, email: data.email, password: data.password }; // Store password for login demo
            existingUsers.push(newUser);
            localStorage.setItem('users', JSON.stringify(existingUsers));
            // Simulate login by setting session storage
            sessionStorage.setItem('loggedInUser', data.username);

            showSuccessPopup();
            // Wait for the popup to be visible before redirecting
            setTimeout(() => {
                // Redirect to the stored URL or fallback to the homepage
                const redirectUrl = sessionStorage.getItem('redirectUrl');
                sessionStorage.removeItem('redirectUrl'); // Clean up the stored URL
                // Use the stored URL, or default to the homepage if none was stored
                window.location.href = redirectUrl || '../../index.html';
            }, 2000); // 2-second delay
        }
    });

    function showErrors(errorMessages) {
        errorContainer.innerHTML = errorMessages.join('<br>');
        errorContainer.style.display = 'block';
    }

    function clearErrors() {
        errorContainer.innerHTML = '';
        errorContainer.style.display = 'none';
    }

    function showSuccessPopup() {
        const popup = document.getElementById('successPopup');
        const overlay = document.getElementById('popupOverlay');
        if (popup && overlay) {
            popup.classList.add('show');
            overlay.classList.add('show');
        }
    }

    // --- Terms Popup Logic ---
    function openTermsPopup(event) {
        event.preventDefault();
        if (termsPopup && popupOverlay) {
            termsPopup.classList.add('show');
            popupOverlay.classList.add('show');
        }
    }

    function closeAllPopups() {
        if (termsPopup && popupOverlay) {
            termsPopup.classList.remove('show');
            popupOverlay.classList.remove('show');
        }
    }

    if (termsLink) termsLink.addEventListener('click', openTermsPopup);
    if (privacyLink) privacyLink.addEventListener('click', openTermsPopup);
    if (closeTermsPopup) closeTermsPopup.addEventListener('click', closeAllPopups);
    if (popupOverlay) popupOverlay.addEventListener('click', closeAllPopups);

    function setupPasswordToggles() {
        document.querySelectorAll('.toggle-password').forEach(toggle => {
            toggle.addEventListener('click', () => {
                const passwordInput = toggle.previousElementSibling;
                if (passwordInput.type === 'password') {
                    passwordInput.type = 'text';
                    toggle.textContent = '🙈'; // Closed eye
                } else {
                    passwordInput.type = 'password';
                    toggle.textContent = '👁️'; // Open eye
                }
            });
        });
    }

    /**
     * Fetches initial user data from a JSON file and populates localStorage
     * if it's currently empty. This simulates seeding a database.
     */
    async function initializeUserDatabase() {
        const usersInStorage = JSON.parse(localStorage.getItem('users')) || [];
        // If storage is empty OR the default admin user is missing, reload from the file.
        const isAdminPresent = usersInStorage.some(user => user.username.toLowerCase() === 'admin');

        if (usersInStorage.length === 0 || !isAdminPresent) {
            console.log('LocalStorage is empty or admin is missing. Reloading from database.json...');
            try {
                const response = await fetch('database.json');
                const initialUsers = await response.json();
                localStorage.setItem('users', JSON.stringify(initialUsers));
                console.log('Initial user database loaded into localStorage.');
            } catch (error) {
                console.error('FATAL: Could not load initial user database:', error);
                // On critical failure, ensure localStorage is empty to allow a retry on next page load.
                localStorage.removeItem('users');
            }
        }
    }
});