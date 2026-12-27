document.addEventListener("DOMContentLoaded", () => {

  /* =========================================
     01. BRAND SLIDESHOW
  ========================================= */

  const slides = document.querySelectorAll(".slide");
  const pagination = document.querySelector(".slide-pagination");
  const currentSlideText = document.querySelector(".current-slide");

  if (slides.length && pagination) {
    let currentIndex = 0;
    let slideTimer;

    pagination.replaceChildren();

    slides.forEach((slide, index) => {
      const button = document.createElement("button");

      button.type = "button";
      button.setAttribute("aria-label", `スライド ${index + 1} を表示`);

      button.addEventListener("click", () => {
        showSlide(index);
        restartTimer();
      });

      pagination.appendChild(button);
    });

    const buttons = pagination.querySelectorAll("button");

    function showSlide(index) {
      slides[currentIndex].classList.remove("active");
      buttons[currentIndex].classList.remove("active");

      currentIndex = index;

      slides[currentIndex].classList.add("active");
      buttons[currentIndex].classList.add("active");

      if (currentSlideText) {
        currentSlideText.textContent =
          String(currentIndex + 1).padStart(2, "0");
      }
    }

    function nextSlide() {
      showSlide((currentIndex + 1) % slides.length);
    }

    function startTimer() {
      slideTimer = setInterval(nextSlide, 5000);
    }

    function restartTimer() {
      clearInterval(slideTimer);
      startTimer();
    }

    showSlide(0);
    startTimer();
  }


  /* =========================================
     02. INDEX NAVIGATION
     NEW ARRIVALS / FEATURED BRANDS /
     STYLING / BRAND LIST
  ========================================= */

  const indexLinks = document.querySelectorAll(".index-link");

  const sections = [
    document.querySelector("#new-arrivals"),
    document.querySelector("#brands"),
    document.querySelector("#styling"),
    document.querySelector("#brand-list"),
    document.querySelector("#categories")
  ].filter(Boolean);

  function setActiveLink(sectionId) {
    indexLinks.forEach(link => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      const target = href.substring(1);
      const isActive = target === sectionId;

      link.classList.toggle("active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  indexLinks.forEach(link => {
    link.addEventListener("click", () => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      setActiveLink(href.substring(1));
    });
  });

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      entries => {
        const visibleSections = entries
          .filter(entry => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visibleSections.length > 0) {
          setActiveLink(visibleSections[0].target.id);
        }
      },
      {
        rootMargin: "-15% 0px -70% 0px",
        threshold: 0
      }
    );

    sections.forEach(section => {
      sectionObserver.observe(section);
    });
  }


  /* =========================================
     03. MOBILE HEADER SCROLL CONTROL
     - ページ最上部では必ず表示
     - 下にスクロールすると非表示
     - 上にスクロールすると表示
  ========================================= */

  const mainHeader = document.querySelector(".header");
  const sidebar = document.querySelector(".sidebar");
  const mobileFilterBar = document.querySelector(".man-mobile-active-filters");

  const mobileQuery = window.matchMedia("(max-width: 767px)");

  if (mainHeader) {
    let lastScrollY = Math.max(0, window.scrollY);
    let accumulatedDelta = 0;
    let currentDirection = 0;
    let isHeaderHidden = false;
    let ticking = false;

    function syncHeaderState(hidden) {
      if (isHeaderHidden === hidden) return;
      isHeaderHidden = hidden;

      mainHeader.classList.toggle("is-hidden", hidden);
      sidebar?.classList.toggle("is-header-hidden", hidden);
      mobileFilterBar?.classList.toggle("is-hidden", hidden);
    }

    function resetScrollControl() {
      syncHeaderState(false);
      accumulatedDelta = 0;
      currentDirection = 0;
      lastScrollY = Math.max(0, window.scrollY);
    }

    function updateHeaderOnScroll() {
      ticking = false;

      const currentScrollY = Math.max(0, window.scrollY);

      // PCでは常にヘッダーを表示
      if (!mobileQuery.matches) {
        resetScrollControl();
        return;
      }

      // ページ最上部・オーバースクロール時は必ず表示
      if (currentScrollY <= 5) {
        resetScrollControl();
        return;
      }

      // INDEXがヘッダー直下に到達するまでは隠さない（ボトムシート化されているページは除外）
      if (sidebar) {
        const sidebarStyle = window.getComputedStyle(sidebar);
        const isTopStickySidebar =
          sidebarStyle.position === "sticky" &&
          sidebar.getBoundingClientRect().height < window.innerHeight * 0.5;

        if (isTopStickySidebar) {
          const headerHeight = mainHeader.offsetHeight || 64;
          const sidebarTop = sidebar.getBoundingClientRect().top;
          const currentOffset = isHeaderHidden ? headerHeight : 0;
          const stickyTop = parseFloat(window.getComputedStyle(mainHeader).top) || 0;
          const isConnected = sidebarTop <= stickyTop + headerHeight + currentOffset + 2;

          if (!isConnected) {
            syncHeaderState(false);
            accumulatedDelta = 0;
            currentDirection = 0;
            lastScrollY = currentScrollY;
            return;
          }
        }
      }

      const difference = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      if (difference === 0) return;

      const direction = Math.sign(difference);

      if (direction !== currentDirection) {
        currentDirection = direction;
        accumulatedDelta = 0;
      }

      accumulatedDelta += difference;

      if (accumulatedDelta >= 16) {
        syncHeaderState(true);
      } else if (accumulatedDelta <= -16) {
        syncHeaderState(false);
      }
    }

    function handleScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeaderOnScroll);
      }
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    window.addEventListener("resize", () => {
      resetScrollControl();
      updateHeaderOnScroll();
    });

    updateHeaderOnScroll();
  }


  /* =========================================
     04. CATEGORY IMAGE CURSOR
  ========================================= */

  const categoryItems = document.querySelectorAll(".category-item");

  let categoryCursor = document.querySelector(".category-cursor");

  if (!categoryCursor) {
    categoryCursor = document.createElement("div");
    categoryCursor.className = "category-cursor";
    categoryCursor.setAttribute("aria-hidden", "true");
  }

  if (categoryCursor.parentElement !== document.body) {
    document.body.appendChild(categoryCursor);
  }

  let currentCategory = null;

  document.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") {
      categoryCursor.classList.remove("is-visible");
      currentCategory = null;
      return;
    }

    const item = event.target.closest?.(".category-item");

    if (!item) {
      categoryCursor.classList.remove("is-visible");
      currentCategory = null;
      return;
    }

    if (item !== currentCategory) {
      const image = item.dataset.image;

      if (image) {
        categoryCursor.style.backgroundImage = `url("${image}")`;
        categoryCursor.classList.add("is-visible");
      } else {
        categoryCursor.classList.remove("is-visible");
      }

      currentCategory = item;
    }

    categoryCursor.style.left = `${event.clientX}px`;
    categoryCursor.style.top = `${event.clientY}px`;
  });

  document.addEventListener("pointerleave", () => {
    categoryCursor.classList.remove("is-visible");
    currentCategory = null;
  });


  /* =========================================
     05. PC PRODUCT SEARCH
  ========================================= */

  const searchScreen = document.querySelector("#search-screen");
  const searchInput = document.querySelector("#product-search-input");
  const searchResults = document.querySelector("#search-suggestions");
  const searchCount = document.querySelector(".search-result-count");
  const searchClose = document.querySelector(".search-close");
  const searchClear = document.querySelector(".search-clear");
  const searchTriggers = document.querySelectorAll(".search-trigger");

  if (
    searchScreen &&
    searchInput &&
    searchResults
  ) {
    const products = Array.from(
      document.querySelectorAll(".product-item")
    ).map(item => {
      const link = item.querySelector("a");
      const image = item.querySelector("img");
      const name = item.querySelector("h3, h4");
      const brand = item.querySelector(".product-brand");
      const price = item.querySelector(".product-price");
      const brandHeading = item.closest(".brand-products")
        ?.querySelector(".brand-heading h3");

      const productName = name?.textContent.trim() || image?.alt || "";
      const brandName =
        brand?.textContent.trim() ||
        brandHeading?.textContent.trim() ||
        "";

      return {
        element: item,
        href: link?.getAttribute("href") || "#",
        image: image?.getAttribute("src") || "",
        imageAlt: image?.getAttribute("alt") || productName,
        name: productName,
        brand: brandName,
        price: price?.textContent.trim() || "",
        searchText: `${productName} ${brandName} ${item.textContent}`
          .toLocaleLowerCase("ja")
      };
    }).filter(product => product.name);


    /* SEARCH HISTORY / VIEW HISTORY */

    const RECENT_SEARCH_KEY = "siteRecentSearchProducts";
    const RECENT_VIEW_KEY = "siteRecentViewedProducts";

    function readRecent(key) {
      try {
        return JSON.parse(localStorage.getItem(key) || "[]");
      } catch (error) {
        return [];
      }
    }

    function saveRecent(key, product) {
      if (
        !product ||
        !product.name ||
        !product.href ||
        product.href === "#"
      ) return;

      const item = {
        href: new URL(product.href, document.baseURI).href,
        image: product.image
          ? new URL(product.image, document.baseURI).href
          : "",
        imageAlt: product.imageAlt || product.name,
        name: product.name,
        brand: product.brand || "",
        price: product.price || ""
      };

      const current = readRecent(key).filter(
        entry => entry.href !== item.href
      );

      current.unshift(item);

      try {
        localStorage.setItem(
          key,
          JSON.stringify(current.slice(0, 8))
        );
      } catch (error) {
        // 保存できない環境では履歴機能のみ停止
      }
    }


    /* PRODUCT CARD */

    function createProductCard(product) {
      const article = document.createElement("article");
      article.className = "search-suggestion";

      const link = document.createElement("a");
      link.href = product.href;

      if (product.image) {
        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.imageAlt || product.name;
        image.loading = "lazy";
        link.appendChild(image);
      }

      if (product.brand) {
        const brand = document.createElement("p");
        brand.className = "search-suggestion-brand";
        brand.textContent = product.brand;
        link.appendChild(brand);
      }

      const name = document.createElement("p");
      name.className = "search-suggestion-name";
      name.textContent = product.name;
      link.appendChild(name);

      if (product.price) {
        const price = document.createElement("p");
        price.className = "search-suggestion-price";
        price.textContent = product.price;
        link.appendChild(price);
      }

      article.appendChild(link);

      return article;
    }


    /* HISTORY SECTION */

    function appendHistorySection(title, key) {
      const history = readRecent(key);

      if (!history.length) return;

      const heading = document.createElement("div");
      heading.className = "search-history-heading";

      const label = document.createElement("p");
      label.className = "search-result-label";
      label.textContent = title;

      heading.appendChild(label);
      searchResults.appendChild(heading);

      const grid = document.createElement("div");
      grid.className = "search-history-grid";

      history.slice(0, 4).forEach(product => {
        grid.appendChild(createProductCard(product));
      });

      searchResults.appendChild(grid);
    }


    /* SEARCH RESULT DISPLAY */

    function normalizeSearch(value) {
      return value
        .trim()
        .toLocaleLowerCase("ja")
        .replace(/\s+/g, " ");
    }

    function renderSearchResults() {
      const keyword = normalizeSearch(searchInput.value);

      const matched = keyword
        ? products.filter(product =>
            product.searchText.includes(keyword)
          )
        : [];

      searchResults.replaceChildren();

      if (!keyword) {
        if (searchCount) searchCount.textContent = "";

        appendHistorySection(
          "最近検索した商品",
          RECENT_SEARCH_KEY
        );

        appendHistorySection(
          "最近見た商品",
          RECENT_VIEW_KEY
        );

        if (!searchResults.children.length) {
          const message = document.createElement("p");
          message.className = "search-empty";
          message.textContent =
            "キーワードを入力すると、商品を検索できます。";

          searchResults.appendChild(message);
        }

        return;
      }

      if (searchCount) {
        searchCount.textContent = `${matched.length} ITEMS`;
      }

      if (!matched.length) {
        const message = document.createElement("p");
        message.className = "search-empty";
        message.textContent =
          "該当する商品が見つかりませんでした。別のキーワードでお試しください。";

        searchResults.appendChild(message);
        return;
      }

      matched.slice(0, 12).forEach(product => {
        const card = createProductCard(product);
        card.classList.add("search-suggestion-result");

        card.querySelector("a")?.addEventListener("click", () => {
          saveRecent(RECENT_SEARCH_KEY, product);
          saveRecent(RECENT_VIEW_KEY, product);
        });

        searchResults.appendChild(card);
      });
    }


    /* SAVE RECENTLY VIEWED PRODUCTS */

    document.querySelectorAll(".product-item").forEach(item => {
      const link = item.querySelector("a");

      if (!link) return;

      link.addEventListener("click", () => {
        const product = products.find(entry =>
          entry.href === link.getAttribute("href")
        );

        if (product) {
          saveRecent(RECENT_VIEW_KEY, product);
        }
      });
    });


    /* OPEN / CLOSE SEARCH */

    function openSearch() {
      searchScreen.classList.add("is-open");
      searchScreen.setAttribute("aria-hidden", "false");
      document.body.classList.add("search-is-open");

      renderSearchResults();

      window.setTimeout(() => {
        searchInput.focus();
      }, 100);
    }

    function closeSearch() {
      searchScreen.classList.remove("is-open");
      searchScreen.setAttribute("aria-hidden", "true");
      document.body.classList.remove("search-is-open");
    }

    searchTriggers.forEach(trigger => {
      trigger.addEventListener("click", openSearch);
    });

    searchClose?.addEventListener("click", closeSearch);

    searchInput.addEventListener("input", renderSearchResults);

    searchClear?.addEventListener("click", () => {
      searchInput.value = "";
      renderSearchResults();
      searchInput.focus();
    });

    searchScreen.addEventListener("click", event => {
      if (event.target === searchScreen) {
        closeSearch();
      }
    });

    document.addEventListener("keydown", event => {
      if (
        event.key === "Escape" &&
        searchScreen.classList.contains("is-open")
      ) {
        closeSearch();
      }
    });

    document.querySelector(".search-form")?.addEventListener(
      "submit",
      event => event.preventDefault()
    );
  }


  /* =========================================
     06. MENU ACCORDION
  ========================================= */

  document.querySelectorAll(".menu-expand").forEach(button => {
    button.addEventListener("click", () => {
      const group = button.closest(".menu-group");

      if (!group) return;

      const isOpen = group.classList.contains("is-open");

      group.classList.toggle("is-open", !isOpen);

      button.setAttribute(
        "aria-expanded",
        String(!isOpen)
      );
    });
  });


  /* =========================================
     07. MOBILE MENU OPEN / CLOSE
     - 背景を暗くする
     - メニュー右上に閉じるボタン（×）
     - メニュー内のクリックでは閉じない
     - 背景クリックでも閉じる
  ========================================= */

  const menuButton = document.querySelector(".menu-toggle");
  const mobileSidebar = document.querySelector(".sidebar");

  if (menuButton && mobileSidebar) {

    let overlay = document.querySelector(".mobile-menu-overlay");
    const siteShell = document.querySelector(".site-shell");

    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "mobile-menu-overlay";
    }

    if (siteShell && overlay.parentElement !== siteShell) {
      siteShell.appendChild(overlay);
    }

    let closeButton = mobileSidebar.querySelector(".mobile-menu-close");

    if (!closeButton) {
      closeButton = document.createElement("button");
      closeButton.type = "button";
      closeButton.className = "mobile-menu-close";
      closeButton.setAttribute("aria-label", "メニューを閉じる");
      closeButton.textContent = "×";

      mobileSidebar.appendChild(closeButton);
    }

    function openMenu() {
      document.body.classList.remove("man-filter-open");
      document.body.classList.add("mobile-menu-open");
      menuButton.setAttribute("aria-expanded", "true");
    }

    function closeMenu() {
      document.body.classList.remove("mobile-menu-open");
      document.body.classList.remove("man-filter-open");
      menuButton.setAttribute("aria-expanded", "false");
    }

    menuButton.addEventListener("click", event => {
      event.stopPropagation();

      const isOpen =
        document.body.classList.contains("mobile-menu-open");

      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    closeButton.addEventListener("click", event => {
      event.stopPropagation();
      closeMenu();
    });

    mobileSidebar.addEventListener("click", event => {
      event.stopPropagation();
    });

    overlay.addEventListener("click", () => {
      if (document.body.classList.contains("man-filter-open")) {
        document.body.classList.remove("man-filter-open");
      } else {
        closeMenu();
      }
    });

    document.addEventListener("keydown", event => {
      if (
        event.key === "Escape" &&
        (document.body.classList.contains("mobile-menu-open") ||
         document.body.classList.contains("man-filter-open"))
      ) {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768) {
        closeMenu();
      }
    });
  }


  /* =========================================
     08. PAGE TOP
  ========================================= */

  const pageTopButton = document.querySelector(".page-top");
  const mainVisual = document.querySelector(".main-visual");

  if (pageTopButton && mainVisual) {

    function checkPageTop() {
      const visualBottom = mainVisual.getBoundingClientRect().bottom;

      if (visualBottom <= 0) {
        pageTopButton.classList.add("is-visible");
      } else {
        pageTopButton.classList.remove("is-visible");
      }
    }

    window.addEventListener("scroll", checkPageTop, {
      passive: true
    });

    checkPageTop();

    pageTopButton.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }
});


