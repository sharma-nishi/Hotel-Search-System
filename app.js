/**
 * app.js
 * -----------------------------------------------------------------------
 * UI logic for the Hotel Search app:
 *  - fetches hotels via HotelAPI (api.js)
 *  - renders city filter chips dynamically from the live data
 *  - implements client-side search, price/rating filters, and sorting
 *  - renders the hotel card grid
 *  - shows a detail modal (photo gallery + full description) per hotel
 * -----------------------------------------------------------------------
 */

(function () {

  // ---- State -------------------------------------------------------
  let allHotels = [];        // full data set from the API (never mutated)
  let activeCity = "__all__";

  // ---- DOM references -----------------------------------------------
  const hotelGrid     = document.getElementById("hotelGrid");
  const statusText    = document.getElementById("statusText");
  const cityChipsEl   = document.getElementById("cityChips");
  const resultsMetaEl = document.getElementById("resultsMeta");

  const searchInput = document.getElementById("searchInput");
  const minPriceEl  = document.getElementById("minPrice");
  const maxPriceEl  = document.getElementById("maxPrice");
  const minRatingEl = document.getElementById("minRating");
  const sortByEl    = document.getElementById("sortBy");

  const hotelModalEl      = document.getElementById("hotelModal");
  const hotelModalContent = document.getElementById("hotelModalContent");
  const hotelModal        = new bootstrap.Modal(hotelModalEl);

  // ---- Bootstrapping --------------------------------------------------
  document.addEventListener("DOMContentLoaded", loadHotels);

  async function loadHotels() {
    setLoadingState();

    try {
      allHotels = await HotelAPI.fetchAllHotels((msg) => {
        statusText.textContent = msg;
      });

      buildCityChips(allHotels);
      applyFiltersAndRender();

    } catch (err) {
      console.error("Failed to load hotels:", err);
      setErrorState(err.message);
    }
  }

  function setLoadingState() {
    hotelGrid.innerHTML = `
      <div class="status-box">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-3 text-muted" id="statusText">Connecting to Hotel Search API…</p>
      </div>
    `;
  }

  function setErrorState(message) {
    hotelGrid.innerHTML = `
      <div class="status-box">
        <p class="text-danger fw-bold mb-2">
          <i class="bi bi-exclamation-triangle-fill"></i> Could not connect to the Hotel Search API
        </p>
        <p class="text-muted small">${escapeHtml(message)}</p>
        <button class="btn btn-primary btn-sm mt-2" id="retryBtn">
          <i class="bi bi-arrow-clockwise"></i> Retry
        </button>
      </div>
    `;
    document.getElementById("retryBtn").addEventListener("click", loadHotels);
  }

  // ---- City chips -------------------------------------------------------
  function buildCityChips(hotels) {
    const cities = [...new Set(hotels.map(h => h.location))].sort();

    cityChipsEl.innerHTML = `<span class="chip chip-active" data-city="__all__">All Cities</span>` +
      cities.map(city => `<span class="chip" data-city="${escapeHtml(city)}">${escapeHtml(city)}</span>`).join("");

    cityChipsEl.querySelectorAll(".chip").forEach(chip => {
      chip.addEventListener("click", () => {
        cityChipsEl.querySelectorAll(".chip").forEach(c => c.classList.remove("chip-active"));
        chip.classList.add("chip-active");
        activeCity = chip.dataset.city;
        applyFiltersAndRender();
      });
    });
  }

  // ---- Filtering + sorting (all client-side) --------------------------
  function applyFiltersAndRender() {
    const query     = searchInput.value.trim().toLowerCase();
    const minPrice  = parseFloat(minPriceEl.value) || 0;
    const maxPrice  = parseFloat(maxPriceEl.value) || Infinity;
    const minRating = parseFloat(minRatingEl.value) || 0;
    const sortMode  = sortByEl.value;

    let results = allHotels.filter(hotel => {
      const matchesCity = activeCity === "__all__" || hotel.location === activeCity;

      const matchesQuery = !query ||
        hotel.name.toLowerCase().includes(query) ||
        hotel.location.toLowerCase().includes(query);

      const price = parseFloat(hotel.price);
      const matchesPrice = price >= minPrice && price <= maxPrice;

      const matchesRating = hotel.rating >= minRating;

      return matchesCity && matchesQuery && matchesPrice && matchesRating;
    });

    results = sortHotels(results, sortMode);

    renderHotelGrid(results);
    updateResultsMeta(results.length);
  }

  function sortHotels(hotels, mode) {
    const sorted = [...hotels];
    switch (mode) {
      case "price_asc":
        return sorted.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
      case "price_desc":
        return sorted.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
      case "rating_desc":
        return sorted.sort((a, b) => b.rating - a.rating);
      case "name_asc":
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return sorted;
    }
  }

  function updateResultsMeta(count) {
    resultsMetaEl.textContent = `${count} hotel${count === 1 ? "" : "s"} found`;
  }

  // ---- Rendering ---------------------------------------------------------
  function renderHotelGrid(hotels) {
    if (hotels.length === 0) {
      hotelGrid.innerHTML = `
        <div class="status-box">
          <p class="text-muted">No hotels match your filters. Try widening your search.</p>
        </div>
      `;
      return;
    }

    hotelGrid.innerHTML = hotels.map(hotelCardHtml).join("");

    hotelGrid.querySelectorAll(".hotel-card").forEach(card => {
      card.addEventListener("click", () => {
        const hotel = hotels.find(h => String(h.id) === card.dataset.id);
        if (hotel) openHotelModal(hotel);
      });
    });
  }

  function hotelCardHtml(hotel) {
    return `
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="hotel-card" data-id="${hotel.id}">
          <div class="hotel-card__image-wrap">
            <img src="${hotel.thumbnail}" alt="${escapeHtml(hotel.name)}" loading="lazy">
            <span class="hotel-card__rating-badge">
              <i class="bi bi-star-fill"></i> ${hotel.rating}
            </span>
          </div>
          <div class="hotel-card__body">
            <h3 class="hotel-card__name">${escapeHtml(hotel.name)}</h3>
            <div class="hotel-card__location">
              <i class="bi bi-geo-alt-fill"></i> ${escapeHtml(hotel.location)}
            </div>
            <div class="hotel-card__price">
              ₹${Number(hotel.price).toLocaleString("en-IN")}
              <span>/ night</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ---- Modal ------------------------------------------------------------
  function openHotelModal(hotel) {
    const gallery = (hotel.photos || [hotel.thumbnail])
      .map(src => `<img src="${src}" alt="${escapeHtml(hotel.name)}">`)
      .join("");

    hotelModalContent.innerHTML = `
      <div class="modal-header">
        <h5 class="modal-title">${escapeHtml(hotel.name)}</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        <div class="modal-hotel-gallery mb-3">${gallery}</div>
        <div class="d-flex flex-wrap gap-3 mb-3">
          <span class="badge text-bg-primary">
            <i class="bi bi-geo-alt-fill"></i> ${escapeHtml(hotel.location)}
          </span>
          <span class="badge text-bg-warning text-dark">
            <i class="bi bi-star-fill"></i> ${hotel.rating} / 5
          </span>
          <span class="badge text-bg-success">
            ₹${Number(hotel.price).toLocaleString("en-IN")} / night
          </span>
        </div>
        <p class="mb-0">${escapeHtml(hotel.description)}</p>
      </div>
    `;

    hotelModal.show();
  }

  // ---- Event wiring for filters/search --------------------------------
  [searchInput, minPriceEl, maxPriceEl, minRatingEl, sortByEl].forEach(el => {
    el.addEventListener("input", debounce(applyFiltersAndRender, 200));
  });

  // ---- Utilities ----------------------------------------------------
  function debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = String(str ?? "");
    return div.innerHTML;
  }

})();
