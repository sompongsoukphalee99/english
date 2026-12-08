import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const LEGACY_HTML = path.join(ROOT, "legacy", "index.html");
const OUT_DIR = path.join(ROOT, "client", "src", "data");

fs.mkdirSync(OUT_DIR, { recursive: true });

const html = fs.readFileSync(LEGACY_HTML, "utf8");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  throw new Error("Could not find <script> block in legacy/index.html");
}
const script = scriptMatch[1];

/**
 * Extracts a top-level `var NAME = ...;` statement by balancing brackets/braces/strings.
 */
function extractVarStatement(source, varName) {
  const re = new RegExp(`(^|\\n)\\s*var\\s+${varName}\\s*=`);
  const m = re.exec(source);
  if (!m) throw new Error(`Variable ${varName} not found`);
  let i = m.index + m[0].length;
  let depthParen = 0;
  let depthBrace = 0;
  let depthBracket = 0;
  let inStr = null;
  let escaped = false;

  for (; i < source.length; i++) {
    const ch = source[i];
    if (inStr) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === inStr) {
        inStr = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "/" && source[i + 1] === "/") {
      const nl = source.indexOf("\n", i);
      i = nl === -1 ? source.length : nl;
      continue;
    }
    if (ch === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      i = end === -1 ? source.length : end + 1;
      continue;
    }
    if (ch === "(") depthParen++;
    else if (ch === ")") depthParen--;
    else if (ch === "{") depthBrace++;
    else if (ch === "}") depthBrace--;
    else if (ch === "[") depthBracket++;
    else if (ch === "]") depthBracket--;
    else if (ch === ";" && depthParen === 0 && depthBrace === 0 && depthBracket === 0) {
      return source.slice(m.index, i + 1);
    }
  }
  throw new Error(`Unterminated var ${varName}`);
}

function evalVars(varNames) {
  const snippets = varNames.map((name) => extractVarStatement(script, name)).join("\n");
  const ctx = {};
  vm.runInNewContext(snippets, ctx);
  return ctx;
}

function writeJson(filename, data) {
  const dest = path.join(OUT_DIR, filename);
  fs.writeFileSync(dest, JSON.stringify(data, null, 2), "utf8");
  console.log(`Wrote ${path.relative(ROOT, dest)}`);
}

// 1. Sets & Vocab
const { SETS, VOCAB } = evalVars(["SETS", "VOCAB"]);
writeJson("sets.json", SETS);
writeJson("vocab.json", VOCAB);

// 2. Phonics
const phonics = evalVars([
  "VOWELS",
  "CONS",
  "CLUSTER",
  "EARPAIRS",
  "BLENDS",
  "FAMILIES",
  "DIGRAPH",
  "TEAM",
  "SILENT",
]);
writeJson("phonics.json", phonics);

// 3. Stories
const { STORY } = evalVars(["STORY"]);
writeJson("stories.json", STORY);

// 4. Grammar
const grammar = evalVars(["SUBJ", "VERB", "OBJ", "GTOPIC"]);
writeJson("grammar.json", grammar);

// 5. Sentence Builder
const builder = evalVars([
  "BSTEPS",
  "BLEVELS",
  "BSUBJ",
  "BVERB",
  "BADJ",
  "BNOUN1",
  "BNOUNP",
  "BPLACE",
  "BTIME",
  "BPAST",
  "BWH",
]);
writeJson("builder.json", builder);

