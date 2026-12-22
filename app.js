import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc,
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCyca1256IM8h0UsZ9W9asJMk6jJsIBlpw",
  authDomain: "christmasv3.firebaseapp.com",
  projectId: "christmasv3",
  storageBucket: "christmasv3.firebasestorage.app",
  messagingSenderId: "334939118065",
  appId: "1:334939118065:web:90ffe59f1008c3d6740c50",
  measurementId: "G-KEM3D66EFJ"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const STORAGE_KEY = "class_christmas_2026_state";

let state = {
  currentStep: 1,
  nickname: "",
  capsuleEvent: "",
  capsuleDetail: "",
  awardMood: "",
  awardReaction: "",
  awardHidden: "",
  ornament: "⭐",
  treeMessage: ""
};

let latestSubmissions = [];

const tabActivity = document.getElementById("tab-activity");
const tabStatus = document.getElementById("tab-status");
const viewActivity = document.getElementById("view-activity");
const viewStatus = document.getElementById("view-status");
const stepIndicator = document.getElementById("step-indicator");
const saveStatus = document.getElementById("save-status");

const nicknameInput = document.getElementById("nickname-input");
const capsuleEventInput = document.getElementById("capsule-event-input");
const capsuleDetailInput = document.getElementById("capsule-detail-input");
const awardMoodInput = document.getElementById("award-mood");
const awardReactionInput = document.getElementById("award-reaction");
const awardHiddenInput = document.getElementById("award-hidden");
const treeMessageInput = document.getElementById("tree-message-input");

const letterModal = document.getElementById("letter-modal");
const closeLetterBtn = document.getElementById("close-letter-btn");
const letterOrnament = document.getElementById("letter-ornament");
const letterContent = document.getElementById("letter-content");
const letterAuthor = document.getElementById("letter-author");
const mapLinkBtn = document.querySelector(".map-link-btn");

function updateMapLink() {
  if (!mapLinkBtn) return;
  if (state.nickname) {
    const params = new URLSearchParams({
      nickname: state.nickname,
      ornament: state.ornament
    });
    mapLinkBtn.href = `https://5-2christmas.vercel.app?${params.toString()}`;
  } else {
    mapLinkBtn.href = "https://5-2christmas.vercel.app";
  }
}

function createSnow() {
  const container = document.getElementById("snow-container");
  for (let i = 0; i < 30; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake";
    flake.textContent = "❄";
    flake.style.left = Math.random() * 100 + "vw";
    flake.style.fontSize = Math.random() * 10 + 10 + "px";
    flake.style.animationDuration = Math.random() * 5 + 5 + "s";
    flake.style.animationDelay = Math.random() * 5 + "s";
    container.appendChild(flake);
  }
}

function openLetterModal(ornament, author, message) {
  letterOrnament.textContent = ornament || "⭐";
  letterAuthor.textContent = author || "익명";
  letterContent.textContent = message;
  letterModal.classList.add("open");
}

closeLetterBtn.addEventListener("click", () => {
  letterModal.classList.remove("open");
});

letterModal.addEventListener("click", (e) => {
  if (e.target === letterModal) {
    letterModal.classList.remove("open");
  }
});

function loadLocalState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    state = { ...state, ...JSON.parse(saved) };
  }
  nicknameInput.value = state.nickname;
  capsuleEventInput.value = state.capsuleEvent;
  capsuleDetailInput.value = state.capsuleDetail;
  awardMoodInput.value = state.awardMood;
  awardReactionInput.value = state.awardReaction;
  awardHiddenInput.value = state.awardHidden;
  treeMessageInput.value = state.treeMessage;

  document.querySelectorAll(".ornament-option").forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.ornament === state.ornament);
  });

  updateMapLink();
  goToStep(state.currentStep);
}

function collectCurrentInputs() {
  state.nickname = nicknameInput.value.trim();
  state.capsuleEvent = capsuleEventInput.value.trim();
  state.capsuleDetail = capsuleDetailInput.value.trim();
  state.awardMood = awardMoodInput.value.trim();
  state.awardReaction = awardReactionInput.value.trim();
  state.awardHidden = awardHiddenInput.value.trim();
  state.treeMessage = treeMessageInput.value.trim();
}

