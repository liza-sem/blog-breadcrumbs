// Breadcrumb Script
document.addEventListener("DOMContentLoaded", function () {
  async function fetchPageTitle(url) {
    try {
      const response = await fetch(url);
      const text = await response.text();
      const titleMatch = text.match(/<title>(.*?)<\/title>/);
      return titleMatch ? titleMatch[1] : "";
    } catch (error) {
      console.error("Error fetching page title:", error);
      return "";
    }
  }

  function insertBreadcrumbs(container, entryContainer) {
    const selector = breadcrumbSettings.insertTargetSelector;
    const position = (breadcrumbSettings.insertPosition || "before").toLowerCase();

    const target =
      (selector && document.querySelector(selector)) || null;

    // Fallback: top of the entry
    if (!target) {
      entryContainer.insertBefore(container, entryContainer.firstChild);
      return;
    }

    if (position === "after") {
      target.insertAdjacentElement("afterend", container);
    } else {
      // default "before"
      target.parentNode.insertBefore(container, target);
    }
  }

  async function generateBreadcrumbs() {
    const entryContainer = document.querySelector(".blog-item-wrapper article.entry");
    if (!entryContainer) return;

    // Remove existing breadcrumbs if they exist
    const existingBreadcrumbs = document.getElementById("breadcrumbs");
    if (existingBreadcrumbs) existingBreadcrumbs.remove();

    // Create container
    const breadcrumbsContainer = document.createElement("div");
    breadcrumbsContainer.id = "breadcrumbs";

    // Hide on mobile if configured
    if (!breadcrumbSettings.showOnMobile) {
      breadcrumbsContainer.style.display = window.innerWidth > 768 ? "block" : "none";
    }

    const pathArray = window.location.pathname.split("/").filter(Boolean);
    let parts = [];

    // Parent folder
    if (breadcrumbSettings.showParent && pathArray.length > 1) {
      const parentFolder = pathArray[0];
      let parentLabel = breadcrumbSettings.customParentTitle;

      if (!parentLabel) {
        parentLabel = await fetchPageTitle(`/${parentFolder}`);
        if (!parentLabel) {
          parentLabel = parentFolder
            .replace(/-/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase());
        }
      }

      parts.push(`<a href="/${parentFolder}">${parentLabel}</a>`);
    }

    // Category (optional)
    if (breadcrumbSettings.showCategories) {
      const categoryElement = document.querySelector(".blog-item-category");
      if (categoryElement) {
        const category = categoryElement.textContent.trim();
        const categorySlug = category.toLowerCase().replace(/\s+/g, "-");
        if (pathArray.length > 0) {
          const parentFolder = pathArray[0];
          parts.push(
            `<a href="/${parentFolder}/category/${categorySlug}">${category}</a>`
          );
        }
      }
    }

    // Post title (optional)
    if (breadcrumbSettings.showPostTitle !== false) {
      const postTitle = document.querySelector("h1")?.textContent.trim();
      if (postTitle) parts.push(`<span>${postTitle}</span>`);
    }

    breadcrumbsContainer.innerHTML = parts.join(breadcrumbSettings.delimiter || " / ");

    // Insert based on selector + position
    insertBreadcrumbs(breadcrumbsContainer, entryContainer);
  }

  if (document.querySelector(".blog-item-wrapper article.entry")) {
    generateBreadcrumbs();
  }
});
