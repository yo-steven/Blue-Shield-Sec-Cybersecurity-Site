document.addEventListener('DOMContentLoaded', () => {
    const mobileToggle = document.querySelector('.cyber-nav-mobile-toggle');
    const mobileMenu = document.querySelector('.cyber-nav-mobile');
    const mobileMenuIcon = mobileToggle.querySelector('i');
    let isMenuOpen = false;

    // Toggle mobile menu
    mobileToggle.addEventListener('click', () => {
        isMenuOpen = !isMenuOpen;
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = isMenuOpen ? 'hidden' : '';
        mobileMenuIcon.className = isMenuOpen ? 'fas fa-times' : 'fas fa-bars';
    });

    // Close mobile menu when clicking a link
    document.querySelectorAll('.cyber-nav-mobile .cyber-nav-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
            mobileMenuIcon.className = 'fas fa-bars';
            isMenuOpen = false;
        });
    });

    // Close mobile menu on window resize (if screen becomes larger)
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && isMenuOpen) {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
            mobileMenuIcon.className = 'fas fa-bars';
            isMenuOpen = false;
        }
    });
});