async function saveProgress() {
  collectCurrentInputs();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateMapLink();
  saveStatus.textContent = "저장 중...";

  if (state.nickname) {
    try {
      await setDoc(
        doc(db, "class2026_submissions", state.nickname),
        {
          nickname: state.nickname,
          capsuleEvent: state.capsuleEvent,
          capsuleDetail: state.capsuleDetail,
          awardMood: state.awardMood,
          awardReaction: state.awardReaction,
          awardHidden: state.awardHidden,
          ornament: state.ornament,
          treeMessage: state.treeMessage,
          updatedAt: Date.now()
        },
        { merge: true }
      );
      saveStatus.textContent = "클라우드 저장 완료";
    } catch (e) {
      saveStatus.textContent = "저장 오류 (Firestore 규칙 확인)";
    }
  } else {
    saveStatus.textContent = "로컬 임시 저장됨";
  }

  renderDashboard(latestSubmissions);
}

function goToStep(stepNumber) {
  state.currentStep = stepNumber;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  stepIndicator.textContent = `${stepNumber} / 6 단계`;

  document.querySelectorAll(".step-card").forEach((card) => {
    card.classList.remove("active");
  });
  const target = document.getElementById(`step-${stepNumber}`);
  if (target) {
    target.classList.add("active");
  }
}

function isValidThreeLetterKoreanName(name) {
  return /^[가-힣]{3}$/.test(name);
}

tabActivity.addEventListener("click", () => {
  tabActivity.classList.add("active");
  tabStatus.classList.remove("active");
  viewActivity.classList.add("active");
  viewStatus.classList.remove("active");
});

tabStatus.addEventListener("click", async () => {
  await saveProgress();
  tabStatus.classList.add("active");
  tabActivity.classList.remove("active");
  viewStatus.classList.add("active");
  viewActivity.classList.remove("active");
  renderDashboard(latestSubmissions);
});

[
  nicknameInput,
  capsuleEventInput,
  capsuleDetailInput,
  awardMoodInput,
  awardReactionInput,
  awardHiddenInput,
  treeMessageInput
].forEach((el) => {
  el.addEventListener("input", () => {
    collectCurrentInputs();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateMapLink();
    saveStatus.textContent = "입력 내용 임시 저장됨";
  });
});

document.querySelectorAll(".ornament-option").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".ornament-option").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    state.ornament = btn.dataset.ornament;
    saveProgress();
  });
});

document.querySelectorAll(".prev-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    await saveProgress();
    goToStep(Number(btn.dataset.prev));
  });
});

document.getElementById("btn-step1-next").addEventListener("click", async () => {
  collectCurrentInputs();
  if (!state.nickname) {
    alert("닉네임을 입력해주세요!");
    return;
  }
  await saveProgress();
  goToStep(2);
});

document.getElementById("btn-step2-next").addEventListener("click", async () => {
  collectCurrentInputs();
  if (!state.capsuleEvent || !state.capsuleDetail) {
    alert("기억에 남는 이벤트 제목과 이야기를 모두 작성해주세요!");
    return;
  }
  await saveProgress();
  goToStep(3);
});

document.getElementById("btn-step3-next").addEventListener("click", async () => {
  collectCurrentInputs();
  if (
    !isValidThreeLetterKoreanName(state.awardMood) ||
    !isValidThreeLetterKoreanName(state.awardReaction) ||
    !isValidThreeLetterKoreanName(state.awardHidden)
  ) {
    alert("친구 이름 세 글자를 모두, 오타 없이 정확하게 입력해주세요!");
    return;
  }
  await saveProgress();
  goToStep(4);
});

document.getElementById("btn-step4-next").addEventListener("click", async () => {
  collectCurrentInputs();
  if (!state.treeMessage) {
    alert("우리 반에게 남길 한마디를 작성해주세요!");
    return;
  }
  await saveProgress();
  goToStep(5);
});

document.getElementById("btn-step5-next").addEventListener("click", () => {
  goToStep(6);
});

document.getElementById("btn-go-status").addEventListener("click", () => {
  tabStatus.click();
});

function getTopWinners(countsMap) {
  const entries = Object.entries(countsMap);
  if (entries.length === 0) return "아직 투표 없음";
  entries.sort((a, b) => b[1] - a[1]);
  const maxVotes = entries[0][1];
  const winners = entries.filter((item) => item[1] === maxVotes).map((item) => item[0]);
  return `${winners.join(", ")} (${maxVotes}표)`;
}

function getSortedRanking(countsMap) {
  return Object.entries(countsMap).sort((a, b) => b[1] - a[1]);
}

