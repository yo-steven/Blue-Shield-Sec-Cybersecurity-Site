document.addEventListener('DOMContentLoaded', function() {
    const fadeElements = document.querySelectorAll('.about-page-fade-in');

    // Initial animation for elements in viewport
    fadeElements.forEach(element => {
        if (isElementInViewport(element)) {
            element.style.opacity = '1';
        }
    });

    // Animation on scroll
    window.addEventListener('scroll', function() {
        fadeElements.forEach(element => {
            if (isElementInViewport(element) && element.style.opacity !== '1') {
                element.style.opacity = '1';
            }
        });
    });

    // Create floating particles for header
    const headerParticles = document.createElement('div');
    headerParticles.className = 'about-page-header-particles';
    const headerSection = document.querySelector('.about-page-header-section');
    if (headerSection) {
        headerSection.appendChild(headerParticles);

        // Create particles
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('span');
            particle.className = 'about-page-header-particle';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDuration = 15 + Math.random() * 10 + 's';
            particle.style.animationDelay = Math.random() * 5 + 's';
            headerParticles.appendChild(particle);
        }
    }

    // Create large shield in header
    const headerShieldLarge = document.createElement('i');
    headerShieldLarge.className = 'fas fa-shield-alt about-page-header-shield-large';
    if (headerSection) {
        headerSection.appendChild(headerShieldLarge);
    }

    // Create floating cybersecurity icons for intro section
    const introSection = document.querySelector('.about-page-intro-section');
    if (introSection) {
        const introFloatingIcons = document.createElement('div');
        introFloatingIcons.className = 'about-page-intro-floating-icons';
        introSection.appendChild(introFloatingIcons);

        // Icons to add
        const icons = ['fas fa-lock', 'fas fa-user-shield', 'fas fa-key', 'fas fa-fingerprint'];
        const positions = [
            {top: '10%', left: '10%'},
            {top: '80%', left: '5%'},
            {top: '30%', left: '90%'},
            {top: '70%', left: '95%'}
        ];

        // Add icons
        for (let i = 0; i < 4; i++) {
            const icon = document.createElement('i');
            icon.className = icons[i] + ' about-page-intro-floating-icon';
            icon.style.top = positions[i].top;
            icon.style.left = positions[i].left;
            icon.style.fontSize = (1 + Math.random() * 2) + 'rem';
            icon.style.animationDuration = (15 + Math.random() * 10) + 's';
            icon.style.animationDelay = (Math.random() * 5) + 's';
            introFloatingIcons.appendChild(icon);
        }

        // Add background grid
        const introBackgroundGrid = document.createElement('div');
        introBackgroundGrid.className = 'about-page-intro-background-grid';
        introSection.appendChild(introBackgroundGrid);
    }

    // Add BG elements to story section
    const storySection = document.querySelector('.about-page-story-section');
    if (storySection) {
        const storySectionBg = document.createElement('div');
        storySectionBg.className = 'about-page-story-section-bg';
        storySection.appendChild(storySectionBg);

        const storySectionShield = document.createElement('i');
        storySectionShield.className = 'fas fa-shield-alt about-page-story-section-shield';
        storySection.appendChild(storySectionShield);

        // Add timeline connector elements
        const timelineItems = document.querySelectorAll('.about-page-story-item');
        timelineItems.forEach((item, index) => {
            // Add timeline date
            const timelineDate = document.createElement('div');
            timelineDate.className = 'about-page-timeline-date';
            timelineDate.textContent = 'Phase ' + (index + 1);
            item.appendChild(timelineDate);

            // Add connector line
            const connector = document.createElement('div');
            connector.className = 'about-page-story-connector';
            item.appendChild(connector);
        });
    }

    // Add background elements to mission section
    const missionSection = document.querySelector('.about-page-mission-section');
    if (missionSection) {
        const missionBgShape = document.createElement('div');
        missionBgShape.className = 'about-page-mission-bg-shape';
        missionSection.appendChild(missionBgShape);

        const missionBgShape2 = document.createElement('div');
        missionBgShape2.className = 'about-page-mission-bg-shape-2';
        missionSection.appendChild(missionBgShape2);

        const missionLines = document.createElement('div');
        missionLines.className = 'about-page-mission-lines';
        missionSection.appendChild(missionLines);
    }

    // Enhance intro photo with visual elements
    const introPhotoElement = document.querySelector('.about-page-intro-photo');
    if (introPhotoElement) {
        const photoContainer = document.createElement('div');
        photoContainer.className = 'about-page-intro-photo-container';
        introPhotoElement.parentNode.insertBefore(photoContainer, introPhotoElement);
        photoContainer.appendChild(introPhotoElement);

        // Add ring around photo
        const photoRing = document.createElement('div');
        photoRing.className = 'about-page-intro-photo-ring';
        photoContainer.appendChild(photoRing);

        // Add sparkle
        const sparkle = document.createElement('div');
        sparkle.className = 'about-page-intro-photo-sparkle';
        photoContainer.appendChild(sparkle);
        
    }

    // Animated counter for stats
    const statNumbers = document.querySelectorAll('.about-page-stat-number');
    statNumbers.forEach(stat => {
        const targetValue = parseInt(stat.dataset.count);
        let currentValue = 0;

        // Only start counter when in viewport
        const observerCallback = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const interval = setInterval(() => {
                        currentValue += Math.ceil(targetValue / 50);
                        if (currentValue >= targetValue) {
                            currentValue = targetValue;
                            clearInterval(interval);
                        }
                        stat.textContent = currentValue;
                    }, 30);
                    statObserver.unobserve(stat);
                }
            });
        };

        const statObserver = new IntersectionObserver(observerCallback, {
            threshold: 0.5
        });

        statObserver.observe(stat);
    });

    // Helper function to check if element is in viewport
    function isElementInViewport(el) {
        const rect = el.getBoundingClientRect();
        return (
            rect.top <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.bottom >= 0
        );
    }
});