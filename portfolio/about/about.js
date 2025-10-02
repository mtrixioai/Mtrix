document.addEventListener('DOMContentLoaded', () => {

    // --- Scroll Reveal Animation ---
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Stop observing once visible
            }
        });
    }, {
        root: null, // viewport
        threshold: 0.1, // 10% of the element must be visible
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });


    // --- Team Member Modal Logic ---
    const teamCards = document.querySelectorAll('.team-member-card');
    const modal = document.getElementById('teamModal');
    const closeModalBtn = modal.querySelector('.close-modal-btn');

    // Check if modal and cards exist
    if (modal && teamCards.length > 0) {
        const modalImage = document.getElementById('modalImage');
        const modalName = document.getElementById('modalName');
        const modalRole = document.getElementById('modalRole');
        const modalSkills = document.getElementById('modalSkills');
        const modalBio = document.getElementById('modalBio');

        teamCards.forEach(card => {
            card.addEventListener('click', () => {
                // Populate modal with data from data-* attributes
                modalImage.src = card.querySelector('img').src;
                modalName.textContent = card.dataset.name;
                modalRole.textContent = card.dataset.role;
                modalSkills.textContent = card.dataset.skills;
                modalBio.textContent = card.dataset.bio;

                // Show the modal
                modal.classList.add('show');
            });
        });

        // Function to close the modal
        const closeModal = () => {
            modal.classList.remove('show');
        };

        // Event listeners for closing the modal
        closeModalBtn.addEventListener('click', closeModal);

        modal.addEventListener('click', (e) => {
            // Close if the outer modal container (the overlay) is clicked
            if (e.target === modal) {
                closeModal();
            }
        });
    } else {
        console.log("Team modal or team cards not found on this page.");
    }

});