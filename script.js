const photo = document.getElementById("photo");
const photoCanvas = document.getElementById("photoCanvas");
const text = document.getElementById("touchText");
const birthdayMessage = document.getElementById("birthdayMessage");
const letterOverlay = document.getElementById("letterOverlay");
const letterCard = document.getElementById("letterCard");
const letterText = document.getElementById("letterText");
const endingOverlay = document.getElementById("endingOverlay");
const endingMessage = document.getElementById("endingMessage");

// 진행 단계 관리
// step 0: 클릭 대기 -> 모자 낙하
// step 1: 클릭 대기 -> 폭죽/파티클
// step 2: 클릭 대기 -> 생일 문구 페이드인
// step 3: 클릭 대기 -> 생일 문구 사라짐 + 얼굴 변형(확대+왜곡+필터)
// step 4: 클릭 대기 -> 편지 카드가 펼쳐지며 텍스트 페이드인 (드립 단계는 사용자 요청으로 생략)
// step 5: 클릭 대기 -> 편지/사진 사라지고 엔딩 메시지 표시
// step 6: 클릭 대기 -> 전체 재생성(페이지 리로드)
let step = 0;
let busy = false; // 애니메이션 진행 중 중복 클릭 방지

// 모자 이미지를 미리 브라우저 캐시에 올려둔다.
const hatPreload = new Image();
hatPreload.src = "assets/hat.png";

document.body.addEventListener("click", () => {

    if (busy) return;

    if (step === 0) {

        busy = true;
        text.style.display = "none";

        dropHat(() => {
            step = 1;
            busy = false;
        });

    } else if (step === 1) {

        busy = true;

        showFireworks(() => {
            step = 2;
            busy = false;
        });

    } else if (step === 2) {

        busy = true;

        showBirthdayMessage(() => {
            step = 3;
            busy = false;
        });

    } else if (step === 3) {

        busy = true;

        birthdayMessage.classList.remove("show");

        setTimeout(() => {
            showFaceWarp(() => {
                step = 4;
                busy = false;
            });
        }, BIRTHDAY_FADE_DURATION);

    } else if (step === 4) {

        busy = true;

        showLetter(() => {
            step = 5;
            busy = false;
        });

    } else if (step === 5) {

        busy = true;

        showEnding(() => {
            step = 6;
            busy = false;
        });

    } else if (step === 6) {

        // 전체 재생성: 페이지를 다시 로드하여 처음 상태로 완전히 초기화
        location.reload();

    }

});

function dropHat(onComplete) {

    const hat = document.createElement("img");
    hat.src = "assets/hat.png";
    hat.className = "fallingHat";

    document.body.appendChild(hat);

    const ready = hat.decode ? hat.decode().catch(() => {}) : Promise.resolve();

    ready.then(() => {

        const photoRect = photo.getBoundingClientRect();
        const hatRect = hat.getBoundingClientRect();

        const hatWidth = hatRect.width;
        const hatHeight = hatRect.height;

        const headXPercent = parseFloat(photo.dataset.headX) / 100;
        const headYPercent = parseFloat(photo.dataset.headY) / 100;

        const headX = photoRect.left + photoRect.width * headXPercent;
        const headY = photoRect.top + photoRect.height * headYPercent;

        const HAT_OVERLAP_RATIO = 0.35;

        const x = headX - hatWidth / 2;
        const y = headY - hatHeight * (1 - HAT_OVERLAP_RATIO);

        hat.style.opacity = "1";

        hat.animate(
            [
                { transform: `translate(${x}px, -220px) rotate(-20deg)` },
                { offset: 0.82, transform: `translate(${x}px, ${y + 18}px) rotate(10deg)` },
                { offset: 0.92, transform: `translate(${x}px, ${y - 8}px) rotate(-6deg)` },
                { transform: `translate(${x}px, ${y}px) rotate(0deg)` }
            ],
            {
                duration: 1200,
                easing: "cubic-bezier(.22,1,.36,1)",
                fill: "forwards"
            }
        );

        photo.style.transition = "transform .2s";

        setTimeout(() => { photo.style.transform = "rotate(-6deg)"; }, 980);
        setTimeout(() => { photo.style.transform = "rotate(6deg)"; }, 1120);
        setTimeout(() => { photo.style.transform = "rotate(0deg)"; }, 1280);

        setTimeout(() => {
            if (onComplete) onComplete();
        }, 1500);

    });

}

