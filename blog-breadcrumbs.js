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

    // Remove existing breadcrumbs
    document.getElementById("breadcrumbs")?.remove();

    const breadcrumbsContainer = document.createElement("div");
    breadcrumbsContainer.id = "breadcrumbs";

    // Mobile visibility
    if (!breadcrumbSettings.showOnMobile) {
      breadcrumbsContainer.style.display = window.innerWidth > 768 ? "block" : "none";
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
          parentLabel = parentFolder
            .replace(/-/g, ' ')
            .replace(/\b\w/g, l => l.toUpperCase());
        }
      }

      breadcrumbHTML += `<a href="/${parentFolder}">${parentLabel}</a>${breadcrumbSettings.delimiter}`;
    }

    // Category
    if (breadcrumbSettings.showCategories) {
      const categoryElement = document.querySelector(".blog-item-category");
      if (categoryElement) {
        const category = categoryElement.textContent.trim();
        const categorySlug = category.toLowerCase().replace(/\s+/g, '-');
        breadcrumbHTML += `<a href="/${pathArray[0]}/category/${categorySlug}">${category}</a>${breadcrumbSettings.delimiter}`;
      }
    }

    // Post title (NEW toggle)
    if (breadcrumbSettings.showPostTitle) {
      const postTitle = document.querySelector("h1")?.textContent.trim();
      if (postTitle) {
        breadcrumbHTML += `<span>${postTitle}</span>`;
      }
    } else {
      // Remove trailing delimiter if title is hidden
      breadcrumbHTML = breadcrumbHTML.replace(
        new RegExp(`${breadcrumbSettings.delimiter}$`),
        ''
      );
    }

    breadcrumbsContainer.innerHTML = breadcrumbHTML;

    /* INSERTION LOGIC (NEW) */
    if (breadcrumbSettings.insert?.selector) {
      const target = document.querySelector(breadcrumbSettings.insert.selector);
      if (target) {
        if (breadcrumbSettings.insert.position === 'after') {
          target.after(breadcrumbsContainer);
        } else {
          target.before(breadcrumbsContainer);
        }
        return;
      }
    }

    // Default behavior (unchanged)
    entryContainer.insertBefore(breadcrumbsContainer, entryContainer.firstChild);
  }

  if (document.querySelector(".blog-item-wrapper article.entry")) {
    generateBreadcrumbs();
  }
});
