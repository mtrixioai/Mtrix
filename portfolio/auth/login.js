document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('loginForm');
    const errorContainer = document.getElementById('form-error');
    const successPopup = document.getElementById('successPopup');
    const popupOverlay = document.getElementById('popupOverlay');

    // Simulate loading initial data from a database file
    await initializeUserDatabase();

    // Setup password visibility toggles
    setupPasswordToggles();

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        clearErrors();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        let errors = [];

        // 1. Check for empty required fields
        if (!data.username || !data.password) {
            errors.push('Please fill out all required fields.');
        }

        if (errors.length > 0) {
            showErrors(errors);
            return; // Stop further processing if fields are empty
        }

        // 2. Simulate user lookup and password validation
        const existingUsers = JSON.parse(localStorage.getItem('users')) || [];
        const user = existingUsers.find(u => u.username.toLowerCase() === data.username.toLowerCase());

        if (!user) {
            errors.push('Username not found. Please <a href="register.html">register</a>.');
        } else if (user.password !== data.password) {
            errors.push('Incorrect password.');
        }

        // --- Handle validation results ---
        if (errors.length > 0) {
            showErrors(errors);
        } else {
            // On success
            // Save the current user to the session
            sessionStorage.setItem('loggedInUser', user.username);

            console.log('Form submitted successfully!', data);
            showSuccessPopup();

            setTimeout(() => {
                // Check for a redirect URL from before login
                const intendedUrl = sessionStorage.getItem('redirectUrl');
                sessionStorage.removeItem('redirectUrl'); // Clean up the stored URL

                // Redirect to the intended page, or use role-based default
                const defaultUrl = user.username.toLowerCase() === 'admin' ? '/auth/admin.html' : '../../index.html';
                const redirectUrl = intendedUrl || defaultUrl;
                window.location.href = redirectUrl;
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
        if (successPopup && popupOverlay) {
            successPopup.classList.add('show');
            popupOverlay.classList.add('show');
        }
    }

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