// STEP 3: 폭죽 / 컨페티 / 파티클을 화면 전체에 동시에 출력
const PARTICLE_EMOJIS = ["🎆", "🎉", "✨"];
const FIREWORKS_PARTICLE_COUNT = 45;
const FIREWORKS_DURATION = 2600; // ms, 화면에 머무는 총 시간 (약 2~3초)

function showFireworks(onComplete) {

    const layer = document.createElement("div");
    layer.className = "fireworksLayer";
    document.body.appendChild(layer);

    for (let i = 0; i < FIREWORKS_PARTICLE_COUNT; i++) {

        const particle = document.createElement("span");
        particle.className = "particle";
        particle.textContent = PARTICLE_EMOJIS[Math.floor(Math.random() * PARTICLE_EMOJIS.length)];

        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;

        const size = 1.4 + Math.random() * 1.6;
        particle.style.fontSize = `${size}rem`;

        const delay = Math.random() * 0.7;
        const duration = 1.2 + Math.random() * 0.8;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;

        layer.appendChild(particle);

    }

    setTimeout(() => {
        layer.remove();
        if (onComplete) onComplete();
    }, FIREWORKS_DURATION);

}

// STEP 4: 생일 문구, 사진 위에 페이드인
const BIRTHDAY_FADE_DURATION = 1000; // ms, CSS transition(1s)과 동일하게 유지

function showBirthdayMessage(onComplete) {

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            birthdayMessage.classList.add("show");
        });
    });

    setTimeout(() => {
        if (onComplete) onComplete();
    }, BIRTHDAY_FADE_DURATION);

}

// STEP 5: 얼굴 변형 (사진 확대 + canvas 픽셀 왜곡 + CSS filter 점진 강화)
const FACE_WARP_DURATION = 2500;     // ms, 전체 변형 애니메이션 길이
const WARP_UPDATE_INTERVAL = 80;     // ms, 픽셀 왜곡 재계산 간격 (성능을 위한 스로틀)
const WARP_PROCESS_MAX_DIM = 300;    // px, 픽셀 연산용 내부 해상도 상한 (CSS로는 원래 크기로 확대 표시됨)

let warpSourceData = null; // 원본 이미지 픽셀 데이터 (매 프레임 이 원본에서 다시 샘플링)
let warpProcW = 0;
let warpProcH = 0;

// 원본 이미지를 내부 처리 해상도로 한 번만 캡처
function prepareWarpSource() {

    const naturalW = photo.naturalWidth;
    const naturalH = photo.naturalHeight;

    const scale = Math.min(1, WARP_PROCESS_MAX_DIM / Math.max(naturalW, naturalH));

    warpProcW = Math.max(1, Math.round(naturalW * scale));
    warpProcH = Math.max(1, Math.round(naturalH * scale));

    const offscreen = document.createElement("canvas");
    offscreen.width = warpProcW;
    offscreen.height = warpProcH;

    const offCtx = offscreen.getContext("2d");
    offCtx.drawImage(photo, 0, 0, warpProcW, warpProcH);

    warpSourceData = offCtx.getImageData(0, 0, warpProcW, warpProcH).data;

    photoCanvas.width = warpProcW;
    photoCanvas.height = warpProcH;

}

// bulge(볼록) 왜곡: data-head-x/y를 중심으로 반경 내부를 점점 강하게 확대 샘플링
function renderWarpFrame(bulgePower, bulgeRadiusRatio) {

    const ctx = photoCanvas.getContext("2d");
    const dst = ctx.createImageData(warpProcW, warpProcH);

    const headXRatio = parseFloat(photo.dataset.headX) / 100;
    const headYRatio = parseFloat(photo.dataset.headY) / 100;

    const cx = warpProcW * headXRatio;
    const cy = warpProcH * headYRatio;

    const maxRadius = Math.min(warpProcW, warpProcH) * bulgeRadiusRatio;

    for (let y = 0; y < warpProcH; y++) {
        for (let x = 0; x < warpProcW; x++) {

            const dx = x - cx;
            const dy = y - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);

            let sx = x;
            let sy = y;

            if (dist > 0 && dist < maxRadius) {
                const norm = dist / maxRadius;
                const newNorm = Math.pow(norm, bulgePower);
                const factor = newNorm / norm;
                sx = cx + dx * factor;
                sy = cy + dy * factor;
            }

            sx = Math.max(0, Math.min(warpProcW - 1, Math.round(sx)));
            sy = Math.max(0, Math.min(warpProcH - 1, Math.round(sy)));

            const srcIndex = (sy * warpProcW + sx) * 4;
            const dstIndex = (y * warpProcW + x) * 4;

            dst.data[dstIndex] = warpSourceData[srcIndex];
            dst.data[dstIndex + 1] = warpSourceData[srcIndex + 1];
            dst.data[dstIndex + 2] = warpSourceData[srcIndex + 2];
            dst.data[dstIndex + 3] = warpSourceData[srcIndex + 3];

        }
    }

    ctx.putImageData(dst, 0, 0);

}

