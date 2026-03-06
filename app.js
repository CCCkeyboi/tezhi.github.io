import { questions, traitDescriptions } from './data.js';

let currentQuestionIndex = 0;
let scores = {
  "自信魅力": 0,
  "温柔体贴": 0,
  "幽默风趣": 0,
  "智慧深邃": 0,
  "真诚可靠": 0
};
let isTransitioning = false;

document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  
  const btnStart = document.getElementById('btn-start');
  const btnRestart = document.getElementById('btn-restart');
  
  btnStart.addEventListener('click', startQuiz);
  btnRestart.addEventListener('click', restartQuiz);
});

function startQuiz() {
  currentQuestionIndex = 0;
  resetScores();
  switchScreen('screen-start', 'screen-quiz', renderQuestion);
}

function restartQuiz() {
  switchScreen('screen-result', 'screen-start');
}

function resetScores() {
  for (let key in scores) {
    scores[key] = 0;
  }
}

function renderQuestion() {
  const q = questions[currentQuestionIndex];
  
  document.getElementById('progress-text').innerText = `第 ${currentQuestionIndex + 1} 题 / 共 ${questions.length} 题`;
  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;
  document.getElementById('progress-bar').style.width = `${progressPercent}%`;
  
  document.getElementById('question-text').innerText = q.story;
  
  const optionsContainer = document.getElementById('options-container');
  optionsContainer.innerHTML = '';
  
  q.options.forEach((opt, index) => {
    const btn = document.createElement('button');
    btn.className = 'glass-button w-full text-left text-gray-700 font-medium leading-relaxed opacity-0 translate-y-4';
    btn.innerText = opt.text;
    btn.onclick = () => handleOptionClick(opt.trait, btn);
    optionsContainer.appendChild(btn);
    
    gsap.to(btn, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      delay: index * 0.1,
      ease: "power2.out"
    });
  });
}

function handleOptionClick(trait, clickedBtn) {
  if (isTransitioning) return;
  isTransitioning = true;
  
  scores[trait] += 1;
  
  const buttons = document.querySelectorAll('#options-container button');
  buttons.forEach(btn => {
    btn.disabled = true;
    if (btn !== clickedBtn) {
      gsap.to(btn, { opacity: 0.3, duration: 0.3 });
    } else {
      gsap.to(btn, { scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.9)", duration: 0.3 });
    }
  });

  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
      gsap.to('#screen-quiz', {
        opacity: 0,
        y: -10,
        duration: 0.3,
        onComplete: () => {
          renderQuestion();
          gsap.to('#screen-quiz', { opacity: 1, y: 0, duration: 0.3 });
          isTransitioning = false;
        }
      });
    } else {
      showResult();
    }
  }, 600);
}

function showResult() {
  let maxScore = -1;
  let topTraits = [];
  
  for (const [trait, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      topTraits =[trait];
    } else if (score === maxScore) {
      topTraits.push(trait);
    }
  }

  const titleEl = document.getElementById('result-title');
  const descEl = document.getElementById('result-desc');
  const adviceEl = document.getElementById('result-advice');

  if (topTraits.length === 1) {
    const t = topTraits[0];
    titleEl.innerText = t;
    descEl.innerText = traitDescriptions[t].desc;
    adviceEl.innerText = traitDescriptions[t].advice;
  } else {
    titleEl.innerText = topTraits.join(" & ");
    const primary = topTraits[0];
    descEl.innerText = `你是个多面手！不仅拥有${topTraits[0]}的魅力，同时也兼具${topTraits[1]}的特质。` + traitDescriptions[primary].desc;
    adviceEl.innerText = traitDescriptions[primary].advice;
  }

  switchScreen('screen-quiz', 'screen-result');
  isTransitioning = false;
}

function switchScreen(hideId, showId, onComplete = null) {
  const hideEl = document.getElementById(hideId);
  const showEl = document.getElementById(showId);
  
  gsap.to(hideEl, {
    opacity: 0,
    y: -20,
    duration: 0.4,
    ease: "power2.inOut",
    onComplete: () => {
      hideEl.classList.add('hidden');
      hideEl.classList.remove('flex');
      
      showEl.classList.remove('hidden');
      showEl.classList.add('flex');
      
      gsap.fromTo(showEl, 
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", onComplete }
      );
    }
  });
}
