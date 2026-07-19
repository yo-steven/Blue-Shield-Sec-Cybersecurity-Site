document.addEventListener('DOMContentLoaded', function() {
    // Create hero particles
    const heroParticles = document.getElementById('hero-particles');
    if (heroParticles) {
        for (let i = 0; i < 50; i++) {
            createParticle(heroParticles);
        }
    }

    // Create binary rain effect
    createBinaryRain();
});

// Function to create binary rain effect
function createBinaryRain() {
    const binaryContainer = document.getElementById('hero-binary');
    if (!binaryContainer) return;

    const characters = '01';
    const columnCount = Math.floor(window.innerWidth / 30);

    for (let i = 0; i < columnCount; i++) {
        const binaryColumn = document.createElement('div');
        binaryColumn.classList.add('hero-binary-text');

        // Random position and delay
        binaryColumn.style.left = `${Math.random() * window.innerWidth}px`;
        binaryColumn.style.top = `${Math.random() * window.innerHeight}px`;

        // Generate random binary string
        let binaryString = '';
        const length = Math.floor(Math.random() * 20) + 10;
        for (let j = 0; j < length; j++) {
            binaryString += characters.charAt(Math.floor(Math.random() * characters.length));
        }

        binaryColumn.textContent = binaryString;
        binaryContainer.appendChild(binaryColumn);
    }
}





document.addEventListener('DOMContentLoaded', function() {
    // Animate mission cards on scroll
    const missionCards = document.querySelectorAll('.mission-card');

    if (missionCards.length > 0) {
        // Initial state for animation
        missionCards.forEach((card, index) => {
            card.style.opacity = "0";
            card.style.transform = "translateY(30px)";
            card.style.transition = `opacity 0.6s ease ${index * 0.2}s, transform 0.6s ease ${index * 0.2}s`;
        });

        // Create intersection observer to trigger animations
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = "1";
                    entry.target.style.transform = "translateY(0)";
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        // Observe each mission card
        missionCards.forEach(card => {
            observer.observe(card);
        });
    }
});



document.addEventListener('DOMContentLoaded', function() {
    // Service cards hover effect enhancement
    const serviceCards = document.querySelectorAll('.service-card');

    serviceCards.forEach(card => {
        // Add interactive cursor trail effect on hover
        card.addEventListener('mousemove', function(e) {
            const glowElement = this.querySelector('.service-glow');

            // Get cursor position relative to the card
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Update the glow position
            glowElement.style.opacity = "0.2";
            glowElement.style.background = `radial-gradient(
                circle at ${x}px ${y}px,
                rgba(0, 255, 179, 0.3) 0%,
                rgba(0, 163, 255, 0.2) 30%,
                transparent 70%
            )`;
        });

        // Reset the glow when cursor leaves
        card.addEventListener('mouseleave', function() {
            const glowElement = this.querySelector('.service-glow');
            glowElement.style.opacity = "0";

            // Reset to original style after animation
            setTimeout(() => {
                glowElement.style.background = `radial-gradient(
                    circle at center,
                    rgba(0, 163, 255, 0.3) 0%,
                    transparent 70%
                )`;
            }, 400);
        });
    });

    // Staggered animation on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animate-in');
                }, index * 150);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    // Initial state and observe each card
    serviceCards.forEach(card => {
        card.classList.add('card-initial');
        observer.observe(card);
    });

    // Add these styles dynamically for the animations
    const style = document.createElement('style');
    style.textContent = `
        .card-initial {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }

        .card-initial.featured {
            transform: translateY(20px);
        }

        .card-initial.animate-in {
            opacity: 1;
            transform: translateY(0);
        }

        .card-initial.featured.animate-in {
            transform: translateY(-10px);
        }
    `;
    document.head.appendChild(style);
});



document.addEventListener('DOMContentLoaded', function() {
    // Animate elements on scroll
    const animateElements = document.querySelectorAll('.intro-title, .intro-description, .resource-access-btn, .resource-type, .resource-graphic');

    // Set initial states
    animateElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
    });

    // Create intersection observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    // Observe elements
    animateElements.forEach(element => {
        observer.observe(element);
    });

    // Interactive effect for resource types
    const resourceTypes = document.querySelectorAll('.resource-type');

    resourceTypes.forEach(type => {
        type.addEventListener('mouseenter', function() {
            const icon = this.querySelector('i');
            icon.classList.add('fa-beat');
        });

        type.addEventListener('mouseleave', function() {
            const icon = this.querySelector('i');
            icon.classList.remove('fa-beat');
        });
    });
});