/* =========================
   MAN FILTER FUNCTION
========================= */

document.addEventListener("DOMContentLoaded", () => {
  const filterPanel = document.querySelector(".man-filter-panel");
  if (!filterPanel) return;

  filterPanel.addEventListener("click", event => {
    event.stopPropagation();
  });

  const productCards = Array.from(document.querySelectorAll(".product-item"));
  const genderChecks = filterPanel.querySelectorAll('[data-filter-group="gender"] input[type="checkbox"]');
  const brandChecks = filterPanel.querySelectorAll('[data-filter-group="brand"] input[type="checkbox"]');
  const categoryChecks = filterPanel.querySelectorAll('[data-filter-group="category"] input[type="checkbox"]');
  const sleeveChecks = filterPanel.querySelectorAll('[data-filter-group="sleeve"] input[type="checkbox"]');
  const wearTypeChecks = filterPanel.querySelectorAll('[data-filter-group="wear-type"] input[type="checkbox"]');
  const waistChecks = filterPanel.querySelectorAll('[data-filter-group="waist"] input[type="checkbox"]');
  const saleChecks = filterPanel.querySelectorAll('[data-filter-group="sale"] input[type="checkbox"]');
  const colorChecks = filterPanel.querySelectorAll('[data-filter-group="color"] input[type="checkbox"]');
  const minPrice = document.getElementById("min-price");
  const maxPrice = document.getElementById("max-price");
  const stockOnly = document.getElementById("stock-only");
  const clearButton = document.getElementById("filter-clear");
  const searchButton = document.getElementById("filter-search");
  const itemCount = document.getElementById("man-result-count");
  const resultCount = document.getElementById("result-count");
  const emptyMessage = document.querySelector(".man-filter-result-empty");
  const mobileTrigger = document.querySelector(".man-filter-trigger");
  const chipFilterButton = document.getElementById("man-chip-filter-button");
  const filterCloseButton = filterPanel.querySelector(".man-filter-close");

  function applyFilters() {
    const selectedGenders = Array.from(genderChecks).filter(check => check.checked).map(check => check.value);
    const selectedBrands = Array.from(brandChecks)
      .filter(check => check.checked)
      .map(check => check.value);
    const selectedCategories = Array.from(categoryChecks)
      .filter(check => check.checked)
      .map(check => check.value);
    const selectedSleeves = Array.from(sleeveChecks).filter(check => check.checked).map(check => check.value);
    const selectedWearTypes = Array.from(wearTypeChecks).filter(check => check.checked).map(check => check.value);
    const selectedWaists = Array.from(waistChecks).filter(check => check.checked).map(check => check.value);
    const selectedSales = Array.from(saleChecks).filter(check => check.checked).map(check => check.value);
    const selectedColors = Array.from(colorChecks).filter(check => check.checked).map(check => check.value);

    const min = minPrice && minPrice.value !== "" ? Number(minPrice.value) : 0;
    const max = maxPrice && maxPrice.value !== "" ? Number(maxPrice.value) : Infinity;
    const onlyInStock = Boolean(stockOnly && stockOnly.checked);
    let hits = 0;

    productCards.forEach(card => {
      const gender = card.dataset.gender || "";
      const brand = card.dataset.brand || "";
      const category = card.dataset.category || "";
      const sleeve = card.dataset.sleeve || "";
      const wearType = card.dataset.wearType || "";
      const color = card.dataset.color || "";
      const price = Number(card.dataset.price);
      const inStock = card.dataset.stock === "true";

      const genderMatch = selectedGenders.length === 0 || selectedGenders.includes(gender);
      const brandMatch = selectedBrands.length === 0 || selectedBrands.includes(brand);
      const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(category);
      const sleeveMatch = selectedSleeves.length === 0 || selectedSleeves.includes(sleeve);
      const wearTypeMatch = selectedWearTypes.length === 0 || selectedWearTypes.includes(wearType);
      const waistMatch = selectedWaists.length === 0 || selectedWaists.includes(card.dataset.waist || "");
      const saleMatch = selectedSales.length === 0 || selectedSales.includes(card.dataset.sale || "");
      const colorMatch = selectedColors.length === 0 || selectedColors.includes(color);
      const priceMatch = Number.isFinite(price) && price >= min && price <= max;
      const stockMatch = !onlyInStock || inStock;
      const show = genderMatch && brandMatch && categoryMatch && sleeveMatch && wearTypeMatch && waistMatch && saleMatch && colorMatch && priceMatch && stockMatch;

      card.classList.toggle("filter-hidden", !show);
      if (show) hits++;
    });

    if (itemCount) itemCount.textContent = `${hits} ITEMS`;
    if (resultCount) resultCount.textContent = String(hits);
    if (searchButton) searchButton.textContent = `${hits}件を表示`;
    if (emptyMessage) emptyMessage.hidden = hits !== 0;
  }

  // チェックを変えたら即時反映（チップの「×」もここを通る）
  filterPanel.querySelectorAll('input[type="checkbox"]').forEach(check => {
    check.addEventListener("change", applyFilters);
  });

  // 価格は入力が止まってから反映（入力途中で一覧がちらつかないように）
  let priceTimer;
  [minPrice, maxPrice].forEach(input => {
    input?.addEventListener("input", () => {
      clearTimeout(priceTimer);
      priceTimer = setTimeout(applyFilters, 400);
    });
  });

  searchButton?.addEventListener("click", () => {
    applyFilters();
    closeFilterSheet();
  });

  clearButton?.addEventListener("click", () => {
    genderChecks.forEach(check => check.checked = false);
    brandChecks.forEach(check => check.checked = false);
    categoryChecks.forEach(check => check.checked = false);
    sleeveChecks.forEach(check => check.checked = false);
    wearTypeChecks.forEach(check => check.checked = false);
    waistChecks.forEach(check => check.checked = false);
    saleChecks.forEach(check => check.checked = false);
    colorChecks.forEach(check => check.checked = false);
    if (minPrice) minPrice.value = "";
    if (maxPrice) maxPrice.value = "";
    if (stockOnly) stockOnly.checked = false;
    applyFilters();
  });

  const openFilterSheet = event => {
    event?.stopPropagation();
    document.body.classList.remove("mobile-menu-open");
    document.body.classList.add("man-filter-open");
  };

  const closeFilterSheet = event => {
    event?.stopPropagation();
    document.body.classList.remove("man-filter-open");
  };

  mobileTrigger?.addEventListener("click", openFilterSheet);
  chipFilterButton?.addEventListener("click", openFilterSheet);
  filterCloseButton?.addEventListener("click", closeFilterSheet);

  applyFilters();
});


