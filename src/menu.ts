import {
  drink,
  items,
  stats,
  tiers,
  upgrade,
  weapons,
  type Item,
  type State,
} from "./game";
import { icon, type Icon } from "./icons";
const info: Record<Item, string> = {
  Ramuan: "Pulihkan 30 HP · Otomatis saat HP ≤35%",
  Pedang: "+1 DMG tebas · Maks. +10",
  Zirah: "+2 DEF · Maks. +20",
  Sepatu: "+5 laju · Maks. +40",
  Cincin: "+2 DMG Nova",
  Kristal: "+1 poin skill per kristal",
};
const skillList = [
  ["blade", "Tebas", "Pedang", "+1 DMG"],
  ["nova", "Nova", "Nova", "+3 DMG"],
  ["vitality", "Vitalitas", "Vitalitas", "+25 HP"],
] as const;

export function menu(s: State, reset: () => void, persist: () => void) {
  const sheet = document.querySelector<HTMLDialogElement>("#sheet")!;
  const panel = document.getElementById("panel")!;
  const tabs = Array.from(
    sheet.querySelectorAll<HTMLButtonElement>("[data-tab]"),
  );
  let tab = 0;
  let selected: Item = "Ramuan";
  function render() {
    const a = stats(s);
    tabs.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(tab === i));
      if (i === 2) b.textContent = a.points ? "Skill +" + a.points : "Skill";
    });
    const weapon = weapons[s.weapon] as Icon;
    const heading =
      '<div class="gear">' +
      icon(weapon) +
      "<div><strong>" +
      weapon +
      " " +
      tiers[a.tier - 1] +
      "</strong><small>Tingkat " +
      a.tier +
      " / 20</small></div><b>Lv " +
      (1 + Math.floor(s.xp / 100)) +
      "</b></div>";
    const loadout =
      '<div class="trio">' +
      weapons
        .map((w, i) => {
          const preview = stats({ ...s, weapon: i });
          return (
            '<button data-weapon="' +
            i +
            '" aria-pressed="' +
            (s.weapon === i) +
            '">' +
            icon(w as Icon) +
            w +
            "<small>" +
            [
              preview.attack + " DMG",
              preview.range + " jarak",
              preview.magic + " Nova",
            ][i] +
            "</small></button>"
          );
        })
        .join("") +
      "</div>";
    if (tab === 0) {
      panel.innerHTML =
        heading +
        loadout +
        '<h3>Item <span>Auto-loot aktif</span></h3><div class="trio loot">' +
        items
          .map(
            (name) =>
              '<button data-item="' +
              name +
              '" aria-pressed="' +
              (selected === name) +
              '">' +
              icon(name) +
              "<b>×" +
              s.bag[name] +
              "</b>" +
              name +
              "</button>",
          )
          .join("") +
        '</div><div class="tip">' +
        info[selected] +
        (selected === "Ramuan"
          ? '<button id="use" ' +
            (!s.bag.Ramuan || s.hp === a.max || !s.hp ? "disabled" : "") +
            ">Pakai</button>"
          : "") +
        "</div>";
    } else if (tab === 1) {
      const bar = (name: string, n: number, max: number) =>
        '<div class="meter">' +
        name +
        "<b>" +
        n +
        " / " +
        max +
        '</b><progress max="' +
        max +
        '" value="' +
        n +
        '"></progress></div>';
      panel.innerHTML =
        heading +
        bar("HP", s.hp, a.max) +
        bar("XP", s.xp % 100, 100) +
        '<div class="trio values">' +
        [
          ["DMG", a.attack],
          ["DEF", a.armor],
          ["Nova", a.magic],
          ["Jarak", a.range],
          ["Laju", a.speed],
          ["Segel", s.seals + "/5"],
        ]
          .map(([k, v]) => "<div>" + k + "<strong>" + v + "</strong></div>")
          .join("") +
        '</div><details><summary>20 tingkat senjata</summary><p>T16–20 perlu lantai yang sesuai dan satu segel tambahan per tingkat. Saat arena sunyi, gunakan Nova di bintang kecil.</p><div class="ranks">' +
        tiers
          .map(
            (t, i) =>
              "<div>" +
              (i + 1) +
              " · " +
              (i < 15 || i < a.tier ? t : "???") +
              "</div>",
          )
          .join("") +
        '</div></details><button id="reset">Mulai ulang</button>';
    } else {
      panel.innerHTML =
        "<h3>Poin tersedia <span>" +
        a.points +
        " ◆</span></h3>" +
        skillList
          .map(
            ([key, title, img, boost], i) =>
              '<button class="upgrade" data-up="' +
              key +
              '" ' +
              (!a.points || !s.hp ? "disabled" : "") +
              ">" +
              icon(img) +
              "<div>" +
              title +
              " · Lv " +
              s.ranks[key] +
              "<small>" +
              boost +
              "</small></div><strong>" +
              [a.attack, a.magic, a.max][i] +
              "</strong><b>＋</b></button>",
          )
          .join("") +
        "<p>+1 poin tiap naik level atau mendapat kristal.</p>";
    }
  }
  panel.onclick = (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (!b) return;
    const { item, up, weapon } = b.dataset;
    if (item) selected = item as Item;
    else if (up) upgrade(s, up as keyof State["ranks"]);
    else if (weapon !== undefined) s.weapon = Number(weapon);
    else if (b.id === "use") drink(s);
    else if (b.id === "reset") {
      if (!confirm("Mulai dari lantai 1? Progres permainan ini akan dihapus."))
        return;
      reset();
      sheet.close();
    }
    persist();
    render();
  };
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        tab = i;
        render();
        sheet.scrollTop = 0;
      }),
  );
  document.getElementById("close")!.onclick = () => sheet.close();
  return (index: number) => {
    tab = index;
    render();
    sheet.showModal();
    sheet.scrollTop = 0;
  };
}
