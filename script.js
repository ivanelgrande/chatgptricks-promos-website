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

const IG_STORAGE_KEY = 'chatgptricks_instagram_links';
const igInput = document.getElementById('ig-links-input');
const igLoadBtn = document.getElementById('ig-load-btn');
const igClearBtn = document.getElementById('ig-clear-btn');
const igFeed = document.getElementById('instagram-feed');
const igStatus = document.getElementById('ig-status');

const defaultInstagramLinks = [];

function setStatus(message) {
  if (igStatus) {
    igStatus.textContent = message;
  }
}

function normalizeInstagramUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const sanitized = trimmed.split('?')[0];
  const validPath = /^https?:\/\/(www\.)?instagram\.com\/(p|reel)\/[A-Za-z0-9_-]+\/?$/i;
  if (!validPath.test(sanitized)) return null;
  if (sanitized.endsWith('/')) return sanitized;
  return `${sanitized}/`;
}

function getStoredLinks() {
  try {
    const saved = localStorage.getItem(IG_STORAGE_KEY);
    if (!saved) return [...defaultInstagramLinks];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [...defaultInstagramLinks];
    return parsed.filter((url) => typeof url === 'string');
  } catch (error) {
    return [...defaultInstagramLinks];
  }
}

function saveLinks(links) {
  localStorage.setItem(IG_STORAGE_KEY, JSON.stringify(links));
}

function renderInstagramEmbeds(links) {
  if (!igFeed) return;
  igFeed.innerHTML = '';

  if (!links.length) {
    igFeed.innerHTML = '<p class=\"instagram-placeholder\">No posts loaded yet. Paste your Instagram links above to display real posts.</p>';
    setStatus('Waiting for links.');
    return;
  }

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
    setStatus(`Loaded ${links.length} Instagram post(s).`);
  } else {
    setStatus('Loading Instagram embeds...');
    window.setTimeout(() => {
      if (window.instgrm && window.instgrm.Embeds) {
        window.instgrm.Embeds.process();
        setStatus(`Loaded ${links.length} Instagram post(s).`);
      } else {
        setStatus('Embeds could not load. Check browser privacy settings and try again.');
      }
    }, 900);
  }
}

function parseLinksFromInput(textValue) {
  const rawLines = textValue.split('\n').map((line) => line.trim()).filter(Boolean);
  const normalized = rawLines.map(normalizeInstagramUrl).filter(Boolean);
  return [...new Set(normalized)].slice(0, 12);
}

if (igInput && igFeed && igLoadBtn && igClearBtn) {
  const initialLinks = getStoredLinks();
  igInput.value = initialLinks.join('\n');
  renderInstagramEmbeds(initialLinks);

  igLoadBtn.addEventListener('click', () => {
    const links = parseLinksFromInput(igInput.value);
    if (!links.length) {
      setStatus('Please paste at least one valid Instagram /p/ or /reel/ URL.');
      return;
    }

    saveLinks(links);
    igInput.value = links.join('\n');
    renderInstagramEmbeds(links);
  });

  igClearBtn.addEventListener('click', () => {
    saveLinks([]);
    igInput.value = '';
    renderInstagramEmbeds([]);
  });
}
