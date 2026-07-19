document.addEventListener('DOMContentLoaded', () => {
    // Binary Rain Effect
    const createBinaryRain = () => {
        const binaryRain = document.querySelector('.binary-rain');
        const characters = '01';
        const numCharacters = 50;

        for (let i = 0; i < numCharacters; i++) {
            const char = document.createElement('span');
            char.className = 'binary-character';
            char.textContent = characters[Math.floor(Math.random() * characters.length)];
            char.style.left = `${Math.random() * 100}%`;
            char.style.animationDuration = `${3 + Math.random() * 2}s`;
            char.style.animationDelay = `${Math.random() * 2}s`;
            binaryRain.appendChild(char);
        }

        // Periodically update characters
        setInterval(() => {
            document.querySelectorAll('.binary-character').forEach(char => {
                if (Math.random() > 0.9) {
                    char.textContent = characters[Math.floor(Math.random() * characters.length)];
                }
            });
        }, 1000);
    };

    // Initialize effects
    createBinaryRain();

    // Glitch effect on hover
    const projectCards = document.querySelectorAll('.project-card');

    projectCards.forEach(card => {
        // Parallax effect for project cards
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
    
            // Calculate rotation based on mouse position
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 80;
            const rotateY = (centerX - x) / 80;
    
            // Apply transform
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    
            // Update hologram effect
            const hologram = card.querySelector('.project-hologram');
            const percentX = (x / rect.width) * 100;
            const percentY = (y / rect.height) * 100;
            hologram.style.background = `radial-gradient(circle at ${percentX}% ${percentY}%, 
                rgba(0, 255, 240, 0.15) 0%, 
                rgba(0, 255, 240, 0.05) 30%, 
                transparent 70%)`;
        });
    
        // Reset transform on mouse leave
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'none';
            const hologram = card.querySelector('.project-hologram');
            hologram.style.background = 'none';
        });
    
        // Glitch effect on image
        const image = card.querySelector('.project-image');
        card.addEventListener('mouseenter', () => {
            let glitchInterval = setInterval(() => {
                if (Math.random() > 0.9) {
                    image.style.transform = `translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px)`;
                    setTimeout(() => {
                        image.style.transform = 'none';
                    }, 50);
                }
            }, 100);
    
            card.addEventListener('mouseleave', () => {
                clearInterval(glitchInterval);
                image.style.transform = 'none';
            });
        });
    });
    
    // Create floating tech pills effect
    const techPills = document.querySelectorAll('.tech-pill');
    techPills.forEach(pill => {
        pill.addEventListener('mouseenter', () => {
            pill.style.transform = 'translateY(-5px)';
            pill.style.boxShadow = '0 5px 15px rgba(0, 255, 240, 0.3)';
        });
    
        pill.addEventListener('mouseleave', () => {
            pill.style.transform = 'none';
            pill.style.boxShadow = 'none';
        });
    });
    
    // Add scroll reveal animation
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '20px'
    };
    
    const projectObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                projectObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Initialize cards with hidden state
    projectCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';
        card.style.transition = 'all 0.5s linear';
        projectObserver.observe(card);
    });
    
    // Dynamic background grid animation
    const updateGrid = () => {
        const grid = document.querySelector('.neon-grid');
        const scrollPercent = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
        grid.style.transform = `perspective(500px) rotateX(60deg) translateY(${scrollPercent * 100}px)`;
    };
    
    window.addEventListener('scroll', updateGrid);
    
    // Create neon pulse effect for featured project
    const featuredProject = document.querySelector('.project-card.featured');
    if (featuredProject) {
        setInterval(() => {
            featuredProject.style.boxShadow = '0 0 30px rgba(0, 255, 240, 0.2)';
            setTimeout(() => {
                featuredProject.style.boxShadow = 'none';
            }, 500);
        }, 3000);
    }
});