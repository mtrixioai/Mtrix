document.addEventListener('DOMContentLoaded', () => {

    // --- Scroll Spy ---
    const navLinks = document.querySelectorAll('.nav-menu a[href^="services.html#"], .nav-menu a[href^="#"]');
    const sections = document.querySelectorAll('section[id]');

    function updateActiveLink() {
        let index = sections.length;

        while (--index && window.scrollY + 100 < sections[index].offsetTop) {}

        navLinks.forEach((link) => link.classList.remove('active-link'));
        
        // Find the corresponding nav link
        const activeLink = document.querySelector(`.nav-menu a[href*="${sections[index].id}"]`);
        if(activeLink) {
            activeLink.classList.add('active-link');
        }
    }

    // Initial call and on scroll
    updateActiveLink();
    window.addEventListener('scroll', updateActiveLink);

    // Smooth scroll for internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Testimonials Slider ---
    const slider = document.querySelector('.testimonial-slider');
    if (slider) {
        const slides = slider.querySelectorAll('.testimonial-slide');
        const prevBtn = slider.querySelector('.slider-nav .prev');
        const nextBtn = slider.querySelector('.slider-nav .next');
        let currentSlide = 0;
        let slideInterval;

        function showSlide(index) {
            slides.forEach((slide, i) => {
                slide.classList.toggle('active', i === index);
            });
        }

        function next() {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }

        function prev() {
            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
            showSlide(currentSlide);
        }

        function startSlider() {
            slideInterval = setInterval(next, 4000); // Auto-slide every 4 seconds
        }

        function stopSlider() {
            clearInterval(slideInterval);
        }

        nextBtn.addEventListener('click', () => { stopSlider(); next(); startSlider(); });
        prevBtn.addEventListener('click', () => { stopSlider(); prev(); startSlider(); });
        slider.addEventListener('mouseenter', stopSlider);
        slider.addEventListener('mouseleave', startSlider);

        showSlide(currentSlide); // Show the initially active slide
        startSlider();
    }

    // --- Services Overview "View More" / "Hide" ---
    const serviceCards = document.querySelectorAll('#services_overview .overview-card');
    const viewMoreBtn = document.getElementById('view-more-services');
    const hideBtn = document.getElementById('hide-services');
    const hiddenCards = document.querySelectorAll('.hidden-service');

    // Function to show extra services
    function showExtraServices() {
        hiddenCards.forEach(card => {
            card.style.display = 'block';
        });
        viewMoreBtn.style.display = 'none';
        hideBtn.style.display = 'inline-block';
    }

    // Function to hide extra services
    function hideExtraServices() {
        hiddenCards.forEach(card => {
            card.style.display = 'none';
        });
        viewMoreBtn.style.display = 'inline-block';
        hideBtn.style.display = 'none';
    }

    // Hide cards initially
    hideExtraServices();

    // If there are no hidden cards to begin with, hide the whole button container
    if (hiddenCards.length === 0) {
        if(viewMoreBtn) viewMoreBtn.parentElement.style.display = 'none';
    }

    // Add event listeners
    if (viewMoreBtn) {
        viewMoreBtn.addEventListener('click', showExtraServices);
    }
    if (hideBtn) {
        hideBtn.addEventListener('click', hideExtraServices);
    }

    // --- Dynamic Pricing Plan Display ---
    const planButtons = document.querySelectorAll('.overview-card .btn-plan');
    const pricingGroups = document.querySelectorAll('.pricing-service-group');
    const pricingSection = document.getElementById('pricing');

    planButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();

            const targetId = button.getAttribute('href');
            const targetGroup = document.querySelector(targetId);

            // Hide all pricing groups first
            pricingGroups.forEach(group => {
                group.style.display = 'none';
            });

            // Show the target pricing group
            if (targetGroup) {
                targetGroup.style.display = 'block';
            }

            // Scroll to the main pricing section
            if (pricingSection) {
                pricingSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // --- Service Inquiry Modal ---
    const modal = document.getElementById('serviceInquiryModal');
    const closeModalBtn = modal.querySelector('.close-modal-btn');
    const inquiryForm = document.getElementById('inquiryForm');
    const getStartedBtns = document.querySelectorAll('.pricing-card .btn-get-started');

    // Function to open the modal
    function openModal(service, plan, price) {
        // Pre-fill the form's hidden fields
        document.getElementById('inquiryService').value = service;
        document.getElementById('inquiryPlan').value = plan;

        // Populate the visible summary
        document.getElementById('summaryService').textContent = service;
        document.getElementById('summaryPlan').textContent = plan;
        // Use innerHTML to correctly render the <span> inside the price
        document.getElementById('summaryPrice').innerHTML = price;

        // Pre-fill user name if logged in
        const loggedInUser = sessionStorage.getItem('loggedInUser');
        if (loggedInUser && loggedInUser !== 'admin') {
            document.getElementById('inquiryName').value = loggedInUser;
        }

        modal.style.display = 'flex';
    }

    // Function to close the modal
    function closeModal() {
        modal.style.display = 'none';
        inquiryForm.reset(); // Clear the form for the next use
    }

    // Add click event to all "Get Started" buttons
    getStartedBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Check if user is logged in from session storage
            const loggedInUser = sessionStorage.getItem('loggedInUser');

            if (loggedInUser) {
                // If logged in, open the inquiry modal
                const service = btn.dataset.service;
                const plan = btn.dataset.plan;
                const priceElement = btn.closest('.pricing-card').querySelector('.price');
                const price = priceElement ? priceElement.innerHTML : 'N/A';
                openModal(service, plan, price);
            } else {
                // If not logged in, redirect to the login page
                sessionStorage.setItem('redirectUrl', window.location.href);
                window.location.href = '../auth/login.html'; // Redirect to login
            }
        });
    });

    // Event listeners for closing the modal
    closeModalBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Handle form submission
    inquiryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const submitButton = inquiryForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Sending...';

        // --- EmailJS Integration ---
        // IMPORTANT: Replace with your actual IDs from your EmailJS account
        const emailjsServiceId = 'service_g84hcx5';       // Paste your Service ID here (starts with 'service_...')
        const notificationTemplateId = 'template_8bsmrn8'; // Paste the template ID for the email sent TO YOU
        const confirmationTemplateId = 'template_uygljgg'; // Paste the template ID for the email sent TO THE USER
        const emailjsPublicKey = 'XE4L6lUGJRsQOmViu';       // Paste your Public Key here

        emailjs.init(emailjsPublicKey);

        const priceText = document.getElementById('summaryPrice').innerText;

        // Gather form data for the templates
        const templateParams = {
            name: document.getElementById('inquiryName').value,
            contact: document.getElementById('inquiryContact').value,
            user_email: document.getElementById('inquiryEmail').value,
            service: document.getElementById('inquiryService').value,
            plan: document.getElementById('inquiryPlan').value,
            price: priceText,
            details: document.getElementById('inquiryDetails').value || 'No additional details provided.'
        };

        // Send both emails
        Promise.all([
            // 1. Send notification email to you
            emailjs.send(emailjsServiceId, notificationTemplateId, templateParams),
            // 2. Send confirmation email to the user
            emailjs.send(emailjsServiceId, confirmationTemplateId, templateParams)
        ]).then((responses) => {
            console.log('SUCCESS!', responses);
            // Show success message inside the modal
            inquiryForm.innerHTML = `<div class="form-success-message">
                <h3>Thank You!</h3>
                <p>Your inquiry has been sent. A confirmation email is on its way to you.</p>
            </div>`;
            // Close modal after a delay
            setTimeout(closeModal, 4000);
        }, (error) => {
            console.log('FAILED...', error);
            // Show an error message inside the modal
            inquiryForm.innerHTML = `<div class="form-error-message" style="display: block; text-align: center;"><h3>Oops!</h3><p>Something went wrong. Please try again or contact us directly.</p></div>`;
            // Re-enable the button on failure
            submitButton.disabled = false;
            submitButton.textContent = 'Submit Inquiry';
        });
    });
});