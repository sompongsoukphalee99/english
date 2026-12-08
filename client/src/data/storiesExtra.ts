import type { StoryItem } from "./index";

export const EXTRA_STORIES: StoryItem[] = [
  {
    id: "p9",
    t: "A Work Email",
    lv: 4,
    s: [
      ["Subject: Weekly Project Update", "ຫົວຂໍ້: ອັບເດດໂປຣເຈັກປະຈຳອາທິດ"],
      ["Hi Sarah, I hope you are having a great week.", "ສະບາຍດີ ຊາຣາ, ຫວັງວ່າເຈົ້າຈະມີອາທິດທີ່ດີ."],
      ["I am writing to let you know that the new mobile menu is ready.", "ຂ້ອຍຂຽນມາແຈ້ງໃຫ້ຮູ້ວ່າເມນູມືຖືໃໝ່ພ້ອມແລ້ວ."],
      ["We tested it on both Android and iPhone yesterday.", "ພວກເຮົາໄດ້ທົດສອບທັງ Android ແລະ iPhone ແລ້ວມື້ວານນີ້."],
      ["Could you please review it before Thursday afternoon?", "ເຈົ້າຊ່ວຍກວດເບິ່ງກ່ອນຕອນບ່າຍວັນພະຫັດແດ່ໄດ້ບໍ?"],
      ["Best regards, Sompong", "ດ້ວຍຄວາມນັບຖື, ສົມປອງ"],
    ],
    q: [
      { q: "What is ready for review?", o: ["The new mobile menu", "A vacation plan", "A new office"], a: "The new mobile menu" },
      { q: "When did the team test it?", o: ["Yesterday", "Last month", "Next Friday"], a: "Yesterday" },
      { q: "When should Sarah review it?", o: ["Before Thursday afternoon", "On Sunday", "Next year"], a: "Before Thursday afternoon" },
    ],
  },
  {
    id: "p10",
    t: "A Trip to Luang Prabang",
    lv: 4,
    s: [
      ["Last month, my friends and I took the high-speed train to Luang Prabang.", "ເດືອນແລ້ວນີ້ ຂ້ອຍກັບໝູ່ໄດ້ຂຶ້ນລົດໄຟຄວາມໄວສູງໄປຫຼວງພະບາງ."],
      ["The journey took less than two hours from Vientiane.", "ການເດີນທາງໃຊ້ເວລາບໍ່ຮອດສອງຊົ່ວໂມງຈາກວຽງຈັນ."],
      ["In the morning, we visited Kuang Si Waterfall and took many photos.", "ຕອນເຊົ້າພວກເຮົາໄປທ່ຽວນ້ຳຕົກຕາດກວາງຊີ ແລະ ຖ່າຍຮູບຫຼາຍຮູບ."],
      ["In the evening, we walked along the Mekong River and tried local food at the night market.", "ຕອນແລງພວກເຮົາຍ່າງລຽບແຄມຂອງ ແລະ ຊິມອາຫານພື້ນເມືອງຢູ່ຕະຫຼາດມືດ."],
      ["It was the most relaxing weekend I have had this year.", "ມັນເປັນທ້າຍອາທິດທີ່ຜ່ອນຄາຍທີ່ສຸດຂອງຂ້ອຍໃນປີນີ້."],
    ],
    q: [
      { q: "How did they travel to Luang Prabang?", o: ["By high-speed train", "By boat", "By bicycle"], a: "By high-speed train" },
      { q: "How long did the trip take?", o: ["Less than two hours", "Five hours", "One full day"], a: "Less than two hours" },
      { q: "Where did they try local food?", o: ["At the night market", "At the airport", "At school"], a: "At the night market" },
    ],
  },
  {
    id: "p11",
    t: "Healthy Daily Habits",
    lv: 4,
    s: [
      ["Staying healthy does not require expensive equipment.", "ການຮັກສາສຸຂະພາບບໍ່ຈຳເປັນຕ້ອງໃຊ້ອຸປະກອນແພງ."],
      ["First, you should drink plenty of water instead of sugary drinks.", "ຢ່າງທຳອິດ ເຈົ້າຄວນດື່ມນ້ຳຫຼາຍໆ ແທນເຄື່ອງດື່ມທີ່ມີນ້ຳຕານ."],
      ["Second, try to walk for at least thirty minutes every day.", "ຢ່າງທີສອງ ພະຍາຍາມຍ່າງຢ່າງໜ້ອຍ 30 ນາທີທຸກມື້."],
      ["Finally, getting seven to eight hours of sleep helps your brain remember what you learn.", "ສຸດທ້າຍ ການນອນ 7 ຫາ 8 ຊົ່ວໂມງຊ່ວຍໃຫ້ສະໝອງຈື່ສິ່ງທີ່ຮຽນໄດ້ດີ."],
      ["Small habits every day lead to big results over time.", "ນິໄສນ້ອຍໆທຸກມື້ຈະນຳໄປສູ່ຜົນລັບທີ່ຍິ່ງໃຫຍ່ໃນໄລຍະຍາວ."],
    ],
    q: [
      { q: "How many minutes should you try to walk daily?", o: ["At least 30 minutes", "5 minutes", "3 hours"], a: "At least 30 minutes" },
      { q: "What helps your brain remember what you learn?", o: ["7 to 8 hours of sleep", "Sugary drinks", "Expensive equipment"], a: "7 to 8 hours of sleep" },
    ],
  },
  {
    id: "p12",
    t: "Learning to Code",
    lv: 5,
    s: [
      ["Two years ago, Noy decided to learn programming in her free time.", "ສອງປີກ່ອນ ນ້ອຍຕັດສິນໃຈຮຽນຂຽນໂປຣແກຣມໃນເວລາວ່າງ."],
      ["At first, reading English documentation was difficult because there were many technical terms.", "ຕອນທຳອິດ ການອ່ານເອກະສານພາສາອັງກິດແມ່ນຍາກ ເພາະມີຄຳສັບເຕັກນິກຫຼາຍ."],
      ["She started writing down five new words every day and building small projects.", "ລາວເລີ່ມຈົດຄຳສັບໃໝ່ມື້ລະ 5 ຄຳ ແລະ ສ້າງໂປຣເຈັກນ້ອຍໆ."],
      ["Whenever she found a bug, she searched online and figured out how to fix it.", "ທຸກຄັ້ງທີ່ພົບບັກ ລາວຄົ້ນຫາອອນໄລນ໌ ແລະ ແກ້ໄຂດ້ວຍຕົນເອງ."],
      ["Today, she works as a full-stack developer and helps other beginners.", "ປັດຈຸບັນ ລາວເຮັດວຽກເປັນ Full-stack Developer ແລະ ຊ່ວຍຜູ້ເລີ່ມຕົ້ນຄົນອື່ນໆ."],
    ],
    q: [
      { q: "Why was documentation difficult at first?", o: ["Many technical English terms", "No internet", "Her laptop broke"], a: "Many technical English terms" },
      { q: "How many new words did she write down daily?", o: ["Five words", "Fifty words", "One word"], a: "Five words" },
      { q: "What is her job today?", o: ["Full-stack developer", "Doctor", "Chef"], a: "Full-stack developer" },
    ],
  },
  {
    id: "p13",
    t: "Coffee Shop Announcement",
    lv: 5,
    s: [
      ["Notice to All Customers:", "ແຈ້ງການເຖິງລູກຄ້າທຸກທ່ານ:"],
      ["Starting next Monday, our cafe will open earlier at 6:30 AM.", "ເລີ່ມແຕ່ວັນຈັນໜ້າ ຮ້ານກາເຟຂອງເຮົາຈະເປີດໄວຂຶ້ນຕອນ 6:30 ໂມງເຊົ້າ."],
      ["We are also adding free high-speed Wi-Fi and extra power outlets for students and remote workers.", "ພວກເຮົາຍັງເພີ່ມ Wi-Fi ຄວາມໄວສູງຟຣີ ແລະ ປັກໄຟເພີ່ມສຳລັບນັກຮຽນ ແລະ ຄົນເຮັດວຽກອອນໄລນ໌."],
      ["Customers who bring their own reusable cup will receive a 10% discount on any drink.", "ລູກຄ້າທີ່ເອົາຈອກສ່ວນຕົວມາເອງຈະໄດ້ຮັບສ່ວນຫຼຸດ 10% ສຳລັບທຸກເຄື່ອງດື່ມ."],
      ["Thank you for supporting our local business!", "ຂອບໃຈທີ່ສະໜັບສະໜູນທຸລະກິດທ້ອງຖິ່ນຂອງພວກເຮົາ!"],
    ],
    q: [
      { q: "What time will the cafe open starting Monday?", o: ["6:30 AM", "8:00 AM", "9:00 AM"], a: "6:30 AM" },
      { q: "How can customers get a 10% discount?", o: ["Bring their own reusable cup", "Order five coffees", "Come on Sunday"], a: "Bring their own reusable cup" },
    ],
  },
  {
    id: "p14",
    t: "Preparing for a Job Interview",
    lv: 5,
    s: [
      ["A good job interview starts with preparation.", "ການສຳພາດວຽກທີ່ດີເລີ່ມຕົ້ນຈາກການກຽມຕົວ."],
      ["Before the interview, research the company and understand its main products.", "ກ່ອນສຳພາດ ຄວນສຶກສາຂໍ້ມູນບໍລິສັດ ແລະ ເຂົ້າໃຈຜະລິດຕະພັນຫຼັກຂອງເຂົາ."],
      ["Practice answering common questions aloud in English so you sound confident.", "ຝຶກຕອບຄຳຖາມທົ່ວໄປອອກສຽງດັງໆເປັນພາສາອັງກິດ ເພື່ອໃຫ້ເບິ່ງໝັ້ນໃຈ."],
      ["Always arrive ten minutes early and prepare two thoughtful questions to ask the interviewer.", "ມາຮອດກ່ອນເວລາ 10 ນາທີສະເໝີ ແລະ ກຽມຄຳຖາມດີໆ 2 ຂໍ້ໄວ້ຖາມຜູ້ສຳພາດ."],
      ["Even if you do not get the job, every interview makes you stronger for the next one.", "ເຖິງແມ່ນຈະບໍ່ໄດ້ວຽກ ແຕ່ທຸກການສຳພາດຈະເຮັດໃຫ້ເຈົ້າເກັ່ງຂຶ້ນສຳລັບຄັ້ງຕໍ່ໄປ."],
    ],
    q: [
      { q: "How early should you arrive?", o: ["Ten minutes early", "One hour late", "Right on the dot"], a: "Ten minutes early" },
      { q: "Why should you practice answering aloud?", o: ["To sound confident", "To memorize the dictionary", "To finish faster"], a: "To sound confident" },
    ],
  },
  {
    id: "p15",
    t: "Remote Work Policy (B2)",
    lv: 6,
    s: [
      ["As our engineering team grows across different cities, clear communication has become more important than ever.", "ເມື່ອທີມວິສະວະກອນຂອງພວກເຮົາເຕີບໃຫຍ່ຂ້າມຫຼາຍເມືອງ ການສື່ສານທີ່ຊັດເຈນຈຶ່ງສຳຄັນກວ່າທຸກຄັ້ງ."],
      ["Employees are allowed to work remotely three days a week, provided that core hours from 10 AM to 3 PM are respected.", "ພະນັກງານໄດ້ຮັບອະນຸຍາດໃຫ້ເຮັດວຽກທາງໄກ 3 ມື້ຕໍ່ອາທິດ ໂດຍຕ້ອງຢູ່ອອນໄລນ໌ໃນຊ່ວງເວລາຫຼັກ 10:00–15:00."],
      ["All major decisions should be documented in writing so that everyone stays on the same page.", "ການຕັດສິນໃຈສຳຄັນທັງໝົດຄວນຖືກບັນທຶກເປັນລາຍລັກອັກສອນ ເພື່ອໃຫ້ທຸກຄົນເຂົ້າໃຈກົງກັນ."],
      ["If an urgent issue arises, team members are encouraged to jump on a quick call rather than sending dozens of messages.", "ຖ້າມີບັນຫາດ່ວນ ແນະນຳໃຫ້ໂທລົມສັ້ນໆແທນການສົ່ງຂໍ້ຄວາມຫຼາຍສິບຂໍ້ຄວາມ."],
    ],
    q: [
      { q: "How many days per week can employees work remotely?", o: ["Three days", "One day", "Every day"], a: "Three days" },
      { q: "What does 'stays on the same page' mean?", o: ["Everyone understands the same thing", "Everyone reads the same book", "Everyone works in one room"], a: "Everyone understands the same thing" },
    ],
  },
  {
    id: "p16",
    t: "Product Launch Retrospective (B2)",
    lv: 6,
    s: [
      ["Last Friday, our product was finally launched after four months of development.", "ວັນສຸກແລ້ວນີ້ ຜະລິດຕະພັນຂອງພວກເຮົາໄດ້ຖືກເປີດໂຕແລ້ວຫຼັງຈາກພັດທະນາມາ 4 ເດືອນ."],
      ["Although we ran into a few database issues under heavy traffic, the team stayed calm and resolved them within an hour.", "ເຖິງແມ່ນພວກເຮົາຈະພົບບັນຫາຖານຂໍ້ມູນຕອນມີຄົນໃຊ້ຫຼາຍ ແຕ່ທີມກໍໃຈເຢັນ ແລະ ແກ້ໄຂໄດ້ພາຍໃນໜຶ່ງຊົ່ວໂມງ."],
      ["If we had run load tests earlier, we would have caught the bottleneck before launch day.", "ຖ້າພວກເຮົາໄດ້ທົດສອບໂຫຼດໄວກວ່ານີ້ ພວກເຮົາຄົງພົບຈຸດຄໍຂວດກ່ອນມື້ເປີດໂຕແລ້ວ."],
      ["In the long run, this experience taught us to automate testing and monitor performance closely.", "ໃນໄລຍະຍາວ ປະສົບການນີ້ສອນໃຫ້ພວກເຮົາເຮັດລະບົບທົດສອບອັດຕະໂນມັດ ແລະ ຕິດຕາມປະສິດທິພາບຢ່າງໃກ້ຊິດ."],
    ],
    q: [
      { q: "How long did it take to fix the database issue?", o: ["Within an hour", "Four months", "Two days"], a: "Within an hour" },
      { q: "What would have helped catch the bottleneck earlier?", o: ["Running load tests earlier", "Hiring more designers", "Changing the logo"], a: "Running load tests earlier" },
    ],
  },
];
