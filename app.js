
const form = document.getElementById("uploadForm");
const fileInput = document.getElementById("videoFile");
const titleInput = document.getElementById("videoTitle");
const descriptionInput = document.getElementById("videoDescription");
const scheduleInput = document.getElementById("scheduleDate");
const scheduleArea = document.getElementById("scheduleArea");
const previewArea = document.getElementById("videoPreview");
const previewPlayer = document.getElementById("previewPlayer");
const videoList = document.getElementById("videoList");
const videoCount = document.getElementById("videoCount");
const modal = document.getElementById("confirmModal");
const confirmText = document.getElementById("confirmText");

let selectedMode = "free";
let pendingVideo = null;
let videos = [];
let previewUrl = null;

const MAX_SIZE = 100 * 1024 * 1024;
const allowedTypes = [
  "video/mp4",
  "video/webm",
  "video/quicktime"
];

document.querySelectorAll(".mode-card").forEach(button => {
  button.addEventListener("click", () => {
    selectedMode = button.dataset.mode;

    document.querySelectorAll(".mode-card").forEach(card => {
      card.classList.toggle("active", card === button);
    });

    document.getElementById("modeMessage").textContent =
      selectedMode === "free"
        ? "無料投稿を選択中です。登録なしの投稿方式です。"
        : "収益化を目指す投稿を選択中です。アカウント登録・収益化機能は準備中です。";
  });
});

document.querySelectorAll('input[name="publishType"]').forEach(radio => {
  radio.addEventListener("change", () => {
    const scheduled = radio.checked && radio.value === "scheduled";

    if (scheduled) {
      scheduleArea.classList.remove("hidden");
      scheduleInput.required = true;
    } else if (radio.checked) {
      scheduleArea.classList.add("hidden");
      scheduleInput.required = false;
    }
  });
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  if (!file) {
    previewArea.classList.add("hidden");
    previewPlayer.removeAttribute("src");
    return;
  }

  if (!allowedTypes.includes(file.type)) {
    alert("MP4・WebM・MOV形式の動画を選択してください。");
    fileInput.value = "";
    previewArea.classList.add("hidden");
    return;
  }

  if (file.size > MAX_SIZE) {
    alert("動画のサイズは100MB以下にしてください。");
    fileInput.value = "";
    previewArea.classList.add("hidden");
    return;
  }

  previewUrl = URL.createObjectURL(file);
  previewPlayer.src = previewUrl;
  previewArea.classList.remove("hidden");
});

form.addEventListener("submit", event => {
  event.preventDefault();

  const file = fileInput.files[0];

  if (!file) {
    alert("動画ファイルを選択してください。");
    return;
  }

  if (!allowedTypes.includes(file.type) || file.size > MAX_SIZE) {
    alert("動画ファイルの形式またはサイズを確認してください。");
    return;
  }

  if (selectedMode === "monetized") {
    alert("収益化を目指す投稿は現在準備中です。現在は無料投稿の試作機能をご利用ください。");
    return;
  }

  const publishType = document.querySelector(
    'input[name="publishType"]:checked'
  ).value;

  let publishDate = null;

  if (publishType === "scheduled") {
    if (!scheduleInput.value) {
      alert("公開日時を指定してください。");
      return;
    }

    publishDate = new Date(scheduleInput.value);

    if (Number.isNaN(publishDate.getTime()) || publishDate <= new Date()) {
      alert("公開日時は現在より後に設定してください。");
      return;
    }
  }

  pendingVideo = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    file,
    publishType,
    publishDate,
    previewUrl: URL.createObjectURL(file)
  };

  if (!pendingVideo.title) {
    alert("動画タイトルを入力してください。");
    return;
  }

  confirmText.textContent =
    "タイトル：" + pendingVideo.title +
    "\n投稿方式：無料投稿" +
    "\n公開方法：" +
    (publishType === "instant" ? "即時公開" : "予約公開") +
    (publishDate ? "\n公開日時：" + publishDate.toLocaleString("ja-JP") : "") +
    "\n\n※この試作版では、動画はこのブラウザ内でのみ確認できます。";

  modal.classList.remove("hidden");
});

document.getElementById("cancelButton").addEventListener("click", () => {
  modal.classList.add("hidden");
  pendingVideo = null;
});

document.getElementById("confirmButton").addEventListener("click", () => {
  if (!pendingVideo) return;

  videos.unshift({
    id: Date.now() + Math.random(),
    title: pendingVideo.title,
    description: pendingVideo.description,
    file: pendingVideo.file,
    previewUrl: pendingVideo.previewUrl,
    publishType: pendingVideo.publishType,
    publishDate: pendingVideo.publishDate,
    createdAt: new Date()
  });

  pendingVideo = null;
  modal.classList.add("hidden");

  form.reset();
  previewArea.classList.add("hidden");
  scheduleArea.classList.add("hidden");
  scheduleInput.required = false;

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  renderVideos();
  alert("投稿プレビューに追加しました。実際の公開はまだ行われていません。");
});

function renderVideos() {
  videoList.innerHTML = "";
  videoCount.textContent = videos.length + "件";

  if (videos.length === 0) {
    videoList.innerHTML = '<p class="empty">まだ投稿はありません。</p>';
    return;
  }

  videos.forEach(video => {
    const item = document.createElement("article");
    item.className = "video-item";

    const heading = document.createElement("h3");
    heading.textContent = video.title;

    const description = document.createElement("p");
    description.textContent = video.description || "説明はありません。";

    const player = document.createElement("video");
    player.src = video.previewUrl;
    player.controls = true;
    player.preload = "metadata";

    const meta = document.createElement("div");
    meta.className = "video-meta";

    meta.textContent =
      "投稿方式：無料投稿 ／ " +
      (video.publishType === "instant"
        ? "即時公開（プレビュー）"
        : "予約公開（プレビュー）") +
      (video.publishDate
        ? " ／ 予定：" + video.publishDate.toLocaleString("ja-JP")
        : "");

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "この投稿を削除";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", () => {
      URL.revokeObjectURL(video.previewUrl);
      videos = videos.filter(item => item.id !== video.id);
      renderVideos();
    });

    item.append(heading, description, player, meta, deleteButton);
    videoList.appendChild(item);
  });
}
