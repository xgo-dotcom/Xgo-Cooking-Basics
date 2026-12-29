"use strict";
/* Xgo Cooking Basics — tests. Run: node test.js */
const fs = require("fs"), path = require("path"), dir = __dirname;
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.log("FAIL:", n); } };
const has = (s, n) => ok(html.includes(s), n || "has: " + s.slice(0, 60));
const htmlNoPics = html.replace(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g, "");
const hasnt = (s, n) => ok(!htmlNoPics.toLowerCase().includes(s.toLowerCase()), n || "lacks: " + s);
const near = (a, b, eps, n) => ok(Math.abs(a - b) <= (eps || 0.001), n + " (" + a + " vs " + b + ")");

/* files */
["index.html","icon.webp","README.md","LICENSE","CODEOWNERS","CONTRIBUTING.md","BRANCH-PROTECTION.md","CODE_OF_CONDUCT.md","test.js"]
  .forEach(f => ok(fs.existsSync(path.join(dir, f)), "file exists " + f));
ok(fs.readdirSync(dir).length === 9, "exactly 9 files");
const icon = fs.readFileSync(path.join(dir, "icon.webp"));
ok(icon.slice(0,4).toString() === "RIFF" && icon.slice(8,12).toString() === "WEBP", "icon is webp");
ok(icon.length > 2000 && icon.length < 60000, "icon compressed size sane (" + icon.length + ")");
/* VP8 lossy dimension fields: frame tag + magic + 14-bit width/height */
const vp8 = icon.indexOf(Buffer.from([0x9d,0x01,0x2a]));
ok(vp8 > 0, "icon VP8 frame found");
if (vp8 > 0) {
  ok((icon.readUInt16LE(vp8+3) & 0x3fff) === 256, "icon width 256");
  ok((icon.readUInt16LE(vp8+5) & 0x3fff) === 256, "icon height 256");
}
ok(fs.readFileSync(path.join(dir,"LICENSE"),"utf8").includes("All Rights Reserved"), "license ARR");
ok(fs.readFileSync(path.join(dir,"LICENSE"),"utf8").includes("Joel Garland"), "license Joel Garland");
ok(fs.readFileSync(path.join(dir,"CODEOWNERS"),"utf8").includes("@mrj101-dotcom"), "codeowners");
const contrib = fs.readFileSync(path.join(dir,"CONTRIBUTING.md"),"utf8");
ok(contrib.toLowerCase().includes("ask first"), "contributing ask first");
ok(contrib.includes("Xgo Cooking Basics"), "contributing named for this app");
ok(contrib.toLowerCase().includes("pull request only") || contrib.toLowerCase().includes("pull request"), "contributing PR only");
ok(contrib.toLowerCase().includes("joel merges only") || contrib.toLowerCase().includes("only joel merges"), "contributing moelzy/Joel merges");
ok(fs.readFileSync(path.join(dir,"BRANCH-PROTECTION.md"),"utf8").length > 500, "branch protection present");
ok(fs.readFileSync(path.join(dir,"CODE_OF_CONDUCT.md"),"utf8").length > 300, "code of conduct present");
ok(readme.includes("v1000.0") && readme.includes("A$20/month") && readme.includes("By Joel Garland"), "readme identity");
ok(readme.includes("All Rights Reserved") && readme.includes("moelzy merges"), "readme rules");
ok(readme.toLowerCase().includes("not food-safety certification"), "readme honest limits");
ok(readme.includes("AI-generated"), "readme icon labelled");

/* identity / style specs */
has("Xgo Cooking", "title name"); has("v1000.0", "version"); has("A$20/month", "price");
has("By Joel Garland", "byline"); has("Joel Garland / Xgo", "copyright");
has('name="viewport"', "viewport phone");
has("nav.rail", "left rail"); has("perspective:520px", "3d perspective");
has("preserve-3d", "preserve-3d"); has("railPopIn", "pop animation");
has("overflow-y:auto", "rail scrolls"); has("orbitRing", "orbit ring selected");
has("radial-gradient(1.5px 1.5px", "nebula stars in rail");
has("font-size:15.5px", "smaller clearer 15.5px font");
has("font-weight:500", "weight 500"); has("line-height:1.55", "line height 1.55");
has("font-size:11.5px;font-weight:700", "rail labels 11.5px bold");
has("@media(max-width:640px){body{font-size:15px}", "phone 15px font");
has("overflow-x:hidden", "no phone overflow");
has("xgo-watermark", "watermark class"); has("opacity:.30", "watermark transparent");
has("clamp(250px,68vw,390px)", "watermark big");
has("AI-generated illustration", "icon labelled AI illustration");
has("not a photograph", "icon not a photograph");
ok((html.match(/data:image\/webp;base64,/g) || []).length >= 3, "icon embedded base64 x3 (favicon+apple+watermark)");
has('rel="icon"', "favicon"); has('rel="apple-touch-icon"', "apple touch icon");
has("prefers-reduced-motion", "reduced motion");
has("animation:none!important", "reduced motion kills animation");
has("How it works — picture guide", "picture guide heading");
has('aria-label="How Cooking Basics works diagram"', "diagram aria");
["Stay safe","Learn methods","Measure &amp; cook","Log your meal"].forEach(s => has(s, "diagram step " + s));
ok((html.match(/<svg /g) || []).length >= 1, ">=1 svg diagram");
ok((html.match(/›<\/text>/g) || []).length >= 3, "diagram arrows");
has("Honest caption:", "diagram honest caption");
has("not a recipe, a food-safety certificate", "diagram caption honest");

