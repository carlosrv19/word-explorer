// ── Sample texts ──────────────────────────────────────────────────────────────
const SAMPLES = {
  gettysburg: `Four score and seven years ago our fathers brought forth on this continent a new nation conceived in liberty and dedicated to the proposition that all men are created equal. Now we are engaged in a great civil war testing whether that nation or any nation so conceived and so dedicated can long endure. We are met on a great battlefield of that war. We have come to dedicate a portion of that field as a final resting place for those who here gave their lives that that nation might live. It is altogether fitting and proper that we should do this. But in a larger sense we cannot dedicate we cannot consecrate we cannot hallow this ground. The brave men living and dead who struggled here have consecrated it far above our poor power to add or detract. The world will little note nor long remember what we say here but it can never forget what they did here. It is for us the living rather to be dedicated here to the unfinished work which they who fought here have thus far so nobly advanced. It is rather for us to be here dedicated to the great task remaining before us that from these honored dead we take increased devotion to that cause for which they gave the last full measure of devotion that we here highly resolve that these dead shall not have died in vain that this nation under God shall have a new birth of freedom and that government of the people by the people for the people shall not perish from the earth.`,

  hamlet: `To be or not to be that is the question whether tis nobler in the mind to suffer the slings and arrows of outrageous fortune or to take arms against a sea of troubles and by opposing end them to die to sleep no more and by a sleep to say we end the heartache and the thousand natural shocks that flesh is heir to tis a consummation devoutly to be wished to die to sleep to sleep perchance to dream ay there is the rub for in that sleep of death what dreams may come when we have shuffled off this mortal coil must give us pause there is the respect that makes calamity of so long life for who would bear the whips and scorns of time the oppressors wrong the proud mans contumely the pangs of despised love the laws delay the insolence of office and the spurns that patient merit of the unworthy takes when he himself might his quietus make with a bare bodkin who would fardels bear to grunt and sweat under a weary life but that the dread of something after death the undiscovered country from whose bourn no traveler returns puzzles the will and makes us rather bear those ills we have than fly to others that we know not of thus conscience does make cowards of us all and thus the native hue of resolution is sicklied over with the pale cast of thought.`,

  moon: `We choose to go to the moon in this decade and do the other things not because they are easy but because they are hard because that goal will serve to organize and measure the best of our energies and skills because that challenge is one that we are willing to accept one we are unwilling to postpone and one which we intend to win. It is for these reasons that I regard the decision last year to shift our efforts in space from low to high gear as among the most important decisions that will be made during my incumbency in the office of the presidency. We set sail on this new sea because there is new knowledge to be gained and new rights to be won and they must be won and used for the progress of all people. Space science like nuclear science and all technology has no conscience of its own. Whether it will become a force for good or ill depends on man and only if the United States occupies a position of pre-eminence can we help decide whether this new ocean will be a sea of peace or a new terrifying theater of war.`
};

// ── Stop words to ignore ───────────────────────────────────────────────────────
const STOP_WORDS = new Set([
  'the','a','an','and','or','but','in','on','at','to','for','of','with',
  'by','from','up','out','as','is','it','its','be','was','are','were',
  'been','has','have','had','do','does','did','will','would','could','should',
  'may','might','shall','can','that','this','these','those','i','we','you',
  'he','she','they','them','their','our','your','his','her','my','me','us',
  'not','no','nor','so','yet','both','either','whether','if','then','than',
  'there','here','when','where','which','who','whom','what','how','all','each',
  'any','few','more','most','other','some','such','own','same','too','very',
  'just','about','into','through','during','before','after','above','below'
]);

// ── Core logic ────────────────────────────────────────────────────────────────
function countWords(text) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, ' ')   // keep letters, hyphens, apostrophes
    .split(/\s+/)
    .map(w => w.replace(/^['-]+|['-]+$/g, ''))  // strip leading/trailing punctuation
    .filter(w => w.length > 2 && !STOP_WORDS.has(w));

  const freq = {};
  for (const word of words) {
    freq[word] = (freq[word] || 0) + 1;
  }
  return freq;
}

function topN(freq, n) {
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}

// ── Chart rendering ───────────────────────────────────────────────────────────
function renderChart(entries) {
  const chart = document.getElementById('chart');
  chart.innerHTML = '';

  if (entries.length === 0) {
    chart.innerHTML = '<p style="color:#6b7280;font-size:.9rem">No significant words found. Try a longer passage.</p>';
    return;
  }

  const maxCount = entries[0][1];

  entries.forEach(([word, count], index) => {
    const pct = (count / maxCount) * 100;

    const row = document.createElement('div');
    row.className = 'bar-row';
    row.style.animationDelay = `${index * 40}ms`;

    row.innerHTML = `
      <span class="bar-label" title="${word}">${word}</span>
      <div class="bar-track">
        <div class="bar-fill" data-width="${pct}"></div>
      </div>
      <span class="bar-count">${count}×</span>
    `;
    chart.appendChild(row);
  });

  // Animate bars in after DOM paint
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.querySelectorAll('.bar-fill').forEach(el => {
        el.style.width = el.dataset.width + '%';
      });
    });
  });
}

// ── Main analyze function ─────────────────────────────────────────────────────
function analyze() {
  const text = document.getElementById('text-input').value.trim();
  const n = parseInt(document.getElementById('top-n').value, 10);
  const resultsSection = document.getElementById('results');

  if (!text) {
    resultsSection.hidden = true;
    return;
  }

  const freq = countWords(text);
  const entries = topN(freq, n);
  const totalWords = text.split(/\s+/).filter(Boolean).length;
  const uniqueSignificant = Object.keys(freq).length;

  document.getElementById('word-count-badge').textContent =
    `${totalWords} words · ${uniqueSignificant} unique`;

  renderChart(entries);
  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── Event listeners ───────────────────────────────────────────────────────────
document.getElementById('analyze-btn').addEventListener('click', analyze);

document.getElementById('clear-btn').addEventListener('click', () => {
  document.getElementById('text-input').value = '';
  document.getElementById('results').hidden = true;
});

// Analyze on Enter (Ctrl/Cmd + Enter in textarea)
document.getElementById('text-input').addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) analyze();
});

// Sample buttons
document.querySelectorAll('.sample').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.sample;
    document.getElementById('text-input').value = SAMPLES[key];
    analyze();
  });
});