function renderDashboard(cloudList) {
  const mergedMap = new Map();
  cloudList.forEach((item) => {
    if (item && item.nickname) {
      mergedMap.set(item.nickname, item);
    }
  });
  if (state.nickname) {
    const existing = mergedMap.get(state.nickname) || {};
    mergedMap.set(state.nickname, { ...existing, ...state });
  }

  const submissions = Array.from(mergedMap.values());

  const eventCounts = {};
  const moodCounts = {};
  const reactionCounts = {};
  const hiddenCounts = {};

  const treeArea = document.getElementById("tree-ornaments-area");
  const statusCapsuleList = document.getElementById("status-capsule-list");
  treeArea.innerHTML = "";
  statusCapsuleList.innerHTML = "";

  submissions.forEach((item) => {
    if (item.capsuleEvent) {
      const normalizedEvent = item.capsuleEvent.replace(/\s+/g, "");
      if (!eventCounts[normalizedEvent]) {
        eventCounts[normalizedEvent] = { label: item.capsuleEvent, count: 0 };
      }
      eventCounts[normalizedEvent].count += 1;
    }

    if (item.awardMood) {
      moodCounts[item.awardMood] = (moodCounts[item.awardMood] || 0) + 1;
    }
    if (item.awardReaction) {
      reactionCounts[item.awardReaction] = (reactionCounts[item.awardReaction] || 0) + 1;
    }
    if (item.awardHidden) {
      hiddenCounts[item.awardHidden] = (hiddenCounts[item.awardHidden] || 0) + 1;
    }

    if (item.treeMessage && item.treeMessage.trim().length > 0) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tree-ornament-btn";
      btn.textContent = item.ornament || "⭐";
      btn.title = "클릭해서 편지 읽기";
      btn.addEventListener("click", () => {
        openLetterModal(item.ornament, item.nickname, item.treeMessage);
      });
      treeArea.appendChild(btn);
    }

    if (item.capsuleEvent || item.capsuleDetail) {
      const div = document.createElement("div");
      div.className = "capsule-item";
      div.innerHTML = `
        <div class="capsule-item-header">
          <strong>${item.capsuleEvent || "추억"}</strong>
          <span>by ${item.nickname}</span>
        </div>
        <p>${item.capsuleDetail || ""}</p>
      `;
      statusCapsuleList.appendChild(div);
    }
  });

  const sortedEvents = Object.values(eventCounts).sort((a, b) => b.count - a.count);
  const topEventText =
    sortedEvents.length > 0
      ? `${sortedEvents[0].label} (${sortedEvents[0].count}명 언급)`
      : "아직 등록된 추억 없음";

  document.getElementById("top-capsule-event").textContent = topEventText;
  document.getElementById("status-top-event").textContent = topEventText;

  const capsuleRankingList = document.getElementById("capsule-ranking-list");
  capsuleRankingList.innerHTML = "";
  sortedEvents.slice(0, 5).forEach((ev, idx) => {
    const li = document.createElement("li");
    li.textContent = `${idx + 1}위: ${ev.label} (${ev.count}명)`;
    capsuleRankingList.appendChild(li);
  });

  document.getElementById("winner-mood").textContent = getTopWinners(moodCounts);
  document.getElementById("winner-reaction").textContent = getTopWinners(reactionCounts);
  document.getElementById("winner-hidden").textContent = getTopWinners(hiddenCounts);

  const awardsSummary = document.getElementById("status-awards-summary");
  const categories = [
    { title: "올해의 분위기 메이커상", data: moodCounts },
    { title: "리액션상", data: reactionCounts },
    { title: "숨은 능력자상", data: hiddenCounts }
  ];

  awardsSummary.innerHTML = "";
  categories.forEach((cat) => {
    const ranked = getSortedRanking(cat.data);
    const group = document.createElement("div");
    group.className = "award-group";
    const text =
      ranked.length > 0
        ? ranked.map(([name, cnt], i) => `${i + 1}위 ${name}(${cnt}표)`).join(" · ")
        : "아직 투표 내역이 없습니다.";
    group.innerHTML = `<h4>${cat.title}</h4><p>${text}</p>`;
    awardsSummary.appendChild(group);
  });
}

function listenClassData() {
  onSnapshot(collection(db, "class2026_submissions"), (snapshot) => {
    const list = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data());
    });
    latestSubmissions = list;
    renderDashboard(latestSubmissions);
  });
}

createSnow();
loadLocalState();
renderDashboard([]);
listenClassData();
