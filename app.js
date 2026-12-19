
const form = document.getElementById("uploadForm");
const fileInput = document.getElementById("videoFile");
const fileName = document.getElementById("fileName");
const scheduleArea = document.getElementById("scheduleArea");
const publishDate = document.getElementById("publishDate");
const videoList = document.getElementById("videoList");
const modal = document.getElementById("confirmModal");

let selectedMode = "free";
let pendingVideo = null;
let previewVideos = [];

document.querySelectorAll(".mode-card").forEach(button => {
  button.addEventListener("click", () => {
    selectedMode = button.dataset.mode;

    document.querySelectorAll(".mode-card").forEach(card => {
      card.classList.toggle("selected", card === button);
    });

    document.getElementById("modeMessage").textContent =
      selectedMode === "free"
        ? "現在は収益なしの投稿を選択しています。"
        : "収益化投稿には、今後アカウント登録が必要になります。";

    if (selectedMode === "monetized") {
      alert("収益化機能は現在準備中です。今回は投稿プレビューのみ利用できます。");
    }
  });
});

document.querySelectorAll('input[name="publishMode"]').forEach(radio => {
  radio.addEventListener("change", () => {
    scheduleArea.classList.toggle(
      "hidden",
      radio.value !== "scheduled" || !radio.checked
    );
  });
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  fileName.textContent = file ? file.name : "MP4・WebMなど";
});

form.addEventListener("submit", event => {
  event.preventDefault();

  const file = fileInput.files[0];
  const title = document.getElementById("videoTitle").value.trim();
  const publishMode =
    document.querySelector('input[name="publishMode"]:checked').value;

  if (!file || !title) {
    alert("タイトルと動画ファイルを入力してください。");
    return;
  }

  const allowedTypes = [
    "video/mp4",
    "video/webm",
    "video/quicktime"
  ];

  if (!allowedTypes.includes(file.type)) {
    alert("対応していない動画形式です。");
    return;
  }

  if (file.size > 100 * 1024 * 1024) {
    alert("試作版では100MB以下の動画を選択してください。");
    return;
  }

  if (publishMode === "scheduled") {
    const date = new Date(publishDate.value);

    if (!publishDate.value || Number.isNaN(date.getTime()) ||
        date.getTime() <= Date.now()) {
      alert("未来の公開日時を指定してください。");
      return;
    }
  }

  pendingVideo = {
    title,
    description: document.getElementById("videoDescription").value,
    publishMode,
    publishDate: publishMode === "scheduled"
      ? publishDate.value : null,
    fileName: file.name,
    mode: selectedMode
  };

  document.getElementById("confirmText").textContent =
    `${title} を投稿プレビューに追加します。`;

  modal.classList.remove("hidden");
});

document.getElementById("cancelButton").addEventListener("click", () => {
  modal.classList.add("hidden");
});

document.getElementById("confirmButton").addEventListener("click", () => {
  if (!pendingVideo) return;

  previewVideos.unshift({
    ...pendingVideo,
    id: crypto.randomUUID()
  });

  pendingVideo = null;
  modal.classList.add("hidden");
  form.reset();

  scheduleArea.classList.add("hidden");
  fileName.textContent = "MP4・WebMなど";

  document.querySelector('.mode-card[data-mode="free"]').click();

  renderVideos();

  alert("投稿プレビューに追加しました。実際の公開機能は準備中です。");
});

function renderVideos() {
  if (previewVideos.length === 0) {
    videoList.innerHTML =
      '<p class="empty-message">まだ投稿プレビューはありません。</p>';
    return;
  }

  videoList.innerHTML = "";

  previewVideos.forEach(video => {
    const item = document.createElement("article");
    item.className = "video-item";

    const title = document.createElement("strong");
    title.textContent = video.title;

    const description = document.createElement("p");
    description.textContent = video.description || "説明なし";

    const details = document.createElement("p");
    details.textContent =
      `ファイル：${video.fileName} / ` +
      (video.publishMode === "instant"
        ? "即時公開予定"
        : `予約公開：${video.publishDate}`);

    const removeButton = document.createElement("button");
    removeButton.textContent = "プレビューから削除";
    removeButton.addEventListener("click", () => {
      previewVideos = previewVideos.filter(v => v.id !== video.id);
      renderVideos();
    });

    item.append(title, description, details, removeButton);
    videoList.appendChild(item);
  });
}