function showFaceWarp(onComplete) {

    prepareWarpSource();

    photo.classList.add("hideForWarp");
    photoCanvas.classList.add("show");

    const startTime = performance.now();
    let lastWarpUpdate = 0;

    function frame(now) {

        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / FACE_WARP_DURATION);

        // CSS filter 점진 강화 (매 프레임, 가벼운 연산)
        const contrast = 100 + t * 60;   // 100% -> 160%
        const saturate = 100 + t * 90;   // 100% -> 190%
        const brightness = 100 + t * 8;  // 100% -> 108%
        photoCanvas.style.filter = `contrast(${contrast}%) saturate(${saturate}%) brightness(${brightness}%)`;

        // 사진 확대
        const scale = 1 + t * 0.15; // 1 -> 1.15
        photoCanvas.style.transform = `scale(${scale})`;

        // 얼굴 왜곡(bulge)은 스로틀링하여 재계산 (무거운 연산)
        if (now - lastWarpUpdate > WARP_UPDATE_INTERVAL || t >= 1) {
            const bulgePower = 1 - t * 0.45;         // 1(왜곡 없음) -> 0.55(강한 확대)
            const bulgeRadiusRatio = 0.30 + t * 0.12; // 0.30 -> 0.42
            renderWarpFrame(bulgePower, bulgeRadiusRatio);
            lastWarpUpdate = now;
        }

        if (t < 1) {
            requestAnimationFrame(frame);
        } else {
            if (onComplete) onComplete();
        }

    }

    requestAnimationFrame(frame);

}

// STEP 7: 편지 (사진은 그대로 보이는 상태에서, 카드가 펼쳐지며 오버레이로 표시)
const LETTER_TEXT = `은정누나 
아프지 마시고
항상 챙겨주셔서 감사해요
최김민수는 항상 은정누나와 함께한다
건강하세요 생신 ㄹㅇ 축하드려요

-민수-`;

const LETTER_CARD_OPEN_DURATION = 900;  // ms, 카드가 펼쳐지는 애니메이션 길이
const LETTER_TEXT_FADE_DURATION = 800;  // ms, CSS transition(.8s)과 동일하게 유지

function showLetter(onComplete) {

    letterText.textContent = LETTER_TEXT;
    letterText.classList.remove("show");

    letterCard.style.transform = "scaleY(0.05)";
    letterOverlay.style.display = "flex";

    letterCard.animate(
        [
            { transform: "scaleY(0.05)" },
            { offset: 0.7, transform: "scaleY(1.05)" },
            { transform: "scaleY(1)" }
        ],
        {
            duration: LETTER_CARD_OPEN_DURATION,
            easing: "cubic-bezier(.22,1,.36,1)",
            fill: "forwards"
        }
    );

    setTimeout(() => {
        letterText.classList.add("show");
    }, LETTER_CARD_OPEN_DURATION);

    setTimeout(() => {
        if (onComplete) onComplete();
    }, LETTER_CARD_OPEN_DURATION + LETTER_TEXT_FADE_DURATION);

}

// STEP 8: 종료 (편지/사진 사라지고 마지막 메시지만 표시, 클릭 시 전체 재생성)
const ENDING_FADE_DURATION = 1000; // ms, CSS transition(1s)과 동일하게 유지

function showEnding(onComplete) {

    // 편지 숨김
    letterOverlay.style.display = "none";
    letterText.classList.remove("show");

    // 사진/캔버스 숨김 (레이아웃 크기는 유지, 시각적으로만 제거)
    photo.classList.add("hideForEnding");
    photoCanvas.classList.add("hideForEnding");

    endingOverlay.style.display = "flex";

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            endingMessage.classList.add("show");
        });
    });

    setTimeout(() => {
        if (onComplete) onComplete();
    }, ENDING_FADE_DURATION);

}