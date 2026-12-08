export interface DialogueLine {
  speaker: "A" | "B";
  role: string;
  en: string;
  lo: string;
}

export interface DialogueScenario {
  id: string;
  title: string;
  lo: string;
  level: "A1" | "A2" | "B1";
  roleA: string;
  roleB: string;
  lines: DialogueLine[];
}

export const DIALOGUES: DialogueScenario[] = [
  {
    id: "intro",
    title: "Meeting Someone New",
    lo: "ແນະນຳຕົວເອງ ແລະ ທຳຄວາມຮູ້ຈັກ",
    level: "A1",
    roleA: "Alex",
    roleB: "Noy",
    lines: [
      { speaker: "A", role: "Alex", en: "Hi! I'm Alex. Nice to meet you.", lo: "ສະບາຍດີ! ຂ້ອຍຊື່ ອາເລັກ. ຍິນດີທີ່ໄດ້ຮູ້ຈັກ." },
      { speaker: "B", role: "Noy", en: "Hello Alex! My name is Noy. Nice to meet you too.", lo: "ສະບາຍດີ ອາເລັກ! ຂ້ອຍຊື່ ນ້ອຍ. ຍິນດີທີ່ໄດ້ຮູ້ຈັກເຊັ່ນກັນ." },
      { speaker: "A", role: "Alex", en: "Where are you from?", lo: "ເຈົ້າມາຈາກໃສ?" },
      { speaker: "B", role: "Noy", en: "I'm from Vientiane, Laos. What about you?", lo: "ຂ້ອຍມາຈາກວຽງຈັນ, ປະເທດລາວ. ແລ້ວເຈົ້າເດ?" },
      { speaker: "A", role: "Alex", en: "I'm from Australia. What do you do for a living?", lo: "ຂ້ອຍມາຈາກອົດສະຕຣາລີ. ເຈົ້າເຮັດວຽກຫຍັງ?" },
      { speaker: "B", role: "Noy", en: "I'm a software developer. I build web apps.", lo: "ຂ້ອຍເປັນນັກພັດທະນາຊອບແວ. ຂ້ອຍສ້າງເວັບແອັບ." },
    ],
  },
  {
    id: "cafe",
    title: "Ordering at a Cafe",
    lo: "ສັ່ງກາເຟ ແລະ ອາຫານ",
    level: "A1",
    roleA: "Staff",
    roleB: "Customer",
    lines: [
      { speaker: "A", role: "Staff", en: "Good morning! What can I get for you today?", lo: "ສະບາຍດີຕອນເຊົ້າ! ມື້ນີ້ຮັບຫຍັງດີ?" },
      { speaker: "B", role: "Customer", en: "Hi, I would like an iced latte, please.", lo: "ສະບາຍດີ, ຂໍລາເຕ້ເຢັນຈອກໜຶ່ງ." },
      { speaker: "A", role: "Staff", en: "Sure. Would you like it less sweet?", lo: "ໄດ້ເລີຍ. ເອົາຫວານໜ້ອຍບໍ?" },
      { speaker: "B", role: "Customer", en: "Yes, less sweet please. Do you have any croissants?", lo: "ເຈົ້າ, ຫວານໜ້ອຍ. ມີຄຣົວຊອງບໍ?" },
      { speaker: "A", role: "Staff", en: "Yes, we just baked them. For here or to go?", lo: "ມີ, ຫາກໍອົບໃໝ່ໆ. ກິນຢູ່ນີ້ ຫຼື ໃສ່ຖົງກັບບ້ານ?" },
      { speaker: "B", role: "Customer", en: "To go, please. How much is that in total?", lo: "ກັບບ້ານ. ທັງໝົດລາຄາເທົ່າໃດ?" },
      { speaker: "A", role: "Staff", en: "That will be five dollars. You can pay by card or QR.", lo: "ທັງໝົດ 5 ໂດລາ. ຈ່າຍດ້ວຍບັດ ຫຼື QR ກໍໄດ້." },
    ],
  },
  {
    id: "shop",
    title: "Shopping & Bargaining",
    lo: "ຊື້ເຄື່ອງ ແລະ ຕໍ່ລາຄາ",
    level: "A2",
    roleA: "Seller",
    roleB: "Buyer",
    lines: [
      { speaker: "A", role: "Seller", en: "Welcome! Are you looking for anything special?", lo: "ຍິນດີຕ້ອນຮັບ! ກຳລັງຊອກຫາຫຍັງຢູ່ບໍ?" },
      { speaker: "B", role: "Buyer", en: "Yes, how much is this blue jacket?", lo: "ເຈົ້າ, ເສື້ອແຈັກເກັດສີຟ້າໂຕນີ້ລາຄາເທົ່າໃດ?" },
      { speaker: "A", role: "Seller", en: "It's forty dollars. Would you like to try it on?", lo: "40 ໂດລາ. ຢາກລອງໃສ່ເບິ່ງບໍ?" },
      { speaker: "B", role: "Buyer", en: "Do you have it in a medium size?", lo: "ມີໄຊສ໌ M ບໍ?" },
      { speaker: "A", role: "Seller", en: "Here you go. The fitting room is right over there.", lo: "ນີ້ເດີ້. ຫ້ອງລອງເຄື່ອງຢູ່ທາງນັ້ນ." },
      { speaker: "B", role: "Buyer", en: "It fits well! Could you give me a small discount?", lo: "ໃສ່ພໍດີເລີຍ! ຫຼຸດລາຄາໃຫ້ໜ້ອຍໜຶ່ງໄດ້ບໍ?" },
      { speaker: "A", role: "Seller", en: "Okay, I can do thirty-five dollars for you.", lo: "ໂອເຄ, ໃຫ້ 35 ໂດລາສຳລັບເຈົ້າ." },
    ],
  },
  {
    id: "directions",
    title: "Asking for Directions",
    lo: "ຖາມທາງໃນເມືອງ",
    level: "A2",
    roleA: "Traveler",
    roleB: "Local",
    lines: [
      { speaker: "A", role: "Traveler", en: "Excuse me, could you tell me how to get to the night market?", lo: "ຂໍໂທດ, ບອກທາງໄປຕະຫຼາດກາງຄືນແດ່ໄດ້ບໍ?" },
      { speaker: "B", role: "Local", en: "Of course. Go straight down this road for two blocks.", lo: "ໄດ້ເລີຍ. ຍ່າງຊື່ໄປຕາມຖະໜົນນີ້ສອງຊອຍ." },
      { speaker: "A", role: "Traveler", en: "And then do I turn left or right?", lo: "ແລ້ວຫຼັງຈາກນັ້ນລ້ຽວຊ້າຍ ຫຼື ຂວາ?" },
      { speaker: "B", role: "Local", en: "Turn left at the traffic light. You'll see it next to the river.", lo: "ລ້ຽວຊ້າຍຢູ່ໄຟແດງ. ເຈົ້າຈະເຫັນມັນຢູ່ຂ້າງແມ່ນ້ຳ." },
      { speaker: "A", role: "Traveler", en: "How long does it take to walk there?", lo: "ຍ່າງໄປໃຊ້ເວລາດົນປານໃດ?" },
      { speaker: "B", role: "Local", en: "About ten minutes on foot. You can't miss it.", lo: "ປະມານ 10 ນາທີ. ບໍ່ຫຼົງແນ່ນອນ." },
    ],
  },
  {
    id: "hotel",
    title: "Hotel Check-in",
    lo: "ເຊັກອິນໂຮງແຮມ",
    level: "A2",
    roleA: "Receptionist",
    roleB: "Guest",
    lines: [
      { speaker: "A", role: "Receptionist", en: "Good evening. Welcome to Mekong Hotel. How may I help you?", lo: "ສະບາຍດີຕອນແລງ. ຍິນດີຕ້ອນຮັບສູ່ໂຮງແຮມແມ່ຂອງ. ມີຫຍັງໃຫ້ຊ່ວຍບໍ?" },
      { speaker: "B", role: "Guest", en: "Hi, I have a reservation under the name Sompong.", lo: "ສະບາຍດີ, ຂ້ອຍໄດ້ຈອງຫ້ອງໄວ້ໃນຊື່ ສົມປອງ." },
      { speaker: "A", role: "Receptionist", en: "May I see your passport, please?", lo: "ຂໍເບິ່ງໜັງສືຜ່ານແດນແດ່ໄດ້ບໍ?" },
      { speaker: "B", role: "Guest", en: "Sure, here it is. Is breakfast included?", lo: "ໄດ້, ນີ້ເດີ້. ລວມອາຫານເຊົ້ານຳບໍ?" },
      { speaker: "A", role: "Receptionist", en: "Yes, breakfast is served from 6:30 to 10:00 AM on the second floor.", lo: "ລວມແລ້ວ, ອາຫານເຊົ້າເສີບແຕ່ 6:30 ຫາ 10:00 ໂມງ ຢູ່ຊັ້ນ 2." },
      { speaker: "B", role: "Guest", en: "Great! What is the Wi-Fi password?", lo: "ດີຫຼາຍ! ລະຫັດ Wi-Fi ແມ່ນຫຍັງ?" },
      { speaker: "A", role: "Receptionist", en: "It's printed on your key card holder. Enjoy your stay!", lo: "ພິມໄວ້ຢູ່ຊອງຄີກາດແລ້ວ. ຂໍໃຫ້ພັກຜ່ອນຢ່າງມີຄວາມສຸກ!" },
    ],
  },
  {
    id: "doctor",
    title: "At the Clinic",
    lo: "ໄປຫາໝໍ / ບອກອາການເຈັບປ່ວຍ",
    level: "A2",
    roleA: "Doctor",
    roleB: "Patient",
    lines: [
      { speaker: "A", role: "Doctor", en: "Hello. What seems to be the problem today?", lo: "ສະບາຍດີ. ມື້ນີ້ມີອາການແນວໃດແດ່?" },
      { speaker: "B", role: "Patient", en: "I've had a headache and a sore throat since yesterday.", lo: "ຂ້ອຍເຈັບຫົວ ແລະ ເຈັບຄໍຕັ້ງແຕ່ມື້ວານນີ້." },
      { speaker: "A", role: "Doctor", en: "Do you have a fever or a cough?", lo: "ມີໄຂ້ ຫຼື ໄອບໍ?" },
      { speaker: "B", role: "Patient", en: "A mild fever, and I feel very tired.", lo: "ມີໄຂ້ໜ້ອຍໜຶ່ງ ແລະ ຮູ້ສຶກເມື່ອຍຫຼາຍ." },
      { speaker: "A", role: "Doctor", en: "It looks like a common cold. Drink plenty of water and get some rest.", lo: "ເບິ່ງຄືຈະເປັນໄຂ້ຫວັດທຳມະດາ. ດື່ມນ້ຳຫຼາຍໆ ແລະ ພັກຜ່ອນ." },
      { speaker: "B", role: "Patient", en: "Thank you, doctor. How often should I take this medicine?", lo: "ຂອບໃຈທ່ານໝໍ. ຢານີ້ຄວນກິນດຸປານໃດ?" },
      { speaker: "A", role: "Doctor", en: "Take one tablet after meals, three times a day.", lo: "ກິນເທື່ອລະ 1 ເມັດ ຫຼັງອາຫານ, ມື້ລະ 3 ເທື່ອ." },
    ],
  },
  {
    id: "phone",
    title: "Making an Appointment",
    lo: "ໂທລະສັບນັດໝາຍ",
    level: "B1",
    roleA: "Assistant",
    roleB: "Caller",
    lines: [
      { speaker: "A", role: "Assistant", en: "Good afternoon, Bright Tech Solutions. How can I help you?", lo: "ສະບາຍດີຕອນບ່າຍ, ບໍລິສັດ Bright Tech. ມີຫຍັງໃຫ້ຊ່ວຍບໍ?" },
      { speaker: "B", role: "Caller", en: "Hi, I'd like to schedule a meeting with Mr. David.", lo: "ສະບາຍດີ, ຂ້ອຍຢາກນັດປະຊຸມກັບທ່ານ ເດວິດ." },
      { speaker: "A", role: "Assistant", en: "Certainly. When would be convenient for you?", lo: "ໄດ້ເລີຍ. ເຈົ້າສະດວກມື້ໃດ?" },
      { speaker: "B", role: "Caller", en: "Is he available on Thursday morning around ten?", lo: "ວັນພະຫັດຕອນເຊົ້າປະມານ 10 ໂມງ ລາວວ່າງບໍ?" },
      { speaker: "A", role: "Assistant", en: "Let me check his calendar. Yes, 10 AM on Thursday is free.", lo: "ຂໍເຊັກຕາຕະລາງລາວກ່ອນ. ວ່າງ, ວັນພະຫັດ 10 ໂມງເຊົ້າໄດ້ເລີຍ." },
      { speaker: "B", role: "Caller", en: "Perfect. Please send me a confirmation email.", lo: "ດີເລີຍ. ຊ່ວຍສົ່ງອີເມວຢືນຢັນໃຫ້ຂ້ອຍແດ່ເດີ້." },
    ],
  },
  {
    id: "interview",
    title: "Job Interview",
    lo: "ສຳພາດວຽກ",
    level: "B1",
    roleA: "Interviewer",
    roleB: "Candidate",
    lines: [
      { speaker: "A", role: "Interviewer", en: "Thanks for coming in. Could you tell me a little about yourself?", lo: "ຂອບໃຈທີ່ມາ. ຊ່ວຍເລົ່າກ່ຽວກັບຕົວເອງສັ້ນໆແດ່ໄດ້ບໍ?" },
      { speaker: "B", role: "Candidate", en: "I have three years of experience building web applications with TypeScript.", lo: "ຂ້ອຍມີປະສົບການ 3 ປີ ໃນການສ້າງເວັບແອັບດ້ວຍ TypeScript." },
      { speaker: "A", role: "Interviewer", en: "What would you say is your biggest strength?", lo: "ເຈົ້າຄິດວ່າຈຸດແຂງທີ່ສຸດຂອງເຈົ້າແມ່ນຫຍັງ?" },
      { speaker: "B", role: "Candidate", en: "I learn quickly and I enjoy solving complex problems with a team.", lo: "ຂ້ອຍຮຽນຮູ້ໄວ ແລະ ມັກແກ້ໄຂບັນຫາທີ່ຊັບຊ້ອນຮ່ວມກັບທີມ." },
      { speaker: "A", role: "Interviewer", en: "Why do you want to work at our company?", lo: "ເປັນຫຍັງເຈົ້າຈຶ່ງຢາກເຮັດວຽກຢູ່ບໍລິສັດເຮົາ?" },
      { speaker: "B", role: "Candidate", en: "I admire your products and I want to grow as a full-stack engineer.", lo: "ຂ້ອຍຊື່ນຊົມຜະລິດຕະພັນຂອງບໍລິສັດ ແລະ ຢາກພັດທະນາຕົນເອງເປັນ Full-stack Engineer." },
    ],
  },
  {
    id: "standup",
    title: "Daily Tech Standup",
    lo: "ປະຊຸມທີມໄອທີປະຈຳວັນ",
    level: "B1",
    roleA: "Lead",
    roleB: "Developer",
    lines: [
      { speaker: "A", role: "Lead", en: "Morning everyone! What did you finish yesterday?", lo: "ສະບາຍດີຕອນເຊົ້າທຸກຄົນ! ມື້ວານນີ້ເຮັດຫຍັງແລ້ວແດ່?" },
      { speaker: "B", role: "Developer", en: "Yesterday I finished the login API and fixed the mobile keyboard bug.", lo: "ມື້ວານຂ້ອຍເຮັດ API ລັອກອິນແລ້ວ ແລະ ແກ້ບັກແປ້ນພິມມືຖື." },
      { speaker: "A", role: "Lead", en: "Awesome. What are you working on today?", lo: "ດີຫຼາຍ. ມື້ນີ້ຈະເຮັດຫຍັງຕໍ່?" },
      { speaker: "B", role: "Developer", en: "Today I'm adding offline sync with IndexedDB and writing tests.", lo: "ມື້ນີ້ຂ້ອຍຈະເພີ່ມລະບົບ Sync ອອບໄລນ໌ດ້ວຍ IndexedDB ແລະ ຂຽນເທສ." },
      { speaker: "A", role: "Lead", en: "Do you have any blockers?", lo: "ມີບັນຫາຕິດຂັດຫຍັງບໍ?" },
      { speaker: "B", role: "Developer", en: "No blockers right now. I'll push a pull request before 5 PM.", lo: "ຕອນນີ້ບໍ່ມີ. ຂ້ອຍຈະສົ່ງ Pull Request ກ່ອນ 5 ໂມງແລງ." },
    ],
  },
];