/* =========================================
   MAN MOBILE ACTIVE FILTER CHIPS
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  const panel = document.querySelector(".man-filter-panel");
  const chipBar = document.getElementById("man-mobile-active-filters");
  const chipScroll = document.getElementById("man-mobile-chip-scroll");
  if (!panel || !chipBar || !chipScroll) return;

  const genders = panel.querySelectorAll('[data-filter-group="gender"] input[type="checkbox"]');
  const brands = panel.querySelectorAll('[data-filter-group="brand"] input[type="checkbox"]');
  const categories = panel.querySelectorAll('[data-filter-group="category"] input[type="checkbox"]');
  const sleeves = panel.querySelectorAll('[data-filter-group="sleeve"] input[type="checkbox"]');
  const wearTypes = panel.querySelectorAll('[data-filter-group="wear-type"] input[type="checkbox"]');
  const waists = panel.querySelectorAll('[data-filter-group="waist"] input[type="checkbox"]');
  const colors = panel.querySelectorAll('[data-filter-group="color"] input[type="checkbox"]');
  const minInput = document.getElementById("min-price");
  const maxInput = document.getElementById("max-price");
  const stock = document.getElementById("stock-only");
  const clear = document.getElementById("filter-clear");

  function addChip(label, remove) {
    const chip = document.createElement("span");
    chip.className = "man-filter-chip";
    const text = document.createElement("span");
    text.textContent = label;
    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", `${label}を解除`);
    close.textContent = "×";
    close.addEventListener("click", remove);
    chip.append(text, close);
    chipScroll.appendChild(chip);
  }

  function renderChips() {
    chipScroll.replaceChildren();
    genders.forEach(input => {
      if (input.checked) {
        addChip(input.value, () => {
          input.checked = false;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          renderChips();
        });
      }
    });
    brands.forEach(input => {
      if (input.checked) {
        addChip(input.value, () => {
          input.checked = false;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          renderChips();
        });
      }
    });
    categories.forEach(input => {
      if (input.checked) {
        addChip(input.value, () => {
          input.checked = false;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          renderChips();
        });
      }
    });
    sleeves.forEach(input => {
      if (input.checked) {
        addChip(input.value, () => {
          input.checked = false;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          renderChips();
        });
      }
    });
    wearTypes.forEach(input => {
      if (input.checked) {
        addChip(input.value, () => {
          input.checked = false;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          renderChips();
        });
      }
    });
    waists.forEach(input => {
      if (input.checked) {
        addChip(input.value, () => {
          input.checked = false;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          renderChips();
        });
      }
    });
    colors.forEach(input => {
      if (input.checked) {
        addChip(input.value, () => {
          input.checked = false;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          renderChips();
        });
      }
    });
    if (minInput?.value || maxInput?.value) {
      const low = minInput?.value ? `¥${Number(minInput.value).toLocaleString()}` : "下限なし";
      const high = maxInput?.value ? `¥${Number(maxInput.value).toLocaleString()}` : "上限なし";
      addChip(`${low} ～ ${high}`, () => {
        if (minInput) minInput.value = "";
        if (maxInput) maxInput.value = "";
        minInput?.dispatchEvent(new Event("input", { bubbles: true }));
        renderChips();
      });
    }
    if (stock?.checked) {
      addChip("在庫あり", () => {
        stock.checked = false;
        stock.dispatchEvent(new Event("change", { bubbles: true }));
        renderChips();
      });
    }
    chipBar.classList.toggle("has-chips", chipScroll.children.length > 0);
  }

  genders.forEach(input => input.addEventListener("change", renderChips));
  brands.forEach(input => input.addEventListener("change", renderChips));
  categories.forEach(input => input.addEventListener("change", renderChips));
  sleeves.forEach(input => input.addEventListener("change", renderChips));
  wearTypes.forEach(input => input.addEventListener("change", renderChips));
  waists.forEach(input => input.addEventListener("change", renderChips));
  colors.forEach(input => input.addEventListener("change", renderChips));
  minInput?.addEventListener("input", renderChips);
  maxInput?.addEventListener("input", renderChips);
  stock?.addEventListener("change", renderChips);
  clear?.addEventListener("click", renderChips);
  renderChips();
});


/* =========================================
   AUTH / ACCOUNT / WISHLIST / TOAST (FULL DEMO)
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  const AUTH_SESSION_KEY = "selectShopDemoAuthSession";
  const AUTH_USERS_KEY = "selectShopDemoAuthUsers";
  const WISHLIST_PREFIX = "selectShopWishlist:";
  const RECENT_SEARCH_KEY = "siteRecentSearchProducts";
  const RECENT_VIEW_KEY = "siteRecentViewedProducts";

  const DEMO_USER = {
    name: "デモ太郎",
    email: "demo@selectshop.jp",
    password: "password123"
  };

  function readSession() {
    try {
      return JSON.parse(
        localStorage.getItem(AUTH_SESSION_KEY) ||
        sessionStorage.getItem(AUTH_SESSION_KEY) ||
        "null"
      );
    } catch {
      return null;
    }
  }

  function clearSession() {
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {}
  }

  function saveSession(session, persistent) {
    clearSession();
    const raw = JSON.stringify(session);
    try {
      if (persistent) {
        localStorage.setItem(AUTH_SESSION_KEY, raw);
      } else {
        sessionStorage.setItem(AUTH_SESSION_KEY, raw);
      }
    } catch {}
  }

  function readUsers() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_USERS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveUser(user) {
    const users = readUsers().filter(u => u.email !== user.email);
    users.push(user);
    try {
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
    } catch {}
  }

  function getWishlistKey() {
    const session = readSession();
    return `${WISHLIST_PREFIX}${session ? session.email : "guest"}`;
  }

  function readWishlist() {
    try {
      return JSON.parse(localStorage.getItem(getWishlistKey()) || "[]");
    } catch {
      return [];
    }
  }

  function saveWishlist(list) {
    try {
      localStorage.setItem(getWishlistKey(), JSON.stringify(list));
    } catch {}
  }

  // トースト通知
  let toastEl = document.querySelector(".auth-toast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "auth-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);
  }
  let toastTimer = null;
  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  // ログインアイコンの表示同期（ログイン後はマイページ導線へ）
  const triggers = document.querySelectorAll('.login-trigger, a[aria-label="Login"], a[data-account-trigger]');
  function syncTriggerState() {
    const session = readSession();
    triggers.forEach(el => {
      el.setAttribute("data-account-trigger", "true");
      el.classList.toggle("is-logged-in", Boolean(session));
      el.setAttribute(
        "aria-label",
        session ? `Account (${session.name})` : "Login"
      );
      el.setAttribute("href", session ? "account.html" : "#");

      let badge = el.querySelector(".login-user-name");
      if (session) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "login-user-name";
          el.appendChild(badge);
        }
        badge.textContent = session.name;
      } else {
        badge?.remove();
      }
    });
  }

  // モーダル制御
  const authScreen = document.getElementById("auth-screen");
  const closeBtn = authScreen?.querySelector(".auth-close");
  const tabs = authScreen?.querySelectorAll(".auth-tab") || [];
  const form = document.getElementById("auth-form");
  const nameField = authScreen?.querySelector(".auth-name-field");
  const nameInput = document.getElementById("auth-name");
  const emailInput = document.getElementById("auth-email");
  const passwordInput = document.getElementById("auth-password");
  const rememberInput = document.getElementById("auth-remember");
  const togglePwBtn = authScreen?.querySelector(".auth-toggle-pw");
  const resetBtn = document.getElementById("auth-reset-btn");
  const submitBtn = document.getElementById("auth-submit");
  const messageEl = authScreen?.querySelector(".auth-message");

  let mode = "login";

 function setMode(nextMode) {
    mode = nextMode;
    const isSignup = mode === "signup";
    tabs.forEach(tab => {
      const active = tab.dataset.authMode === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    if (nameField) nameField.hidden = false;
    if (passwordInput) {
      passwordInput.autocomplete = isSignup ? "new-password" : "current-password";
    }
    if (submitBtn) submitBtn.textContent = isSignup ? "CREATE ACCOUNT" : "SIGN IN";
    if (messageEl) messageEl.textContent = "";
  }

  function openAuth(event) {
    if (readSession()) {
      // ログイン済みなら account.html へそのまま遷移
      return;
    }
    event?.preventDefault();
    if (!authScreen) return;
    document.body.classList.remove("mobile-menu-open", "man-filter-open", "search-is-open");
    if (messageEl) messageEl.textContent = "";
    setMode("login"); // 毎回名前欄を表示した状態から始める場合
    authScreen.classList.add("is-open");
    authScreen.setAttribute("aria-hidden", "false");
    document.body.classList.add("auth-is-open");
    window.setTimeout(() => {
      (nameInput || emailInput)?.focus();
    }, 80);
  }

  function closeAuth() {
    if (!authScreen) return;
    authScreen.classList.remove("is-open");
    authScreen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("auth-is-open");
  }

  if (authScreen) {
    const metaEl = authScreen.querySelector(".auth-meta");
    if (metaEl && !metaEl.querySelector("[data-demo-fill]")) {
      const demoFillBtn = document.createElement("button");
      demoFillBtn.type = "button";
      demoFillBtn.className = "auth-link-btn";
      demoFillBtn.setAttribute("data-demo-fill", "true");
      demoFillBtn.textContent = "テスト情報を入力";
      demoFillBtn.addEventListener("click", () => {
        if (nameInput) nameInput.value = DEMO_USER.name;
        if (emailInput) emailInput.value = DEMO_USER.email;
        if (passwordInput) passwordInput.value = DEMO_USER.password;
        if (messageEl) {
          messageEl.textContent = `テスト用：${DEMO_USER.name} / ${DEMO_USER.email} / ${DEMO_USER.password}`;
        }
      });
      metaEl.appendChild(demoFillBtn);
    }

    closeBtn?.addEventListener("click", closeAuth);
    authScreen.addEventListener("click", event => {
      if (event.target === authScreen) closeAuth();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && authScreen.classList.contains("is-open")) closeAuth();
    });
    tabs.forEach(tab => tab.addEventListener("click", () => setMode(tab.dataset.authMode)));

    togglePwBtn?.addEventListener("click", () => {
      if (!passwordInput) return;
      const isHidden = passwordInput.type === "password";
      passwordInput.type = isHidden ? "text" : "password";
      togglePwBtn.textContent = isHidden ? "HIDE" : "SHOW";
    });

    resetBtn?.addEventListener("click", () => {
      if (!messageEl) return;
      const email = emailInput?.value.trim() || DEMO_USER.email;
      messageEl.textContent = `試作版：${email} 宛に再設定案内を送った想定です（テストPW: ${DEMO_USER.password}）。`;
    });

    form?.addEventListener("submit", event => {
      event.preventDefault();
      const email = emailInput?.value.trim().toLowerCase() || "";
      const password = passwordInput?.value || "";
      const name = nameInput?.value.trim() || "GUEST MEMBER";
      const persistent = Boolean(rememberInput?.checked);

      if (!email || !password) {
        if (messageEl) messageEl.textContent = "メールアドレスとパスワードを入力してください。";
        return;
      }

      let sessionUser = null;
      if (mode === "signup") {
        saveUser({ name, email, password });
        sessionUser = { name, email };
      } else {
        const matched = readUsers().find(u => u.email === email && u.password === password);
        const isDemo = email === DEMO_USER.email && password === DEMO_USER.password;
        if (!matched && !isDemo) {
          if (messageEl) {
            messageEl.textContent = "一致しません。「テスト情報を入力」を押すか、SIGN UPで登録してください。";
          }
          return;
        }
        sessionUser = matched
          ? { name: matched.name, email: matched.email }
          : { name: DEMO_USER.name, email: DEMO_USER.email };
      }

      saveSession(sessionUser, persistent);
      syncTriggerState();
      syncWishlistButtons();

      const doneText =
        mode === "signup"
          ? `${sessionUser.name}さんでアカウント登録・サインインできました`
          : `${sessionUser.name}さんでサインインできました`;

      if (messageEl) {
        messageEl.textContent = doneText;
      }
      showToast(doneText);

      window.setTimeout(() => {
        closeAuth();
      }, 900);
    });
  }

  triggers.forEach(el => el.addEventListener("click", openAuth));

  // お気に入り（♡）ボタンを全商品カードに自動設置
  function getProductData(card) {
    const link = card.querySelector("a");
    const img = card.querySelector("img");
    const nameEl = card.querySelector("h3, h4");
    const brandEl = card.querySelector(".product-brand");
    const priceEl = card.querySelector(".product-price");
    const name = nameEl?.textContent.trim() || img?.alt || "PRODUCT";
    const href = link?.getAttribute("href") || "#";
    return {
      id: `${name}::${href}`,
      href,
      image: img?.getAttribute("src") || "",
      name,
      brand: brandEl?.textContent.trim() || "",
      price: priceEl?.textContent.trim() || ""
    };
  }

  function syncWishlistButtons() {
    const wishlist = readWishlist();
    const ids = new Set(wishlist.map(item => item.id));
    document.querySelectorAll(".product-item .wishlist-btn").forEach(btn => {
      const active = ids.has(btn.dataset.productId);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.textContent = active ? "♥" : "♡";
    });
  }

  document.querySelectorAll(".product-item").forEach(card => {
    if (card.querySelector(".wishlist-btn")) return;
    const data = getProductData(card);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "wishlist-btn";
    btn.dataset.productId = data.id;
    btn.setAttribute("aria-label", `${data.name}をお気に入りに追加`);
    btn.textContent = "♡";
    btn.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      if (!readSession()) {
        openAuth(event);
        showToast("お気に入り機能はログイン後に利用できます");
        return;
      }
      const list = readWishlist();
      const exists = list.some(item => item.id === data.id);
      const next = exists
        ? list.filter(item => item.id !== data.id)
        : [data, ...list];
      saveWishlist(next);
      syncWishlistButtons();
      showToast(exists ? "お気に入りから削除しました" : "お気に入りに追加しました");
    });
    card.appendChild(btn);
  });

  // マイページ（account.html）の描画
  const accountRoot = document.getElementById("account-page");
  if (accountRoot) {
    const session = readSession();
    const nameEl = document.getElementById("account-user-name");
    const emailEl = document.getElementById("account-user-email");
    const welcomeEl = document.getElementById("account-welcome");
    const wishlistGrid = document.getElementById("account-wishlist");
    const recentGrid = document.getElementById("account-recent");
    const logoutBtn = document.getElementById("account-logout-btn");
    const closeAccountBtn = document.getElementById("account-close-btn");
    closeAccountBtn?.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        location.href = "index.html";
      }
    });

    if (!session) {
      accountRoot.innerHTML = `
        <div class="account-header">
          <div>
            <h1>MY ACCOUNT</h1>
            <p>ログインすると、お気に入り・履歴・注文情報が表示されます。</p>
          </div>
          <a href="index.html" class="account-logout-btn">HOME</a>
        </div>
      `;
    } else {
      if (welcomeEl) welcomeEl.textContent = `${session.name} さんのマイページ（試作版）`;
      if (nameEl) nameEl.textContent = session.name;
      if (emailEl) emailEl.textContent = session.email;

      const renderCards = (container, items, emptyText) => {
        if (!container) return;
        container.replaceChildren();
        if (!items.length) {
          container.innerHTML = `<p style="font-size:12px;color:#777;">${emptyText}</p>`;
          return;
        }
        items.forEach(item => {
          const article = document.createElement("article");
          article.className = "product-item";
          article.innerHTML = `
            <a href="${item.href}">
              ${item.image ? `<img src="${item.image}" alt="${item.name}">` : ""}
              ${item.brand ? `<p class="product-brand">${item.brand}</p>` : ""}
              <h3>${item.name}</h3>
              ${item.price ? `<p class="product-price">${item.price}</p>` : ""}
            </a>
          `;
          container.appendChild(article);
        });
      };

      renderCards(wishlistGrid, readWishlist(), "お気に入りに登録された商品はまだありません。");

      try {
        const recentViewed = JSON.parse(localStorage.getItem(RECENT_VIEW_KEY) || "[]");
        const recentSearch = JSON.parse(localStorage.getItem(RECENT_SEARCH_KEY) || "[]");
        renderCards(
          recentGrid,
          recentViewed.length ? recentViewed : recentSearch,
          "閲覧・検索履歴はまだありません。"
        );
      } catch {
        renderCards(recentGrid, [], "閲覧・検索履歴はまだありません。");
      }

      logoutBtn?.addEventListener("click", () => {
        clearSession();
        syncTriggerState();
        showToast("ログアウトしました");
        setTimeout(() => {
          location.href = "index.html";
        }, 400);
      });
    }
  }

  syncTriggerState();
  syncWishlistButtons();
});

document.addEventListener("DOMContentLoaded", () => {
  if (!document.body.classList.contains("product-page")) return;

  const mainImg = document.getElementById("pdp-main-img");
  document.querySelectorAll(".pdp-thumb").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pdp-thumb").forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (mainImg && btn.dataset.src) mainImg.src = btn.dataset.src;
    });
  });

  const bindChips = (containerId, labelId) => {
    const wrap = document.getElementById(containerId);
    const label = document.getElementById(labelId);
    if (!wrap) return;
    wrap.querySelectorAll(".pdp-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        wrap.querySelectorAll(".pdp-chip").forEach(c => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        if (label) label.textContent = chip.dataset.value || "";
      });
    });
  };
  bindChips("pdp-color-chips", "pdp-color-label");
  bindChips("pdp-size-chips", "pdp-size-label");

  const toast = document.querySelector(".auth-toast");
  const notify = msg => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    setTimeout(() => toast.classList.remove("is-visible"), 2000);
  };

  document.getElementById("pdp-add-cart")?.addEventListener("click", () => {
    const color = document.getElementById("pdp-color-label")?.textContent || "";
    const size = document.getElementById("pdp-size-label")?.textContent || "";
    notify(`カートに追加しました（${color} / ${size}）`);
  });

  document.getElementById("pdp-wish-btn")?.addEventListener("click", e => {
    const btn = e.currentTarget;
    const active = btn.getAttribute("aria-pressed") === "true";
    btn.setAttribute("aria-pressed", String(!active));
    btn.textContent = !active ? "♥ WISHLISTED" : "♡ WISHLIST";
    notify(!active ? "お気に入りに追加しました" : "お気に入りから削除しました");
  });
});

/* ===== Added: MAN / WOMAN Sort Dropdown ===== */
document.addEventListener("DOMContentLoaded", () => {
  const sortWrap = document.getElementById("man-sort");
  const sortToggle = document.getElementById("man-sort-toggle");
  const sortLabel = document.getElementById("man-sort-label");
  const sortOptions = document.querySelectorAll(".man-sort-option");
  const productGrid =
    document.getElementById("product-grid") ||
    document.querySelector(".main-content .product-grid");

  if (!sortWrap || !sortToggle || !productGrid || sortWrap.dataset.sortBound === "true") {
    return;
  }
  sortWrap.dataset.sortBound = "true";

  const items = Array.from(productGrid.querySelectorAll(".product-item"));
  items.forEach((item, index) => {
    if (!item.dataset.newestOrder) {
      item.dataset.newestOrder = String(index);
    }
  });

  const getPrice = (el) => {
    const priceText = el.querySelector(".product-price")?.textContent || "0";
    return Number(el.dataset.price || priceText.replace(/[^\d]/g, "")) || 0;
  };

  const setSortOpen = (open) => {
    sortWrap.classList.toggle("is-open", open);
    sortToggle.setAttribute("aria-expanded", String(open));
  };

  sortToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = sortWrap.classList.contains("is-open");
    setSortOpen(!isOpen);
  });

  sortOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.sort;

      sortOptions.forEach((opt) => opt.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (sortLabel) sortLabel.textContent = btn.textContent;

      const sorted = Array.from(productGrid.querySelectorAll(".product-item")).sort((a, b) => {
        if (mode === "price-desc") return getPrice(b) - getPrice(a);
        if (mode === "price-asc") return getPrice(a) - getPrice(b);
        return Number(a.dataset.newestOrder) - Number(b.dataset.newestOrder);
      });

      sorted.forEach((item) => productGrid.appendChild(item));
      setSortOpen(false);
    });
  });

  document.addEventListener("click", (e) => {
    if (!sortWrap.contains(e.target)) {
      setSortOpen(false);
    }
  });
});