document.addEventListener('DOMContentLoaded', function() {
    // Simple fade-in animation for elements
    const elementsToAnimate = [
        document.querySelector('.section-title'),
        document.querySelector('.intro-text'),
        document.querySelector('.topics-preview'),
        document.querySelector('.explore-articles-btn')
    ];

    // Initial styles
    elementsToAnimate.forEach((element, index) => {
        if (element) {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            element.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
        }
    });

    // Observer to trigger animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    // Observe elements
    elementsToAnimate.forEach(element => {
        if (element) observer.observe(element);
    });

    // Floating effect for topic tags
    const topicTags = document.querySelectorAll('.topic-tag');

    topicTags.forEach((tag, index) => {
        tag.style.animationDelay = `${index * 0.5}s`;
        tag.classList.add('float-animation');
    });

    // Add style for floating animation
    const style = document.createElement('style');
    style.textContent = `
        .float-animation {
            animation: floatTag 3s infinite ease-in-out;
        }

        @keyframes floatTag {
            0%, 100% {
                transform: translateY(0);
            }
            50% {
                transform: translateY(-5px);
            }
        }
    `;
    document.head.appendChild(style);
});



document.addEventListener('DOMContentLoaded', function() {
    // Initialize main elements
    initContactSection();

    // Set up animations
    setupAnimations();

    // Add interactive effects
    addInteractiveEffects();
});

function initContactSection() {
    // Create the scan line element
    const scanLine = document.createElement('div');
    scanLine.classList.add('scan-line');
    document.querySelector('.contact-intro-section').appendChild(scanLine);

    // Create particle elements for cyber background
    createParticles();
}

function createParticles() {
    const section = document.querySelector('.contact-intro-section');

    // Create 20 subtle particle elements
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.classList.add('cyber-particle');

        // Random size between 2 and 5 pixels
        const size = Math.random() * 3 + 2;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        // Random position within the section
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        particle.style.left = `${posX}%`;
        particle.style.top = `${posY}%`;

        // Random color - either primary or accent with low opacity
        const useAccent = Math.random() > 0.5;
        const color = useAccent ? 'var(--cyber-accent)' : 'var(--cyber-primary)';
        particle.style.backgroundColor = color;
        particle.style.opacity = (Math.random() * 0.3 + 0.1).toString();

        // Random animation duration and delay
        const duration = Math.random() * 20 + 10;
        const delay = Math.random() * 5;
        particle.style.animation = `floatAnimation ${duration}s ${delay}s infinite alternate ease-in-out`;

        section.appendChild(particle);
    }

    // Add styles for particles
    const style = document.createElement('style');
    style.textContent = `
        .cyber-particle {
            position: absolute;
            border-radius: 50%;
            z-index: 1;
            box-shadow: 0 0 10px currentColor;
            pointer-events: none;
        }
    `;
    document.head.appendChild(style);
}

function setupAnimations() {
    // Elements to animate
    const elementsToAnimate = [
        document.querySelector('.contact-title'),
        document.querySelector('.contact-subtitle-container'),
        document.querySelectorAll('.contact-method-item'),
        document.querySelector('.contact-cta-button')
    ];

    // Set initial states for standard elements
    [elementsToAnimate[0], elementsToAnimate[1], elementsToAnimate[3]].forEach((element, index) => {
        if (element) {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = `opacity 0.6s ease ${index * 0.2}s, transform 0.6s ease ${index * 0.2}s`;
        }
    });

    // Set initial states for method items with staggered delay
    if (elementsToAnimate[2]) {
        elementsToAnimate[2].forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(30px)';
            item.style.transition = `opacity 0.6s ease ${(index * 0.15) + 0.4}s, transform 0.6s ease ${(index * 0.15) + 0.4}s`;
        });
    }

    // Create intersection observer for scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    // Observe standard elements
    [elementsToAnimate[0], elementsToAnimate[1], elementsToAnimate[3]].forEach(element => {
        if (element) {
            observer.observe(element);
        }
    });

    // Observe method items
    if (elementsToAnimate[2]) {
        elementsToAnimate[2].forEach(item => {
            observer.observe(item);
        });
    }
}

