/**
 * Free Reorder — storefront widget.
 *
 * On the customer account page, each recent order gets a Reorder button.
 * On click, every line item's live availability is checked against the
 * product's public /products/<handle>.js feed, the available ones are
 * added to the cart in a single /cart/add.js call, and the customer is
 * sent to the cart. Items that are out of stock (or whose variant no
 * longer exists, or whose feed cannot be read) are SKIPPED and named in
 * a notice — a reorder never fails silently and never adds something the
 * customer didn't ask for. No cookies, no tracking, no call to the app
 * server; everything happens in the shopper's browser.
 */
(function () {
  "use strict";

  var feedCache = {};

  function parseIntSafe(value, fallback) {
    var n = parseInt(value, 10);
    return isNaN(n) ? fallback : n;
  }

  function fetchFeed(handle) {
    if (feedCache[handle]) return feedCache[handle];
    var promise = fetch("/products/" + encodeURIComponent(handle) + ".js")
      .then(function (resp) {
        if (!resp.ok) throw new Error("feed " + resp.status);
        return resp.json();
      })
      .catch(function () {
        return null; // unreadable feed -> the item is skipped, never guessed
      });
    feedCache[handle] = promise;
    return promise;
  }

  function showNotice(orderEl, text, tone) {
    var notice = orderEl.querySelector("[data-notice]");
    if (!notice) return;
    notice.textContent = text;
    notice.hidden = false;
    notice.dataset.tone = tone || "info";
  }

  function setBusy(button, busy, label) {
    button.disabled = busy;
    button.textContent = busy ? "Adding…" : label;
  }

  function reorder(orderEl, button) {
    var label = button.textContent;
    var items = orderEl.querySelectorAll("[data-variant-id]");
    if (items.length === 0) return;

    setBusy(button, true, label);
    showNotice(orderEl, "Checking availability…", "info");

    var checks = [];
    items.forEach(function (itemEl) {
      var variantId = parseIntSafe(itemEl.getAttribute("data-variant-id"), 0);
      var handle = itemEl.getAttribute("data-handle") || "";
      var title = itemEl.getAttribute("data-title") || "an item";
      var qtyInput = itemEl.querySelector("[data-qty]");
      var qty = qtyInput
        ? parseIntSafe(qtyInput.value, 1)
        : parseIntSafe(itemEl.querySelector("[data-qty-value]")?.getAttribute("data-qty-value"), 1);
      if (qty < 1) qty = 1;
      if (qty > 99) qty = 99;

      checks.push(
        fetchFeed(handle).then(function (feed) {
          if (!variantId || !feed || !Array.isArray(feed.variants)) {
            return { skipped: title + " (could not check availability)" };
          }
          var variant = feed.variants.find(function (v) { return v.id === variantId; });
          if (!variant || !variant.available) {
            return { skipped: title + " (out of stock)" };
          }
          return { add: { id: variantId, quantity: qty } };
        }),
      );
    });

    Promise.all(checks).then(function (results) {
      var toAdd = [];
      var skipped = [];
      results.forEach(function (r) {
        if (r.add) toAdd.push(r.add);
        else if (r.skipped) skipped.push(r.skipped);
      });

      if (toAdd.length === 0) {
        setBusy(button, false, label);
        showNotice(
          orderEl,
          skipped.length > 0
            ? "Nothing to add — every item in this order is unavailable: " + skipped.join(", ") + "."
            : "Nothing to add from this order.",
          "warn",
        );
        return;
      }

      fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: toAdd }),
      })
        .then(function (resp) {
          if (!resp.ok) throw new Error("cart " + resp.status);
          if (skipped.length > 0) {
            setBusy(button, false, label);
            showNotice(
              orderEl,
              "Added " + toAdd.length + " item" + (toAdd.length === 1 ? "" : "s") +
                " to your cart. Skipped: " + skipped.join(", ") + ".",
              "warn",
            );
            // Leave the customer on the page so they can read what was
            // skipped; the cart is one click away in the header.
          } else {
            window.location.href = "/cart";
          }
        })
        .catch(function () {
          setBusy(button, false, label);
          showNotice(orderEl, "Could not add items to the cart — please try again.", "error");
        });
    });
  }

  function init(root) {
    var blocks = (root || document).querySelectorAll("[data-free-reorder]");
    blocks.forEach(function (block) {
      if (block.dataset.frReady) return;
      block.dataset.frReady = "1";
      block.querySelectorAll("[data-reorder]").forEach(function (button) {
        button.addEventListener("click", function () {
          var orderEl = button.closest("[data-order]");
          if (orderEl) reorder(orderEl, button);
        });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { init(document); });
  } else {
    init(document);
  }
  document.addEventListener("shopify:section:load", function (e) {
    init(e.target || document);
  });
})();
