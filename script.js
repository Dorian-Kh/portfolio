document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const themeToggle = document.getElementById('theme-picker-toggle');
  const themeOptions = document.getElementById('theme-options');
  const darkThemeOption = document.getElementById('theme-dark');
  if (themeToggle && themeOptions && darkThemeOption) {
    themeToggle.addEventListener('click', () => {
      const isExpanded = themeToggle.getAttribute('aria-expanded') === 'true';
      themeToggle.setAttribute('aria-expanded', String(!isExpanded));
      themeOptions.hidden = isExpanded;
    });
    darkThemeOption.addEventListener('click', () => {
      document.documentElement.dataset.theme = 'dark';
      darkThemeOption.setAttribute('aria-pressed', 'true');
      themeToggle.setAttribute('aria-expanded', 'false');
      themeOptions.hidden = true;
    });
  }

  const projectGrids = document.querySelectorAll('.project-grid');
  const projectDialog = document.querySelector('.project-dialog');
  const projectDialogTitle = projectDialog?.querySelector('#project-dialog-title');
  const projectDialogDescription = projectDialog?.querySelector('.project-dialog-description');
  const projectDialogImage = projectDialog?.querySelector('.project-dialog-image');
  const projectDialogVideo = projectDialog?.querySelector('.project-dialog-video');
  const projectDialogMedia = projectDialog?.querySelector('.project-dialog-media');
  const projectDialogGallery = projectDialog?.querySelector('.project-dialog-gallery');
  const projectDialogLink = projectDialog?.querySelector('.project-dialog-link');
  const projectDialogLinkLabel = projectDialog?.querySelector('.project-dialog-link-label');
  const projectDialogClose = projectDialog?.querySelector('.project-dialog-close');
  if (
    projectGrids.length
    && projectDialog instanceof HTMLDialogElement
    && projectDialogTitle
    && projectDialogDescription
    && projectDialogImage instanceof HTMLImageElement
    && projectDialogVideo instanceof HTMLIFrameElement
    && projectDialogClose
  ) {
    projectGrids.forEach(grid => {
      grid.addEventListener('click', event => {
        if (!(event.target instanceof Element)) return;
        const card = event.target.closest('.project-card');
        if (!card || !grid.contains(card)) return;

        const image = card.querySelector('img');
        const videoId = card.dataset.projectVideoId;
        const hasVideo = Boolean(videoId && /^[A-Za-z0-9_-]+$/.test(videoId));
        const galleryTemplate = card.dataset.projectGallery
          ? document.getElementById(card.dataset.projectGallery)
          : null;
        const galleryContent = galleryTemplate instanceof HTMLTemplateElement
          ? galleryTemplate.content.cloneNode(true)
          : null;
        const hasGallery = Boolean(projectDialogGallery && galleryContent?.querySelector('img'));
        if (projectDialogMedia) {
          const projectStatus = card.dataset.projectStatus;
          projectDialogMedia.classList.toggle('has-project-status', Boolean(projectStatus));
          if (projectStatus) {
            projectDialogMedia.setAttribute('data-project-status', projectStatus);
          } else {
            projectDialogMedia.removeAttribute('data-project-status');
          }
        }
        projectDialogTitle.textContent = card.dataset.projectTitle || '';
        projectDialogDescription.textContent = card.dataset.projectDescription || '';
        if (projectDialogGallery) {
          projectDialogGallery.replaceChildren();
          projectDialogGallery.hidden = !hasGallery;
          if (hasGallery && galleryContent) projectDialogGallery.append(galleryContent);
        }
        projectDialogMedia?.classList.toggle('has-gallery', hasGallery);
        projectDialog.classList.toggle('has-project-gallery', hasGallery);
        projectDialogImage.hidden = hasVideo || hasGallery;
        projectDialogVideo.hidden = !hasVideo;
        if (hasVideo) {
          projectDialogVideo.title = projectDialogTitle.textContent;
          projectDialogVideo.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
        } else if (!hasGallery && image) {
          projectDialogImage.src = image.currentSrc || image.src;
          projectDialogImage.alt = image.alt;
        }
        if (projectDialogLink instanceof HTMLAnchorElement) {
          const projectUrl = card.dataset.projectUrl;
          projectDialogLink.hidden = !projectUrl;
          if (projectUrl) {
            projectDialogLink.href = projectUrl;
            if (projectDialogLinkLabel) {
              projectDialogLinkLabel.textContent = card.dataset.projectLinkLabel
                || (videoId ? 'Voir sur YouTube' : 'Voir le projet');
            }
          }
        }
        projectDialog.showModal();
        document.body.classList.add('project-dialog-open');
      });
    });
    const closeProjectDialog = () => {
      projectDialog.close();
      document.body.classList.remove('project-dialog-open');
    };
    projectDialogClose.addEventListener('click', closeProjectDialog);
    projectDialog.addEventListener('click', event => {
      if (event.target === projectDialog) closeProjectDialog();
    });
    projectDialog.addEventListener('cancel', () => document.body.classList.remove('project-dialog-open'));
    projectDialog.addEventListener('close', () => {
      document.body.classList.remove('project-dialog-open');
      projectDialogVideo.removeAttribute('src');
      if (projectDialogGallery) {
        projectDialogGallery.replaceChildren();
        projectDialogGallery.hidden = true;
      }
      projectDialogMedia?.classList.remove('has-gallery');
      projectDialogMedia?.classList.remove('has-project-status');
      projectDialogMedia?.removeAttribute('data-project-status');
      projectDialog.classList.remove('has-project-gallery');
    });
  }

  const projectImageLightbox = document.querySelector('.project-image-lightbox');
  const projectImageLightboxImage = projectImageLightbox?.querySelector('img');
  const projectImageLightboxClose = projectImageLightbox?.querySelector('.gallery-lightbox-close');
  if (
    projectDialogGallery
    && projectImageLightbox instanceof HTMLDialogElement
    && projectImageLightboxImage instanceof HTMLImageElement
    && projectImageLightboxClose
  ) {
    projectDialogGallery.addEventListener('click', event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest('.gallery-image-button');
      if (!button || !projectDialogGallery.contains(button)) return;
      const image = button.querySelector('img');
      if (!image) return;
      projectImageLightboxImage.src = image.currentSrc || image.src;
      projectImageLightboxImage.alt = image.alt;
      projectImageLightbox.showModal();
    });
    projectImageLightboxClose.addEventListener('click', () => projectImageLightbox.close());
    projectImageLightbox.addEventListener('click', event => {
      if (event.target === projectImageLightbox) projectImageLightbox.close();
    });
  }

  const galleryGrid = document.querySelector('.gallery-grid');
  const galleryLightbox = document.querySelector('.gallery-lightbox');
  const galleryLightboxImage = galleryLightbox?.querySelector('img');
  const galleryLightboxClose = galleryLightbox?.querySelector('.gallery-lightbox-close');
  const galleryLightboxPrevious = galleryLightbox?.querySelector('.gallery-lightbox-prev');
  const galleryLightboxNext = galleryLightbox?.querySelector('.gallery-lightbox-next');
  if (
    galleryGrid
    && galleryLightbox instanceof HTMLDialogElement
    && galleryLightboxImage
    && galleryLightboxClose
    && galleryLightboxPrevious
    && galleryLightboxNext
  ) {
    const galleryImageButtons = Array.from(galleryGrid.querySelectorAll('.gallery-image-button'));
    let activeGalleryIndex = 0;
    const showGalleryImage = index => {
      if (!galleryImageButtons.length) return;
      const targetIndex = (index + galleryImageButtons.length) % galleryImageButtons.length;
      const image = galleryImageButtons[targetIndex].querySelector('img');
      if (!image) return;
      activeGalleryIndex = targetIndex;
      galleryLightboxImage.src = image.currentSrc || image.src;
      galleryLightboxImage.alt = image.alt;
    };

    galleryGrid.addEventListener('click', event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest('.gallery-image-button');
      const imageIndex = galleryImageButtons.indexOf(button);
      if (imageIndex < 0) return;
      showGalleryImage(imageIndex);
      galleryLightbox.showModal();
    });
    galleryLightboxClose.addEventListener('click', () => galleryLightbox.close());
    galleryLightboxPrevious.addEventListener('click', () => showGalleryImage(activeGalleryIndex - 1));
    galleryLightboxNext.addEventListener('click', () => showGalleryImage(activeGalleryIndex + 1));
    galleryLightbox.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showGalleryImage(activeGalleryIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showGalleryImage(activeGalleryIndex + 1);
      }
    });
    galleryLightbox.addEventListener('click', event => {
      if (event.target === galleryLightbox) galleryLightbox.close();
    });
  }

  document.querySelectorAll('[data-project-carousel]').forEach(carousel => {
    const slides = Array.from(carousel.querySelectorAll('.project-carousel-slide'));
    const controls = carousel.querySelector('.project-carousel-controls');
    const previousButton = carousel.querySelector('[data-carousel-prev]');
    const nextButton = carousel.querySelector('[data-carousel-next]');
    const indicators = carousel.querySelector('[data-carousel-indicators]');
    if (!slides.length || !controls || !previousButton || !nextButton || !indicators) return;

    slides.forEach((slide, index) => {
      slide.setAttribute('aria-label', `Diapositive ${index + 1} sur ${slides.length}`);
    });
    if (slides.length < 2) return;

    carousel.classList.add('is-enhanced', 'has-multiple-slides');
    let activeIndex = 0;
    const indicatorButtons = slides.map((slide, index) => {
      const button = document.createElement('button');
      const title = slide.querySelector('h3')?.textContent.trim();
      button.className = 'carousel-indicator';
      button.type = 'button';
      button.setAttribute('aria-label', `Afficher le projet ${index + 1} sur ${slides.length}${title ? ` : ${title}` : ''}`);
      button.addEventListener('click', () => {
        const forwardDistance = (index - activeIndex + slides.length) % slides.length;
        const backwardDistance = (activeIndex - index + slides.length) % slides.length;
        showSlide(index, forwardDistance <= backwardDistance ? 1 : -1);
      });
      indicators.append(button);
      return button;
    });

    const showSlide = (index, direction) => {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        const relativePosition = (slideIndex - activeIndex + slides.length) % slides.length;
        const isActive = slideIndex === activeIndex;
        let isPrevious = relativePosition === slides.length - 1;
        let isNext = relativePosition === 1;
        if (isPrevious && isNext) {
          isPrevious = direction >= 0;
          isNext = direction < 0;
        }
        const isOffscreenRight = !isActive && !isPrevious && !isNext
          && (relativePosition < slides.length / 2
            || (relativePosition === slides.length / 2 && direction >= 0));
        const isOffscreenLeft = !isActive && !isPrevious && !isNext && !isOffscreenRight;
        slide.classList.toggle('is-active', isActive);
        slide.classList.toggle('is-previous', isPrevious);
        slide.classList.toggle('is-next', isNext);
        slide.classList.toggle('is-offscreen-left', isOffscreenLeft);
        slide.classList.toggle('is-offscreen-right', isOffscreenRight);
        slide.setAttribute('aria-hidden', String(!isActive));
      });
      indicatorButtons.forEach((button, buttonIndex) => {
        if (buttonIndex === activeIndex) {
          button.setAttribute('aria-current', 'true');
        } else {
          button.removeAttribute('aria-current');
        }
      });
    };

    slides.forEach((slide, index) => {
      slide.addEventListener('click', () => {
        if (slide.classList.contains('is-previous')) {
          showSlide(index, -1);
        } else if (slide.classList.contains('is-next')) {
          showSlide(index, 1);
        }
      });
    });
    previousButton.addEventListener('click', () => showSlide(activeIndex - 1, -1));
    nextButton.addEventListener('click', () => showSlide(activeIndex + 1, 1));
    carousel.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showSlide(activeIndex - 1, -1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showSlide(activeIndex + 1, 1);
      }
    });
    controls.hidden = false;
    showSlide(activeIndex, 1);
  });

  const portrait = document.querySelector('.hero-portrait');
  if (portrait && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const switchPortrait = showAlt => {
      portrait.classList.add('is-flickering');
      portrait.classList.toggle('is-alt', showAlt);
      window.setTimeout(() => portrait.classList.remove('is-flickering'), 600);
    };
    const showAltBriefly = () => {
      switchPortrait(true);
      window.setTimeout(() => {
        switchPortrait(false);
        window.setTimeout(showAltBriefly, 8000);
      }, 900);
    };
    window.setTimeout(showAltBriefly, 8000);
  }

  const voteArea = document.querySelector('.vote-actions');
  const voteSection = document.querySelector('.vote-section');
  const yesButton = document.getElementById('vote-yes');
  const noButton = document.getElementById('vote-no');
  const voteResponse = document.getElementById('vote-response');
  if (voteArea && voteSection && yesButton && noButton && voteResponse) {
    let dodgeCount = 0;
    let isDodging = false;
    let responseStarted = false;
    let pointerInsideSection = false;
    let lastPointerPosition = null;
    let restingYesPosition = { left: yesButton.style.left, top: yesButton.style.top };

    const restoreYesPosition = () => {
      pointerInsideSection = false;
      if (voteSection.classList.contains('is-following-cursor')) {
        voteSection.classList.remove('is-following-cursor');
        yesButton.style.left = restingYesPosition.left;
        yesButton.style.top = restingYesPosition.top;
      }
    };

    const updateYesPosition = event => {
      lastPointerPosition = { clientX: event.clientX, clientY: event.clientY };
      if (!noButton.hidden) return;
      if (!voteSection.classList.contains('is-following-cursor')) {
        yesButton.style.left = '';
        yesButton.style.top = '';
        voteSection.classList.add('is-following-cursor');
      }
      voteSection.style.setProperty('--cursor-x', `${event.clientX}px`);
      voteSection.style.setProperty('--cursor-y', `${event.clientY}px`);
    };

    voteSection.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      const bounds = voteSection.getBoundingClientRect();
      pointerInsideSection = event.clientX >= bounds.left && event.clientX <= bounds.right
        && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (pointerInsideSection) updateYesPosition(event);
    });
    voteSection.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const bounds = voteSection.getBoundingClientRect();
      pointerInsideSection = event.clientX >= bounds.left && event.clientX <= bounds.right
        && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (!pointerInsideSection) {
        restoreYesPosition();
        return;
      }
      updateYesPosition(event);
    });
    voteSection.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      restoreYesPosition();
    });

    yesButton.addEventListener('click', () => {
      voteResponse.textContent = 'Merci pour votre avis sincère !';
    });
    noButton.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      if (responseStarted) return;
      if (isDodging) return;
      if (dodgeCount === 2) {
        responseStarted = true;
        noButton.disabled = true;
        const areaRect = voteArea.getBoundingClientRect();
        const yesRect = yesButton.getBoundingClientRect();
        const noRect = noButton.getBoundingClientRect();
        const yesLeft = yesRect.left - areaRect.left;
        const yesTop = yesRect.top - areaRect.top;
        const noLeft = noRect.left - areaRect.left;
        const noTop = noRect.top - areaRect.top;
        restingYesPosition = { left: `${noLeft}px`, top: `${noTop}px` };

        noButton.classList.add('is-swapping');
        noButton.style.left = `${yesLeft}px`;
        noButton.style.top = `${yesTop}px`;
        yesButton.style.left = `${noLeft}px`;
        yesButton.style.top = `${noTop}px`;

        window.setTimeout(() => {
          noButton.classList.remove('is-swapping');
          noButton.classList.add('is-exploding');
          noButton.addEventListener('animationend', event => {
            if (event.target === noButton && event.animationName === 'voteExplosion') {
              noButton.hidden = true;
              if (pointerInsideSection && lastPointerPosition) {
                updateYesPosition(lastPointerPosition);
              }
            }
          }, { once: true });
        }, 220);
        return;
      }

      dodgeCount += 1;

      const areaRect = voteArea.getBoundingClientRect();
      const buttonRect = noButton.getBoundingClientRect();
      const yesRect = yesButton.getBoundingClientRect();
      const maxLeft = Math.max(0, areaRect.width - buttonRect.width);
      const maxTop = Math.max(0, areaRect.height - buttonRect.height);
      const minLeft = yesRect.width + 20;
      const minTop = maxLeft < minLeft ? yesRect.height + 12 : 0;
      const pointerX = event.clientX - areaRect.left;
      const pointerY = event.clientY - areaRect.top;
      const positions = [
        { left: Math.min(minLeft, maxLeft), top: Math.min(minTop, maxTop) },
        { left: maxLeft, top: Math.min(minTop, maxTop) },
        { left: Math.min(minLeft, maxLeft), top: maxTop },
        { left: maxLeft, top: maxTop }
      ];
      const destination = positions.reduce((furthest, position) => {
        const x = position.left + buttonRect.width / 2 - pointerX;
        const y = position.top + buttonRect.height / 2 - pointerY;
        const distance = x * x + y * y;
        return distance > furthest.distance ? { ...position, distance } : furthest;
      }, { ...positions[0], distance: -1 });

      noButton.style.left = `${destination.left}px`;
      noButton.style.top = `${destination.top}px`;
      isDodging = true;
      window.setTimeout(() => {
        isDodging = false;
      }, 220);
    });
  }

  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => nav.classList.toggle('open'));
    document.querySelectorAll('.nav-link').forEach(a =>
      a.addEventListener('click', () => nav.classList.remove('open'))
    );
  }
});
