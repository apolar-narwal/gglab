/* Swiss Design Lab Website - JavaScript */

const LOGO_PLAY_DURATION_MS = 3200;
const THEME_STORAGE_KEY = 'gornalusse-theme';

function logoAssetForTheme(theme) {
    return theme === 'dark' ? 'images/site/beakerdark.gif' : 'images/site/beaker.gif';
}

function applyThemeAssets(theme) {
    const asset = logoAssetForTheme(theme);
    
    // Favicon stays static as beakerlogo.png
    // (does not change with theme)

    if (typeof window.setLogoPlaybackAsset === 'function') {
        window.setLogoPlaybackAsset(asset);
    } else {
        const siteLogo = document.getElementById('siteLogo');
        if (siteLogo) {
            siteLogo.setAttribute('src', asset);
        }
    }
}

function getStoredTheme() {
    try {
        return localStorage.getItem(THEME_STORAGE_KEY);
    } catch (err) {
        return null;
    }
}

function setStoredTheme(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (err) {
        // Ignore storage availability issues.
    }
}

function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('theme-dark', isDark);
    document.body.classList.toggle('theme-dark', isDark);
    applyThemeAssets(theme);
}

function updateThemeToggleButton(button, theme) {
    if (!button) {
        return;
    }

    const isDark = theme === 'dark';
    button.textContent = isDark ? '☀' : '☾';
    button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    button.setAttribute('aria-pressed', isDark ? 'true' : 'false');
}

function setupThemeToggle() {
    const toggleButton = document.getElementById('themeToggle');
    const savedTheme = getStoredTheme();
    const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';

    applyTheme(initialTheme);
    updateThemeToggleButton(toggleButton, initialTheme);

    if (!toggleButton) {
        return;
    }

    toggleButton.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('theme-dark') ? 'dark' : 'light';
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

        applyTheme(nextTheme);
        setStoredTheme(nextTheme);
        updateThemeToggleButton(toggleButton, nextTheme);
    });
}

function setupHamburgerMenu() {
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const mainNav = document.getElementById('mainNav');
    const navLinks = mainNav ? mainNav.querySelectorAll('a') : [];
    
    // Create overlay if it doesn't exist
    let overlay = document.querySelector('.sidebar-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        document.body.appendChild(overlay);
    }

    if (!hamburgerMenu || !mainNav) {
        return;
    }

    // Toggle menu when hamburger is clicked
    hamburgerMenu.addEventListener('click', () => {
        const isOpen = mainNav.classList.contains('menu-open');
        
        if (isOpen) {
            mainNav.classList.remove('menu-open');
            hamburgerMenu.classList.remove('active');
            overlay.classList.remove('active');
            hamburgerMenu.setAttribute('aria-expanded', 'false');
        } else {
            mainNav.classList.add('menu-open');
            hamburgerMenu.classList.add('active');
            overlay.classList.add('active');
            hamburgerMenu.setAttribute('aria-expanded', 'true');
        }
    });

    // Close menu when a nav link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mainNav.classList.remove('menu-open');
            hamburgerMenu.classList.remove('active');
            overlay.classList.remove('active');
            hamburgerMenu.setAttribute('aria-expanded', 'false');
        });
    });

    // Close menu when overlay is clicked
    overlay.addEventListener('click', () => {
        mainNav.classList.remove('menu-open');
        hamburgerMenu.classList.remove('active');
        overlay.classList.remove('active');
        hamburgerMenu.setAttribute('aria-expanded', 'false');
    });
}