// 6. Code Lessons + Add Go lessons
const { CODE } = evalVars(["CODE"]);
CODE.go = {
  label: "Go",
  items: [
    {
      t: "ພິມ ແລະ ຕົວປ່ຽນ",
      c: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tname := "Sompong"\n\tyear := 2026\n\tfmt.Println(name, year)\n}',
      x: [
        "package main = ຈຸດເລີ່ມຕົ້ນຂອງໂປຣແກຣມ Go ທີ່ລັນໄດ້",
        ":= = ປະກາດຕົວປ່ຽນແບບສັ້ນ ໂດຍ Go ຈະເດົາຊະນິດຂໍ້ມູນໃຫ້ເອງ",
        "fmt.Println() = ພິມຂໍ້ຄວາມອອກໜ້າຈໍແລ້ວຂຶ້ນແຖວໃໝ່",
      ],
    },
    {
      t: "ເງື່ອນໄຂ if",
      c: 'score := 85\nif score >= 80 {\n\tfmt.Println("Pass")\n} else {\n\tfmt.Println("Fail")\n}',
      x: [
        "if ໃນ Go ບໍ່ຕ້ອງໃສ່ວົງເລັບ () ອ້ອມເງື່ອນໄຂ",
        "ວົງປີກກາ { ຕ້ອງຢູ່ແຖວດຽວກັບ if ແລະ else ສະເໝີ",
        ">= ແປວ່າ ຫຼາຍກວ່າ ຫຼື ເທົ່າກັບ",
      ],
    },
    {
      t: "ວົງວຽນ for",
      c: 'for i := 1; i <= 5; i++ {\n\tfmt.Println("Line", i)\n}',
      x: [
        "Go ມີຄຳສັ່ງວົງວຽນພຽງຄຳດຽວຄື for",
        "i := 1 = ເລີ່ມນັບຈາກ 1",
        "i++ = ເພີ່ມຄ່າ i ຂຶ້ນເທື່ອລະ 1",
      ],
    },
    {
      t: "ຟັງຊັນ",
      c: 'func add(a int, b int) int {\n\treturn a + b\n}\n\nfunc main() {\n\tfmt.Println(add(3, 4))\n}',
      x: [
        "func = ຄຳສັ່ງປະກາດຟັງຊັນໃນ Go",
        "ລະບຸຊະນິດຂໍ້ມູນ (int) ໄວ້ຫຼັງຊື່ຕົວປ່ຽນ",
        "int ທ້າຍຫົວຟັງຊັນ = ຊະນິດຄ່າທີ່ຈະ return ກັບຄືນ",
      ],
    },
    {
      t: "Slice ແລະ range",
      c: 'fruits := []string{"mango", "banana"}\nfor _, f := range fruits {\n\tfmt.Println(f)\n}',
      x: [
        "[]string = Slice (ລາຍການຂໍ້ມູນທີ່ຂະຫຍາຍຂະໜາດໄດ້)",
        "range = ວົນອ່ານທຸກສະມາຊິກໃນ Slice",
        "_ = ຂ້າມຄ່າ index ທີ່ບໍ່ໄດ້ໃຊ້",
      ],
    },
    {
      t: "Struct",
      c: 'type User struct {\n\tName string\n\tAge  int\n}\n\nu := User{Name: "Noy", Age: 20}\nfmt.Println(u.Name)',
      x: [
        "struct = ໂຄງສ້າງເກັບຂໍ້ມູນຫຼາຍຟິວລວມກັນ",
        "ຕົວອັກສອນໃຫຍ່ຂຶ້ນໜ້າ (Name) = Export ໃຫ້ແພັກເກັດອື່ນໃຊ້ໄດ້",
        "u.Name = ເຂົ້າເຖິງຄ່າໃນ struct",
      ],
    },
  ],
};
writeJson("codeLessons.json", CODE);

// 7. Typing Keyboard & Homewords
const typing = evalVars(["KBROWS", "HOME", "FINGER", "TMODES", "HOMEWORDS"]);
writeJson("typing.json", typing);

// 8. Course (convert `ok: function()` into declarative rules)
const courseStmt = extractVarStatement(script, "COURSE");
const courseCtx = {};
vm.runInNewContext(courseStmt, courseCtx);

const serializedCourse = courseCtx.COURSE.map((level) => ({
  title: level.title,
  desc: level.desc,
  units: level.units.map((u) => {
    let rule = null;
    if (typeof u.ok === "function") {
      const fnStr = u.ok.toString();
      const bestMatch = fnStr.match(/bestOf\(["']([^"']+)["']\)\s*>=\s*(\d+)/);
      const knownMatch = fnStr.match(/Object\.keys\(prog\.known\)\.length\s*>=\s*(\d+)/);
      const writtenMatch = fnStr.match(/Object\.keys\(prog\.written\)\.length\s*>=\s*(\d+)/);
      const spokeMatch = fnStr.match(/prog\.spoke(?:\s*\|\|\s*0)?\)?\s*>=\s*(\d+)/);
      const codeDoneMatch = fnStr.match(/Object\.keys\(prog\.code\.done\)\.length\s*>=\s*(\d+)/);
      if (bestMatch) {
        rule = { type: "best", key: bestMatch[1], min: Number(bestMatch[2]) };
      } else if (knownMatch) {
        rule = { type: "known", min: Number(knownMatch[1]) };
      } else if (writtenMatch) {
        rule = { type: "written", min: Number(writtenMatch[1]) };
      } else if (spokeMatch) {
        rule = { type: "spoke", min: Number(spokeMatch[1]) };
      } else if (codeDoneMatch) {
        rule = { type: "codeDone", min: Number(codeDoneMatch[1]) };
      } else {
        console.warn("Unrecognized course rule for", u.id, fnStr);
      }
    }
    return {
      id: u.id,
      t: u.t,
      h: u.h,
      go: u.go,
      manual: Boolean(u.manual),
      rule,
    };
  }),
}));
writeJson("course.json", serializedCourse);

const totalWords = Object.values(VOCAB).reduce((sum, cat) => sum + cat.items.length, 0);
const totalUnits = serializedCourse.reduce((sum, lv) => sum + lv.units.length, 0);
console.log(`Extraction complete: ${totalWords} words, ${serializedCourse.length} levels, ${totalUnits} units.`);