/* =========================================
   PRODUCT LINK ?from= AUTO ATTACH
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  const currentFile = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  const isTargetSource =
    currentFile === "man.html" ||
    currentFile === "woman.html" ||
    currentFile === "wear.html" ||
    /^brands\d{2}\.html$/i.test(currentFile);

  if (!isTargetSource) return;

  // 元の表記（例: BRANDS10.html）を保持
  const fromValue = location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll(".product-item a[href]").forEach((link) => {
    const rawHref = link.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#") || /^https?:/i.test(rawHref)) return;

    const url = new URL(rawHref, document.baseURI);
    if (url.searchParams.has("from")) return;

    url.searchParams.set("from", fromValue);

    // 同じディレクトリ内の相対パスを維持して書き換え
    const fileName = url.pathname.split("/").pop();
    link.setAttribute("href", `${fileName}${url.search}${url.hash}`);
  });
});

/* =========================================
   BREADCRUMB (直前の1件のみ / 履歴保存なし)
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  // 過去の配列履歴が残っていたら掃除
  try {
    sessionStorage.removeItem("selectShopBreadcrumbTrail");
  } catch {}

  const breadcrumb = document.querySelector(".man-breadcrumb");
  if (!breadcrumb) return;

  const params = new URLSearchParams(location.search);
  const from = (params.get("from") || "").trim();
  if (!from) return; // クエリがなければHTMLの固定階層をそのまま維持

  const currentText =
    breadcrumb.querySelector(".breadcrumb-current")?.textContent?.trim() ||
    document.querySelector(".pdp-title, h1")?.textContent?.trim() ||
    "PRODUCT";

  let trail = null;
  if (from === "MAN.html") {
    trail = [{ label: "MAN", href: "MAN.html" }];
  } else if (from === "WOMAN.html") {
    trail = [{ label: "WOMAN", href: "WOMAN.html" }];
  } else if (from === "WEAR.html") {
    trail = [
      { label: "CATEGORY", href: null },
      { label: "WEAR", href: "WEAR.html" },
    ];
  } else {
    const brandMatch = from.match(/^BRANDS(\d{2})\.html$/i);
    if (brandMatch) {
      const num = brandMatch[1];
      trail = [
        { label: "BRAND", href: null },
        { label: `BRAND ${num}`, href: `BRANDS${num}.html` },
      ];
    }
  }

  if (!trail) return;

  breadcrumb.replaceChildren();

  const appendSep = () => {
    const sep = document.createElement("span");
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = "›";
    breadcrumb.appendChild(sep);
  };

  const homeLink = document.createElement("a");
  homeLink.href = "index.html";
  homeLink.textContent = "HOME";
  breadcrumb.appendChild(homeLink);

  trail.forEach((item) => {
    appendSep();
    if (item.href) {
      const a = document.createElement("a");
      a.href = item.href;
      a.textContent = item.label;
      breadcrumb.appendChild(a);
    } else {
      const span = document.createElement("span");
      span.textContent = item.label;
      breadcrumb.appendChild(span);
    }
  });

  appendSep();
  const current = document.createElement("span");
  current.className = "breadcrumb-current";
  current.textContent = currentText;
  breadcrumb.appendChild(current);
});

/* =========================================
   STYLING FILTER (GENDER / HEIGHT / TAG)
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  const panel = document.querySelector("[data-styling-filter]");
  const grid = document.getElementById("styling-grid");
  if (!panel || !grid) return;

  panel.addEventListener("click", event => {
    event.stopPropagation();
  });

  const cards = Array.from(grid.querySelectorAll(".styling-item"));
  const countEl = document.getElementById("styling-result-count");
  const emptyEl = document.getElementById("styling-empty");
  const searchBtn = document.getElementById("styling-filter-search");
  const clearBtn = document.getElementById("styling-filter-clear");
  const closeBtn = panel.querySelector(".man-filter-close");
  const chipBtn = document.getElementById("styling-chip-filter-button");
  const chipScroll = document.getElementById("styling-mobile-chip-scroll");

  const inputs = {
    gender: Array.from(panel.querySelectorAll('[data-styling-group="gender"] input[type="checkbox"]')),
    height: Array.from(panel.querySelectorAll('[data-styling-group="height"] input[type="checkbox"]')),
    tag: Array.from(panel.querySelectorAll('[data-styling-group="tag"] input[type="checkbox"]')),
  };

  const getSelected = group => inputs[group].filter(el => el.checked).map(el => el.value);

  const applyFilter = () => {
    const genders = getSelected("gender");
    const heights = getSelected("height");
    const tags = getSelected("tag");

    let hits = 0;
    cards.forEach(card => {
      const cardGender = card.dataset.gender || "";
      const cardHeight = card.dataset.height || "";
      const cardTags = (card.dataset.tags || "").split(/\s+/).filter(Boolean);

      const genderOk = genders.length === 0 || genders.includes(cardGender);
      const heightOk = heights.length === 0 || heights.includes(cardHeight);
      const tagOk = tags.length === 0 || tags.some(t => cardTags.includes(t));
      const show = genderOk && heightOk && tagOk;

      card.hidden = !show;
      if (show) hits += 1;
    });

    if (countEl) countEl.textContent = `${hits} STYLES`;
    if (emptyEl) emptyEl.hidden = hits !== 0;
  };

  const renderChips = () => {
    if (!chipScroll) return;
    chipScroll.replaceChildren();

    Object.entries(inputs).forEach(([group, list]) => {
      list.forEach(input => {
        if (!input.checked) return;
        const chip = document.createElement("span");
        chip.className = "man-filter-chip";

        const label = document.createElement("span");
        label.textContent =
  group === "height"
    ? `${input.value}cm`
    : group === "tag"
      ? `#${input.value}`
      : input.value;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", `${input.value}を解除`);
        btn.textContent = "×";
        btn.addEventListener("click", () => {
          input.checked = false;
          applyFilter();
          renderChips();
        });

        chip.append(label, btn);
        chipScroll.appendChild(chip);
      });
    });
  };

  Object.values(inputs).forEach(list => {
    list.forEach(input => {
      input.addEventListener("change", () => {
        applyFilter();
        renderChips();
      });
    });
  });

  searchBtn?.addEventListener("click", () => {
    applyFilter();
    renderChips();
    document.body.classList.remove("man-filter-open");
  });

  clearBtn?.addEventListener("click", () => {
    Object.values(inputs).forEach(list => list.forEach(el => { el.checked = false; }));
    applyFilter();
    renderChips();
  });

  chipBtn?.addEventListener("click", event => {
    event.stopPropagation();
    document.body.classList.remove("mobile-menu-open");
    document.body.classList.add("man-filter-open");
  });

  closeBtn?.addEventListener("click", event => {
    event.stopPropagation();
    document.body.classList.remove("man-filter-open");
  });

  applyFilter();
  renderChips();
});
/* PC：サイドバーの下端が画面内に収まるようにして、メニューの最後まで届かせる（index以外） */
document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar || document.querySelector(".news-ticker")) return;

  const desktop = window.matchMedia("(min-width: 768px)");

  function fitSidebar() {
    if (!desktop.matches) {
      sidebar.style.height = "";
      return;
    }
    const top = Math.max(sidebar.getBoundingClientRect().top, 40);
    sidebar.style.height = `${Math.min(window.innerHeight - 80, window.innerHeight - top - 20)}px`;
  }

  window.addEventListener("scroll", fitSidebar, { passive: true });
  window.addEventListener("resize", fitSidebar);
  window.addEventListener("load", fitSidebar);
  fitSidebar();
});