function setupLogoPlayback() {
    const siteLogo = document.getElementById('siteLogo');
    if (!siteLogo) {
        return;
    }

    const gifSrc = siteLogo.getAttribute('src');
    if (!gifSrc || !gifSrc.toLowerCase().endsWith('.gif')) {
        return;
    }

    let baseGifSrc = gifSrc.split('?')[0];
    const loopDurationMs = LOGO_PLAY_DURATION_MS;
    let freezeTimer = null;
    let playSequence = 0;
    let stillDataUrl = null;

    // Capture the first frame of the current GIF as a data URL.
    function captureStillFrame(callback) {
        const img = new Image();
        img.onload = () => {
            const c = document.createElement('canvas');
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const ctx = c.getContext('2d');
            if (ctx) {
                ctx.drawImage(img, 0, 0);
                stillDataUrl = c.toDataURL('image/png');
            }
            if (callback) {
                callback();
            }
        };
        img.src = `${baseGifSrc}?still=${Date.now()}`;
    }

    function freezeLogo() {
        if (stillDataUrl) {
            siteLogo.src = stillDataUrl;
        }
    }

    function playLogoAnimation() {
        if (freezeTimer) {
            clearTimeout(freezeTimer);
        }

        playSequence += 1;
        const thisPlay = playSequence;

        // Restart the GIF by cache-busting its src.
        siteLogo.src = `${baseGifSrc}?play=${Date.now()}`;

        freezeTimer = setTimeout(() => {
            if (thisPlay !== playSequence) {
                return;
            }
            // Re-capture and freeze in case asset changed.
            captureStillFrame(() => {
                if (thisPlay === playSequence) {
                    freezeLogo();
                }
            });
        }, loopDurationMs);
    }

    function setLogoAsset(assetPath) {
        if (!assetPath || !assetPath.toLowerCase().endsWith('.gif')) {
            return;
        }

        if (assetPath === baseGifSrc) {
            return;
        }

        if (freezeTimer) {
            clearTimeout(freezeTimer);
            freezeTimer = null;
        }

        playSequence += 1;
        baseGifSrc = assetPath;
        stillDataUrl = null;

        // Capture new still frame, then show it frozen.
        captureStillFrame(() => {
            freezeLogo();
        });
    }

    const logoParent = siteLogo.parentNode;
    if (logoParent) {
        logoParent.addEventListener('mouseenter', playLogoAnimation);
    }
    siteLogo.addEventListener('focus', playLogoAnimation);

    window.setLogoPlaybackAsset = setLogoAsset;

    // Capture still frame, then play once on load.
    captureStillFrame(() => {
        playLogoAnimation();
    });
}

function highlightCurrentNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.style.color = 'var(--accent-color)';
            link.style.fontWeight = '600';
        }
    });
}

function setupNavKeyboardSupport() {
    const mainNav = document.getElementById('mainNav');
    if (!mainNav) {
        return;
    }

    const navItems = mainNav.querySelectorAll('.nav-link');
    navItems.forEach((item, index) => {
        item.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' && index < navItems.length - 1) {
                navItems[index + 1].focus();
            } else if (e.key === 'ArrowLeft' && index > 0) {
                navItems[index - 1].focus();
            }
        });
    });
}

function setupRevealObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.member-card, .publication-item, .news-card, .quick-link-card').forEach((el) => {
        if (el.hasAttribute('data-reveal-init')) return;
        el.setAttribute('data-reveal-init', '');
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function onClick(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));

            if (target) {
                const header = document.querySelector('.header');
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = target.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

function setupBannerCarousel() {
    const banner = document.querySelector('.landing-banner');
    if (!banner) {
        return;
    }

    const container = document.getElementById('bannerSlidesContainer');
    const captionEl = document.getElementById('bannerCaption');
    const leftBtn = banner.querySelector('.banner-arrow-left');
    const rightBtn = banner.querySelector('.banner-arrow-right');

    if (!container) {
        return;
    }

    const captions = [];
    let slides = [];
    let current = 0;
    let typeTimer = null;

    function showSlide(index) {
        slides.forEach((s) => s.classList.remove('banner-slide-active'));
        if (slides[index]) {
            slides[index].classList.add('banner-slide-active');
        }
        current = index;
        typeCaption(captions[index] || '');
    }

    function typeCaption(text) {
        if (typeTimer) {
            clearInterval(typeTimer);
            typeTimer = null;
        }
        if (!captionEl) {
            return;
        }

        captionEl.textContent = '';
        captionEl.style.borderRight = '2px solid var(--accent-color)';
        let i = 0;

        typeTimer = setInterval(() => {
            if (i < text.length) {
                captionEl.textContent += text.charAt(i);
                i += 1;
            } else {
                clearInterval(typeTimer);
                typeTimer = null;
                setTimeout(() => {
                    captionEl.style.borderRight = 'none';
                }, 1200);
            }
        }, 38);
    }

    if (leftBtn) {
        leftBtn.addEventListener('click', () => {
            if (slides.length === 0) return;
            const prev = (current - 1 + slides.length) % slides.length;
            showSlide(prev);
        });
    }

    if (rightBtn) {
        rightBtn.addEventListener('click', () => {
            if (slides.length === 0) return;
            const next = (current + 1) % slides.length;
            showSlide(next);
        });
    }

    // Expose update function for content system
    window.updateBannerCaptions = function(newCaptions) {
        captions.length = 0;
        newCaptions.forEach(function(c) { captions.push(c); });
        typeCaption(captions[current] || '');
    };

    // Load banner images from manifest
    fetch('images/banner/manifest.json')
        .then(function(resp) {
            if (!resp.ok) return [];
            return resp.json();
        })
        .then(function(files) {
            if (!Array.isArray(files) || files.length === 0) return;

            var html = '';
            files.forEach(function(filename, idx) {
                // Only allow safe filenames
                if (!/^[\w\-. ]+\.(jpg|jpeg|png|gif|webp|avif)$/i.test(filename)) return;
                var activeClass = idx === 0 ? ' banner-slide-active' : '';
                html += '<div class="banner-slide' + activeClass + '">' +
                    '<img src="images/banner/' + encodeURIComponent(filename) + '" alt="Banner image ' + (idx + 1) + '" class="landing-banner-image">' +
                    '</div>';
            });
            container.innerHTML = html;
            slides = banner.querySelectorAll('.banner-slide');

            // Type the first caption
            typeCaption(captions[0] || '');
        })
        .catch(function() {
            // If manifest fails, leave container empty
        });
}

function setupPublicationSearch() {
    const input = document.getElementById('pubSearch');
    const noResults = document.getElementById('pubNoResults');
    if (!input) {
        return;
    }

    input.addEventListener('input', () => {
        const yearGroups = document.querySelectorAll('.publication-year-group');
        const query = input.value.toLowerCase().trim();
        let totalVisible = 0;

        yearGroups.forEach((group) => {
            const items = group.querySelectorAll('.publication-item');
            let groupVisible = 0;

            items.forEach((item) => {
                const text = item.textContent.toLowerCase();
                const match = !query || text.includes(query);
                item.style.display = match ? '' : 'none';
                if (match) {
                    groupVisible += 1;
                }
            });

            group.style.display = groupVisible > 0 ? '' : 'none';
            totalVisible += groupVisible;
        });

        if (noResults) {
            noResults.style.display = totalVisible === 0 && query ? '' : 'none';
        }
    });
}

/* Dynamic Content Rendering */

function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function renderDynamicMembers(content) {
    var grid = document.querySelector('.members-grid');
    if (!grid) return;

    var cards = [];
    var n = 1;
    while (content['MEMBER_' + n + '_NAME']) {
        var name = content['MEMBER_' + n + '_NAME'];
        var role = content['MEMBER_' + n + '_ROLE'] || '';
        var pronouns = content['MEMBER_' + n + '_PRONOUNS'] || '';
        var photo = content['MEMBER_' + n + '_PHOTO'] || '';
        var bio = content['MEMBER_' + n + '_BIO'] || '';
        var email = content['MEMBER_' + n + '_EMAIL'] || '';

        var initials = name.split(' ').map(function(w) { return w[0]; }).join('').substring(0, 2);
        var photoSafe = photo && !/^(javascript|data|vbscript):/i.test(photo);
        var avatarContent = photoSafe
            ? '<img src="' + escapeHtml(photo) + '" alt="' + escapeHtml(name) + '">'
            : escapeHtml(initials);

        var sectionsHtml = '';
        for (var s = 1; s <= 3; s++) {
            var heading = content['MEMBER_' + n + '_HEADING_' + s];
            var text = content['MEMBER_' + n + '_TEXT_' + s];
            if (heading) {
                sectionsHtml += '<h4>' + escapeHtml(heading) + '</h4>';
                sectionsHtml += '<p>' + escapeHtml(text || '') + '</p>';
            }
        }

        var emailSafe = email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
        var emailHtml = emailSafe
            ? '<p class="member-email"><a href="mailto:' + escapeHtml(email) + '">' + escapeHtml(email) + '</a></p>'
            : '';

        cards.push(
            '<article class="member-card">' +
            '<div class="member-header">' +
            '<div class="member-avatar">' + avatarContent + '</div>' +
            '<div class="member-basic">' +
            '<h3 class="member-name">' + escapeHtml(name) + '</h3>' +
            '<p class="member-role">' + escapeHtml(role) + '</p>' +
            (pronouns ? '<p class="member-pronouns">' + escapeHtml(pronouns) + '</p>' : '') +
            '</div></div>' +
            '<div class="member-content">' +
            '<p class="member-bio">' + escapeHtml(bio) + '</p>' +
            sectionsHtml + emailHtml +
            '</div></article>'
        );
        n++;
    }

    if (cards.length > 0) {
        grid.innerHTML = cards.join('');
    }
}

function renderDynamicAlumni(content) {
    var list = document.querySelector('.alumni-list');
    if (!list) return;

    var items = [];
    var n = 1;
    while (content['ALUMNI_' + n]) {
        items.push('<li>' + escapeHtml(content['ALUMNI_' + n]) + '</li>');
        n++;
    }

    if (items.length > 0) {
        list.innerHTML = items.join('');
    }
}

function renderDynamicNews(content) {
    var currentPage = window.location.pathname.split('/').pop() || '';
    if (currentPage !== 'news.html') return;
    var grid = document.querySelector('.news-grid');
    if (!grid) return;

    var cards = [];
    var n = 1;
    while (content['NEWS_' + n + '_TITLE']) {
        var title = escapeHtml(content['NEWS_' + n + '_TITLE']);
        var link = content['NEWS_' + n + '_LINK'] || '';
        var linkSafe = link && /^https?:\/\//i.test(link);
        var titleHtml = linkSafe
            ? '<a href="' + escapeHtml(link) + '" class="news-link" target="_blank" rel="noopener noreferrer">' + title + '</a>'
            : title;
        cards.push(
            '<article class="news-card">' +
            '<h3 class="news-title">' + titleHtml + '</h3>' +
            '<p class="news-excerpt">' + escapeHtml(content['NEWS_' + n + '_TEXT'] || '') + '</p>' +
            '</article>'
        );
        n++;
    }

    if (cards.length > 0) {
        grid.innerHTML = cards.join('');
    }
}

function renderDynamicResearch(content) {
    var currentPage = window.location.pathname.split('/').pop() || '';
    if (currentPage !== 'research.html') return;
    var grid = document.querySelector('.news-grid');
    if (!grid) return;

    var cards = [];
    var n = 1;
    while (content['RESEARCH_' + n + '_TITLE']) {
        cards.push(
            '<article class="news-card">' +
            '<h3 class="news-title">' + escapeHtml(content['RESEARCH_' + n + '_TITLE']) + '</h3>' +
            '<p class="news-excerpt">' + escapeHtml(content['RESEARCH_' + n + '_TEXT'] || '') + '</p>' +
            '</article>'
        );
        n++;
    }

    if (cards.length > 0) {
        grid.innerHTML = cards.join('');
    }
}

function renderDynamicPublications(content) {
    var list = document.querySelector('.publications-list');
    if (!list) return;

    var pubs = [];
    var n = 1;
    while (content['PUB_' + n + '_TITLE']) {
        pubs.push({
            title: content['PUB_' + n + '_TITLE'],
            authors: content['PUB_' + n + '_AUTHORS'] || '',
            journal: content['PUB_' + n + '_JOURNAL'] || '',
            detail: content['PUB_' + n + '_DETAIL'] || '',
            year: content['PUB_' + n + '_YEAR'] || '',
            link: content['PUB_' + n + '_LINK'] || ''
        });
        n++;
    }

    if (pubs.length === 0) return;

    var yearMap = {};
    pubs.forEach(function(pub) {
        var year = pub.year || 'Other';
        if (!yearMap[year]) yearMap[year] = [];
        yearMap[year].push(pub);
    });

    var sortedYears = Object.keys(yearMap).sort(function(a, b) { return parseInt(b) - parseInt(a); });

    var html = '';
    sortedYears.forEach(function(year) {
        html += '<section class="publication-year-group"><h3 class="publication-year">' + escapeHtml(year) + '</h3>';
        yearMap[year].forEach(function(pub) {
            var linkSafe = pub.link && /^https?:\/\//i.test(pub.link);
            var linkHtml = linkSafe
                ? '<a href="' + escapeHtml(pub.link) + '" class="pub-link">View Publication \u2192</a>'
                : '';
            html += '<article class="publication-item">' +
                '<h4 class="pub-title">' + escapeHtml(pub.title) + '</h4>' +
                '<p class="pub-authors">' + escapeHtml(pub.authors) + '</p>' +
                '<p class="pub-meta"><em>' + escapeHtml(pub.journal) + '</em>, ' + escapeHtml(pub.detail) + '</p>' +
                linkHtml +
                '</article>';
        });
        html += '</section>';
    });

    list.innerHTML = html;
}

/* Content Management System */

function parseContentFile(text) {
    const content = {};
    const lines = text.split('\n');
    
    lines.forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && trimmed.includes(':')) {
            const [key, ...valueParts] = trimmed.split(':');
            const value = valueParts.join(':').trim();
            content[key.trim()] = value;
        }
    });
    
    return content;
}

