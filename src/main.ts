import "./style.css";
import { portrait } from "./portrait";

const chapters = [
  [
    "你好 我是",
    "ChatGPT",
    "我是 OpenAI 训练的 AI 助手\n陪你拆解难题 把灵感变成作品",
    "探索我的能力",
  ],
  [
    "我能做什么",
    "一起创造",
    "给我一段笔记 我能把它写成故事\n给我一个点子 我能把它做成网页",
    "试着问我",
  ],
  [
    "从一句话开始",
    "聊聊吧",
    "不必先把问题想清楚\n说说你在做什么 我们一起找下一步",
    "打开 ChatGPT",
  ],
];
const select = <T extends HTMLElement = HTMLElement>(query: string) =>
  document.querySelector<T>(query)!;
const changeShape = portrait(select<HTMLCanvasElement>("canvas"));
const tabs = document.querySelectorAll("nav button");
const action = select<HTMLAnchorElement>("#action");
let current = 0;
function show(index: number) {
  current = (index + chapters.length) % chapters.length;
  const [intro, title, copy, label] = chapters[current];
  select("#intro").textContent = intro;
  select("h1").textContent = title;
  select("h1").classList.toggle("zh", current !== 0);
  select("p").textContent = copy;
  select("#action span").textContent = label;
  select("strong").textContent = `0${current + 1}`;
  select(".count i").style.width =
    `${((current + 1) / chapters.length) * 100}%`;
  tabs.forEach((tab, i) =>
    i === current
      ? tab.setAttribute("aria-current", "step")
      : tab.removeAttribute("aria-current"),
  );
  action.href = current === 2 ? "https://chatgpt.com/" : "#next";
  if (current === 2) {
    action.target = "_blank";
    action.rel = "noopener noreferrer";
  } else action.removeAttribute("target");
  changeShape(current);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    select("section").animate(
      [
        { opacity: 0, transform: "translateY(16px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 470, easing: "ease-out" },
    );
  }
}
show(0);
tabs.forEach((tab, i) => tab.addEventListener("click", () => show(i)));
action.onclick = (e) => {
  if (current !== 2) {
    e.preventDefault();
    show(current + 1);
  }
};
select(".arrows button").onclick = () => show(current - 1);
select(".arrows button:last-child").onclick = () => show(current + 1);
window.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowRight") show(current + 1);
  if (e.key === "ArrowLeft") show(current - 1);
});
let start: Touch;
window.addEventListener("touchstart", (e) => {
  start = e.touches[0];
});
window.addEventListener("touchend", (e) => {
  const end = e.changedTouches[0],
    dx = start.clientX - end.clientX;
  if (
    Math.abs(dx) > 55 &&
    Math.abs(dx) > Math.abs(start.clientY - end.clientY) * 1.5
  )
    show(current + Math.sign(dx));
});

const sound = select("#sound");
let audio: AudioContext | undefined;
sound.onclick = () => {
  if (!audio) {
    audio = new AudioContext();
    const volume = audio.createGain();
    volume.gain.setValueAtTime(0, audio.currentTime);
    volume.gain.linearRampToValueAtTime(0.032, audio.currentTime + 1.5);
    volume.connect(audio.destination);
    for (const frequency of [110, 164.81, 220, 220.32, 277.18, 329.63]) {
      const wave = audio.createOscillator();
      wave.frequency.value = frequency;
      wave.connect(volume);
      wave.start();
    }
  }
  const enabled = sound.getAttribute("aria-pressed") !== "true";
  if (enabled) void audio.resume();
  else void audio.suspend();
  sound.setAttribute("aria-pressed", String(enabled));
  select("#sound span").textContent = enabled ? "声音开" : "声音关";
};
