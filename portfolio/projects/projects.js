document.addEventListener('DOMContentLoaded', () => {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const loadMoreButton = document.getElementById('load-more');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filter = button.getAttribute('data-filter');

            // Show/hide gallery items
            galleryItems.forEach(item => {
                if (filter === 'all' || item.getAttribute('data-category') === filter) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
    let itemsToShow = 6;
    const initialItems = Array.from(galleryItems).slice(0, itemsToShow);
        initialItems.forEach(item => item.classList.remove('hidden'));
    loadMoreButton.addEventListener('click', () => {
        let hiddenItems = Array.from(galleryItems).filter(item => item.classList.contains('hidden'));
            hiddenItems.slice(0, 3).forEach(item => {
                item.classList.remove('hidden');
                itemsToShow +=1
            });
            hiddenItems = Array.from(galleryItems).filter(item => item.classList.contains('hidden'));
            if (hiddenItems.length === 0) {
                loadMoreButton.style.display = 'none';
            }
        });
});