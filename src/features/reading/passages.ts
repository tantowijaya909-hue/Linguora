import type { LanguageCode } from "@/types/domain";

export interface Question {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Passage {
  id: string;
  language: LanguageCode;
  title: string;
  text: string;
  questions: Question[];
}

export const passages: Passage[] = [
  {
    id: "en-morning-market",
    language: "en",
    title: "The Morning Market",
    text: "Every Saturday, Nina walks to the market near her house. She likes to arrive early because the vegetables are fresh and the streets are still quiet. Her favorite seller, Mr. Tan, always saves the best tomatoes for her. Nina brings her own basket, so she never needs a plastic bag.",
    questions: [
      { prompt: "Why does Nina arrive early?", options: ["The market closes at noon", "The food is fresh and it is quiet", "Mr. Tan leaves early"], answer: 1, explanation: "The text says the vegetables are fresh and the streets are still quiet." },
      { prompt: "What does Mr. Tan save for her?", options: ["Tomatoes", "A basket", "Plastic bags"], answer: 0, explanation: "He always saves the best tomatoes for her." },
      { prompt: "What can we infer about Nina?", options: ["She dislikes walking", "She is new in town", "She tries to avoid plastic waste"], answer: 2, explanation: "She brings her own basket so she never needs a plastic bag." },
    ],
  },
  {
    id: "en-small-habit",
    language: "en",
    title: "A Small Habit",
    text: "Arif wanted to improve his English, but long study sessions made him tired. He decided to read just one page every night before sleeping. At first, he checked many words in the dictionary. After two months, he could guess most of them from the context, and one page often became five.",
    questions: [
      { prompt: "What was Arif's problem?", options: ["Long sessions tired him", "He had no dictionary", "He could not sleep"], answer: 0, explanation: "Long study sessions made him tired." },
      { prompt: "What changed after two months?", options: ["He stopped reading", "He guessed most words from context", "He studied in the morning"], answer: 1, explanation: "He could guess most words from the context." },
      { prompt: "What is the main idea?", options: ["Dictionaries are useless", "Reading should happen only at night", "A small, regular habit can grow"], answer: 2, explanation: "One page a night often became five." },
    ],
  },
  {
    id: "id-kebun-sekolah",
    language: "id",
    title: "Kebun Sekolah",
    text: "Di belakang sekolah Rani ada lahan kecil yang dulu dipenuhi rumput liar. Bersama teman sekelasnya, Rani membersihkan lahan itu dan menanam kangkung serta cabai. Setiap kelompok mendapat jadwal menyiram. Hasil panen pertama mereka bagikan kepada petugas kebersihan sekolah.",
    questions: [
      { prompt: "Bagaimana keadaan lahan itu sebelumnya?", options: ["Penuh rumput liar", "Penuh tanaman cabai", "Dipakai sebagai lapangan"], answer: 0, explanation: "Lahan itu dulu dipenuhi rumput liar." },
      { prompt: "Mengapa tiap kelompok mendapat jadwal?", options: ["Agar bisa berbelanja", "Agar penyiraman dilakukan bergiliran", "Agar rumput tumbuh lagi"], answer: 1, explanation: "Jadwal itu adalah jadwal menyiram." },
      { prompt: "Sikap apa yang tampak dari pembagian hasil panen?", options: ["Hemat", "Berani", "Peduli dan menghargai"], answer: 2, explanation: "Panen pertama dibagikan kepada petugas kebersihan." },
    ],
  },
  {
    id: "id-membaca-label",
    language: "id",
    title: "Membaca Label Makanan",
    text: "Sebelum membeli makanan kemasan, Dodi selalu membaca labelnya. Ia memeriksa tanggal kedaluwarsa, komposisi, dan takaran saji. Menurutnya, gambar pada bungkus sering terlihat lebih menarik daripada isinya. Karena itu, ia lebih percaya pada keterangan di label daripada pada gambar.",
    questions: [
      { prompt: "Apa yang tidak disebutkan diperiksa Dodi?", options: ["Takaran saji", "Harga", "Tanggal kedaluwarsa"], answer: 1, explanation: "Yang disebut adalah tanggal kedaluwarsa, komposisi, dan takaran saji." },
      { prompt: "Mengapa Dodi tidak mengandalkan gambar?", options: ["Gambar sering lebih menarik daripada isinya", "Gambar selalu buram", "Bungkusnya tidak bergambar"], answer: 0, explanation: "Menurut Dodi, gambar sering terlihat lebih menarik daripada isinya." },
      { prompt: "Gagasan utama teks tersebut adalah ...", options: ["Makanan kemasan berbahaya", "Gambar bungkus harus dihapus", "Label membantu memilih makanan dengan cermat"], answer: 2, explanation: "Seluruh teks menceritakan kebiasaan Dodi membaca label sebelum membeli." },
    ],
  },
];
