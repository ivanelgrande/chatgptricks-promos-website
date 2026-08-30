const revealElements = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.14,
    rootMargin: '0px 0px -40px 0px',
  }
);

revealElements.forEach((element) => observer.observe(element));

const yearElement = document.getElementById('year');
if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

const igFeed = document.getElementById('instagram-feed');

const defaultInstagramLinks = [
  'https://www.instagram.com/p/C7mK2_bOaW2/',
  'https://www.instagram.com/p/C6tQ3_aLmN8/',
  'https://www.instagram.com/p/C5sP1_bKlM7/',
  'https://www.instagram.com/p/C4rO0_aJkL6/',
  'https://www.instagram.com/p/C3qN9_zIjK5/',
  'https://www.instagram.com/p/C2pM8_yHiJ4/',
];

function renderInstagramEmbeds(links) {
  if (!igFeed) return;
  igFeed.innerHTML = '';

  links.forEach((link) => {
    const slot = document.createElement('article');
    slot.className = 'instagram-slot';

    const blockquote = document.createElement('blockquote');
    blockquote.className = 'instagram-media';
    blockquote.setAttribute('data-instgrm-permalink', link);
    blockquote.setAttribute('data-instgrm-version', '14');

    const anchor = document.createElement('a');
    anchor.href = link;
    anchor.target = '_blank';
    anchor.rel = 'noreferrer';
    anchor.textContent = 'View on Instagram';
    blockquote.appendChild(anchor);

    slot.appendChild(blockquote);
    igFeed.appendChild(slot);
  });

  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process();
  } else {
    let attempts = 0;
    const poll = window.setInterval(() => {
      attempts++;
      if (window.instgrm && window.instgrm.Embeds) {
        window.instgrm.Embeds.process();
        window.clearInterval(poll);
      } else if (attempts >= 20) {
        window.clearInterval(poll);
      }
    }, 500);
  }
}

renderInstagramEmbeds(defaultInstagramLinks);
