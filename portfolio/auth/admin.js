document.addEventListener('DOMContentLoaded', async () => {
    const loggedInUser = sessionStorage.getItem('loggedInUser');
    const logoutButton = document.getElementById('logoutButton');

    // --- Security Check ---
    // If no one is logged in, or the logged-in user is not 'admin', redirect to home.
    if (loggedInUser !== 'admin') {
        alert('Access Denied. You must be an admin to view this page.');
        window.location.href = '../../index.html';
        return; // Stop executing the rest of the script
    }

    // Ensure the user database is loaded before trying to display it
    await initializeUserDatabase();

    // --- Populate User Table ---
    const userTableBody = document.querySelector('#userTable tbody');
    const allUsers = JSON.parse(localStorage.getItem('users')) || [];

    if (allUsers.length > 0) {
        allUsers.forEach(user => {
            const row = document.createElement('tr');

            // Create a cell for each piece of user data
            const usernameCell = document.createElement('td');
            usernameCell.textContent = user.username;

            const emailCell = document.createElement('td');
            emailCell.textContent = user.email;

            const passwordCell = document.createElement('td');
            passwordCell.textContent = user.password; // Displaying for demo purposes

            // Append cells to the row
            row.appendChild(usernameCell);
            row.appendChild(emailCell);
            row.appendChild(passwordCell);

            // Append the row to the table body
            userTableBody.appendChild(row);
        });
    }

    // --- Logout Logic ---
    logoutButton.addEventListener('click', () => {
        sessionStorage.removeItem('loggedInUser'); // Clear the session
        alert('You have been logged out.');
        window.location.href = '../../index.html'; // Redirect to home
    });

    /**
     * Fetches initial user data from a JSON file and populates localStorage
     * if it's currently empty or missing the admin. This ensures consistency.
     */
    async function initializeUserDatabase() {
        const usersInStorage = JSON.parse(localStorage.getItem('users')) || [];
        // If storage is empty OR the default admin user is missing, reload from the file.
        const isAdminPresent = usersInStorage.some(user => user.username.toLowerCase() === 'admin');

        if (usersInStorage.length === 0 || !isAdminPresent) {
            console.log('Admin page: LocalStorage is empty or admin is missing. Reloading from database.json...');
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