async function loadPageContent() {
    // Get the current page name from the HTML filename
    const currentPage = window.location.pathname.split('/').pop()?.replace('.html', '') || 'index';
    const contentPath = `content/${currentPage}.txt`;
    
    try {
        const response = await fetch(contentPath);
        if (!response.ok) {
            console.warn(`Content file not found: ${contentPath}`);
            return;
        }
        
        const text = await response.text();
        const content = parseContentFile(text);
        
        // Inject content into elements with data-content-key attribute
        document.querySelectorAll('[data-content-key]').forEach((el) => {
            const key = el.getAttribute('data-content-key');
            if (content[key]) {
                el.textContent = content[key];
            }
        });
        
        // Update page title site name in logo if available
        if (content.SITE_NAME) {
            const logoText = document.querySelector('.logo h1');
            if (logoText) {
                logoText.textContent = content.SITE_NAME;
            }
        }
        
        // Update footer if available
        if (content.FOOTER) {
            const footer = document.querySelector('.footer p');
            if (footer) {
                footer.textContent = content.FOOTER;
            }
        }

        // Update document title (browser tab) using SITE_NAME and PAGE_TITLE
        if (content.SITE_NAME) {
            const pageTitle = content.PAGE_TITLE || document.title;
            document.title = `${content.SITE_NAME} — ${pageTitle}`;
        }

        // Dynamic content rendering
        renderDynamicMembers(content);
        renderDynamicAlumni(content);
        renderDynamicNews(content);
        renderDynamicResearch(content);
        renderDynamicPublications(content);

        // Update banner captions from content
        var bannerCaptions = [];
        var bn = 1;
        while (content['BANNER_CAPTION_' + bn] !== undefined) {
            bannerCaptions.push(content['BANNER_CAPTION_' + bn]);
            bn++;
        }
        if (bannerCaptions.some(function(c) { return c.length > 0; }) && window.updateBannerCaptions) {
            window.updateBannerCaptions(bannerCaptions);
        }

        // Re-initialize observers for dynamically rendered elements
        setupRevealObserver();
    } catch (error) {
        console.error(`Error loading content: ${error.message}`);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setupThemeToggle();
    setupHamburgerMenu();
    setupLogoPlayback();
    setupBannerCarousel();
    setupPublicationSearch();
    highlightCurrentNavLink();
    setupNavKeyboardSupport();
    setupRevealObserver();
    setupSmoothScrolling();
    loadPageContent();
});
