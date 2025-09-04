// Breadcrumb Script
document.addEventListener("DOMContentLoaded", function () {
  async function fetchPageTitle(url) {
    try {
      const response = await fetch(url);
      const text = await response.text();
      const titleMatch = text.match(/<title>(.*?)<\/title>/);
      return titleMatch ? titleMatch[1] : '';
    } catch (error) {
      console.error('Error fetching page title:', error);
      return '';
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
      breadcrumbsContainer.style.display = "none";
      if (window.innerWidth > 768) {
        breadcrumbsContainer.style.display = "block";
      }
    }

    const pathArray = window.location.pathname.split('/').filter(Boolean);
    let breadcrumbHTML = '';

    // Parent folder
    if (breadcrumbSettings.showParent && pathArray.length > 1) {
      const parentFolder = pathArray[0];
      let parentLabel = breadcrumbSettings.customParentTitle;

      if (!parentLabel) {
        parentLabel = await fetchPageTitle(`/${parentFolder}`);
        if (!parentLabel) {
          parentLabel = parentFolder.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        }
      }

      breadcrumbHTML += `<a href="/${parentFolder}">${parentLabel}</a>${breadcrumbSettings.delimiter}`;
    }

    // Category (optional)
    if (breadcrumbSettings.showCategories) {
      const categoryElement = document.querySelector(".blog-item-category");
      if (categoryElement) {
        const category = categoryElement.textContent.trim();
        const categorySlug = category.toLowerCase().replace(/\s+/g, '-');
        if (pathArray.length > 0) {
          const parentFolder = pathArray[0];
          breadcrumbHTML += `<a href="/${parentFolder}/category/${categorySlug}">${category}</a>${breadcrumbSettings.delimiter}`;
        }
      }
    }

    // Post title
    const postTitle = document.querySelector("h1")?.textContent.trim();
    if (postTitle) {
      breadcrumbHTML += `<span>${postTitle}</span>`;
    }

    // Insert into page
    breadcrumbsContainer.innerHTML = breadcrumbHTML;
    entryContainer.insertBefore(breadcrumbsContainer, entryContainer.firstChild);
  }

  if (document.querySelector(".blog-item-wrapper article.entry")) {
    generateBreadcrumbs();
  }
});
