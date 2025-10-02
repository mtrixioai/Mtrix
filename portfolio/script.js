document.addEventListener('DOMContentLoaded', () => {

    // --- Logout Function ---
    function logout() {
        sessionStorage.removeItem('loggedInUser');
        updateUserNav(); // Update the nav to show "Get Started"
        // Optional: Redirect to home page after logout
        // window.location.href = '/index.html';
    }

    // --- Dropdown and Logout Event Listeners ---
    const userProfile = document.getElementById('user-profile');
    const profileDropdown = document.getElementById('profile-dropdown');
    const logoutBtn = document.getElementById('logout-btn');

    if (userProfile) {
        userProfile.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent the window click event from firing immediately
            profileDropdown.classList.toggle('show');
            userProfile.classList.toggle('active');
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // --- User Authentication Display ---
    function updateUserNav() {
        const loggedInUser = sessionStorage.getItem('loggedInUser');
        const getStartedBtn = document.getElementById('get-started-btn');
        const userProfile = document.getElementById('user-profile');
        const profileUsername = document.getElementById('profile-username');

        if (loggedInUser) {
            // User is logged in
            if (getStartedBtn) getStartedBtn.style.display = 'none';
            if (userProfile) {
                userProfile.style.display = 'flex';
                if (profileUsername) profileUsername.textContent = loggedInUser;
            }
        } else {
            // User is not logged in
            if (getStartedBtn) getStartedBtn.style.display = 'block';
            if (userProfile) userProfile.style.display = 'none';
        }
    }

    // Run the check as soon as the page loads
    updateUserNav();

    // --- Redirect Logic for Auth ---
    // When the main "Get Started" button is clicked, save the current page URL
    const getStartedBtn = document.getElementById('get-started-btn');
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', function(e) {
            e.preventDefault();
            sessionStorage.setItem('redirectUrl', window.location.href);
            window.location.href = this.href;
        });
    }

    // Close dropdown if clicked outside
    window.addEventListener('click', () => {
        if (profileDropdown && profileDropdown.classList.contains('show')) {
            profileDropdown.classList.remove('show');
            userProfile.classList.remove('active');
        }
    });


    // --- Navbar Functionality ---
    const navbar = document.getElementById('navbar');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');

    // Sticky navbar on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Hamburger menu toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // --- Back to Top Button ---
    const backToTopButton = document.getElementById('back-to-top');

    if (backToTopButton) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopButton.classList.add('show');
            } else {
                backToTopButton.classList.remove('show');
            }
        });

        backToTopButton.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = backToTopButton.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    }


    // --- Testimonial Carousel ---
    async function initializeTestimonials() {
        const carousel = document.querySelector('.testimonial-carousel');
        if (!carousel) return;

        // Hardcoded quotes to pair with fetched user data
        const quotes = [
            "Amazing design services!",
            "They built us a fantastic website.",
            "High-quality content creation!"
        ];

        try {
            const response = await fetch('https://randomuser.me/api/?results=3');
            const data = await response.json();
            const users = data.results;

            let slidesHTML = '';
            users.forEach((user, index) => {
                const name = `${user.name.first} ${user.name.last}`;
                const image = user.picture.large;
                const quote = quotes[index % quotes.length]; // Use our quotes
                slidesHTML += `
                    <div class="testimonial-slide">
                        <img src="${image}" alt="${name}">
                        <p class="quote">"${quote}"</p>
                        <p class="name">- ${name}</p>
                    </div>
                `;
            });

            // Inject slides before the buttons
            carousel.insertAdjacentHTML('afterbegin', slidesHTML);

            // Now that slides exist, initialize the carousel logic
            const slides = document.querySelectorAll('.testimonial-slide');
            const nextBtn = document.querySelector('.carousel-nav.next');
            const prevBtn = document.querySelector('.carousel-nav.prev');
            let currentSlide = 0;
            let slideInterval;

            function showSlide(index) {
                slides.forEach((slide, i) => {
                    slide.classList.remove('active');
                    if (i === index) slide.classList.add('active');
                });
            }

            function nextSlide() {
                currentSlide = (currentSlide + 1) % slides.length;
                showSlide(currentSlide);
            }

            function resetInterval() {
                clearInterval(slideInterval);
                slideInterval = setInterval(nextSlide, 5000);
            }

            nextBtn.addEventListener('click', () => { nextSlide(); resetInterval(); });
            prevBtn.addEventListener('click', () => {
                currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                showSlide(currentSlide);
                resetInterval();
            });

            carousel.addEventListener('mouseenter', () => clearInterval(slideInterval));
            carousel.addEventListener('mouseleave', () => resetInterval());

            showSlide(0); // Show the first slide
            resetInterval(); // Start the auto-slide

        } catch (error) {
            console.error("Failed to load testimonials:", error);
            carousel.innerHTML = "<p>Could not load testimonials at this time.</p>";
        }
    }

    initializeTestimonials();
});