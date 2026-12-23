(() => {
    'use strict';

    const STORAGE_KEYS = {
        theme: 'cartoon-universe-theme',
        likes: 'cartoon-universe-likes'
    };

    function readStorage(key, fallback) {
        try {
            return window.localStorage.getItem(key) ?? fallback;
        } catch (error) {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (error) {
            // 隐私模式或本地文件环境下可以继续使用页面，不影响当前交互。
        }
    }

    let notificationTimer;

    function showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        if (!notification) {
            return;
        }

        window.clearTimeout(notificationTimer);
        notification.textContent = message;
        notification.className = `notification show ${type}`;
        notification.style.background = type === 'error'
            ? '#FF4757'
            : type === 'warning'
                ? '#FFA502'
                : '#2ED573';

        notificationTimer = window.setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    function setupNavigation() {
        const navItems = Array.from(document.querySelectorAll('.character-nav li[data-target]'));
        const contentSections = Array.from(document.querySelectorAll('.character-content'));

        function activateCharacter(targetId, options = {}) {
            const target = document.getElementById(targetId);
            if (!target) {
                return false;
            }

            contentSections.forEach((content) => {
                content.classList.toggle('active', content === target);
            });

            navItems.forEach((item) => {
                const isActive = item.dataset.target === targetId;
                item.classList.toggle('active', isActive);
                item.setAttribute('aria-current', isActive ? 'page' : 'false');
            });

            if (options.scroll) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            return true;
        }

        navItems.forEach((item) => {
            item.addEventListener('click', () => {
                activateCharacter(item.dataset.target);
            });

            item.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    activateCharacter(item.dataset.target);
                }
            });

            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
        });

        return { navItems, activateCharacter };
    }

    function setupTabSwitching() {
        document.querySelectorAll('.character-content').forEach((content) => {
            const tabButtons = Array.from(content.querySelectorAll('.tab-btn'));
            const tabContents = Array.from(content.querySelectorAll('.tab-content'));

            tabButtons.forEach((button) => {
                button.addEventListener('click', () => {
                    const tabId = button.dataset.tab;
                    const target = content.querySelector(`.tab-content[data-tab="${tabId}"]`);
                    if (!target) {
                        return;
                    }

                    tabButtons.forEach((tabButton) => {
                        const isActive = tabButton === button;
                        tabButton.classList.toggle('active', isActive);
                        tabButton.setAttribute('aria-selected', String(isActive));
                    });
                    tabContents.forEach((tabContent) => {
                        tabContent.classList.toggle('active', tabContent === target);
                    });
                });
            });
        });
    }

    function setupImageModal() {
        const modal = document.getElementById('image-modal');
        const modalImage = document.getElementById('modal-image');
        const modalCaption = document.querySelector('.modal-caption');
        const closeButton = document.querySelector('.close-modal');

        if (!modal || !modalImage || !modalCaption || !closeButton) {
            return;
        }

        const openModal = (sourceImage) => {
            modalImage.src = sourceImage.currentSrc || sourceImage.src;
            modalImage.alt = sourceImage.alt || '角色图片';
            modalCaption.textContent = sourceImage.alt || '角色图片';
            modal.style.display = 'block';
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        };

        const closeModal = () => {
            modal.style.display = 'none';
            modal.setAttribute('aria-hidden', 'true');
            modalImage.removeAttribute('src');
            document.body.style.overflow = '';
        };

        document.querySelectorAll('.main-image, .image-thumbnails img, .gallery-item img').forEach((image) => {
            image.setAttribute('tabindex', '0');
            image.setAttribute('role', 'button');
            image.setAttribute('aria-label', `查看大图：${image.alt || '角色图片'}`);
            image.addEventListener('click', () => openModal(image));
            image.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openModal(image);
                }
            });
        });

        closeButton.addEventListener('click', closeModal);
        closeButton.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                closeModal();
            }
        });
        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && modal.style.display === 'block') {
                closeModal();
            }
        });
    }

    function setupLikes() {
        let likedIds = [];
        try {
            likedIds = JSON.parse(readStorage(STORAGE_KEYS.likes, '[]'));
            if (!Array.isArray(likedIds)) {
                likedIds = [];
            }
        } catch (error) {
            likedIds = [];
        }

        document.querySelectorAll('.like-btn').forEach((button, index) => {
            const section = button.closest('.character-content');
            const likeId = `${section ? section.id : 'character'}-${index}`;
            const icon = button.querySelector('i');

            const render = (liked) => {
                button.classList.toggle('liked', liked);
                button.setAttribute('aria-pressed', String(liked));
                if (icon) {
                    icon.classList.toggle('fas', liked);
                    icon.classList.toggle('far', !liked);
                }
            };

            render(likedIds.includes(likeId));
            button.addEventListener('click', () => {
                const isLiked = !button.classList.contains('liked');
                likedIds = likedIds.filter((id) => id !== likeId);
                if (isLiked) {
                    likedIds.push(likeId);
                }
                writeStorage(STORAGE_KEYS.likes, JSON.stringify(likedIds));
                render(isLiked);
                showNotification(isLiked ? '已添加到收藏' : '已从收藏移除');
            });
        });
    }

    function setupRandomCharacter(navItems) {
        const randomButton = document.getElementById('random-btn');
        if (!randomButton || navItems.length === 0) {
            return;
        }

        randomButton.addEventListener('click', () => {
            const currentIndex = navItems.findIndex((item) => item.classList.contains('active'));
            let randomIndex = Math.floor(Math.random() * navItems.length);
            if (navItems.length > 1 && randomIndex === currentIndex) {
                randomIndex = (randomIndex + 1) % navItems.length;
            }
            navItems[randomIndex].click();
            randomButton.style.transform = 'rotate(360deg)';
            window.setTimeout(() => {
                randomButton.style.transform = 'rotate(0deg)';
            }, 500);
        });
    }

    function setupSearch(activateCharacter) {
        const searchInput = document.getElementById('search-input');
        const searchButton = document.getElementById('search-btn');
        const navItems = Array.from(document.querySelectorAll('.character-nav li[data-target]'));
        if (!searchInput || !searchButton) {
            return;
        }

        function searchCharacter() {
            const searchTerm = searchInput.value.trim().toLocaleLowerCase('zh-CN');
            if (!searchTerm) {
                showNotification('请输入角色名称', 'warning');
                searchInput.focus();
                return;
            }

            navItems.forEach((item) => {
                item.style.backgroundColor = '';
            });

            const matches = navItems.filter((item) => {
                const name = item.querySelector('.nav-text span')?.textContent || '';
                return name.toLocaleLowerCase('zh-CN').includes(searchTerm);
            });

            if (matches.length === 0) {
                showNotification('未找到匹配的角色', 'error');
                return;
            }

            matches.forEach((item) => {
                item.style.backgroundColor = 'rgba(255, 215, 0, 0.35)';
                window.setTimeout(() => {
                    item.style.backgroundColor = '';
                }, 3000);
            });

            activateCharacter(matches[0].dataset.target, { scroll: true });
            matches[0].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            showNotification(`已定位角色：${matches[0].querySelector('.nav-text span')?.textContent || ''}`);
        }

        searchButton.addEventListener('click', searchCharacter);
        searchInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                searchCharacter();
            }
        });
    }

    function setupNewsletter() {
        const form = document.getElementById('newsletter-form');
        if (!form) {
            return;
        }

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = form.querySelector('input[type="email"]');
            if (!input) {
                return;
            }

            const email = input.value.trim();
            const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            if (!isValid) {
                showNotification('请输入有效的邮箱地址', 'error');
                input.focus();
                return;
            }

            showNotification('邮箱格式验证通过（课程演示功能）');
            form.reset();
        });
    }

    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }

        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) {
            throw new Error('浏览器未允许复制');
        }
    }

    function setupSharing() {
        document.querySelectorAll('.share-btn').forEach((button) => {
            button.addEventListener('click', async () => {
                const activeTitle = document.querySelector('.character-content.active h2');
                const characterName = activeTitle ? activeTitle.textContent.trim() : '卡通角色';
                const shareData = {
                    title: `查看 ${characterName} 的信息`,
                    text: `我在卡通明星宇宙发现了关于 ${characterName} 的精彩内容！`,
                    url: window.location.href
                };

                try {
                    if (navigator.share) {
                        await navigator.share(shareData);
                        showNotification('分享内容已发送');
                    } else {
                        await copyText(window.location.href);
                        showNotification('已复制分享链接到剪贴板');
                    }
                } catch (error) {
                    if (error && error.name === 'AbortError') {
                        return;
                    }
                    try {
                        await copyText(window.location.href);
                        showNotification('已复制分享链接到剪贴板');
                    } catch (copyError) {
                        showNotification('当前浏览器无法分享，请手动复制地址栏链接', 'error');
                    }
                }
            });
        });
    }

    function setupThumbnailSwitching() {
        document.querySelectorAll('.image-thumbnails').forEach((thumbnailContainer) => {
            thumbnailContainer.addEventListener('click', (event) => {
                const thumbnail = event.target.closest('img');
                if (!thumbnail) {
                    return;
                }

                const characterImage = thumbnailContainer.closest('.character-image');
                const mainImage = characterImage?.querySelector('.main-image');
                const mainCaption = characterImage?.querySelector('.main-image-caption');
                if (!mainImage) {
                    return;
                }

                mainImage.style.opacity = '0';
                window.setTimeout(() => {
                    mainImage.src = thumbnail.currentSrc || thumbnail.src;
                    mainImage.alt = thumbnail.alt || mainImage.alt;
                    if (mainCaption) {
                        mainCaption.textContent = thumbnail.alt || mainImage.alt;
                    }
                    mainImage.style.opacity = '1';
                }, 180);
            });
        });
    }

    function setupThemeSwitch() {
        const themeSwitch = document.getElementById('theme-switch');
        if (!themeSwitch) {
            return;
        }

        const applyTheme = (theme) => {
            const isDark = theme === 'dark';
            document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
            themeSwitch.checked = isDark;
            themeSwitch.setAttribute('aria-label', isDark ? '切换到浅色模式' : '切换到暗黑模式');
        };

        applyTheme(readStorage(STORAGE_KEYS.theme, 'light'));
        themeSwitch.addEventListener('change', () => {
            const theme = themeSwitch.checked ? 'dark' : 'light';
            applyTheme(theme);
            writeStorage(STORAGE_KEYS.theme, theme);
            showNotification(theme === 'dark' ? '已切换到暗黑模式' : '已切换到浅色模式');
        });
    }

    function init() {
        const { navItems, activateCharacter } = setupNavigation();
        setupTabSwitching();
        setupImageModal();
        setupLikes();
        setupRandomCharacter(navItems);
        setupSearch(activateCharacter);
        setupNewsletter();
        setupSharing();
        setupThumbnailSwitching();
        setupThemeSwitch();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
