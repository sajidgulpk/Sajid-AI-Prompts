const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, 'promts  and image');
const dirs = fs.readdirSync(rootDir).filter(d => fs.statSync(path.join(rootDir, d)).isDirectory());

let items = [];

for (const d of dirs) {
    const dirPath = path.join(rootDir, d);
    const files = fs.readdirSync(dirPath);
    const image = files.find(f => f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.webp'));
    const textFile = files.find(f => f.endsWith('.txt'));
    
    if (image && textFile) {
        const textContent = fs.readFileSync(path.join(dirPath, textFile), 'utf8');
        items.push({
            id: d,
            image: encodeURI(`promts  and image/${d}/${image}`),
            prompt: textContent.trim()
        });
    }
}

// Sort numerically if possible
items.sort((a, b) => parseInt(a.id) - parseInt(b.id));

const html = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sajid AI Prompts</title>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #0f172a;
    --card-bg: #1e293b;
    --text: #f8fafc;
    --accent: #8b5cf6;
    --accent-hover: #7c3aed;
  }
  body {
    margin: 0;
    padding: 0;
    background-color: var(--bg);
    color: var(--text);
    font-family: 'Outfit', sans-serif;
    -webkit-tap-highlight-color: transparent;
  }
  .header {
    text-align: center;
    padding: 2.5rem 1rem;
    background: linear-gradient(135deg, rgba(30,41,59,0.95) 0%, rgba(15,23,42,0.95) 100%);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    position: sticky;
    top: 0;
    z-index: 20;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    backdrop-filter: blur(12px);
  }
  .header h1 {
    margin: 0;
    font-size: 2.5rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 2px;
    background: linear-gradient(to right, #3b82f6, #d946ef, #f43f5e);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 4px 15px rgba(217, 70, 239, 0.3);
  }
  .header p {
    color: #cbd5e1;
    margin-top: 0.75rem;
    font-size: 1.1rem;
    font-weight: 300;
    letter-spacing: 0.5px;
  }
  .gallery {
    display: grid;
    /* Made cards smaller */
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 1.25rem;
    padding: 2rem 1.5rem;
    max-width: 1400px;
    margin: 0 auto;
  }
  .card {
    background-color: var(--card-bg);
    border-radius: 1rem;
    overflow: hidden;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease;
    cursor: pointer;
    position: relative;
    border: 1px solid rgba(255,255,255,0.05);
  }
  .card:hover {
    transform: translateY(-6px);
    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(139, 92, 246, 0.4);
    border-color: rgba(139, 92, 246, 0.5);
  }
  .card img {
    width: 100%;
    height: auto;
    aspect-ratio: 1;
    object-fit: cover;
    display: block;
    transition: transform 0.5s ease;
  }
  .card.active {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 90%;
    max-width: 600px;
    z-index: 100;
    box-shadow: 0 0 0 100vmax rgba(15,23,42,0.9), 0 20px 40px rgba(0,0,0,0.6);
    border: 2px solid var(--accent);
    cursor: default;
  }
  .card.active:hover {
    transform: translate(-50%, -50%);
  }
  .card.active img {
    aspect-ratio: 16/9;
    object-fit: cover;
  }
  .prompt-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    top: 0;
    background: rgba(15, 23, 42, 0.85);
    backdrop-filter: blur(8px);
    padding: 1.5rem;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .card.active .prompt-overlay {
    opacity: 1;
    pointer-events: auto;
    /* when modal is active, overlay is the content area */
    position: relative;
    background: var(--bg);
    padding: 2rem;
  }
  .prompt-content-wrapper {
    background: rgba(30, 41, 59, 0.8);
    border-radius: 1rem;
    padding: 1.25rem;
    border: 1px solid rgba(255,255,255,0.1);
    max-height: 100%;
    display: flex;
    flex-direction: column;
  }
  .card.active .prompt-content-wrapper {
    max-height: 400px;
    background: transparent;
    border: none;
    padding: 0;
  }
  .prompt-scroll {
    overflow-y: auto;
    margin-bottom: 1.5rem;
    padding-right: 0.5rem;
  }
  /* Custom Scrollbar */
  .prompt-scroll::-webkit-scrollbar {
    width: 6px;
  }
  .prompt-scroll::-webkit-scrollbar-track {
    background: rgba(255,255,255,0.05);
    border-radius: 6px;
  }
  .prompt-scroll::-webkit-scrollbar-thumb {
    background: var(--accent);
    border-radius: 6px;
  }
  .prompt-text {
    font-size: 1.1rem;
    line-height: 1.7;
    color: #f8fafc;
    font-weight: 300;
  }
  .copy-btn {
    background: linear-gradient(135deg, var(--accent) 0%, #3b82f6 100%);
    color: white;
    border: none;
    padding: 1rem;
    border-radius: 0.75rem;
    font-weight: 600;
    font-size: 1.1rem;
    font-family: 'Outfit', sans-serif;
    cursor: pointer;
    width: 100%;
    transition: all 0.2s ease;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
    margin-top: auto;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .copy-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 15px rgba(139, 92, 246, 0.5);
    background: linear-gradient(135deg, #a855f7 0%, #60a5fa 100%);
  }
  .copy-btn:active {
    transform: translateY(0);
  }
  .click-hint {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(4px);
    padding: 0.25rem 0.6rem;
    border-radius: 1rem;
    font-size: 0.7rem;
    font-weight: 600;
    pointer-events: none;
    border: 1px solid rgba(255,255,255,0.2);
    z-index: 2;
  }
  .card.active .click-hint {
    display: none;
  }
  .close-btn {
    display: none;
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: rgba(0,0,0,0.6);
    color: white;
    border: 2px solid rgba(255,255,255,0.3);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    font-size: 1.2rem;
    line-height: 1;
    cursor: pointer;
    z-index: 10;
    backdrop-filter: blur(4px);
  }
  .close-btn:hover {
    background: rgba(255,0,0,0.8);
    border-color: red;
  }
  .card.active .close-btn {
    display: block;
  }
  @media (max-width: 640px) {
    .gallery {
      /* 2 columns on mobile */
      grid-template-columns: repeat(2, 1fr);
      padding: 1rem;
      gap: 0.75rem;
    }
    .header {
      padding: 1.5rem 1rem;
    }
    .header h1 {
      font-size: 1.8rem;
    }
    .header p {
      font-size: 0.9rem;
    }
    .prompt-text {
      font-size: 1rem;
    }
  }
</style>
</head>
<body>

<div class="header">
  <h1>Sajid AI Prompts</h1>
  <p>Tap any image to reveal its stunning AI prompt ✨</p>
</div>

<div class="gallery">
  ${items.map(item => `
  <div class="card" onclick="openModal(this)">
    <div class="click-hint">Tap to view</div>
    <button class="close-btn" onclick="closeModal(event, this)">×</button>
    <img src="${item.image}" alt="Prompt Image ${item.id}" loading="lazy" />
    <div class="prompt-overlay">
      <div class="prompt-content-wrapper">
        <div class="prompt-scroll">
          <div class="prompt-text">${item.prompt.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
        </div>
        <button class="copy-btn" onclick="copyPrompt(event, this, \`${encodeURIComponent(item.prompt)}\`)">Copy Prompt</button>
      </div>
    </div>
  </div>
  `).join('')}
</div>

<script>
function openModal(card) {
  if (!card.classList.contains('active')) {
    card.classList.add('active');
    document.body.style.overflow = 'hidden'; // prevent background scrolling
  }
}

function closeModal(event, btn) {
  event.stopPropagation();
  const card = btn.closest('.card');
  card.classList.remove('active');
  document.body.style.overflow = '';
}

function copyPrompt(event, btn, encodedPrompt) {
  event.stopPropagation();
  const prompt = decodeURIComponent(encodedPrompt);
  navigator.clipboard.writeText(prompt).then(() => {
    const originalText = btn.innerText;
    btn.innerText = 'Copied! ✓';
    btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    setTimeout(() => {
      btn.innerText = originalText;
      btn.style.background = '';
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy: ', err);
  });
}

// Close active cards when clicking outside (on the shadow)
document.addEventListener('click', (e) => {
  const activeCard = document.querySelector('.card.active');
  if (activeCard && !activeCard.contains(e.target)) {
    activeCard.classList.remove('active');
    document.body.style.overflow = '';
  }
});
</script>

</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html generated successfully.');
