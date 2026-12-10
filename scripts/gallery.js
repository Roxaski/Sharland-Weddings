const header = document.querySelector('header');
const gallery = document.querySelector('.gallery');
const galleryImgs = document.querySelectorAll('.gallery img');
const overlay = document.querySelector('.overlay');
const lightboxImg = document.querySelector('.lightbox img');
const previousBtn = document.querySelector('.previous');
const nextBtn = document.querySelector('.next');
const sizes="(max-width: 1145px) calc(100vw - 1.5rem), 65vw";

let zoomAmount;
let imgBounceBack;

// checks if the device supports hover and sets the scale value accordingly
if(window.matchMedia('(hover: hover)').matches) {
    zoomAmount = 1.25;
} else {
    zoomAmount = 1.75;
};

/*
    adds a bounce back animation to the first and last lightbox images, 
    sets and clears a timeout along with returning early if reduced animation is active
*/
function imgBounce(bounceDistance) {
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    };

    clearTimeout(imgBounceBack);

    lightboxImg.style.transform = `translateX(${bounceDistance}px)`;

    imgBounceBack = setTimeout(() => {
        lightboxImg.style.transform = '';
    }, 300);
};

// keeps track of which image was clicked
let currentImg = 0;

// creates new image variables in order to preload them when the lightbox is active
let preloadPreviousImg = new Image();
let preloadNextImg = new Image();

// creates an array of the images within the gallery
const galleryImgArray = Array.from(galleryImgs);

// sets the lightbox images src and srcset in order to provide the appropriate image
function setLightboxImg() {
    const img = galleryImgArray[currentImg];
    lightboxImg.src = img.src;
    lightboxImg.srcset = img.srcset;
    lightboxImg.alt = img.alt;
};

/*
    displays the lightbox along with disabling the scroll while lightbox is open,
    also disables the buttons on the first and last lightbox images, and disables focus on elements outside the lightbox
*/

function openLightBox(e) {
    // checks if the target is an image within the gallery
    if(e.target.tagName === 'IMG') {
        document.body.classList.add('lightbox-no-scroll');

        // disables everything inside the header and gallery while the lightbox is open
        header.inert = true;
        gallery.inert = true;

        // stores the value of the current image that was clicked on from the array
        currentImg = galleryImgArray.indexOf(e.target);

        setLightboxImg();
        preloadAdjacentImgs();
        
        overlay.classList.add('active');
        lightboxImg.classList.add('active');

        // only displays the lightbox buttons once the lightbox img is loaded
        lightboxImg.onload = lightboxBtns;
    };
};

// hides one of the lightbox buttons depending on the position of the image within the array
function lightboxBtns() {
    if(currentImg === 0) {
        previousBtn.classList.remove('active');
    } else {
        previousBtn.classList.add('active');
    };

    if(currentImg === galleryImgArray.length - 1) {
        nextBtn.classList.remove('active');
    } else {
        nextBtn.classList.add('active');
    };
};

// preloads the adjacent photos within the lightbox
function preloadAdjacentImgs() {
    if(currentImg > 0) {
        preloadPreviousImg.sizes = sizes;
        preloadPreviousImg.srcset = galleryImgArray[currentImg - 1].srcset;
        preloadPreviousImg.src = galleryImgArray[currentImg - 1].src;
    };

    if(currentImg < galleryImgArray.length - 1) {
        preloadNextImg.sizes = sizes;
        preloadNextImg.srcset = galleryImgArray[currentImg + 1].srcset;
        preloadNextImg.src = galleryImgArray[currentImg + 1].src;
    };
};

// stores the button timeout when zooming out of a lightbox image to display buttons again
let btnTimer;

// closes the lightbox, also resets values and remove classes
function closeLightbox () {
    header.inert = false;
    gallery.inert = false;
    document.body.classList.remove('lightbox-no-scroll');
    overlay.classList.remove('active');
    lightboxImg.classList.remove('zoom');
    lightboxImg.style.transform = '';
    imgPositionX = 0;
    imgPositionY = 0;
    lightboxImg.classList.remove('active');
    lightboxImg.removeAttribute('srcset');
    lightboxImg.removeAttribute('src');
    lightboxImg.removeAttribute('alt');
    previousBtn.classList.remove('active');
    nextBtn.classList.remove('active');

    // checks if the user has a pointer device and if so then it adds focus onto the last image that it was on
    if(window.matchMedia('(hover: hover)').matches) {
        const img = galleryImgArray[currentImg];
        img.focus();
    };

    // clears the timeout when the lightbox is closed
    clearTimeout(btnTimer);
};