/* honest limits */
["general beginner education only","not food-safety certification","not</b> professional chef",
 "Allergies:","check every ingredient label","knives, hot oil, steam",
 "Never put water on an oil fire","adult supervising","not a photograph",
 "Not affiliated with Food Standards Australia New Zealand","localStorage only"]
 .forEach(s => has(s, "honest: " + s));
hasnt("certified chef course", "no fake certification claim");
hasnt("guaranteed allergen-free food</b> is", "no allergen guarantee");
hasnt("lorem ipsum", "no placeholder text");
hasnt("TODO", "no TODO left");

/* pages + rail */
const PAGES = ["guide","safety","techniques","measure","recipes","timer","shopping","quiz","log","help"];
ok(PAGES.length >= 8 && PAGES.length <= 11, "8-11 pages");
PAGES.forEach(p => {
  has('data-page="' + p + '"', "rail button " + p);
  has('id="page-' + p + '"', "page " + p);
});
has("showPage", "nav function");
["safety","techniques","measure","recipes","timer","shopping","quiz","log","guide"].forEach(p =>
  has('data-goto="' + p + '"', "goto button " + p));
ok((html.match(/data-goto=/g) || []).length >= 10, ">=10 goto buttons");
ok((html.match(/addEventListener/g) || []).length >= 30, "many event listeners wired");

/* safety content */
["claw grip","Stable board","Sharp is safer","Hot oil caution","steam",
 "Wash hands with soap for 20 seconds","at or below 5°C","use-by dates",
 "when in doubt, throw it out","safetyList","safetyBar","safetyProgress","safetyReset"]
 .forEach(s => has(s, "safety: " + s));
