const photos = [
  { file: "casa-1.jpg", name: "La casita de juego", alt: "Sala con una casita, abejas y frutillas colgadas del techo" },
  { file: "casa-2.jpg", name: "El rincón de trepa", alt: "Rueda suspendida bajo una escalera de trepa junto a un mural de colores" },
  { file: "casa-3.jpg", name: "La vitrina iluminada", alt: "Vitrina con figuras y juguetes iluminada en violeta junto a una escalera" }
];
const folder = "assets/primaria/";
const rooms = [...document.querySelectorAll(".room")];
const photo = document.querySelector("#photo");
const dialog = document.querySelector("dialog");
const detailImage = dialog.querySelector("img");
const detailTitle = dialog.querySelector("h2");
const detailStory = dialog.querySelector("p");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const animate = () => window.gsap && !motionPreference.matches;
let photoIndex = 0;
let roomIndex = 0;
let opener;

function changePhoto(step) {
  photoIndex = (photoIndex + step + photos.length) % photos.length;
  const next = photos[photoIndex];
  photo.src = folder + next.file;
  photo.alt = next.alt;
  document.querySelector(".photo-name").textContent = next.name;
  document.querySelector(".photo-count").textContent = "0" + (photoIndex + 1) + " / 03";
  if (animate()) gsap.fromTo(photo, { scale: 1.07 }, { scale: 1, duration: .45, overwrite: true });
}
document.querySelectorAll("[data-step]").forEach(button => button.addEventListener("click", () => changePhoto(Number(button.dataset.step))));

function openDetail() {
  if (!dialog.open) {
    opener = document.activeElement;
    dialog.showModal();
  }
  if (animate()) gsap.fromTo(dialog, { y: 12, scale: .96 }, { y: 0, scale: 1, duration: .32, ease: "back.out(1.5)", overwrite: true });
}

function openRoom(index) {
  roomIndex = index;
  const room = rooms[index];
  dialog.classList.remove("photo-view");
  dialog.style.setProperty("--card", getComputedStyle(room).getPropertyValue("--card"));
  detailTitle.textContent = room.querySelector("strong").textContent;
  detailStory.textContent = room.dataset.story;
  detailImage.src = room.querySelector("img").src;
  detailImage.alt = "";
  openDetail();
}

rooms.forEach((room,index) => room.querySelector("button").addEventListener("click", () => openRoom(index)));
document.querySelector("[data-random]").addEventListener("click", () => openRoom(Math.floor(Math.random() * rooms.length)));
document.querySelector(".another").addEventListener("click", () => openRoom((roomIndex + 1) % rooms.length));
document.querySelector(".zoom").addEventListener("click", () => {
  detailImage.src = photo.src;
  detailImage.alt = photo.alt;
  detailTitle.textContent = photos[photoIndex].name;
  dialog.classList.add("photo-view");
  openDetail();
});
document.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener("close", () => opener?.focus({ preventScroll: true }));

const belt = document.querySelector(".belt");
const group = document.createElement("div");
group.className = "belt-group";
for (const word of ["TEATRITO","VIDEOJUEGOS","INFLABLES","PELOTERO","TEATRITO","VIDEOJUEGOS","INFLABLES","PELOTERO"]) {
  const item = document.createElement("span");
  item.textContent = word;
  const star = document.createElement("b");
  star.textContent = "✳";
  item.append(star);
  group.append(item);
}
belt.append(group, group.cloneNode(true));

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const replay = document.querySelector(".replay");
    const wings = [...document.querySelectorAll(".wing")];
    const entrance = gsap.timeline();
    wings.forEach((wing, index) => {
      const openShape = getComputedStyle(wing).clipPath;
      // Keep matching vertices so each pleated panel gathers at its tieback.
      const closedShape = openShape.replace(/([\d.]+)% ([\d.]+)%/g, (_, x, y) => {
        const innerEdge = index === 0 ? Number(x) !== 0 : Number(x) !== 100;
        const closedX = innerEdge === (index === 0) ? 100 : 0;
        return closedX + "% " + y + "%";
      });
      entrance.fromTo(wing, {scaleX:1, clipPath:closedShape}, {
        scaleX:() => innerWidth <= 650 ? .065 : .09, clipPath:openShape,
        duration:1.55, ease:"power2.inOut"
      }, .22);
    });
    entrance.from(".hero-copy > :not(.replay)", {y:26, opacity:0, stagger:.07, duration:.48}, .65)
      .from(".stack", {rotation:-8, scale:.88, opacity:0, duration:.55, ease:"back.out(1.3)"}, .78)
      .from(".flower", {xPercent:-130, yPercent:68, rotation:-54, opacity:0, duration:.73, ease:"back.out(1.7)"}, 1.12)
      .from(".drop", {xPercent:60, yPercent:-145, rotation:34, opacity:0, duration:.85, ease:"bounce.out"}, 1.29)
      .from(".spark", {scale:0, duration:.45, ease:"back.out(2)"}, 1.54);
    replay.hidden = false;
    const repeat = () => entrance.restart();
    replay.addEventListener("click", repeat);
    gsap.to(belt, { xPercent: -50, duration: 32, repeat: -1, ease: "none" });
    gsap.to(".spark", { rotation: 80, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    rooms.forEach(room => gsap.from(room, { y: 20, scale: .97, duration: .55, ease: "power2.out", scrollTrigger: { trigger: room, start: "top 99%", once: true } }));
    return () => { replay.hidden = true; replay.removeEventListener("click", repeat); };
  });
  gsap.matchMedia().add("(hover: hover) and (prefers-reduced-motion: no-preference)", context => {
    const buttons = [...document.querySelectorAll(".open-room")];
    context.add("tilt", (button, active) => {
      gsap.to(button.querySelector("img"), { rotation: active ? -7 : 0, scale: active ? 1.07 : 1, duration: .35, ease: "back.out(1.5)", overwrite: true });
    });
    const enter = e => context.tilt(e.currentTarget, true);
    const leave = e => context.tilt(e.currentTarget, false);
    buttons.forEach(b => { b.addEventListener("pointerenter", enter); b.addEventListener("pointerleave", leave); });
    return () => buttons.forEach(b => { b.removeEventListener("pointerenter", enter); b.removeEventListener("pointerleave", leave); });
  });
}
