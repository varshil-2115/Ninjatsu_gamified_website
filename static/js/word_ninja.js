const wordDisplay = document.getElementById('display-word');
const feedback = document.getElementById('feedback');
const letterButtonsContainer = document.querySelector('.letter-buttons');
const hintImg = document.getElementById('hint-img');

const submitBtn = document.getElementById('submit-btn');
const rewardPopup = document.getElementById('reward-popup');
const popupNext = document.getElementById('popup-next');

// Pure file names likhein (Path HTML se dynamic aayega)
const words = [
  { word: 'TREE', imageFile: 'tree.gif' },
  { word: 'APPLE', imageFile: 'apple.gif' },
  { word: 'NINJA', imageFile: 'ninja.gif' },
  { word: 'CAT', imageFile: 'cat.gif' },
  { word: 'SUN', imageFile: 'sun.gif' },
  { word: 'FISH', imageFile: 'fish.gif' },
  { word: 'BEE', imageFile: 'bee.gif' }
];

let correctWord;
let currentWord;

function pickWord() {
  const chosen = words[Math.floor(Math.random() * words.length)];
  correctWord = chosen.word;
  currentWord = Array(correctWord.length).fill('_');
  
  if (hintImg) {
    // Dynamic Base Path + File Name
    const fullImagePath = staticImageBase + chosen.imageFile;
    hintImg.src = fullImagePath;
    hintImg.style.display = 'block';

    // Debugging Error Handler
    hintImg.onerror = function() {
      console.error("Image missing at path:", fullImagePath);
      feedback.textContent = "Image not found! Check file name: " + chosen.imageFile;
      feedback.style.color = '#ef4444';
    };
  }
  
  feedback.textContent = 'Guess the word for this image!';
  feedback.style.color = '#efc728';

  // Reveal 1 random letter
  const randomIdx = Math.floor(Math.random() * correctWord.length);
  currentWord[randomIdx] = correctWord[randomIdx];

  updateWordDisplay();
  generateButtons();
}

function generateButtons() {
  letterButtonsContainer.innerHTML = '';
  const letters = new Set(correctWord.split(''));

  while (letters.size < correctWord.length + 3) {
    letters.add(String.fromCharCode(65 + Math.floor(Math.random() * 26)));
  }

  [...letters].sort(() => Math.random() - 0.5).forEach(letter => {
    const btn = document.createElement('button');
    btn.textContent = letter;
    btn.className = 'letter-btn';
    btn.onclick = () => checkLetter(letter, btn);
    letterButtonsContainer.appendChild(btn);
  });
}

function updateWordDisplay() {
  wordDisplay.textContent = currentWord.join(' ');
}

function checkLetter(letter, btn) {
  let found = false;

  for (let i = 0; i < correctWord.length; i++) {
    if (correctWord[i] === letter && currentWord[i] === '_') {
      currentWord[i] = letter;
      found = true;
    }
  }

  btn.disabled = true;

  if (found) {
    btn.style.background = '#22c55e';
    feedback.textContent = 'Wow! Right choice! ⭐';
    feedback.style.color = '#22c55e';
  } else {
    btn.style.background = '#ef4444';
    feedback.textContent = 'Oops! Try another letter! 💕';
    feedback.style.color = '#ef4444';
  }

  updateWordDisplay();
}

// "Check My Word!" click event
submitBtn.addEventListener('click', () => {
  if (!currentWord.includes('_')) {
    fetch('/api/update-xp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ xp: 10, game_name: 'Word Ninja' })
    })
    .then(response => response.json ? response.json() : response)
    .then(data => {
      rewardPopup.classList.remove('hidden');
      rewardPopup.style.display = 'flex';
    })
    .catch(err => {
      console.error("XP update error:", err);
      rewardPopup.classList.remove('hidden');
      rewardPopup.style.display = 'flex';
    });
  } else {
    feedback.textContent = 'Fill all the missing blanks first! 🤗';
    feedback.style.color = '#facc15';
  }
});

popupNext.addEventListener('click', () => {
  rewardPopup.classList.add('hidden');
  rewardPopup.style.display = 'none';
  pickWord();
});

// Start game
pickWord();