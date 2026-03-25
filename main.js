document.addEventListener("DOMContentLoaded", () => {
    // Reveal application universally post-GSAP configuration (FOUC strictly prevented)
    gsap.set("body", { visibility: "visible" });
    
    gsap.registerPlugin(ScrollTrigger);

    // 0. Interactive Vanta.js Network Background (Hero Section)
    if (typeof VANTA !== "undefined") {
        VANTA.NET({
            el: "#vanta-bg",
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: 0x89acff,       // Primary Tailwind Color
            backgroundColor: 0x060e20, // Dark Space Theme
            points: 7.00,          // Reduced density so it looks like floating stars
            maxDistance: 16.00,    // Lowered threshold so lines only connect when very close (or near mouse)
            spacing: 25.00         // Increased space between dots to prevent saturation
        });

        // Elegant Particle Background for Experience Section
        VANTA.NET({
            el: "#vanta-experience-bg",
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: 0x3fff8b,       // Secondary Brand Color (Greenish/Cyan)
            backgroundColor: 0x0a1428, // Matches the Work section background
            points: 5.00,          // Even lower density for pure elegance
            maxDistance: 20.00,    // Longer lines for graceful connections
            spacing: 30.00         // Very spaced out
        });
    }

    // 1. Evervault Hover Logic mapping random matrix characters directly to all action buttons natively
    const evChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";
    const genRanStr = (len) => {
        let res = "";
        for (let i = 0; i < len; i++) res += evChars.charAt(Math.floor(Math.random() * evChars.length));
        return res;
    };

    document.querySelectorAll('.evervault-btn').forEach(btn => {
        const textContainer = btn.querySelector('.evervault-text');
        if (textContainer) textContainer.textContent = genRanStr(300);

        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            btn.style.setProperty('--ev-x', `${e.clientX - rect.left}px`);
            btn.style.setProperty('--ev-y', `${e.clientY - rect.top}px`);
            if (textContainer) textContainer.textContent = genRanStr(300);
        });
    });

    // 0. Scale Letter Hover Effect
    function processScaleLetters(container, isHeading) {
        const allLetters = [];
        function extractLetters(node, inheritedClasses = []) {
            const fragment = document.createDocumentFragment();
            Array.from(node.childNodes).forEach(child => {
                if (child.nodeType === Node.TEXT_NODE) {
                    const text = child.textContent;
                    text.split('').forEach(char => {
                        if (/\s/.test(char)) {
                            fragment.appendChild(document.createTextNode(char));
                            return;
                        }
                        const span = document.createElement('span');
                        span.textContent = char;
                        span.className = 'inline-block relative transition-all pointer-events-auto';
                        if (inheritedClasses.length) {
                            span.classList.add(...inheritedClasses);
                        }
                        span.style.transitionDuration = '400ms';
                        span.style.transitionTimingFunction = 'cubic-bezier(0.175, 0.885, 0.32, 1.275)';

                        allLetters.push({ el: span, isHeading });
                        fragment.appendChild(span);
                    });
                } else if (child.nodeType === Node.ELEMENT_NODE) {
                    if (child.tagName.toLowerCase() === 'br') {
                        fragment.appendChild(child.cloneNode());
                    } else {
                        const newChild = document.createElement(child.tagName);

                        // Extract gradient classes that break inner inline-block masking
                        const childClasses = Array.from(child.classList);
                        const gradientClasses = childClasses.filter(c =>
                            c.startsWith('bg-gradient') ||
                            c === 'bg-clip-text' ||
                            c === 'text-transparent' ||
                            c.startsWith('from-') ||
                            c.startsWith('to-') ||
                            c.startsWith('via-')
                        );

                        // Keep all other structural/typography classes on the parent wrapper
                        const remainingClasses = childClasses.filter(c => !gradientClasses.includes(c));
                        newChild.className = remainingClasses.join(' ');

                        // Pass the extracted gradients to the inline-block letters directly
                        const nextInherited = [...inheritedClasses, ...gradientClasses];
                        const childFragment = extractLetters(child, nextInherited);

                        newChild.appendChild(childFragment);
                        fragment.appendChild(newChild);
                    }
                }
            });
            return fragment;
        }

        const newContent = extractLetters(container);
        container.innerHTML = '';
        container.appendChild(newContent);

        allLetters.forEach((item, index) => {
            item.el.addEventListener('mouseenter', () => {
                allLetters.forEach((otherItem, otherIndex) => {
                    const distance = Math.abs(index - otherIndex);
                    const isHovered = index === otherIndex;
                    let scale = 1; let translateY = 0; let rotateX = 0; let brightness = 1;

                    const maxY = item.isHeading ? -12 : -4;
                    const midY = item.isHeading ? -6 : -2;
                    const minY = item.isHeading ? -3 : -1;

                    if (isHovered) {
                        scale = 1.4; translateY = maxY; rotateX = -15; brightness = 1.3;
                    } else if (distance === 1) {
                        scale = 1.2; translateY = midY; rotateX = -8; brightness = 1.15;
                    } else if (distance === 2) {
                        scale = 1.1; translateY = minY; rotateX = -4; brightness = 1.08;
                    }

                    otherItem.el.style.transform = `perspective(1000px) translateY(${translateY}px) rotateX(${rotateX}deg) scale(${scale}) translateZ(${isHovered ? 30 : distance <= 2 ? 15 : 0}px)`;
                    otherItem.el.style.filter = `brightness(${brightness})`;
                    otherItem.el.style.zIndex = isHovered ? 10 : distance <= 2 ? 5 : 1;
                });
            });
        });

        container.addEventListener('mouseleave', () => {
            allLetters.forEach(item => {
                item.el.style.transform = '';
                item.el.style.filter = '';
                item.el.style.zIndex = '';
            });
        });
    }

    document.querySelectorAll('.scale-letter-link').forEach(link => processScaleLetters(link, false));
    document.querySelectorAll('.scale-letter-heading').forEach(header => processScaleLetters(header, true));

    // 1. Navigation & Smooth Scroll (Crucial for fluid GSAP timeline syncing without jitter)
    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0, 0);

    // 1.5. Cinematic Hero Section Entrance Master Timeline
    // Elements are pre-hidden via CSS (opacity:0), GSAP animates them IN with .to()
    gsap.set("nav", { y: -50 });
    gsap.set("#hero-text", { y: 40, rotationX: -15 });
    gsap.set("#hero-badge", { y: 30 });
    gsap.set("#hero-para", { y: 20 });
    gsap.set("#hero-buttons", { y: 20 });
    gsap.set("#hero-image", { scale: 0.8, rotationY: -15 });

    // Navbar animation plays once on load (stays fixed)
    gsap.to("nav", { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.15 });

    const heroTl = gsap.timeline({ 
        defaults: { ease: "power3.out" },
        scrollTrigger: {
            trigger: "#hero",
            start: "top 80%",
            end: "bottom 30%",
            toggleActions: "play reverse play reverse"
        }
    });

    heroTl
        .to("#hero-badge",  { y: 0, opacity: 1, duration: 0.9 }, 0.2)
        .to("#hero-text",   { y: 0, opacity: 1, rotationX: 0, duration: 1.0, transformOrigin: "left center" }, 0.4)
        .to("#hero-para",   { y: 0, opacity: 1, duration: 0.9 }, 0.65)
        .to("#hero-buttons",{ y: 0, opacity: 1, duration: 0.8, ease: "back.out(1.7)" }, 0.85)
        .to("#hero-image",  { scale: 1, rotationY: 0, opacity: 1, duration: 1.6, ease: "elastic.out(1, 0.75)" }, 0.3);

    // Infinite Float for the Profile Photo (after entrance)
    gsap.to("#hero-image", {
        y: -12,
        yoyo: true,
        repeat: -1,
        duration: 3,
        ease: "sine.inOut",
        delay: 2 // Allow heroTl entrance to settle
    });

    // 2. Premium Staggered Blur Reveal Parallax for Skills Cards 
    gsap.utils.toArray("#skills .shine-border-wrapper, #skills .shine-border-wrapper-soft").forEach(card => {
        const title = card.querySelector("h3");
        const paragraphs = card.querySelectorAll("p");
        const icon = card.querySelector(".material-symbols-outlined");

        // 1. Split Title Text into Characters (for Defocus Scale)
        let titleChars = [];
        if (title) {
            const text = title.textContent.trim();
            title.innerHTML = "";
            text.split("").forEach(char => {
                const span = document.createElement("span");
                span.textContent = char === " " ? "\u00A0" : char;
                span.style.display = "inline-block";
                title.appendChild(span);
                titleChars.push(span);
            });
        }

        // 2. Split Paragraph Text into Words (for Waterfall Cascade)
        let paragraphWords = [];
        paragraphs.forEach(p => {
            const text = p.textContent.trim();
            p.innerHTML = "";
            // Keep natural spacing while separating chunks
            text.split(" ").forEach(word => {
                const wordSpan = document.createElement("span");
                wordSpan.style.display = "inline-block";
                wordSpan.style.marginRight = "4px";
                wordSpan.textContent = word;
                p.appendChild(wordSpan);
                paragraphWords.push(wordSpan);
            });
        });

        // 3. Localized Master Scroll Scrub
        const cardTl = gsap.timeline({
            scrollTrigger: {
                trigger: card,
                start: "top 90%",
                end: "top 40%",
                scrub: 1.5
            }
        });

        // 4. Ambient Card Float
        cardTl.from(card, {
            y: 100,
            opacity: 0,
            duration: 1,
            ease: "power2.out"
        }, 0);

        // 5. Icon Spring Rotation Reveal
        if (icon) {
            cardTl.from(icon, {
                scale: 0,
                rotate: -180,
                opacity: 0,
                duration: 1,
                ease: "back.out(2)"
            }, 0.1);
        }

        // 6. Title Defocus and Unscale Reveal
        if (titleChars.length > 0) {
            cardTl.from(titleChars, {
                scale: 1.5,
                opacity: 0,
                filter: "blur(10px)",
                y: 20,
                stagger: 0.05,
                duration: 0.8,
                ease: "power3.out"
            }, 0.2);
        }

        // 7. Paragraph Waterfall Cascade
        if (paragraphWords.length > 0) {
            cardTl.from(paragraphWords, {
                opacity: 0,
                y: -10,
                stagger: 0.05,
                duration: 0.8,
                ease: "sine.out"
            }, 0.4);
        }
    });

    // 3. Experience Timeline GSAP True Parallax Scrub
    gsap.utils.toArray("#experience .group.perspective-1000").forEach(entry => {
        gsap.from(entry, {
            scrollTrigger: {
                trigger: entry,
                start: "top 95%", // When top of the timeline entry hits 95% of screen height
                end: "top 50%",   // Finishes when entry reaches middle of screen
                scrub: 1.5        // True parallax horizontal slide-in linked to scrollbar
            },
            x: -120,
            opacity: 0,
            duration: 1.5,
            ease: "power2.out"
        });
    });

    // 4. Projects GSAP Timeline Parallax Scrub
    const projectsTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#projects",
            start: "top 75%", // Starts tracking when top of projects hits 75% down screen
            end: "bottom 90%", // Finishes tracking as user scrubs through section
            scrub: 1.5 // Fluid parity 1.5s smoothing
        }
    });

    projectsTl.from("#projects .glowing-border-wrapper", {
        y: 120, // Slide up parallax
        opacity: 0,
        stagger: 0.2, // Cascades exactly to scroll
        duration: 1, // Relative distribution sizing
        ease: "power2.out"
    });

    // 5. High-End Infinite Auto-Scrolling Carousel with Drag support for Education Section
    const educationSection = document.getElementById("education");
    const educationCarousel = document.getElementById("education-carousel");
    const educationTrack = document.getElementById("education-track");

    if (educationSection && educationTrack && educationCarousel) {
        // Initial container parallax slide up
        gsap.from(educationCarousel, {
            scrollTrigger: {
                trigger: educationSection,
                start: "top 95%",
                end: "top 45%",
                scrub: 1.5
            },
            y: 100,
            opacity: 0,
            duration: 1.5,
            ease: "power2.out"
        });

        // Duplicate seamless scroll timeline (pure speed x translation loop)
        const scrollTl = gsap.timeline({ repeat: -1 });

        scrollTl.to(educationTrack, {
            x: "-50%",
            duration: 50, // Elegant premium linear constant velocity
            ease: "none",
        });

        // Hover Pausing Logic
        educationTrack.addEventListener("mouseenter", () => {
            if (!isDown) { // Prevent overriding touch/drag behavior
                gsap.to(scrollTl, { timeScale: 0, duration: 0.8, ease: "power2.out" });
            }
        });
        educationTrack.addEventListener("mouseleave", () => {
            if (!isDown) { // Resume only if not actively dragging out of bounds
                gsap.to(scrollTl, { timeScale: 1, duration: 0.8, ease: "power2.inOut" });
            }
        });

        // Interactive Free-Drag Subsystem
        let isDown = false;
        let startX;

        const attachDragSubsystem = () => {
            const handleTouchOrDragStart = (x) => {
                isDown = true;
                // Ensures fast feedback ignoring CSS hover bounds
                educationTrack.style.cursor = "grabbing";
                startX = x;
                gsap.killTweensOf(scrollTl); // Cut any ongoing transition back into play-time
                gsap.to(scrollTl, { timeScale: 0, duration: 0.1 });
            };

            const handleTouchOrDragMove = (x) => {
                if (!isDown) return;

                // Acceleration mapping
                const walk = (x - startX) * 1.5;
                // Since the timeline covers precisely 50% of track length, use Half Scroll Width:
                const scrollableDistance = educationTrack.scrollWidth / 2;
                const deltaProgress = walk / scrollableDistance;

                let newProgress = scrollTl.progress() - deltaProgress;

                // Handle seamless GSAP repeating modulus logic
                if (newProgress < 0) {
                    newProgress = 1 + newProgress % 1;
                } else if (newProgress > 1) {
                    newProgress = newProgress % 1;
                }

                scrollTl.progress(newProgress);
                startX = x; // Reset relative walk starting position
            };

            const handleTouchOrDragEnd = () => {
                if (!isDown) return;
                isDown = false;
                educationTrack.style.cursor = ""; // Revert to native CSS cursor

                // If CSS :hover is false (i.e they released outside), we safely resume play
                if (!educationTrack.matches(':hover')) {
                    gsap.to(scrollTl, { timeScale: 1, duration: 0.8, ease: "power2.inOut" });
                }
            };

            // Desktop Listeners
            educationTrack.addEventListener("mousedown", (e) => handleTouchOrDragStart(e.pageX));
            window.addEventListener("mouseup", handleTouchOrDragEnd);
            window.addEventListener("mousemove", (e) => handleTouchOrDragMove(e.pageX));

            // Mobile Interaction Tracking
            educationTrack.addEventListener("touchstart", (e) => handleTouchOrDragStart(e.touches[0].pageX), { passive: true });
            window.addEventListener("touchend", handleTouchOrDragEnd);
            window.addEventListener("touchmove", (e) => handleTouchOrDragMove(e.touches[0].pageX), { passive: true });
        };

        attachDragSubsystem();
    }

    // 5.5 Section 5.5 (Certifications) Grid Stagger Reveal & Parallax
    const certsSection = document.getElementById("certifications");
    if (certsSection) {

        const isMobile = window.innerWidth < 768;
        const certsYOffset = isMobile ? 35 : 60;

        // 1. Title Reveal
        gsap.fromTo(".cert-header",
            { opacity: 0, y: -40 },
            {
                scrollTrigger: {
                    trigger: "#certifications",
                    start: "top 80%",
                    toggleActions: "play reverse play reverse"
                },
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power2.out"
            }
        );

        // 2. Cards Stagger Reveal (Main Focus)
        gsap.fromTo(".cert-wrapper",
            { opacity: 0, y: certsYOffset },
            {
                scrollTrigger: {
                    trigger: "#certifications",
                    start: "top 75%",
                    toggleActions: "play reverse play reverse"
                },
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power3.out",
                stagger: 0.15,
                delay: 0.2 // Delay after title
            }
        );

        // 3. CTA Reveal
        gsap.fromTo(".reveal-cta-wrapper",
            { opacity: 0, y: 30 },
            {
                scrollTrigger: {
                    trigger: "#certifications",
                    start: "top 75%",
                    toggleActions: "play reverse play reverse"
                },
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power2.out",
                delay: 0.6
            }
        );
    }

    // 6. Section 6 (Hobbies) Premium Text Spin & Icon Reveal
    const hobbiesSection = document.getElementById("hobbies");
    if (hobbiesSection) {
        const title = hobbiesSection.querySelector("h2");
        const hobbyItems = hobbiesSection.querySelectorAll(".group");

        let titleChars = [];
        if (title) {
            const children = Array.from(title.childNodes);
            title.innerHTML = "";
            children.forEach(node => {
                if (node.nodeType === 3) { // Native Text Node
                    const text = node.textContent;
                    text.split("").forEach(char => {
                        const s = document.createElement("span");
                        s.textContent = char === " " ? "\u00A0" : char;
                        s.style.display = "inline-block";
                        title.appendChild(s);
                        if (char.trim() !== "") titleChars.push(s);
                    });
                } else if (node.nodeType === 1) { // Standard Element Node Wrapper (Preserves color syntax)
                    const wrapper = document.createElement(node.tagName);
                    wrapper.className = node.className;
                    node.textContent.split("").forEach(char => {
                        const s = document.createElement("span");
                        s.textContent = char === " " ? "\u00A0" : char;
                        s.style.display = "inline-block";
                        wrapper.appendChild(s);
                        if (char.trim() !== "") titleChars.push(s);
                    });
                    title.appendChild(wrapper);
                }
            });
        }

        const hobbiesTl = gsap.timeline({
            scrollTrigger: {
                trigger: hobbiesSection,
                start: "top 85%",
                end: "top 40%",
                scrub: 1.5 // Native parity link
            }
        });

        // Hobbies Title 3D Fold Sequence
        if (titleChars.length > 0) {
            hobbiesTl.from(titleChars, {
                opacity: 0,
                y: 60,
                rotateX: -90,
                stagger: 0.05,
                duration: 0.8,
                ease: "back.out(2)"
            }, 0);
        }

        // Hobbies Icon Stagger Matrix
        if (hobbyItems.length > 0) {
            hobbiesTl.from(hobbyItems, {
                opacity: 0,
                y: 80,
                scale: 0.5,
                stagger: 0.1,
                duration: 1,
                ease: "power2.out"
            }, 0.2);
        }
    }

    // 7. Section 7 (Contact) Premium Text Spin & Button Reveal
    const contactSection = document.getElementById("contact");
    if (contactSection) {
        const title = contactSection.querySelector("h2");
        const paragraph = contactSection.querySelector("p");
        const buttons = contactSection.querySelectorAll(".evervault-btn");

        // Setup char matrix exactly like sec 5 and sec 6
        let titleChars = [];
        if (title) {
            const children = Array.from(title.childNodes);
            title.innerHTML = "";
            children.forEach(node => {
                if (node.nodeType === 3) {
                    const text = node.textContent;
                    text.split("").forEach(char => {
                        const s = document.createElement("span");
                        s.textContent = char === " " ? "\u00A0" : char;
                        s.style.display = "inline-block";
                        title.appendChild(s);
                        if (char.trim() !== "") titleChars.push(s);
                    });
                } else if (node.nodeType === 1) {
                    const wrapper = document.createElement(node.tagName);
                    wrapper.className = node.className;
                    node.textContent.split("").forEach(char => {
                        const s = document.createElement("span");
                        s.textContent = char === " " ? "\u00A0" : char;
                        s.style.display = "inline-block";
                        wrapper.appendChild(s);
                        if (char.trim() !== "") titleChars.push(s);
                    });
                    title.appendChild(wrapper);
                }
            });
        }

        const contactTl = gsap.timeline({
            scrollTrigger: {
                trigger: contactSection,
                start: "top 85%",
                end: "top 40%",
                scrub: 1.5
            }
        });

        // Contact Title 3D Fold Sequence
        if (titleChars.length > 0) {
            contactTl.from(titleChars, {
                opacity: 0,
                y: 60,
                rotateX: -90,
                stagger: 0.05,
                duration: 0.8,
                ease: "back.out(2)"
            }, 0);
        }

        // Paragraph Fade-Slide
        if (paragraph) {
            contactTl.from(paragraph, {
                opacity: 0,
                y: 40,
                duration: 0.8,
                ease: "power2.out"
            }, 0.2);
        }

        // Action Buttons Spring Reveal
        if (buttons.length > 0) {
            contactTl.from(buttons, {
                opacity: 0,
                y: 60,
                scale: 0.8,
                stagger: 0.2, // Offset one button from another
                duration: 1,
                ease: "back.out(1.5)"
            }, 0.3);
        }
    }

    // 7.5 Dynamic Border Glow Reveal on Section Enter & Exit
    const flashGlowCards = (cards) => {
        if (!cards || cards.length === 0) return;
        cards.forEach(card => card.classList.add('flash-active'));
        // Maintain the flash for 1.5 seconds then dim back to hover-only
        setTimeout(() => {
            cards.forEach(card => card.classList.remove('flash-active'));
        }, 1500);
    };

    if (typeof ScrollTrigger !== "undefined") {
        // Core Expertise (Skills)
        const skillCards = document.querySelectorAll('#skills .glass-card, #skills .shine-border-wrapper, #skills .shine-border-wrapper-soft');
        if (skillCards.length > 0) {
            ScrollTrigger.create({
                trigger: "#skills",
                start: "top 60%",
                end: "bottom 40%",
                onEnter: () => flashGlowCards(skillCards),
                onLeave: () => flashGlowCards(skillCards),
                onEnterBack: () => flashGlowCards(skillCards),
                onLeaveBack: () => flashGlowCards(skillCards)
            });

            // Entrance animation for text and icons inside the Glass Cards
            const iconsAndText = document.querySelectorAll('#skills .glass-card img, #skills .glass-card span.material-symbols-outlined, #skills .glass-card h3, #skills .glass-card span.font-bold, #skills .glass-card span.block');
            if (iconsAndText.length > 0) {
                gsap.fromTo(iconsAndText,
                    { opacity: 0, scale: 0.8, y: 10 },
                    {
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        duration: 0.5,
                        stagger: 0.03, // Create a cool cascading scanline-like load
                        ease: "back.out(1.5)",
                        scrollTrigger: {
                            trigger: "#skills",
                            start: "top 60%", // Matches the glow trigger
                            end: "bottom 40%",
                            toggleActions: "play reverse play reverse"
                        }
                    }
                );
            }
        }

        // Recent Builds (Projects)
        const projectCards = document.querySelectorAll('#projects .glowing-border-wrapper');
        if (projectCards.length > 0) {
            ScrollTrigger.create({
                trigger: "#projects",
                start: "top 60%",
                end: "bottom 40%",
                onEnter: () => flashGlowCards(projectCards),
                onLeave: () => flashGlowCards(projectCards),
                onEnterBack: () => flashGlowCards(projectCards),
                onLeaveBack: () => flashGlowCards(projectCards)
            });
        }

        // 7.6 Intense Glow for Work Narrative (Experience)
        const flashGlowIntenseCards = (cards) => {
            if (!cards || cards.length === 0) return;
            cards.forEach(card => card.classList.add('flash-active-intense'));
            setTimeout(() => {
                cards.forEach(card => card.classList.remove('flash-active-intense'));
            }, 1500);
        };

        const expCards = document.querySelectorAll('#experience .shine-border-wrapper, #experience .shine-border-wrapper-soft');
        if (expCards.length > 0) {
            ScrollTrigger.create({
                trigger: "#experience",
                start: "top 60%",
                end: "bottom 40%",
                onEnter: () => flashGlowIntenseCards(expCards),
                onLeave: () => flashGlowIntenseCards(expCards),
                onEnterBack: () => flashGlowIntenseCards(expCards),
                onLeaveBack: () => flashGlowIntenseCards(expCards)
            });
        }

        // 7.7 Intense Glow for Certifications
        const certCards = document.querySelectorAll('#certifications .shine-border-wrapper');
        if (certCards.length > 0) {
            ScrollTrigger.create({
                trigger: "#certifications",
                start: "top 60%",
                end: "bottom 40%",
                onEnter: () => flashGlowIntenseCards(certCards),
                onLeave: () => flashGlowIntenseCards(certCards),
                onEnterBack: () => flashGlowIntenseCards(certCards),
                onLeaveBack: () => flashGlowIntenseCards(certCards)
            });
        }

        // 7.8 Academic Foundation One-Time Staggered Flash
        const eduCards = document.querySelectorAll('#education-track > div');
        if (eduCards.length > 0) {
            ScrollTrigger.create({
                trigger: "#education",
                start: "top 60%",
                once: true,
                onEnter: () => {
                    eduCards.forEach((card, index) => {
                        setTimeout(() => {
                            card.classList.add('education-flash-active');
                            setTimeout(() => card.classList.remove('education-flash-active'), 1200);
                        }, index * 100);
                    });
                }
            });
        }
    }

    // 8. ThreeJS Contact Background (Dotted Surface) Native Implementation
    const initDottedSurface = () => {
        const container = document.getElementById('dotted-canvas-container');
        if (!container || typeof THREE === "undefined") return;

        const SEPARATION = 150;
        const AMOUNTX = 40;
        const AMOUNTY = 60;

        const scene = new THREE.Scene();
        // Blend fog into our dark theme's deep blue (#0a1628 space)
        scene.fog = new THREE.Fog(0x0a1628, 2000, 10000);

        const width = container.clientWidth;
        const height = container.clientHeight || 400; // Fallback bound

        const camera = new THREE.PerspectiveCamera(60, width / height, 1, 10000);
        camera.position.set(0, 355, 1220); // Looking gracefully down over the particle surface

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0); // Transparent backing
        container.appendChild(renderer.domElement);

        const positions = [];
        const colors = [];
        const geometry = new THREE.BufferGeometry();

        for (let ix = 0; ix < AMOUNTX; ix++) {
            for (let iy = 0; iy < AMOUNTY; iy++) {
                const x = ix * SEPARATION - (AMOUNTX * SEPARATION) / 2;
                const z = iy * SEPARATION - (AMOUNTY * SEPARATION) / 2;
                positions.push(x, 0, z);

                // Map the dots to our Theme's primary blue tint (137, 172, 255) / 255
                colors.push(0.53, 0.67, 1);
            }
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 6,
            vertexColors: true,
            transparent: true, // Key property for seeing content through the mist
            opacity: 0.8,
            sizeAttenuation: true,
        });

        const points = new THREE.Points(geometry, material);
        scene.add(points);

        let count = 0;
        const positionAttribute = geometry.attributes.position;
        const posArray = positionAttribute.array;

        const animate = () => {
            requestAnimationFrame(animate);

            let i = 0;
            for (let ix = 0; ix < AMOUNTX; ix++) {
                for (let iy = 0; iy < AMOUNTY; iy++) {
                    const index = i * 3;
                    // Inject sine wave physics to animate the Y position
                    posArray[index + 1] = Math.sin((ix + count) * 0.3) * 50 + Math.sin((iy + count) * 0.5) * 50;
                    i++;
                }
            }

            positionAttribute.needsUpdate = true;
            renderer.render(scene, camera);
            count += 0.1;
        };

        const handleResize = () => {
            if (!container) return;
            const newWidth = container.clientWidth;
            const newHeight = container.clientHeight || 400;
            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
        };

        window.addEventListener('resize', handleResize);
        animate(); // kick off the particle ripple
    };

    // Execute the Contact background effect
    initDottedSurface();

    // 10. Particle Text Effect Vanilla JS Port
    (function initParticleText() {
        const canvas = document.getElementById("particle-text-canvas");
        if (!canvas) return;
        
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        let animationFrame;
        let particles = [];
        let frameCount = 0;
        let wordIndex = 0;
        const words = ["ENGINEERING", "INNOVATION", "LEADERSHIP", "BY", "WILLIAM ALAPE"];
        
        let width = canvas.clientWidth;
        let height = canvas.clientHeight;
        
        const resizeCanvas = () => {
            width = canvas.parentElement.clientWidth;
            height = canvas.parentElement.clientHeight;
            // High DPI support for sharp canvas
            const dpr = window.devicePixelRatio || 1;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.scale(dpr, dpr);
        };
        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        const mouse = { x: -1000, y: -1000, isPressed: false, isRightClick: false };
        
        class Particle {
            constructor() {
                this.pos = { x: 0, y: 0 };
                this.vel = { x: 0, y: 0 };
                this.acc = { x: 0, y: 0 };
                this.target = { x: 0, y: 0 };
                this.closeEnoughTarget = 60;
                this.maxSpeed = 2.0;
                this.maxForce = 0.15;
                this.particleSize = 3;
                this.isKilled = false;
                this.startColor = { r: 0, g: 0, b: 0 };
                this.targetColor = { r: 0, g: 0, b: 0 };
                this.colorWeight = 0;
                this.colorBlendRate = 0.025;
            }

            move() {
                let proximityMult = 1;
                const distance = Math.sqrt(Math.pow(this.pos.x - this.target.x, 2) + Math.pow(this.pos.y - this.target.y, 2));

                if (distance < this.closeEnoughTarget) {
                    proximityMult = distance / this.closeEnoughTarget;
                }

                const towardsTarget = {
                    x: this.target.x - this.pos.x,
                    y: this.target.y - this.pos.y,
                };

                const magnitude = Math.sqrt(towardsTarget.x * towardsTarget.x + towardsTarget.y * towardsTarget.y);
                if (magnitude > 0) {
                    towardsTarget.x = (towardsTarget.x / magnitude) * this.maxSpeed * proximityMult;
                    towardsTarget.y = (towardsTarget.y / magnitude) * this.maxSpeed * proximityMult;
                }

                const steer = {
                    x: towardsTarget.x - this.vel.x,
                    y: towardsTarget.y - this.vel.y,
                };

                const steerMagnitude = Math.sqrt(steer.x * steer.x + steer.y * steer.y);
                if (steerMagnitude > 0) {
                    steer.x = (steer.x / steerMagnitude) * this.maxForce;
                    steer.y = (steer.y / steerMagnitude) * this.maxForce;
                }

                this.acc.x += steer.x;
                this.acc.y += steer.y;

                this.vel.x += this.acc.x;
                this.vel.y += this.acc.y;
                this.pos.x += this.vel.x;
                this.pos.y += this.vel.y;
                this.acc.x = 0;
                this.acc.y = 0;
            }

            draw(ctx) {
                if (this.colorWeight < 1.0) {
                    this.colorWeight = Math.min(this.colorWeight + this.colorBlendRate, 1.0);
                }

                const currentColor = {
                    r: Math.round(this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight),
                    g: Math.round(this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight),
                    b: Math.round(this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight),
                };

                ctx.fillStyle = `rgb(${currentColor.r}, ${currentColor.g}, ${currentColor.b})`;
                ctx.beginPath();
                ctx.arc(this.pos.x, this.pos.y, this.particleSize / 2, 0, Math.PI * 2);
                ctx.fill();
            }

            kill(w, h) {
                if (!this.isKilled) {
                    const randomPos = generateRandomPos(w / 2, h / 2, Math.max(w, h));
                    this.target.x = randomPos.x;
                    this.target.y = randomPos.y;

                    this.startColor = {
                        r: this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight,
                        g: this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight,
                        b: this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight,
                    };
                    this.targetColor = { r: 0, g: 0, b: 0 };
                    this.colorWeight = 0;
                    this.isKilled = true;
                }
            }
        }

        const generateRandomPos = (x, y, mag) => {
            const randomX = Math.random() * 1000 - 500 + x;
            const randomY = Math.random() * 500 - 250 + y;

            const direction = { x: randomX - x, y: randomY - y };
            const magnitude = Math.sqrt(direction.x * direction.x + Math.pow(direction.y, 2));
            if (magnitude > 0) {
                direction.x = (direction.x / magnitude) * mag;
                direction.y = (direction.y / magnitude) * mag;
            }
            return { x: x + direction.x, y: y + direction.y };
        };

        const nextWord = (word) => {
            const offcanv = document.createElement("canvas");
            offcanv.width = width;
            offcanv.height = height;
            const offctx = offcanv.getContext("2d", { willReadFrequently: true });
            if(!offctx) return;

            offctx.fillStyle = "white";
            const fontSize = Math.min(width / (word.length * 0.6), 80);
            offctx.font = `bold ${fontSize}px sans-serif`;
            offctx.textAlign = "center";
            offctx.textBaseline = "middle";
            offctx.fillText(word, width / 2, height / 2);

            const imageData = offctx.getImageData(0, 0, width, height);
            const pixels = imageData.data;

            // Brand Colors
            const colors = [
                { r: 63, g: 255, b: 139 }, // Secondary
                { r: 137, g: 172, b: 255 }, // Primary
                { r: 255, g: 255, b: 255 }  // White
            ];
            const newColor = colors[Math.floor(Math.random() * colors.length)];

            let particleIndex = 0;
            const pixelSteps = width < 600 ? 5 : 3; 
            const coordsIndexes = [];

            for (let y = 0; y < height; y += pixelSteps) {
                for (let x = 0; x < width; x += pixelSteps) {
                    const i = (y * width + x) * 4;
                    if (pixels[i + 3] > 0) {
                        coordsIndexes.push({x, y});
                    }
                }
            }

            for (let i = coordsIndexes.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [coordsIndexes[i], coordsIndexes[j]] = [coordsIndexes[j], coordsIndexes[i]];
            }

            for (const coord of coordsIndexes) {
                let particle;
                if (particleIndex < particles.length) {
                    particle = particles[particleIndex];
                    particle.isKilled = false;
                } else {
                    particle = new Particle();
                    const randomPos = generateRandomPos(width / 2, height / 2, Math.max(width, height) / 2);
                    particle.pos.x = randomPos.x;
                    particle.pos.y = randomPos.y;
                    particle.maxSpeed = Math.random() * 3 + 2;
                    particle.maxForce = particle.maxSpeed * 0.05;
                    particle.colorBlendRate = Math.random() * 0.02 + 0.01;
                    particles.push(particle);
                }
                particleIndex++;

                particle.startColor = {
                    r: particle.startColor.r + (particle.targetColor.r - particle.startColor.r) * particle.colorWeight,
                    g: particle.startColor.g + (particle.targetColor.g - particle.startColor.g) * particle.colorWeight,
                    b: particle.startColor.b + (particle.targetColor.b - particle.startColor.b) * particle.colorWeight,
                };
                particle.targetColor = newColor;
                particle.colorWeight = 0;
                particle.target.x = coord.x;
                particle.target.y = coord.y;
            }

            for (let i = particleIndex; i < particles.length; i++) {
                particles[i].kill(width, height);
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, width, height);

            for (let i = particles.length - 1; i >= 0; i--) {
                const particle = particles[i];
                particle.move();
                particle.draw(ctx);

                if (particle.isKilled) {
                    if (particle.pos.x < 0 || particle.pos.x > width || particle.pos.y < 0 || particle.pos.y > height) {
                        particles.splice(i, 1);
                    }
                }
            }

            if (mouse.isPressed || mouse.isRightClick) {
                particles.forEach((particle) => {
                    const distance = Math.sqrt(Math.pow(particle.pos.x - mouse.x, 2) + Math.pow(particle.pos.y - mouse.y, 2));
                    if (distance < 80) {
                        particle.kill(width, height);
                    }
                });
            }

            frameCount++;
            if (frameCount % 360 === 0) { 
                wordIndex = (wordIndex + 1) % words.length;
                nextWord(words[wordIndex]);
            }

            animationFrame = requestAnimationFrame(animate);
        };

        setTimeout(() => {
            nextWord(words[0]);
            animate();
        }, 500);

        const handleMouse = (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        };

        canvas.addEventListener("mousedown", (e) => {
            mouse.isPressed = true;
            mouse.isRightClick = e.button === 2;
            handleMouse(e);
        });
        canvas.addEventListener("mouseup", () => { mouse.isPressed = false; mouse.isRightClick = false; });
        canvas.addEventListener("mousemove", handleMouse);
        canvas.addEventListener("mouseleave", () => { mouse.isPressed = false; mouse.isRightClick = false; });
        canvas.addEventListener("contextmenu", e => { e.preventDefault(); mouse.isRightClick = true; handleMouse(e); });
        
        canvas.addEventListener("touchstart", (e) => {
            mouse.isPressed = true;
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.touches[0].clientX - rect.left;
            mouse.y = e.touches[0].clientY - rect.top;
        });
        canvas.addEventListener("touchend", () => mouse.isPressed = false);
        canvas.addEventListener("touchmove", (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.touches[0].clientX - rect.left;
            mouse.y = e.touches[0].clientY - rect.top;
        });
    })();
    // Universe Background Generator for Projects Section
    (function createUniverse() {
        if (!document.getElementById('stars1')) return;

        const animStyle = document.createElement('style');
        animStyle.innerHTML = `
            @keyframes animStar {
                from { transform: translateY(0px); }
                to { transform: translateY(-3000px); }
            }
        `;
        document.head.appendChild(animStyle);

        function generateStars(id, count, size, speed) {
            const el = document.getElementById(id);
            if (!el) return;
            let shadow = [];
            for (let i = 0; i < count; i++) {
                shadow.push(`${Math.floor(Math.random() * 3000)}px ${Math.floor(Math.random() * 3000)}px #FFF`);
            }
            const shadowStr = shadow.join(', ');
            
            el.style.width = `${size}px`;
            el.style.height = `${size}px`;
            el.style.background = 'transparent';
            el.style.boxShadow = shadowStr;
            el.style.animation = `animStar ${speed}s linear infinite`;

            const style = document.createElement('style');
            style.innerHTML = `
                #${id}::after {
                    content: " ";
                    position: absolute;
                    top: 3000px;
                    width: ${size}px;
                    height: ${size}px;
                    background: transparent;
                    box-shadow: ${shadowStr};
                }
            `;
            document.head.appendChild(style);
        }

        generateStars('stars1', 700, 1, 100);
        generateStars('stars2', 200, 2, 150);
        generateStars('stars3', 50, 3, 200);
    })();

    // 8. Constellation Particles for Skills Section
    (function initSkillsParticles() {
        const canvas = document.getElementById("skills-particles");
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        
        let width, height;
        function resize() {
            width = canvas.width = canvas.offsetWidth;
            height = canvas.height = canvas.offsetHeight;
        }
        window.addEventListener("resize", resize);
        resize();

        const particles = [];
        const particleCount = window.innerWidth > 768 ? 130 : 65;
        
        const color = "rgba(74, 222, 128, 0.85)"; // Brighter Neon green
        const lineColor = "rgba(74, 222, 128, 0.35)"; // Brighter lines
        
        let mouse = { x: -1000, y: -1000 };
        canvas.addEventListener("mousemove", (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });
        canvas.addEventListener("mouseleave", () => {
            mouse.x = -1000;
            mouse.y = -1000;
        });

        for(let i=0; i<particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.6,
                vy: (Math.random() - 0.5) * 0.6,
                radius: Math.random() * 1.5 + 0.5
            });
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            
            for (let i = 0; i < particleCount; i++) {
                let p = particles[i];
                
                // Mouse repel logic
                let dx = mouse.x - p.x;
                let dy = mouse.y - p.y;
                let dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < 160) {
                    p.x -= dx * 0.03;
                    p.y -= dy * 0.03;
                }

                p.x += p.vx;
                p.y += p.vy;
                
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;
                
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = color;
                ctx.fill();
                
                for (let j = i + 1; j < particleCount; j++) {
                    let p2 = particles[j];
                    let dx2 = p.x - p2.x;
                    let dy2 = p.y - p2.y;
                    let dist2 = Math.sqrt(dx2*dx2 + dy2*dy2);
                    
                    if (dist2 < 170) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = lineColor;
                        ctx.lineWidth = 1 - (dist2/170);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }
        animate();
    })();
});