// listens for a double click on the lightbox image and toggles the zoom class accordingly
lightboxImg.addEventListener('dblclick', () => {
    lightboxImg.classList.toggle('zoom');

    // clears the timer before starting a new one
    clearTimeout(btnTimer);

    // checks if the image contains the zoom class and removes the buttons accordingly
    if(lightboxImg.classList.contains('zoom')) {
        previousBtn.classList.remove('active');
        nextBtn.classList.remove('active');
    } else {
        // sets the transform to an empty string to clear it and resets the position back to 0
        lightboxImg.style.transform = '';
        imgPositionX = 0;
        imgPositionY = 0;

        // else it only shows appropriate ones from the function that was called after a 300ms delay
        btnTimer = setTimeout(() => {
            lightboxBtns();
        }, 300);
    };
});

// lightbox click event listeners for mouse
gallery.addEventListener('click', (e) => {
    openLightBox(e);
});

overlay.addEventListener('click', () => {
    closeLightbox();
});

previousBtn.addEventListener('click', () => {
    if(lightboxImg.classList.contains('zoom')) {
        return;
    };

    currentImg--;

    setLightboxImg();
    lightboxBtns();
    preloadAdjacentImgs();
});

nextBtn.addEventListener('click', () => {
    if(lightboxImg.classList.contains('zoom')) {
        return;
    };

    currentImg++;

    setLightboxImg();
    lightboxBtns();
    preloadAdjacentImgs();
});

// lightbox click event listeners for keyboard
window.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && lightboxImg.classList.contains('active')) {
        closeLightbox();
        return;
    };

    if(lightboxImg.classList.contains('zoom')) {
        return;
    };

    if(e.key === 'ArrowLeft' && lightboxImg.classList.contains('active')) {
        if(currentImg === 0) {
            // checks if the key being held does not repeat and runs the function with the desired parameter value
            if(!e.repeat) {
                imgBounce(15);
            };

            // returns so that the current image stays within the range of images inside the gallery
            return;
        };

        currentImg--;

        setLightboxImg();
        lightboxBtns();
        preloadAdjacentImgs();
    } 
    else if(e.key === 'ArrowRight' && lightboxImg.classList.contains('active')) {
        if(currentImg === galleryImgArray.length - 1) {
            // checks if the key being held does not repeat and runs the function with the desired parameter value
            if(!e.repeat) {
                imgBounce(-15);
            };

            // returns so that the current image stays within the range of images inside the gallery
            return;
        };

        currentImg++;

        setLightboxImg();
        lightboxBtns();
        preloadAdjacentImgs();
    };
});

gallery.addEventListener('keydown', (e) => {
    if(e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightBox(e);
    };
});

let screenTapStartX;
let screenTapStartY;
let screenTap;
let screenTapEnd;
let imgPositionX = 0;
let imgPositionY = 0;
let currentPositionX;
let currentPositionY;
let imageClampX;
let imageClampY;
let positionCheckX;
let positionCheckY;
let imgMovementX;
let imgMovementY;

lightboxImg.addEventListener('touchstart', (e) => {
    // the position of the initial tap on the screen for both x and y axis
    screenTapStartX = e.touches[0].clientX;
    screenTapStartY = e.touches[0].clientY;

    // calculates the width of the image x the zoom amount - the image width to which it then gets divided by two
    imageClampX = ((lightboxImg.offsetWidth * zoomAmount - lightboxImg.offsetWidth) / 2);
    
    // calculates the height of the image x the zoom amount - the image height to which it then gets divided by two
    imageClampY = ((lightboxImg.offsetHeight * zoomAmount - lightboxImg.offsetHeight) / 2);

    // checks if the image is zoomed, and adds the drag class once at the start of touch
    if(lightboxImg.classList.contains('zoom')) {
        lightboxImg.classList.add('drag');
    };

    /*
        added passive : true to try and get better touch performance by allowing for smoother scrolling,
        as this tells the browser that preventDefault() won't be called which allows touch movements to happen faster in the code
    */
}, { passive: true });

let animationScheduled = false;
let animationFrameID;

