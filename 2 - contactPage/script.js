
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    const loading = document.querySelector('.form-loading');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form values
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        // Basic client-side validation
        if (!name || !email || !message) {
            alert('Please fill out all fields');
            return;
        }

        // Simple email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address');
            return;
        }

        // Show loading and disable inputs to prevent multiple submissions
        loading.classList.add('active');
        document.getElementById('name').disabled = true;
        document.getElementById('email').disabled = true;
        document.getElementById('message').disabled = true;

        try {
            // Send data to the server
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, message }),
            });

            const data = await response.json();

            if (data.success) {
                // Success - redirect to thank you page
                window.location.href = '/thankYou';
            } else {
                // Server returned an error
                alert(data.error || 'Error sending message. Please try again.');
                // Re-enable form if rate limited
                document.getElementById('name').disabled = false;
                document.getElementById('email').disabled = false;
                document.getElementById('message').disabled = false;
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error sending message. Please try again.');
        } finally {
            // Hide loading
            loading.classList.remove('active');
        }
    });
});
