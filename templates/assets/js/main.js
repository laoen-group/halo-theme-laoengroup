/*
 * Copyright (c) 2026 盐城老恩科技集团股份有限公司. All rights reserved.
 * 软件名称：老恩集团官方网站主题软件
 * 软件版本：1.0.5
 * 著作权人：盐城老恩科技集团股份有限公司
 * 本脚本文件属于老恩集团官方网站主题软件的组成部分，未经书面许可不得复制或传播。
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;

  var i18n = window.LAOEN_I18N || {};
  function t(key, fallback) {
    return i18n[key] || fallback;
  }

  /* ---------------------------------------------------------
   * 1. 页头滚动状态
   * ------------------------------------------------------- */
  var header = document.getElementById('siteHeader');
  var backToTop = document.getElementById('backToTop');
  var scrollProgress = document.getElementById('scrollProgress');

  function onScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 8);
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollTop > 520);
    }
    if (scrollProgress) {
      var height = document.documentElement.scrollHeight - window.innerHeight;
      var progress = height > 0 ? (scrollTop / height) * 100 : 0;
      scrollProgress.style.width = Math.min(100, Math.max(0, progress)) + '%';
    }
    updateTocActive(scrollTop);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------------------
   * 2. 移动端导航
   * ------------------------------------------------------- */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var nav = document.getElementById('siteNav');

  function closeNav() {
    body.classList.remove('nav-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
    }
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = body.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (link) {
        closeNav();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeNav();
      }
    });

    // 视口放大到桌面宽度时复位，避免 body 一直处于 overflow: hidden
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && body.classList.contains('nav-open')) {
        closeNav();
      }
    });
  }

  /* ---------------------------------------------------------
   * 3. 深色模式
   * ------------------------------------------------------- */
  var themeToggle = document.querySelector('[data-theme-toggle]');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    root.setAttribute('data-color-scheme', theme);
    root.setAttribute('data-scheme-mode', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var brandColor = root.getAttribute('data-primary-color') || '#7C3AED';
      meta.setAttribute('content', theme === 'dark' ? '#0b0718' : brandColor);
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        window.localStorage.setItem('laoen-color-scheme', next);
      } catch (e) {
        /* 忽略隐私模式下的存储异常 */
      }
    });
  }

  /* ---------------------------------------------------------
   * 4. 站内搜索
   * ------------------------------------------------------- */
  function openSearch() {
    if (window.SearchWidget && typeof window.SearchWidget.open === 'function') {
      window.SearchWidget.open();
    }
  }

  document.querySelectorAll('[data-search-open]').forEach(function (button) {
    button.addEventListener('click', openSearch);
  });

  document.addEventListener('keydown', function (event) {
    var isInput = /^(INPUT|TEXTAREA|SELECT)$/.test((event.target && event.target.tagName) || '');
    if (isInput) {
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    }
  });

  /* ---------------------------------------------------------
   * 5. 滚动显现动画
   * ------------------------------------------------------- */
  var revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    if ('IntersectionObserver' in window) {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
      );
      revealItems.forEach(function (item, index) {
        item.style.transitionDelay = Math.min(index % 6, 5) * 60 + 'ms';
        revealObserver.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add('is-visible');
      });
    }
  }

  /* ---------------------------------------------------------
   * 6. 数字滚动
   * ------------------------------------------------------- */
  var counters = document.querySelectorAll('.stat__value');

  function animateCounter(el) {
    var raw = (el.textContent || '').trim();
    var target = parseFloat(raw.replace(/,/g, ''));
    if (isNaN(target)) {
      return;
    }
    var decimals = raw.indexOf('.') > -1 ? 1 : 0;
    var duration = 1400;
    var start = null;

    function step(timestamp) {
      if (!start) {
        start = timestamp;
      }
      var progress = Math.min(1, (timestamp - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = decimals ? value.toFixed(1) : String(Math.round(value));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = raw;
      }
    }

    window.requestAnimationFrame(step);
  }

  if (counters.length && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (counter) {
      counterObserver.observe(counter);
    });
  }

  /* ---------------------------------------------------------
   * 7. 解决方案标签页
   * ------------------------------------------------------- */
  document.querySelectorAll('[data-tabs]').forEach(function (wrapper) {
    var tabs = wrapper.querySelectorAll('[data-tab-target]');
    var panels = wrapper.querySelectorAll('.solutions__panel');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var targetId = tab.getAttribute('data-tab-target');
        tabs.forEach(function (item) {
          var active = item === tab;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(function (panel) {
          panel.classList.toggle('is-active', panel.id === targetId);
        });
      });
    });
  });

  /* ---------------------------------------------------------
   * 8. 文章目录与阅读进度
   * ------------------------------------------------------- */
  var prose = document.querySelector('.prose');
  var tocContainer = document.querySelector('[data-toc]');
  var tocLinks = [];
  var headingTargets = [];

  function slugify(text, index) {
    var base = (text || '')
      .toLowerCase()
      .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '');
    var candidate = 'heading-' + (base || index);
    var unique = candidate;
    var counter = 2;
    while (document.getElementById(unique)) {
      unique = candidate + '-' + counter;
      counter += 1;
    }
    return unique;
  }

  if (prose && tocContainer) {
    var headings = prose.querySelectorAll('h2, h3');
    if (headings.length >= 1) {
      var list = document.createElement('ol');
      headings.forEach(function (heading, index) {
        if (!heading.id) {
          heading.id = slugify(heading.textContent, index);
        }
        var item = document.createElement('li');
        item.className = heading.tagName === 'H3' ? 'toc__level-3' : 'toc__level-2';
        var link = document.createElement('a');
        link.href = '#' + heading.id;
        link.textContent = heading.textContent;
        link.addEventListener('click', function (event) {
          event.preventDefault();
          heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
          history.replaceState(null, '', '#' + heading.id);
        });
        item.appendChild(link);
        list.appendChild(item);
        tocLinks.push(link);
        headingTargets.push(heading);
      });
      tocContainer.appendChild(list);
    } else {
      var empty = document.createElement('p');
      empty.className = 'toc__empty';
      empty.textContent = t('tocEmpty', '本文暂无小标题');
      tocContainer.appendChild(empty);
    }
  }

  function updateTocActive(scrollTop) {
    if (!headingTargets || !headingTargets.length || !tocLinks.length) {
      return;
    }
    var offset = scrollTop + 140;
    var activeIndex = -1;
    headingTargets.forEach(function (heading, index) {
      if (heading.getBoundingClientRect().top + scrollTop <= offset) {
        activeIndex = index;
      }
    });
    tocLinks.forEach(function (link, index) {
      link.classList.toggle('is-active', index === activeIndex);
    });
  }

  var readingProgress = document.getElementById('readingProgress');
  if (prose && readingProgress) {
    function updateReadingProgress() {
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      var articleTop = prose.getBoundingClientRect().top + scrollTop;
      var articleHeight = prose.offsetHeight;
      var start = articleTop - window.innerHeight * 0.4;
      var progress = (scrollTop - start) / Math.max(articleHeight, 1);
      readingProgress.style.width = Math.min(100, Math.max(0, progress * 100)) + '%';
    }

    window.addEventListener('scroll', updateReadingProgress, { passive: true });
    window.addEventListener('resize', updateReadingProgress);
    updateReadingProgress();
  }

  var readingTime = document.querySelector('[data-reading-time]');
  if (readingTime && prose) {
    var text = prose.textContent || '';
    var minutes = Math.max(1, Math.round(text.replace(/\s+/g, '').length / 400));
    readingTime.textContent = t('readingTimeBefore', '约') + ' ' + minutes + ' ' + t('readingTimeAfter', '分钟阅读');
  }

  /* ---------------------------------------------------------
   * 9. 复制链接与系统分享
   * ------------------------------------------------------- */
  document.querySelectorAll('[data-copy-link]').forEach(function (button) {
    button.addEventListener('click', function () {
      var url = button.getAttribute('data-copy-link') || window.location.href;
      var original = button.getAttribute('data-label') || button.textContent;
      var done = function () {
        button.textContent = t('copied', '已复制链接');
        window.setTimeout(function () {
          button.textContent = original;
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(function () {
          window.prompt(t('copyPrompt', '请复制文章链接'), url);
        });
      } else {
        window.prompt(t('copyPrompt', '请复制文章链接'), url);
      }
    });
  });

  document.querySelectorAll('[data-share]').forEach(function (button) {
    button.addEventListener('click', function () {
      var shareData = {
        title: document.title,
        url: window.location.href
      };
      if (navigator.share) {
        navigator.share(shareData).catch(function () {
          /* 用户取消分享 */
        });
        return;
      }
      var original = button.getAttribute('data-label') || button.textContent;
      var done = function () {
        button.textContent = t('linkCopied', '链接已复制');
        window.setTimeout(function () {
          button.textContent = original;
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareData.url).then(done).catch(function () {
          window.prompt(t('copyPrompt', '请复制文章链接'), shareData.url);
        });
      } else {
        window.prompt(t('copyPrompt', '请复制文章链接'), shareData.url);
      }
    });
  });

  /* ---------------------------------------------------------
   * 10. 联系表单
   * ------------------------------------------------------- */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var status = contactForm.querySelector('[data-form-status]');
      var submitBtn = contactForm.querySelector('[type="submit"]');
      var honeypot = contactForm.querySelector('[name="website"]');
      if (honeypot && honeypot.value) {
        return;
      }

      var formData = new FormData(contactForm);
      var payload = {};
      formData.forEach(function (value, key) {
        payload[key] = value;
      });

      var required = contactForm.querySelectorAll('[required]');
      var valid = true;
      required.forEach(function (field) {
        if (!String(field.value || '').trim()) {
          valid = false;
          field.style.borderColor = '#f53f3f';
        } else {
          field.style.borderColor = '';
        }
      });
      var emailField = contactForm.querySelector('input[type="email"]');
      if (emailField && String(emailField.value || '').trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) {
        valid = false;
        emailField.style.borderColor = '#f53f3f';
      }
      if (!valid) {
        if (status) {
          status.textContent = t('required', '请填写带 * 的必填项，并检查邮箱格式');
          status.className = 'form-status is-error';
        }
        return;
      }

      var action = contactForm.getAttribute('data-action') || '';
      if (submitBtn) {
        submitBtn.disabled = true;
      }

      if (!action) {
        var subject = encodeURIComponent('官网留言：' + (payload.name || '访客'));
        var content = [
          '姓名：' + (payload.name || ''),
          '公司：' + (payload.company || ''),
          '电话：' + (payload.phone || ''),
          '邮箱：' + (payload.email || ''),
          '留言：' + (payload.message || '')
        ].join('\n');
        var mailto = contactForm.getAttribute('data-email') || '';
        window.location.href = 'mailto:' + mailto + '?subject=' + subject + '&body=' + encodeURIComponent(content);
        if (status) {
          status.textContent = t('mailtoOpened', '已为您打开邮件客户端，请确认后发送');
          status.className = 'form-status is-success';
        }
        if (submitBtn) {
          submitBtn.disabled = false;
        }
        return;
      }

      fetch(action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error('Request failed');
          }
          contactForm.reset();
          if (status) {
            status.textContent = t('submitSuccess', '留言提交成功，我们会尽快与您联系');
            status.className = 'form-status is-success';
          }
        })
        .catch(function () {
          if (status) {
            status.textContent = t('submitFailed', '提交失败，请稍后重试或直接致电联系我们');
            status.className = 'form-status is-error';
          }
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
          }
        });
    });
  }

  /* ---------------------------------------------------------
   * 11. 外部链接安全处理
   * ------------------------------------------------------- */
  document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
    if (!link.rel) {
      link.rel = 'noopener noreferrer';
    }
  });

  /* ---------------------------------------------------------
   * 12. 管理团队：hash 路由（列表 / 成员详情整页）
   * ------------------------------------------------------- */
  (function initTeamRouter() {
    var listView = document.getElementById('team-list');
    var detailView = document.getElementById('team-detail');
    var detailBody = document.getElementById('team-detail-body');
    var detailCrumb = document.getElementById('team-detail-crumb');
    if (!listView || !detailView || !detailBody) return;

    function showList() {
      detailView.hidden = true;
      listView.hidden = false;
      window.scrollTo(0, 0);
    }

    function showDetail(index) {
      var tpl = document.getElementById('member-detail-' + index);
      if (!tpl) {
        showList();
        return;
      }
      detailBody.innerHTML = '';
      detailBody.appendChild(tpl.content.cloneNode(true));
      listView.hidden = true;
      detailView.hidden = false;

      var nameEl = detailBody.querySelector('.member-profile__name');
      if (detailCrumb && nameEl) {
        detailCrumb.textContent = nameEl.textContent.trim();
      }
      window.scrollTo(0, 0);
    }

    function route() {
      var m = location.hash.match(/^#member-(\d+)$/);
      if (m) {
        showDetail(m[1]);
      } else {
        showList();
      }
    }

    // 无 intro 的卡片：点击不跳转（静默回列表）
    document.querySelectorAll('.member-card[data-has-intro="false"]').forEach(function (card) {
      card.addEventListener('click', function (e) {
        e.preventDefault();
      });
    });

    // 返回按钮（在 <template> 内动态插入，用事件委托处理）
    document.addEventListener('click', function (e) {
      var backBtn = e.target.closest('[data-team-back]');
      if (!backBtn) return;
      e.preventDefault();
      showList();
      if (history.replaceState) {
        history.replaceState(null, '', location.pathname + location.search);
      } else {
        location.hash = '';
      }
    });

    window.addEventListener('hashchange', route);
    route();
  })();
})();