const safetyBlock = html.match(/const SAFETY=\[([\s\S]*?)\];/)[1];
ok((safetyBlock.match(/"/g) || []).length / 2 === 8, "8 safety checklist items");

/* techniques */
["Boiling","Simmering","Steaming","Blanching","Poaching","Pan-frying","Sautéing",
 "Stir-frying","Baking","Roasting","Grilling","Braising"].forEach(s => has(s, "technique " + s));
ok((html.match(/heat:"(water|pan|oven)"/g) || []).length === 12, "12 techniques with heat type");
["all","water","pan","oven"].forEach(h => has('data-heat="' + h + '"', "heat filter " + h));
has("techSearch", "technique search"); has("renderTechniques", "technique render fn");
has("showTechnique", "technique detail fn"); has("techGrid", "technique grid");
has("techDetail", "technique detail panel");

/* conversion maths — extract pure functions and run them */
const pure = html.match(/\/\*PURE_START\*\/([\s\S]*?)\/\*PURE_END\*\//)[1];
const api = new Function(pure + ";return {VOLUME_ML,WEIGHT_G,convertVolume,convertWeight,cToF,fToC,gasMark,ovenWord,scaleAmount,fmt,fmtTime};")();
near(api.VOLUME_ML.cupAU, 250, 0, "AU cup 250ml");
near(api.VOLUME_ML.tbspAU, 20, 0, "AU tbsp 20ml");
near(api.VOLUME_ML.tsp, 5, 0, "tsp 5ml");
near(api.VOLUME_ML.cupUS, 236.5882365, 0.0001, "US cup ml");
near(api.VOLUME_ML.l, 1000, 0, "litre 1000ml");
near(api.convertVolume(1,"cupAU","ml"), 250, 0, "1 AU cup = 250ml");
near(api.convertVolume(1,"cupAU","tbspAU"), 12.5, 0, "1 AU cup = 12.5 AU tbsp");
near(api.convertVolume(1,"tbspAU","tsp"), 4, 0, "1 AU tbsp = 4 tsp");
near(api.convertVolume(3,"tsp","tbspAU"), 0.75, 0, "3 tsp = 0.75 AU tbsp");
near(api.convertVolume(1,"l","cupAU"), 4, 0, "1L = 4 AU cups");
near(api.convertVolume(500,"ml","l"), 0.5, 0, "500ml = 0.5L");
near(api.convertVolume(1,"cupUS","ml"), 236.5882365, 0.001, "1 US cup in ml");
near(api.convertVolume(1,"floz","ml"), 29.5735295625, 0.001, "1 fl oz in ml");
near(api.convertVolume(8,"floz","cupUS"), 1, 0.0001, "8 fl oz = 1 US cup");
near(api.convertVolume(2,"cupAU","cupAU"), 2, 0, "identity volume");
near(api.convertVolume(0,"cupAU","ml"), 0, 0, "zero volume");
near(api.convertWeight(1,"kg","g"), 1000, 0, "1kg = 1000g");
near(api.convertWeight(500,"g","kg"), 0.5, 0, "500g = 0.5kg");
near(api.convertWeight(1,"lb","g"), 453.59237, 0.0001, "1lb in g");
near(api.convertWeight(1,"lb","oz"), 16, 0.0001, "1lb = 16oz");
near(api.convertWeight(16,"oz","lb"), 1, 0.0001, "16oz = 1lb");
near(api.convertWeight(100,"g","oz"), 3.527396, 0.001, "100g in oz");
near(api.convertWeight(1,"oz","g"), 28.349523125, 0.0001, "1oz in g");
near(api.cToF(180), 356, 0, "180C = 356F");
near(api.cToF(100), 212, 0, "100C = 212F");
near(api.cToF(0), 32, 0, "0C = 32F");
near(api.cToF(-40), -40, 0, "-40C = -40F");
near(api.fToC(356), 180, 0.0001, "356F = 180C");
near(api.fToC(212), 100, 0.0001, "212F = 100C");
near(api.fToC(api.cToF(200)), 200, 0.0001, "temp round trip");
ok(api.gasMark(180) === 4, "180C = Gas Mark 4");
ok(api.gasMark(200) === 6, "200C = Gas Mark 6");
ok(api.gasMark(140) === 1, "140C = Gas Mark 1");
ok(api.ovenWord(180).includes("Moderate"), "oven word 180");
ok(api.ovenWord(220).includes("Hot"), "oven word 220");
near(api.scaleAmount(200,4,2), 100, 0, "scale 200 for 4->2 = 100");
near(api.scaleAmount(200,4,6), 300, 0, "scale 200 for 4->6 = 300");
near(api.scaleAmount(1,2,2), 1, 0, "scale identity");
ok(api.fmt(2.5000) === "2.5", "fmt trims");
ok(api.fmt(Infinity) === "—", "fmt infinity guard");
ok(api.fmtTime(600) === "10:00", "fmtTime 600");
ok(api.fmtTime(61) === "1:01", "fmtTime 61");
ok(api.fmtTime(0) === "0:00", "fmtTime 0");
ok(api.fmtTime(-5) === "0:00", "fmtTime negative guard");

/* measure UI wiring */
["volAmount","volFrom","volTo","volResult","volCalc","volSwap",
 "wtAmount","wtFrom","wtTo","wtResult","wtCalc","wtSwap",
 "tempC","tempF","tempResult","scaleAmount","scaleFrom","scaleTo","scaleResult","scaleCalc"]
 .forEach(id => { has('id="' + id + '"', "measure control #" + id);
   ok(html.includes('$("#' + id + '")'), "js uses #" + id); });
[140,160,180,200,220].forEach(t => has('data-temp="' + t + '"', "temp preset " + t));
["Plain flour","125 g","White sugar","220 g","Rolled oats","90 g","Approximate cup weights"]
 .forEach(s => has(s, "cup weights: " + s));

/* recipes */
["Tomato Pasta","Scrambled Eggs on Toast","Vegetable Soup","Simple Pancakes",
 "Roast Vegetable Tray","Chicken Traybake","Rice & Veg Bowl","Lentil Curry",
 "Cheese Omelette","Potato Wedges","Fruit Salad","Tuna Pasta Bake"]
 .forEach(s => has(s, "recipe " + s));
ok((html.match(/allergens:"/g) || []).length === 12, "12 recipes with allergen prompts");
ok((html.match(/ingredients:\[/g) || []).length === 12, "12 recipes with ingredients");
ok((html.match(/steps:\[/g) || []).length >= 12, "recipes/techniques with steps");
["all","quick","veg","oven"].forEach(k => has('data-kind="' + k + '"', "recipe filter " + k));
has("recipeSearch", "recipe search"); has("renderRecipes", "recipe render fn");
has("recipeToShop", "recipe to shopping button"); has("recipeTimer", "recipe timer button");
has("no pink", "chicken cooked-through guidance");
has("original, generic beginner recipes", "recipes labelled original generic");

/* timer */
["timerDisplay","timerBar","timerStatus","timerPresets","timerMins","timerLabel",
 "timerSet","timerStart","timerAdd","timerReset","setTimer","beep","navigator.vibrate"]
 .forEach(s => has(s, "timer: " + s));
[3,6,10,12,20,30].forEach(m => has('data-mins="' + m + '"', "timer preset " + m));

/* shopping */
["shopItem","shopQty","shopAdd","shopCopy","shopExport","shopClearDone","shopClear",
 "shopList","shopTotal","shopDone","shopLeft","shopStatus"]
 .forEach(id => { has('id="' + id + '"', "shop control #" + id);
   ok(html.includes('$("#' + id + '")'), "js uses #" + id); });
has("xgo-cooking-basics-shopping", "shopping storage key");
has("xgo-cooking-basics-shopping.txt", "shopping export filename");
has("navigator.clipboard", "copy buttons"); has("createObjectURL", "export download");
has("esc(", "html escaping");

/* quiz */
const quizBlock = html.match(/const QUIZ=\[([\s\S]*?)\];/)[1];
ok((quizBlock.match(/\{q:/g) || []).length === 8, "8 quiz questions");
ok((quizBlock.match(/why:/g) || []).length === 8, "8 quiz explanations");
[...quizBlock.matchAll(/c:(\d)/g)].forEach((m,i) => ok(+m[1] >= 0 && +m[1] <= 2, "quiz answer index valid q" + (i+1)));
has("renderQuiz", "quiz fn"); has("quizRestart", "quiz restart"); has("quizScore", "quiz score");
has("not a food-safety certificate", "quiz honest label");

/* log */
["logDate","logDish","logRating","logMins","logNotes","logAdd","logCopy",
 "logExport","logClear","logList","logTotal","logAvg","logBest","logStatus"]
 .forEach(id => { has('id="' + id + '"', "log control #" + id);
   ok(html.includes('$("#' + id + '")'), "js uses #" + id); });
has("xgo-cooking-basics-log", "log storage key");
has("xgo-cooking-basics-log.json", "log export filename");

/* help / official link */
has("https://www.foodstandards.gov.au/", "official FSANZ link");
has("copyOfficial", "copy official link button");
has("openOfficial", "open official link");
has('rel="noopener noreferrer"', "safe external link");
/* no other external requests */
const externals = [...html.matchAll(/https?:\/\/[^"'\s]+/g)].map(m => m[0]);
const paymentLinkRe = /^https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s"\'<]+$/;
ok(externals.every(u => u.startsWith("https://www.foodstandards.gov.au") || paymentLinkRe.test(u)), "only official or Stripe/PayPal subscription external URL: " + externals.join(","));
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
hasnt("<script src", "no external script");
hasnt("<link rel=\"stylesheet\"", "no external stylesheet");
hasnt("fetch(", "no fetch calls");
hasnt("XMLHttpRequest", "no XHR");

/* JS syntax check: extract script and compile */
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
let compiles = true;
try { new Function(script); } catch (e) { compiles = false; console.log("JS error:", e.message); }
ok(compiles, "inline JS compiles");


/* professional pictures: surf & turf hero + every recipe/technique */
has("food-bg", "surf and turf background class");
has("Surf and turf background, transparent behind the writing", "surf and turf caption");
has("object-fit:cover;object-position:72% 50%;opacity:.62", "food bg transparent cover");
has("stepGuide", "step guide fn");
has("step-by-step picture guide", "step guide heading");
has("step-strip", "step strip diagram");
has("step-num", "numbered steps");
has("detail-pic", "detail picture");
has("tile-pic", "tile pictures");
ok((html.match(/data:image\/webp;base64,/g) || []).length >= 28, "embedded pictures icon+hero+24 dishes/techniques");
["Tomato Pasta","Scrambled Eggs on Toast","Vegetable Soup","Simple Pancakes","Roast Vegetable Tray","Chicken Traybake","Rice & Veg Bowl","Lentil Curry","Cheese Omelette","Potato Wedges","Fruit Salad","Tuna Pasta Bake",
 "Boiling","Simmering","Steaming","Blanching","Poaching","Pan-frying","Sautéing","Stir-frying","Baking","Roasting","Grilling","Braising"]
 .forEach(n => ok(html.includes(JSON.stringify(n)+': "data:image/webp;base64,'), "picture embedded for " + n));
ok(html.length < 900000, "single file still phone-sane (" + html.length + ")");
ok(readme.toLowerCase().includes("surf and turf"), "readme surf and turf");
ok(readme.includes("step-by-step picture guide"), "readme step guides");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