lightboxImg.addEventListener('touchmove', (e) => {
    if(!lightboxImg.classList.contains('zoom')) {
        return;
    };

    // gets the position of where the screen was tapped for both x and y axis
    currentPositionX = e.touches[0].clientX;
    currentPositionY = e.touches[0].clientY;

    // checks if an animation is scheduled
    if(!animationScheduled) {
        animationFrameID = window.requestAnimationFrame(() => {

            // calculates and stores the value of x and y's current position, minus where the screen was initially tapped
            imgMovementX = currentPositionX - screenTapStartX;
            imgMovementY = currentPositionY - screenTapStartY;

            // stores the value of the last image position plus how much it's moved on the X-Axis
            positionCheckX = imgPositionX + imgMovementX;
            // stores the value of the last image position plus how much it's moved on the Y-Axis
            positionCheckY = imgPositionY + imgMovementY;

            /*
                checks if the saved image position is greater or less than the image clamp,
                and if so makes it equal to the value of the clamp on both the X and Y axis
            */
            if(positionCheckX > imageClampX) {
                positionCheckX = imageClampX;
            } else if (positionCheckX < -imageClampX) {
                positionCheckX = -imageClampX;
            };

            if(positionCheckY > imageClampY) {
                positionCheckY = imageClampY;
            } else if (positionCheckY < -imageClampY) {
                positionCheckY = -imageClampY;
            };

            // moves the position of the image on both axis and adjusts the zoom amount accordingly
            lightboxImg.style.transform = `translate(${positionCheckX}px, ${positionCheckY}px) scale(${zoomAmount})`;
            
            animationScheduled = false;
        });
        animationScheduled = true;
    };
}, { passive: true });

lightboxImg.addEventListener('touchend', (e) => {
    // cancels the requested animation frame on touchend
    cancelAnimationFrame(animationFrameID);

    // sets the schedule animation back to false
    animationScheduled = false;

    // removes the drag class to allow the image to transition while it's zoomed
    lightboxImg.classList.remove('drag');

    // calculates and stores the value of how far the image travelled from the position of 0 on the x and y axis
    imgPositionX = imgPositionX + (e.changedTouches[0].clientX - screenTapStartX);
    imgPositionY = imgPositionY + (e.changedTouches[0].clientY - screenTapStartY);

    /*
        checks if the saved image position is greater or less than the image clamp,
        and if so makes it equal to the value of the clamp on both the X and Y axis
    */
    if(imgPositionX > imageClampX) {
        imgPositionX = imageClampX;
    } else if (imgPositionX < -imageClampX) {
        imgPositionX = -imageClampX;
    };

    if(imgPositionY > imageClampY) {
        imgPositionY = imageClampY;
    } else if (imgPositionY < -imageClampY) {
        imgPositionY = -imageClampY;
    };

    // stores the value of the current time (milliseconds) in order to calculate the difference in between taps
    let currentTapTime = performance.now();

    /*
        checks if there's been 300 or less ms between taps,
        prevents default behaviour in order to fix an issue with the dblclick listener also toggling zoom,
        since touch end gets read first it then caused the toggle to happen twice which cancelled each other out,
        toggles zoom and sets the screen tap back to zero
    */ 
    if(currentTapTime - screenTap <= 300) {
        e.preventDefault();
        lightboxImg.classList.toggle('zoom');
        screenTap = 0;
    } else {
        screenTap = currentTapTime;
    };

    clearTimeout(btnTimer);

    if(lightboxImg.classList.contains('zoom')) {
        // moves the position of the image on both axis and adjusts the zoom amount accordingly
        lightboxImg.style.transform = `translate(${imgPositionX}px, ${imgPositionY}px) scale(${zoomAmount})`;
        previousBtn.classList.remove('active');
        nextBtn.classList.remove('active');
        return;
    } else {
        // sets the transform to an empty string to clear it and resets the position back to 0
        lightboxImg.style.transform = '';
        imgPositionX = 0;
        imgPositionY = 0;

        // else it only shows appropriate ones from the function that was called after a 300ms delay
        btnTimer = setTimeout(() => {
            lightboxBtns();
        }, 300);
    };

    // the position of where the finger lifted off the screen
    screenTapEnd = e.changedTouches[0].clientX;

    // checks if the swipe moved at least 100px to the left
    if(screenTapEnd - screenTapStartX <= -100 && lightboxImg.classList.contains('active')) {
        
        if(currentImg === galleryImgArray.length - 1) {
            // checks if the key being held does not repeat and runs the function with the desired parameter value
            if(!e.repeat) {
                imgBounce(-15);
            };

            // returns so that the current image stays within the range of images inside the gallery
            return;
        };

        currentImg++;

        setLightboxImg();
        preloadAdjacentImgs();
    }
    // checks if the swipe moved at least 100px to the right
    else if(screenTapEnd - screenTapStartX >= 100 && lightboxImg.classList.contains('active')) {

        if(currentImg === 0) {
            // checks if the key being held does not repeat and runs the function with the desired parameter value
            if(!e.repeat) {
                imgBounce(15);
            };

            // returns so that the current image stays within the range of images inside the gallery
            return;
        };

        currentImg--;

        setLightboxImg();
        preloadAdjacentImgs();
    };
});