/* =========================================
   CART
========================================= */
// script.js はルートにあるので、どの階層のページからでも CART.html を指せる
const CART_URL = new URL("CART.html", document.currentScript.src).href;

document.addEventListener("DOMContentLoaded", () => {
  const KEY = "selectShopDemoCart";
  const yen = n => `¥${n.toLocaleString("ja-JP")}`;
  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  };
  const save = items => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  };
  const add = item => {
    const items = read();
    const same = items.find(i => i.id === item.id);
    if (same) same.qty += 1;
    else items.push({ ...item, qty: 1 });
    save(items);
  };

  document.querySelectorAll('a[aria-label="Cart"]').forEach(a => { a.href = CART_URL; });

  // 商品ページの「カートに追加」
  const text = selector => document.querySelector(selector)?.textContent.trim() || "";
  document.getElementById("pdp-add-cart")?.addEventListener("click", () => {
    const name = text(".pdp-title") || text("h1");
    const color = text("#pdp-color-label");
    const size = text("#pdp-size-label");
    add({
      id: [location.pathname, color, size].join("|"),
      name,
      brand: text(".pdp-brand, .product-brand"),
      price: Number(text(".pdp-price, .product-price").match(/[\d,]+/)?.[0].replace(/,/g, "")) || 0,
      image: document.getElementById("pdp-main-img")?.src || "",
      href: location.href,
      option: [color, size].filter(Boolean).join(" / ")
    });
  });

  // カートページ
  const list = document.getElementById("cart-list");
  if (!list) return;

  const el = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  };

  function render() {
    const items = read();
    list.replaceChildren();

    items.forEach(item => {
      const row = el("li", "cart-item");
      const thumb = el("a", "cart-thumb");
      thumb.href = item.href;
      if (item.image) {
        const img = el("img");
        img.src = item.image;
        img.alt = item.name;
        thumb.appendChild(img);
      }
      const info = el("div", "cart-info");
      info.append(el("p", "", item.brand), el("h2", "", item.name), el("p", "", item.option), el("p", "", yen(item.price)));

      const actions = el("div", "cart-actions");
      const button = (label, aria, change) => {
        const b = el("button", "", label);
        b.type = "button";
        b.setAttribute("aria-label", `${item.name}${aria}`);
        b.addEventListener("click", () => {
          const next = read().map(i => i.id === item.id ? { ...i, qty: change(i.qty) } : i);
          save(next.filter(i => i.qty > 0));
          render();
        });
        return b;
      };
      const minus = button("−", "を1点減らす", q => q - 1);
      minus.disabled = item.qty <= 1;
      actions.append(minus, el("span", "", String(item.qty)), button("＋", "を1点増やす", q => q + 1), button("削除", "を削除", () => 0));
      info.appendChild(actions);
      row.append(thumb, info);
      list.appendChild(row);
    });

    document.getElementById("cart-empty").hidden = items.length > 0;
    document.getElementById("cart-summary").hidden = items.length === 0;
    document.getElementById("cart-count").textContent = items.reduce((sum, i) => sum + i.qty, 0);
    document.getElementById("cart-total").textContent = yen(items.reduce((sum, i) => sum + i.price * i.qty, 0));
  }

  document.getElementById("cart-demo")?.addEventListener("click", () => {
    add({ id: "demo", name: "PRODUCT NAME 01", brand: "BRAND NAME 01", price: 18000, image: "", href: "#", option: "ブラック / M" });
    render();
  });
  document.getElementById("cart-checkout")?.addEventListener("click", () => {
    document.getElementById("cart-note").textContent = "試作版のため、購入手続きはまだできません。";
  });

  render();
});

document.addEventListener("DOMContentLoaded", () => {
  const links = Array.from(document.querySelectorAll(".feature-index-link"));
  if (!links.length) return;

  const targets = links
    .map(link => {
      const id = (link.getAttribute("href") || "").replace(/^#/, "");
      const section = id ? document.getElementById(id) : null;
      return section ? { id, link, section } : null;
    })
    .filter(Boolean);

  const setActive = id => {
    links.forEach(link => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    targets.forEach(({ section }) => observer.observe(section));
  }
});

/* =========================================
   FEATURE PAGE LOGO -> PAGE TOP
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  if (!document.body.classList.contains("feature-page")) return;

  const logoLink = document.querySelector(".feature-index-logo");
  if (!logoLink) return;

  logoLink.addEventListener("click", event => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
});

