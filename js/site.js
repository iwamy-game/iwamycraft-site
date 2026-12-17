(() => {
  const preview = document.querySelector(".preview");
  function showGame(game, image) {
    const scenes = preview.querySelector(".scenes");
    preview.querySelector("h3").textContent = game.title;
    scenes.replaceChildren(image.cloneNode());
    const art = game.art && window.IWAMY_ART?.find(item => item.id === game.art);
    if (art) {
      const illustration = new Image();
      illustration.alt = art.previewAlt || art.alt;
      illustration.src = art.src;
      scenes.append(illustration);
    }
    preview.showModal();
    preview.scrollTop = 0;
  }

  preview?.addEventListener("click", event => {
    const bounds = preview.getBoundingClientRect();
    if (event.target === preview && (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom)) preview.close();
  });

  const grid = document.querySelector("#games-grid");
  const games = window.IWAMY_GAMES;
  if (grid && Array.isArray(games) && games.length > 0) {
    grid.replaceChildren(...games.map((game) => {
      const article = document.createElement("article");
      article.className = "game-card";
      const link = document.createElement(game.href ? "a" : "button");
      link.className = "game-card-link";
      if (game.href) link.href = game.href;
      link.setAttribute("aria-label", `${game.title}の詳細を見る`);
      const figure = document.createElement("figure");
      figure.className = "game-card-media";
      const image = document.createElement("img");
      image.src = game.image;
      image.width = game.imageWidth;
      image.height = game.imageHeight;
      image.loading = "lazy";
      image.decoding = "async";
      image.alt = game.alt;
      const status = document.createElement("span");
      status.className = "status-label";
      status.textContent = game.status;
      if (!game.href) {
        link.type = "button";
        link.setAttribute("aria-haspopup", "dialog");
        link.setAttribute("aria-label", game.title + "の制作中の画面を見る");
        link.addEventListener("click", () => showGame(game, image));
      }
      figure.append(image, status);
      const copy = document.createElement("div");
      copy.className = "game-card-copy";
      const title = document.createElement("h3");
      title.textContent = game.title;
      copy.append(title);
      link.append(figure, copy);
      article.append(link);
      return article;
    }));
  }

  const gallery = document.querySelector("[data-gallery]");
  if (gallery && window.IWAMY_ART?.length) {
    const large = gallery.dataset.gallery === "prints";
    const items = [...window.IWAMY_ART];
    if (large) items.sort((a, b) => Number(!!a.pixel) - Number(!!b.pixel));
    gallery.replaceChildren(...items.map(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "illustration-thumb " + (item.pixel ? "art-detail" : "art-feature");
      button.dataset.art = item.id;
      button.dataset.fullSrc = item.src;
      const image = document.createElement("img");
      const small = !large && item.thumb;
      image.src = small || item.src;
      image.width = small ? 400 : item.width;
      image.height = small ? 400 : item.height;
      image.loading = "lazy";
      image.decoding = "async";
      image.alt = large && item.previewAlt || item.alt;
      const caption = document.createElement("span");
      caption.className = large ? "illustration-caption visually-hidden" : "illustration-caption";
      caption.textContent = large && item.previewCaption || item.caption;
      button.setAttribute("aria-label", (large && item.previewCaption || item.alt) + "を大きく表示");
      button.append(image, caption);
      return button;
    }));
  }

  const lightbox = document.querySelector("#illustration-lightbox");
  const thumbnails = [...document.querySelectorAll(".illustration-thumb")];
  if (lightbox && thumbnails.length > 0) {
    const lightboxFigure = lightbox.querySelector(".lightbox-figure");
    const lightboxImage = lightbox.querySelector(".lightbox-figure img");
    const lightboxCaption = lightbox.querySelector(".lightbox-figure figcaption");
    const closeButton = lightbox.querySelector(".lightbox-close");
    const previousButton = lightbox.querySelector(".lightbox-prev");
    const nextButton = lightbox.querySelector(".lightbox-next");
    const items = thumbnails.map((thumbnail) => {
      const image = thumbnail.querySelector("img");
      const caption = thumbnail.querySelector(".illustration-caption");
      return {
        src: thumbnail.dataset.fullSrc || image.currentSrc || image.src,
        alt: image.alt,
        caption: caption.textContent,
      };
    });
    let currentIndex = 0;
    let opener = null;

    const showItem = (index, direction = null) => {
      currentIndex = (index + items.length) % items.length;
      const item = items[currentIndex];
      lightboxImage.src = item.src;
      lightboxImage.alt = item.alt;
      lightboxCaption.textContent = item.caption;
      if (direction) {
        lightboxFigure.classList.remove("is-switching-next", "is-switching-prev");
        void lightboxFigure.offsetWidth;
        lightboxFigure.classList.add(`is-switching-${direction}`);
      }
    };

    const closeLightbox = () => {
      if (lightbox.classList.contains("is-closing")) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        lightbox.close();
        return;
      }
      lightbox.classList.add("is-closing");
      window.setTimeout(() => lightbox.close(), 180);
    };

    thumbnails.forEach((thumbnail, index) => {
      thumbnail.addEventListener("click", () => {
        opener = thumbnail;
        lightbox.classList.remove("is-closing");
        lightboxFigure.classList.remove("is-switching-next", "is-switching-prev");
        showItem(index);
        lightbox.showModal();
      });
    });

    closeButton.addEventListener("click", closeLightbox);
    previousButton.addEventListener("click", () => showItem(currentIndex - 1, "prev"));
    nextButton.addEventListener("click", () => showItem(currentIndex + 1, "next"));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showItem(currentIndex - 1, "prev");
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        showItem(currentIndex + 1, "next");
      }
    });
    lightbox.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeLightbox();
    });
    lightbox.addEventListener("close", () => {
      lightbox.classList.remove("is-closing");
      opener?.focus();
    });
  }
})();
