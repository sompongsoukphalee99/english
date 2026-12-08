import type { GrammarTopic } from "./index";

export const EXTRA_GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: "pres_cont",
    t: "ກຳລັງເຮັດ (is/am/are + V-ing)",
    rule: "ໃຊ້ <b>am / is / are + ກິລິຍາຕື່ມ -ing</b> ເພື່ອບອກສິ່ງທີ່ <b>ກຳລັງເກີດຂຶ້ນຕອນນີ້</b> ຫຼື ແຜນການໃກ້ໆນີ້. <i>I am working, She is eating, They are studying.</i>",
    ex: [
      { en: "I am learning English right now.", lo: "ຂ້ອຍກຳລັງຮຽນພາສາອັງກິດຢູ່ຕອນນີ້" },
      { en: "She is drinking coffee.", lo: "ລາວກຳລັງດື່ມກາເຟ" },
      { en: "They are building a website.", lo: "ພວກເຂົາກຳລັງສ້າງເວັບໄຊ" },
      { en: "Are you working today?", lo: "ມື້ນີ້ເຈົ້າກຳລັງເຮັດວຽກຢູ່ບໍ?" },
    ],
    drill: [
      { q: "She ___ reading a book now.", o: ["is", "are", "am"], a: "is", why: "She ໃຊ້ກັບ is + V-ing" },
      { q: "We are ___ dinner together.", o: ["cooking", "cook", "cooks"], a: "cooking", why: "ຫຼັງ are ຕ້ອງຕື່ມ -ing" },
      { q: "I ___ writing code right now.", o: ["am", "is", "are"], a: "am", why: "I ໃຊ້ກັບ am ສະເໝີ" },
      { q: "They ___ not sleeping yet.", o: ["are", "is", "am"], a: "are", why: "They ໃຊ້ກັບ are" },
    ],
  },
  {
    id: "future",
    t: "ອະນາຄົດ (will / going to)",
    rule: "<b>will + V1</b> ໃຊ້ເມື່ອຕັດສິນໃຈທັນທີ ຫຼື ສັນຍາ (I'll help you). <b>am/is/are going to + V1</b> ໃຊ້ກັບ <b>ແຜນການທີ່ວາງໄວ້ແລ້ວ</b> (I'm going to visit Luang Prabang).",
    ex: [
      { en: "I will send you the file soon.", lo: "ຂ້ອຍຈະສົ່ງໄຟລ໌ໃຫ້ເຈົ້າໃນໄວໆນີ້" },
      { en: "She is going to study in Japan.", lo: "ລາວວາງແຜນຈະໄປຮຽນຢູ່ຍີ່ປຸ່ນ" },
      { en: "It looks cloudy. It is going to rain.", lo: "ຟ້າມືດແລ້ວ ຝົນກຳລັງຈະຕົກ" },
      { en: "Will you join the meeting tomorrow?", lo: "ມື້ອື່ນເຈົ້າຈະເຂົ້າປະຊຸມບໍ?" },
    ],
    drill: [
      { q: "Don't worry, I ___ help you.", o: ["will", "am", "was"], a: "will", why: "ການສະເໜີຊ່ວຍເຫຼືອທັນທີໃຊ້ will" },
      { q: "We are ___ to travel next week.", o: ["going", "go", "went"], a: "going", why: "ແຜນການໃຊ້ are going to + V1" },
      { q: "She will ___ you tomorrow.", o: ["call", "calls", "calling"], a: "call", why: "ຫຼັງ will ໃຊ້ກິລິຍາຊ່ອງ 1 ສະເໝີ" },
      { q: "Look at the clouds! It ___ going to rain.", o: ["is", "are", "will"], a: "is", why: "It ໃຊ້ is going to" },
    ],
  },
  {
    id: "modals",
    t: "ກິລິຍາຊ່ວຍ (can / should / must)",
    rule: "<b>can</b> = ສາມາດ · <b>could</b> = ຂໍຮ້ອງແບບສຸພາບ · <b>should</b> = ຄວນຈະ (ແນະນຳ) · <b>must</b> = ຕ້ອງ (ຈຳເປັນ). ທຸກໂຕຕາມດ້ວຍ <b>ກິລິຍາຊ່ອງ 1 (ບໍ່ຕື່ມ s/ed)</b>.",
    ex: [
      { en: "Can you speak English?", lo: "ເຈົ້າເວົ້າພາສາອັງກິດໄດ້ບໍ?" },
      { en: "Could you speak more slowly, please?", lo: "ກະລຸນາເວົ້າຊ້າລົງແດ່ໄດ້ບໍ?" },
      { en: "You should drink more water.", lo: "ເຈົ້າຄວນດື່ມນ້ຳໃຫ້ຫຼາຍຂຶ້ນ" },
      { en: "We must finish this before Friday.", lo: "ພວກເຮົາຕ້ອງເຮັດອັນນີ້ໃຫ້ແລ້ວກ່ອນວັນສຸກ" },
    ],
    drill: [
      { q: "You look tired. You ___ get some rest.", o: ["should", "mustn't", "did"], a: "should", why: "should ໃຊ້ສຳລັບໃຫ້ຄຳແນະນຳ" },
      { q: "___ you help me carry this box?", o: ["Could", "Must", "Are"], a: "Could", why: "Could ໃຊ້ຂໍຄວາມຊ່ວຍເຫຼືອແບບສຸພາບ" },
      { q: "She can ___ very fast.", o: ["type", "types", "typed"], a: "type", why: "ຫຼັງ can ໃຊ້ກິລິຍາຊ່ອງ 1" },
      { q: "You ___ wear a helmet on a motorbike.", o: ["must", "can't", "would"], a: "must", why: "must ໃຊ້ກັບກົດລະບຽບ/ສິ່ງທີ່ຈຳເປັນ" },
    ],
  },
  {
    id: "pres_perf",
    t: "ປະສົບການ (have / has + V3)",
    rule: "<b>have / has + ກິລິຍາຊ່ອງ 3 (V3)</b> ໃຊ້ເວົ້າເຖິງ <b>ປະສົບການ (ເຄີຍ...)</b> ຫຼື ສິ່ງທີ່ເຮັດແລ້ວ ແລະ ຍັງສົ່ງຜົນເຖິງປັດຈຸບັນ. <i>I/You/We/They ໃຊ້ have · He/She/It ໃຊ້ has.</i>",
    ex: [
      { en: "I have been to Luang Prabang twice.", lo: "ຂ້ອຍເຄີຍໄປຫຼວງພະບາງສອງເທື່ອແລ້ວ" },
      { en: "She has already finished her work.", lo: "ລາວເຮັດວຽກຂອງລາວແລ້ວຮຽບຮ້ອຍ" },
      { en: "Have you ever eaten Lao papaya salad?", lo: "ເຈົ້າເຄີຍກິນຕຳໝາກຫຸ່ງລາວບໍ?" },
      { en: "We have lived here for five years.", lo: "ພວກເຮົາອາໄສຢູ່ນີ້ມາ 5 ປີແລ້ວ" },
    ],
    drill: [
      { q: "I ___ never seen snow before.", o: ["have", "has", "did"], a: "have", why: "I ໃຊ້ have + V3 (seen)" },
      { q: "She has ___ to Vientiane.", o: ["been", "was", "be"], a: "been", why: "has ຕ້ອງຕາມດ້ວຍ V3 (been)" },
      { q: "___ you finished your lunch yet?", o: ["Have", "Has", "Did"], a: "Have", why: "you ໃຊ້ Have ກັບ yet" },
      { q: "He ___ worked here since 2022.", o: ["has", "have", "is"], a: "has", why: "He ໃຊ້ has + V3" },
    ],
  },
  {
    id: "compare",
    t: "ການປຽບທຽບ (bigger / the best)",
    rule: "<b>ຂັ້ນກວ່າ (Comparative):</b> ຄຳສັ້ນຕື່ມ <b>-er + than</b> (bigger than), ຄຳຍາວໃຊ້ <b>more ... than</b> (more expensive than). <b>ຂັ້ນສູງສຸດ (Superlative):</b> ໃຊ້ <b>the + -est</b> ຫຼື <b>the most ...</b> (the best, the most popular).",
    ex: [
      { en: "Today is hotter than yesterday.", lo: "ມື້ນີ້ຮ້ອນກວ່າມື້ວານນີ້" },
      { en: "This phone is more expensive than that one.", lo: "ໂທລະສັບເຄື່ອງນີ້ແພງກວ່າເຄື່ອງນັ້ນ" },
      { en: "She is the fastest typist in our team.", lo: "ລາວເປັນຄົນພິມໄວທີ່ສຸດໃນທີມເຮົາ" },
      { en: "This is the best coffee in town.", lo: "ນີ້ແມ່ນກາເຟທີ່ແຊບທີ່ສຸດໃນເມືອງ" },
    ],
    drill: [
      { q: "Vientiane is ___ than Pakse.", o: ["bigger", "big", "biggest"], a: "bigger", why: "ມີ than ຕ້ອງໃຊ້ຂັ້ນກວ່າ (-er)" },
      { q: "English is ___ useful than I thought.", o: ["more", "most", "much"], a: "more", why: "useful ເປັນຄຳ 2 ພະຍາງ ໃຊ້ more ... than" },
      { q: "He is the ___ student in the class.", o: ["tallest", "taller", "tall"], a: "tallest", why: "ມີ the ນຳໜ້າ ໃຊ້ຂັ້ນສູງສຸດ (-est)" },
      { q: "This restaurant has the ___ noodles.", o: ["best", "better", "good"], a: "best", why: "good → better → the best" },
    ],
  },
  {
    id: "pronouns",
    t: "ສັບພະນາມ (I / me / my / mine)",
    rule: "<b>ປະທານ (ໜ້າກິລິຍາ):</b> I, you, he, she, we, they · <b>ກຳມະ (ຫຼັງກິລິຍາ/ບຸພະບົດ):</b> me, you, him, her, us, them · <b>ສະແດງຄວາມເປັນເຈົ້າຂອງ (+ ຄຳນາມ):</b> my, your, his, her, our, their.",
    ex: [
      { en: "Please call me tonight.", lo: "ກະລຸນາໂທຫາຂ້ອຍຄືນນີ້ (me ເປັນກຳມະ)" },
      { en: "This is my laptop, not hers.", lo: "ນີ້ແມ່ນແລັບທັອບຂອງຂ້ອຍ ບໍ່ແມ່ນຂອງລາວ" },
      { en: "We saw them at the market.", lo: "ພວກເຮົາເຫັນພວກເຂົາຢູ່ຕະຫຼາດ" },
      { en: "Our team finished the project.", lo: "ທີມຂອງພວກເຮົາເຮັດໂປຣເຈັກແລ້ວ" },
    ],
    drill: [
      { q: "Please send the email to ___.", o: ["me", "I", "my"], a: "me", why: "ຫຼັງ to ຕ້ອງໃຊ້ຮູບກຳມະ (me)" },
      { q: "She loves ___ new job.", o: ["her", "she", "hers"], a: "her", why: "ໜ້າຄຳນາມ (new job) ໃຊ້ her" },
      { q: "That blue bag is ___.", o: ["mine", "my", "me"], a: "mine", why: "ບໍ່ມີຄຳນາມຕາມຫຼັງ ໃຊ້ mine" },
      { q: "We invited ___ to our party.", o: ["them", "they", "their"], a: "them", why: "ຫຼັງກິລິຍາ invited ໃຊ້ກຳມະ them" },
    ],
  },
  {
    id: "conj",
    t: "ຄຳເຊື່ອມ (and / but / because / so)",
    rule: "<b>and</b> = ແລະ · <b>but</b> = ແຕ່ວ່າ (ຂັດແຍ້ງ) · <b>because</b> = ເພາະວ່າ (ບອກເຫດຜົນ) · <b>so</b> = ດັ່ງນັ້ນ (ບອກຜົນລັບ) · <b>if</b> = ຖ້າຫາກວ່າ.",
    ex: [
      { en: "I like coffee, but I don't like tea.", lo: "ຂ້ອຍມັກກາເຟ ແຕ່ຂ້ອຍບໍ່ມັກຊາ" },
      { en: "She stayed home because she was sick.", lo: "ລາວຢູ່ເຮືອນເພາະວ່າລາວບໍ່ສະບາຍ" },
      { en: "It was raining, so we took a taxi.", lo: "ຝົນກຳລັງຕົກ ດັ່ງນັ້ນພວກເຮົາຈຶ່ງຂຶ້ນແທັກຊີ" },
      { en: "If you practice daily, you will improve.", lo: "ຖ້າເຈົ້າຝຶກທຸກມື້ ເຈົ້າຈະເກັ່ງຂຶ້ນ" },
    ],
    drill: [
      { q: "I was tired, ___ I went to bed early.", o: ["so", "because", "but"], a: "so", why: "ບອກຜົນລັບໃຊ້ so (ດັ່ງນັ້ນ)" },
      { q: "He passed the exam ___ he studied hard.", o: ["because", "so", "but"], a: "because", why: "ບອກເຫດຜົນໃຊ້ because (ເພາະວ່າ)" },
      { q: "The phone is cheap, ___ the quality is great.", o: ["but", "so", "because"], a: "but", why: "ຄວາມໝາຍຂັດແຍ້ງໃຊ້ but (ແຕ່ວ່າ)" },
      { q: "___ it rains tomorrow, we will stay inside.", o: ["If", "But", "So"], a: "If", why: "ປະໂຫຍກເງື່ອນໄຂໃຊ້ If (ຖ້າຫາກວ່າ)" },
    ],
  },
  {
    id: "passive",
    t: "B2 · Passive Voice (ຖືກກະທຳ)",
    rule: "ໃຊ້ <b>be + V3</b> ເມື່ອເນັ້ນ <b>ສິ່ງທີ່ຖືກກະທຳ</b> ຫຼາຍກວ່າຜູ້ກະທຳ. <i>This app is built with TypeScript. The bridge was opened in 1994.</i>",
    ex: [
      { en: "English is spoken all over the world.", lo: "ພາສາອັງກິດຖືກເວົ້າທົ່ວໂລກ" },
      { en: "The report was sent yesterday.", lo: "ບົດລາຍງານຖືກສົ່ງໄປແລ້ວມື້ວານນີ້" },
      { en: "The new feature will be released next week.", lo: "ຟີເຈີໃໝ່ຈະຖືກປ່ອຍອາທິດໜ້າ" },
      { en: "This coffee is grown in southern Laos.", lo: "ກາເຟນີ້ຖືກປູກຢູ່ພາກໃຕ້ຂອງລາວ" },
    ],
    drill: [
      { q: "This software ___ built with TypeScript.", o: ["is", "are", "has"], a: "is", why: "Passive ປັດຈຸບັນ: is + V3 (built)" },
      { q: "The email was ___ two hours ago.", o: ["sent", "send", "sending"], a: "sent", why: "ຫຼັງ was ໃນ Passive ຕ້ອງເປັນ V3 (sent)" },
      { q: "Lao coffee is ___ to many countries.", o: ["exported", "export", "exporting"], a: "exported", why: "is + V3 (exported)" },
      { q: "The bug will be ___ by tomorrow.", o: ["fixed", "fix", "fixing"], a: "fixed", why: "will be + V3 (fixed)" },
    ],
  },
  {
    id: "cond23",
    t: "B2 · Conditionals (If ແບບສົມມຸດ)",
    rule: "<b>Type 2 (ສົມມຸດປັດຈຸບັນ ບໍ່ຈິງ):</b> If + V2, would + V1 (If I had time, I would travel). <b>Type 3 (ເສຍດາຍອະດີດ):</b> If + had + V3, would have + V3.",
    ex: [
      { en: "If I spoke fluent English, I would work abroad.", lo: "ຖ້າຂ້ອຍເວົ້າອັງກິດຄ່ອງ ຂ້ອຍຄົງໄປເຮັດວຽກຕ່າງປະເທດ" },
      { en: "If I were you, I would accept the offer.", lo: "ຖ້າຂ້ອຍເປັນເຈົ້າ ຂ້ອຍຈະຮັບຂໍ້ສະເໜີນັ້ນ" },
      { en: "If we had left earlier, we would have caught the train.", lo: "ຖ້າພວກເຮົາອອກໄວກວ່ານີ້ ຄົງທັນລົດໄຟແລ້ວ" },
    ],
    drill: [
      { q: "If I ___ more free time, I would learn Go.", o: ["had", "have", "will have"], a: "had", why: "Conditional Type 2 ໃຊ້ If + V2 (had)" },
      { q: "If I were you, I ___ check the data again.", o: ["would", "will", "am"], a: "would", why: "Type 2 ຄູ່ກັບ would + V1" },
      { q: "If she had studied harder, she would ___ passed.", o: ["have", "has", "had"], a: "have", why: "Type 3: would have + V3" },
    ],
  },
  {
    id: "reported",
    t: "B2 · Reported Speech (ເລົ່າຄຳເວົ້າ)",
    rule: "ເມື່ອເລົ່າສິ່ງທີ່ຄົນອື່ນເວົ້າ ໃຫ້ຖອຍ Tense ລົງ 1 ຂັ້ນ: <b>am/is → was</b>, <b>will → would</b>, <b>can → could</b>. <i>He said that he was busy.</i>",
    ex: [
      { en: "She said that she was working from home.", lo: "ລາວເວົ້າວ່າລາວກຳລັງເຮັດວຽກຢູ່ເຮືອນ" },
      { en: "He told me he would send the file soon.", lo: "ລາວບອກຂ້ອຍວ່າລາວຈະສົ່ງໄຟລ໌ໃຫ້ໄວໆນີ້" },
      { en: "They asked if we could join the call.", lo: "ພວກເຂົາຖາມວ່າພວກເຮົາເຂົ້າຮ່ວມສາຍໂທໄດ້ບໍ" },
    ],
    drill: [
      { q: "He said he ___ tired.", o: ["was", "is", "are"], a: "was", why: "Reported Speech ຖອຍ is → was" },
      { q: "She told me she ___ call back later.", o: ["would", "will", "can"], a: "would", why: "ຖອຍ will → would" },
      { q: "They asked ___ I had finished the task.", o: ["if", "that", "what"], a: "if", why: "ຄຳຖາມ Yes/No ໃຊ້ asked if ..." },
    ],
  },
  {
    id: "relative",
    t: "B2 · Relative Clauses (who / which / where)",
    rule: "ໃຊ້ເຊື່ອມຂໍ້ມູນຂະຫຍາຍຄຳນາມ: <b>who</b> (ຄົນ) · <b>which / that</b> (ສິ່ງຂອງ/ສັດ) · <b>where</b> (ສະຖານທີ່) · <b>whose</b> (ຂອງຜູ້ທີ່).",
    ex: [
      { en: "The developer who wrote this app is from Laos.", lo: "ນັກພັດທະນາຜູ້ທີ່ຂຽນແອັບນີ້ມາຈາກລາວ" },
      { en: "This is the book which helped me a lot.", lo: "ນີ້ແມ່ນປຶ້ມຫົວທີ່ຊ່ວຍຂ້ອຍໄດ້ຫຼາຍ" },
      { en: "Vientiane is the city where I grew up.", lo: "ວຽງຈັນແມ່ນເມືອງທີ່ຂ້ອຍເຕີບໃຫຍ່" },
    ],
    drill: [
      { q: "The woman ___ sits next to me is a designer.", o: ["who", "which", "where"], a: "who", why: "ຂະຫຍາຍຄົນ (woman) ໃຊ້ who" },
      { q: "That is the cafe ___ we met last week.", o: ["where", "who", "which"], a: "where", why: "ຂະຫຍາຍສະຖານທີ່ (cafe) ໃຊ້ where" },
      { q: "The laptop ___ I bought is very fast.", o: ["which", "who", "where"], a: "which", why: "ຂະຫຍາຍສິ່ງຂອງ (laptop) ໃຊ້ which/that" },
    ],
  },
];
