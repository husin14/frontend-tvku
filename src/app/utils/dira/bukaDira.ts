/** Nama event untuk membuka jendela Tanya Dira dari tombol mana pun di halaman. */
export const eventBukaDira = "tvku:buka-dira";

export const bukaDira = () => window.dispatchEvent(new Event(eventBukaDira));