function addInteractiveEffects() {
    // CTA button effects
    const ctaButton = document.querySelector('.contact-cta-button');
    if (ctaButton) {
        // Add pulsing highlight effect every few seconds
        setInterval(() => {
            ctaButton.classList.add('pulse-highlight');

            // Remove class after animation completes
            setTimeout(() => {
                ctaButton.classList.remove('pulse-highlight');
            }, 1000);
        }, 5000);

        // Add mouseenter/mouseleave tracking for cursor position
        ctaButton.addEventListener('mouseenter', handleButtonHover);
        ctaButton.addEventListener('mousemove', handleButtonHover);
        ctaButton.addEventListener('mouseleave', () => {
            ctaButton.style.backgroundPosition = 'center';
        });
    }

    // Add glow to contact method icons on hover
    const methodItems = document.querySelectorAll('.contact-method-item');
    methodItems.forEach(item => {
        const iconContainer = item.querySelector('.contact-icon-container');

        item.addEventListener('mouseenter', () => {
            // Add an extra glow effect
            iconContainer.style.boxShadow = '0 0 25px var(--cyber-primary), inset 0 0 15px rgba(0, 255, 179, 0.2)';

            // Animate the icon with a small shake effect
            const icon = iconContainer.querySelector('i');
            icon.style.animation = 'iconShake 0.5s ease';

            // Reset animation after it completes
            setTimeout(() => {
                icon.style.animation = '';
            }, 500);
        });

        item.addEventListener('mouseleave', () => {
            iconContainer.style.boxShadow = '';
        });
    });

    // Add random scanner effect to cyber grid
    setInterval(() => {
        const section = document.querySelector('.contact-intro-section');
        const scanLine = document.createElement('div');
        scanLine.classList.add('random-scanner');

        // Random direction (horizontal or vertical)
        const isHorizontal = Math.random() > 0.5;

        if (isHorizontal) {
            scanLine.style.height = '1px';
            scanLine.style.width = '100%';
            scanLine.style.top = `${Math.random() * 100}%`;
            scanLine.style.left = '0';
        } else {
            scanLine.style.width = '1px';
            scanLine.style.height = '100%';
            scanLine.style.left = `${Math.random() * 100}%`;
            scanLine.style.top = '0';
        }

        // Random color
        const useAccent = Math.random() > 0.7;
        const color = useAccent ? 'var(--cyber-accent)' : 'var(--cyber-primary)';
        scanLine.style.backgroundColor = color;
        scanLine.style.opacity = '0.2';
        scanLine.style.boxShadow = `0 0 8px ${color}`;

        section.appendChild(scanLine);

        // Remove after animation
        setTimeout(() => {
            scanLine.remove();
        }, 1000);
    }, 2000);

    // Add style for random scanner
    const style = document.createElement('style');
    style.textContent = `
        .random-scanner {
            position: absolute;
            z-index: 1;
            pointer-events: none;
            animation: scannerFade 1s linear forwards;
        }

        @keyframes scannerFade {
            0% { opacity: 0; }
            20% { opacity: 0.6; }
            80% { opacity: 0.6; }
            100% { opacity: 0; }
        }

        @keyframes iconShake {
            0%, 100% { transform: rotate(0); }
            25% { transform: rotate(-5deg); }
            75% { transform: rotate(5deg); }
        }

        .pulse-highlight {
            animation: pulseHighlight 1s ease-in-out;
        }

        @keyframes pulseHighlight {
            0% { box-shadow: 0 0 20px rgba(0, 163, 255, 0.3); }
            50% { box-shadow: 0 0 30px rgba(0, 255, 179, 0.5); }
            100% { box-shadow: 0 0 20px rgba(0, 163, 255, 0.3); }
        }
    `;
    document.head.appendChild(style);
}

function handleButtonHover(e) {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();

    // Calculate relative position of cursor within button
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Convert to percentage
    const posX = Math.round((x / rect.width) * 100);
    const posY = Math.round((y / rect.height) * 100);

    // Update background position to create spotlight effect
    button.style.backgroundPosition = `${posX}% ${posY}%`;
}