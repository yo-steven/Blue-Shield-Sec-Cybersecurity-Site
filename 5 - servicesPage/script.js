// Premier Services Card Functionality
 const premierServiceCards = document.querySelectorAll('.premier-service-card');
 const premierServicePopups = document.querySelectorAll('.premier-service-popup-overlay');
 const premierServiceCloseButtons = document.querySelectorAll('.premier-service-popup-close');

 premierServiceCards.forEach(card => {
   card.addEventListener('click', () => {
     const service = card.getAttribute('data-service');
     const popup = document.getElementById(`${service}-popup`);

     if (popup) {
       popup.classList.add('active');
       document.body.style.overflow = 'hidden';

       // Add entrance animation for popup content
       setTimeout(() => {
         const popupContent = popup.querySelector('.premier-service-popup');
         popupContent.style.transform = 'translateY(0)';
         popupContent.style.opacity = '1';
       }, 50);
     }
   });
 });

 premierServiceCloseButtons.forEach(button => {
   button.addEventListener('click', (e) => {
     e.stopPropagation();
     const popup = button.closest('.premier-service-popup-overlay');

     if (popup) {
       const popupContent = popup.querySelector('.premier-service-popup');
       popupContent.style.transform = 'translateY(50px)';
       popupContent.style.opacity = '0';

       setTimeout(() => {
         popup.classList.remove('active');
         document.body.style.overflow = 'auto';
       }, 300);
     }
   });
 });

 premierServicePopups.forEach(popup => {
   popup.addEventListener('click', (e) => {
     if (e.target === popup) {
       const popupContent = popup.querySelector('.premier-service-popup');
       popupContent.style.transform = 'translateY(50px)';
       popupContent.style.opacity = '0';

       setTimeout(() => {
         popup.classList.remove('active');
         document.body.style.overflow = 'auto';
       }, 300);
     }
   });
 });

 // Additional Services Card Functionality
 const additionalServiceCards = document.querySelectorAll('.additional-service-card');
 const additionalServicePopups = document.querySelectorAll('.additional-service-popup-overlay');
 const additionalServiceCloseButtons = document.querySelectorAll('.additional-service-popup-close');

 additionalServiceCards.forEach(card => {
   card.addEventListener('click', () => {
     const service = card.getAttribute('data-service');
     const popup = document.getElementById(`${service}-popup`);

     if (popup) {
       popup.classList.add('active');
       document.body.style.overflow = 'hidden';

       // Add entrance animation for popup content
       setTimeout(() => {
         const popupContent = popup.querySelector('.additional-service-popup');
         popupContent.style.transform = 'translateY(0)';
         popupContent.style.opacity = '1';
       }, 50);
     }
   });
 });

 additionalServiceCloseButtons.forEach(button => {
   button.addEventListener('click', (e) => {
     e.stopPropagation();
     const popup = button.closest('.additional-service-popup-overlay');

     if (popup) {
       const popupContent = popup.querySelector('.additional-service-popup');
       popupContent.style.transform = 'translateY(50px)';
       popupContent.style.opacity = '0';

       setTimeout(() => {
         popup.classList.remove('active');
         document.body.style.overflow = 'auto';
       }, 300);
     }
   });
 });

 additionalServicePopups.forEach(popup => {
   popup.addEventListener('click', (e) => {
     if (e.target === popup) {
       const popupContent = popup.querySelector('.additional-service-popup');
       popupContent.style.transform = 'translateY(50px)';
       popupContent.style.opacity = '0';

       setTimeout(() => {
         popup.classList.remove('active');
         document.body.style.overflow = 'auto';
       }, 300);
     }
   });
 });

 // Floating Elements Animation
 const floatingElements = document.querySelectorAll('.services-page-floating-element');

 floatingElements.forEach((element, index) => {
   const randomX = Math.random() * 100 - 50;
   const randomY = Math.random() * 100 - 50;
   const randomRotate = Math.random() * 360;
   const randomDelay = Math.random() * 5;

   element.style.setProperty('--random-x', `${randomX}px`);
   element.style.setProperty('--random-y', `${randomY}px`);
   element.style.setProperty('--random-rotate', `${randomRotate}deg`);
   element.style.animationDelay = `${randomDelay}s`;
 });

 // Card hover effects enhancement
 const allServiceCards = [...premierServiceCards, ...additionalServiceCards];

 allServiceCards.forEach(card => {
   card.addEventListener('mouseenter', () => {
     card.classList.add('hovered');
   });

   card.addEventListener('mouseleave', () => {
     card.classList.remove('hovered');
   });
 });

 // Add some interactive elements to make the page more dynamic
 document.addEventListener('DOMContentLoaded', () => {
   // Animate title elements on page load
   const titles = document.querySelectorAll('.premier-services-title, .additional-services-title, .contact-cta-title');

   titles.forEach((title, index) => {
     setTimeout(() => {
       title.style.opacity = '1';
       title.style.transform = 'translateY(0)';
     }, 300 + (index * 200));
   });
 });