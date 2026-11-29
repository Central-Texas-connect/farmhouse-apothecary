// WILD PLANTS NEAR LAMPASAS. Local records come from USDA PLANTS county data (Lampasas and the 6 counties around it)
// and iNaturalist research-grade sightings. Uses come from the sources listed on each plant. No medicinal doses are invented.
(function () {
const S = window.SRC;
const L = (sym, n) => ({ t: "Lady Bird Johnson Wildflower Center: " + n, u: "https://www.wildflower.org/plants/result.php?id_plant=" + sym });
const U = (sym, n) => ({ t: "USDA PLANTS: " + n + " (county records)", u: "https://plants.usda.gov/plant-profile/" + sym });
const G = (sym, n) => ({ t: "USDA NRCS Plant Guide: " + n, u: "https://plants.sc.egov.usda.gov/DocumentLibrary/plantguide/pdf/pg_" + sym + ".pdf" });
const I = (id, n, area) => ({ t: "iNaturalist: " + n + (area ? " sightings in the Lampasas area" : " sightings in Lampasas County"), u: "https://www.inaturalist.org/observations?quality_grade=research&taxon_id=" + id + "&place_id=" + (area ? "1805,1909,1878,1146,272,1714,383" : "1805") });
const E = (slug, n) => ({ t: "European Medicines Agency: " + n, u: "https://www.ema.europa.eu/en/medicines/herbal/" + slug });
const P = (id, t) => ({ t: t + " (PubMed " + id + ")", u: "https://pubmed.ncbi.nlm.nih.gov/" + id + "/" });
const N = (slug, n) => ({ t: "NCCIH: " + n, u: "https://www.nccih.nih.gov/health/" + slug });
const ph = (id, caps) => caps.map((c, i) => ["img/wild/" + id + "-" + (i + 1) + ".jpg", c]);
const WALNUT_DOG = { t: "ASPCA Animal Poison Control: Black walnut", u: "https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants/black-walnut" };
const ASPCA_FOODS = { t: "ASPCA: People foods to avoid feeding your pets (onion, garlic, chives)", u: "https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets" };
const EPA_FLEAS = { t: "US EPA: Controlling fleas and ticks around your home", u: "https://www.epa.gov/pets/controlling-fleas-and-ticks-around-your-home" };
window.WILD_SRC = { L, U, G, I, E, P, N, WALNUT_DOG, ASPCA_FOODS, EPA_FLEAS };

window.WILD_USES = [
 { id: "pain", name: "Sore joints and muscles", icon: "🦴" }, { id: "skin", name: "Skin and itching", icon: "🧴" },
 { id: "sleep", name: "Sleep and calm", icon: "🌙" }, { id: "bugs", name: "Bugs, fleas and ticks", icon: "🦟" },
 { id: "food", name: "Wild food", icon: "🍽️" }, { id: "everyday", name: "Coughs and everyday", icon: "🍵" }
];

// DO NOT PICK: poisonous plants that look like safe ones.
window.DANGER = [
 { id: "poison-hemlock", name: "Poison hemlock", sci: "Conium maculatum", photos: ph("poison-hemlock", ["Flowers", "Leaves", "Stems"]),
   tell: "The stem is smooth and has purple spots. The plant smells bad, like a mouse. It can grow taller than a man.",
   where: "Along creeks, ditches and roads. It has been seen in Lampasas County.", bad: "Every part can kill you if you eat it.",
   sources: [I(52998, "Poison hemlock"), P("40248547", "Case report 2025: acute poisoning with poison hemlock")] },
 { id: "water-hemlock", name: "Spotted water hemlock", sci: "Cicuta maculata", photos: ph("water-hemlock", ["Flowers", "Whole flower head"]),
   tell: "It grows in wet ground. The stem has purple streaks. The leaf veins end in the notches of the leaf, not at the tips.",
   where: "In wet ground by creeks and stock tanks. USDA records it in Bell and San Saba counties.", bad: "Every part can kill you. The root is the most poisonous part.",
   sources: [L("CIMA2", "Spotted water hemlock"), U("CIMA2", "Spotted water hemlock"), P("34954473", "Case report 2022: water hemlock poisoning")] },
 { id: "pokeweed", name: "Pokeweed", sci: "Phytolacca americana", photos: ph("pokeweed", ["Berries", "Flowers and pink stem"]),
   tell: "The stem is bright pink or purple. The berries hang in a long, single line. Elderberries grow in a flat, wide cluster.",
   where: "At the edges of woods and along fences. USDA records it in Bell, Burnet and Coryell counties.", bad: "The roots, berries and older leaves are poisonous.",
   sources: [L("PHAM4", "Pokeweed"), U("PHAM4", "Pokeweed"), P("40602544", "Case report 2025: fatal pokeweed leaf poisoning")] },
 { id: "death-camas", name: "Death camas", sci: "Zigadenus nuttallii (Toxicoscordion nuttallii)", photos: ph("death-camas", ["Flowers", "Leaves"]),
   tell: "It has NO onion smell. The flowers are cream-colored in a round cluster. It blooms in early spring.",
   where: "In prairies and open woods. USDA records it in Lampasas, Bell and Burnet counties.", bad: "Every part is poisonous, even when dry.",
   sources: [L("ZINU", "Nuttall's death camas"), U("ZINU", "Nuttall's death camas")] },
 { id: "crow-poison", name: "Crow poison (false garlic)", sci: "Nothoscordum bivalve", photos: ph("crow-poison", ["Flowers", "Whole plant"]),
   tell: "It looks like a small wild onion. It has NO onion smell when you crush a leaf.",
   where: "In lawns, roadsides and fields. It is common in Lampasas County.", bad: "Do not eat it. Some books list it as poisonous.",
   sources: [L("NOBI2", "Crow poison"), U("NOBI2", "Crow poison"), I(125462, "Crow poison")] },
 { id: "poison-ivy", name: "Poison ivy", sci: "Toxicodendron radicans", photos: ph("poison-ivy", ["Three leaflets", "Plants on the ground"]),
   tell: "Each leaf has 3 leaflets. The middle leaflet has a longer stalk. It has no prickles. It can be a vine or a small plant.",
   where: "In woods, along creeks and on fences. It has been seen in Lampasas County.", bad: "The oil on every part causes a bad, itchy rash with blisters.",
   sources: [L("TORA2", "Poison ivy"), I(58732, "Poison ivy")] }
];

window.WILD = [
{ id: "yarrow", name: "Yarrow", sci: "Achillea millefolium", say: "YAIR-oh", uses: ["skin", "bugs", "everyday"],
  photos: ph("yarrow", ["Whole plant", "Leaf", "Flowers"]),
  local: "USDA records it in Bell, Burnet, Mills and San Saba counties. iNaturalist has sightings in Lampasas County.",
  where: "In open fields, along roads and at the edges of yards. It likes dry, sunny ground.",
  when: "Pick leaves from March to July. Pick flowers when they are open, from April to July.",
  spot: ["The leaves are soft and lacy, like a feather.", "Crush a leaf. It has a strong, spicy smell.", "Many tiny white flowers make one flat top.", "The stem is round and has fine hairs. It has NO purple spots."],
  part: "Fresh leaves and flowers",
  does: "Yarrow is one of the oldest healing plants people know. Native American tribes pressed it on sores and burns. People drank yarrow tea when they had a fever. People also used it to keep mosquitoes away.",
  howto: [
   { name: "Fresh leaf poultice for a scrape or bug bite", time: "15 minutes", tools: ["Cutting board", "Metal spoon", "Clean cloth"], need: ["3 fresh yarrow leaves", "Clean water"],
     steps: ["Wash your hands with soap and water.", "Wash the scrape or bite with clean water.", "Pick 3 fresh yarrow leaves.", "Rinse the leaves in clean water.", "Lay the leaves on the cutting board.", "Press the leaves with the back of the spoon 10 times. The leaves will look dark green and wet.", "Lay the wet leaves on the skin.", "Cover the leaves with the clean cloth.", "Leave it in place for 10 minutes.", "Take the leaves off. Throw them in the trash."] },
   { name: "Leaf rub to keep mosquitoes off", time: "2 minutes", tools: ["Your hands"], need: ["5 fresh yarrow leaves"],
     steps: ["Pick 5 fresh yarrow leaves.", "Rub one leaf on the inside of your wrist.", "Wait 1 day. If your wrist gets red or itchy, do not use yarrow on your skin.", "If your wrist is fine, crush 5 leaves in your hands for 30 seconds.", "Rub the wet leaves on your arms and the back of your neck.", "Wash your hands with soap when you are done."] }
  ],
  safe: "Yarrow is in the daisy family. Skip it if ragweed or daisies give you a rash.",
  look: ["poison-hemlock", "water-hemlock"], lookTell: "Poison hemlock and water hemlock also have lacy leaves and flat white flower tops. Yarrow leaves are soft and feathery, and yarrow has NO purple spots or streaks on the stem.",
  flags: { asteraceae: true }, ev: "traditional", evNote: "Long traditional use. Few good studies in people.",
  more: "The European Medicines Agency lists yarrow as a traditional herbal medicine for small skin problems and stomach upset, based on long use, not strong studies. Yarrow can cause skin rashes in people allergic to the daisy family. A USDA plant guide reports it was used as a mosquito repellent; this was not tested in a study of people.",
  sources: [L("ACMI2", "Common yarrow"), G("acmi2", "Common yarrow"), U("ACMI2", "Common yarrow"), I(1105043, "Yarrow"), E("millefolii-herba", "Yarrow")] },

{ id: "lemon-beebalm", name: "Lemon Beebalm (Purple Horsemint)", sci: "Monarda citriodora", say: "mo-NAR-dah sit-ree-oh-DOR-ah", uses: ["food", "bugs", "everyday"],
  photos: ph("lemon-beebalm", ["Whole plants", "Young leaves", "Flowers"]),
  local: "USDA records it in Bell, Burnet, Hamilton and San Saba counties. iNaturalist has 40 sightings in Lampasas County.",
  where: "In pastures, prairies, road edges and on hillsides. It often grows in big patches.",
  when: "Pick leaves from April to July. It blooms in May, June and July.",
  spot: ["The stem is square. Roll it in your fingers to feel the 4 corners.", "Crush a leaf. It smells like lemon.", "The pink-purple flowers grow in round puffs, stacked up the stem.", "It grows 1 to 2 feet tall."],
  part: "Fresh or dried leaves",
  does: "Lemon beebalm is a mint. People used the leaves to flavor food and to make tea. Bees and butterflies love it. Some people rub the leaves on skin to keep bugs away.",
  howto: [
   { name: "Lemon horsemint tea (a food drink)", time: "15 minutes", tools: ["Mug", "Kettle or small pot", "Small strainer"], need: ["6 fresh lemon beebalm leaves", "1 cup water", "1 teaspoon honey (if you want it)"],
     steps: ["Pick 6 fresh leaves.", "Rinse the leaves in clean water.", "Tear each leaf into 2 pieces.", "Put the leaf pieces in the mug.", "Heat 1 cup of water until it bubbles.", "Pour the hot water over the leaves.", "Set a timer for 10 minutes. Let the leaves soak.", "Pour the tea through the strainer into another mug.", "Stir in 1 teaspoon of honey if you want it.", "Wait until the mug is warm, not hot, before you drink."] },
   { name: "How to dry leaves for winter", time: "10 minutes of work, then 7 days of drying", tools: ["Scissors", "String", "Paper bag", "Glass jar with a lid"], need: ["10 stems of lemon beebalm"],
     steps: ["Cut 10 stems in the morning, after the dew is gone.", "Tie the stems together at the cut end with string.", "Put the leafy ends inside a paper bag.", "Hang the bag upside down in a dry room out of the sun.", "Wait 7 days.", "Touch a leaf. If it crumbles, it is dry. If it bends, wait 3 more days.", "Strip the dry leaves into the glass jar.", "Close the lid. Write the name and date on the jar."] }
  ],
  safe: "",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Food and traditional use. No studies in people on health effects.",
  more: "The Lady Bird Johnson Wildflower Center notes the leaves are used raw or cooked for flavoring and for tea. No study was found on lemon beebalm as a bug repellent in people. The amount in this tea is a food amount for flavor, not a medicine dose.",
  sources: [L("MOCI", "Lemon beebalm"), U("MOCI", "Lemon beebalm"), I(122587, "Lemon beebalm")] },

{ id: "spotted-beebalm", name: "Spotted Beebalm (Dotted Horsemint)", sci: "Monarda punctata", say: "mo-NAR-dah punk-TAH-tah", uses: ["pain", "skin"],
  photos: ph("spotted-beebalm", ["Whole plants", "Leaf", "Flowers with a bee"]),
  local: "USDA records it in Lampasas, Bell and Mills counties. iNaturalist has sightings in Lampasas County.",
  where: "In dry, sandy fields, pastures and prairies, in full sun.",
  when: "It blooms from April to October. Pick leaves when the plant is green and full.",
  spot: ["The stem is square.", "The flowers are pale yellow with purple dots.", "Below each ring of flowers are big pink, purple or white leaf-like parts.", "Crush a leaf. It smells like oregano."],
  part: "Fresh leaves",
  does: "Spotted beebalm is a strong mint. Native people crushed fresh leaves in cold water and drank it for a sore back. The Delaware people washed faces with it for skin problems.",
  howto: [
   { name: "Herb wash for skin (traditional)", time: "40 minutes", tools: ["Small pot", "Strainer", "Clean bowl", "Clean washcloth"], need: ["10 fresh spotted beebalm leaves", "2 cups water"],
     steps: ["Pick 10 fresh leaves.", "Rinse the leaves in clean water.", "Heat 2 cups of water in the pot until it bubbles.", "Turn off the heat.", "Put the leaves in the hot water.", "Set a timer for 10 minutes.", "Pour the water through the strainer into the clean bowl.", "Wait 20 minutes until the water is cool.", "Test a small spot on your arm first. Wait 1 day. Stop if it gets red.", "Dip the washcloth in the bowl.", "Gently pat the wet cloth on dry, itchy skin.", "Throw out any extra wash at the end of the day."] }
  ],
  safe: "Do not put it on broken, bleeding or open skin.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional use only. Lab studies only.",
  more: "Traditional drink for backache: fresh leaves crushed and soaked in cold water (Lady Bird Johnson Wildflower Center). There is no verified amount for drinking it, so this book does not give one. Ask your pharmacist before you drink it. The oil in this plant (thymol) killed bacteria in a lab study. That does not prove it helps people.",
  sources: [L("MOPU", "Spotted beebalm"), G("mopu", "Dotted horsemint"), U("MOPU", "Spotted beebalm"), I(118776, "Spotted beebalm"), P("25550774", "Lab study 2014: Monarda punctata oil and bacteria")] },

{ id: "prickly-pear", name: "Prickly Pear Cactus", sci: "Opuntia engelmannii", say: "op-UN-shah en-gel-MAN-ee-eye", uses: ["food"],
  photos: ph("prickly-pear", ["Whole plant", "Flower", "Ripe fruit (tunas)"]),
  local: "USDA records it in Lampasas, Bell, Burnet, Coryell and Hamilton counties. iNaturalist has sightings in Lampasas County.",
  where: "In dry pastures, on rocky hills and along fences. It is very common.",
  when: "Cut young pads in spring, when they are about 5 inches tall. Pick fruit in late summer, when it turns dark purple.",
  spot: ["The plant is made of flat, green, oval pads.", "The pads have long spines and tiny hair-like spines called glochids.", "Big yellow flowers bloom in April, May and June.", "The fruit (tuna) is egg-shaped and turns dark purple-red."],
  part: "Young pads (nopales) and ripe fruit (tunas)",
  does: "Prickly pear has fed people in Texas for thousands of years. The pads are a green vegetable. The fruit is sweet, like a melon.",
  howto: [
   { name: "Clean and peel prickly pear fruit", time: "20 minutes", tools: ["Thick leather gloves", "Metal tongs", "Gas stove burner or grill", "Knife", "Cutting board", "Bowl"], need: ["6 ripe, dark purple prickly pear fruits"],
     steps: ["Put on thick leather gloves.", "Twist each ripe fruit off the pad with the tongs. Do not pull.", "Put the fruit in a paper bag.", "At home, hold one fruit with the tongs over the gas flame.", "Turn the fruit slowly until all the tiny spines burn off. You will see small sparks stop.", "Do the same for every fruit.", "Lay one fruit on the cutting board. Hold it with the tongs.", "Cut off both ends with the knife.", "Cut one line down the side, from end to end.", "Peel the skin off with the tip of the knife.", "Put the peeled fruit in the bowl.", "Eat it fresh. Spit out or swallow the hard seeds. Do not chew them."] }
  ],
  safe: "Always wear thick gloves. The tiny spines stick in skin and are hard to get out.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Common Texas food.",
  more: "Prickly pear pads and fruit are foods (Lady Bird Johnson Wildflower Center magazine; University of Nevada Extension). Burn or scrape off all glochids before you rinse or eat them. The fruit juice can stain hands and clothes.",
  sources: [L("OPEN3", "Prickly pear"), { t: "Lady Bird Johnson Wildflower Center: Don't Fear the Reaping (harvesting prickly pear)", u: "https://www.wildflower.org/magazine/native-plants/dont-fear-reaping" }, { t: "University of Nevada Extension: Eating Cactus, Prickly Pear for Food", u: "https://extension.unr.edu/publication.aspx?PubID=2157" }, U("OPEN3", "Prickly pear"), I(1492999, "Prickly pear")] },

{ id: "mesquite", name: "Honey Mesquite", sci: "Prosopis glandulosa", say: "mes-KEET", uses: ["food"],
  photos: ph("mesquite", ["Whole tree", "Flowers and leaves", "Seed pods"]),
  local: "USDA records it in Lampasas, Bell, Coryell, Mills and San Saba counties. iNaturalist has 15 sightings in Lampasas County.",
  where: "In pastures, on plains and along creeks.",
  when: "Pick pods in summer, when they are tan and dry and the seeds rattle inside.",
  spot: ["It is a thorny tree or bush. The thorns are up to 2 inches long.", "The leaves are bright green and feathery.", "Yellow flowers grow in long fuzzy spikes in spring.", "The pods are long, flat and tan, with bumps over each seed."],
  part: "Dry seed pods",
  does: "Native people dried and ground mesquite pods into a sweet flour. The flour tastes like caramel. The wood gives a smoky flavor to meat.",
  howto: [
   { name: "Make mesquite pod flour", time: "1 hour of work, plus 2 days of drying", tools: ["Paper grocery bag", "Baking sheet", "Blender", "Fine kitchen strainer", "Glass jar with a lid"], need: ["4 cups of dry tan mesquite pods"],
     steps: ["Pick pods from the tree when they are tan and dry. The seeds should rattle.", "Do not pick pods from the ground.", "Throw away any pod with black or gray spots.", "Rinse the pods in cool water.", "Spread the pods on the baking sheet.", "Let them dry in a sunny window for 2 days.", "Snap the pods into 1-inch pieces.", "Put 1 cup of pieces in the blender.", "Blend on high for 1 minute.", "Pour the powder through the fine strainer. The hard seeds stay in the strainer.", "Throw away the seeds and hard bits.", "Do the same with the rest of the pods.", "Put the flour in the jar. Close the lid. Write the date on it."] }
  ],
  safe: "Use only clean, dry pods with no black or gray spots.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional food.",
  more: "The Lady Bird Johnson Wildflower Center and the USDA plant guide describe mesquite pod meal or flour as a traditional food. Mesquite pods can be a problem for dogs if they eat a lot; keep your dog from eating fallen pods.",
  sources: [L("PRGL2", "Honey mesquite"), G("prgl2", "Honey mesquite"), U("PRGL2", "Honey mesquite"), I(1493134, "Honey mesquite")] },

{ id: "agarita", name: "Agarita", sci: "Mahonia (Berberis) trifoliolata", say: "ah-gah-REE-tah", uses: ["food"],
  photos: ph("agarita", ["Whole bush", "Yellow flowers", "Ripe red berries"]),
  local: "USDA records it in Bell and San Saba counties. iNaturalist has 44 sightings in Lampasas County.",
  where: "On rocky limestone hills, in open woods and in thickets.",
  when: "It blooms with yellow flowers in February and March. Pick the red berries from May to July.",
  spot: ["It is a gray-green bush, 3 to 6 feet tall.", "Each leaf has 3 parts. Each part has very sharp points, like holly.", "Small yellow flowers smell sweet in late winter.", "The berries are round, red and the size of a pea."],
  part: "Ripe red berries",
  does: "Agarita berries are sweet and tart. Texas families have made jelly and wine from them for a long time. Pioneers used the yellow root to make a yellow dye.",
  howto: [
   { name: "Pick agarita berries with a sheet", time: "30 minutes", tools: ["Old bed sheet", "Stick about 3 feet long", "Thick gloves", "Bowl"], need: ["A bush with ripe red berries"],
     steps: ["Put on thick gloves. The leaves are sharp.", "Lay the old sheet on the ground under the bush.", "Tap the branches with the stick 10 times.", "The ripe berries will fall on the sheet.", "Lift the corners of the sheet together.", "Pour the berries into the bowl.", "Pick out leaves, sticks and green berries.", "Rinse the berries in cool water."] },
   { name: "Make agarita juice for jelly", time: "45 minutes", tools: ["Large pot", "Potato masher", "Strainer lined with a clean cotton cloth", "Measuring cup"], need: ["4 cups agarita berries", "Water", "1 box of fruit pectin (from the store)", "Sugar (the amount on the pectin box)"],
     steps: ["Put 4 cups of berries in the pot.", "Add water until it just covers the berries.", "Bring it to a boil.", "Turn the heat to low. Cook for 15 minutes.", "Mash the berries with the potato masher.", "Pour it through the cloth-lined strainer into a bowl.", "Measure the juice with the measuring cup.", "Open the pectin box.", "Follow the jelly recipe on the paper in the box for the cups of juice you have."] }
  ],
  safe: "Use only the berries. Do not use the yellow root.",
  pharm: true, pharmWhy: "The yellow root has berberine. Berberine slowed the body's drug-processing enzymes (CYP enzymes) in a human study. Rilpivirine in Odefsey uses one of these enzymes.",
  look: [], lookTell: "",
  flags: { cyp: true }, ev: "traditional", evNote: "Traditional food.",
  more: "The berries are a traditional food for jelly (Lady Bird Johnson Wildflower Center). The root contains berberine. In a human study, repeated berberine slowed several drug-processing enzymes, including CYP3A4. Rilpivirine (in Odefsey) is processed by CYP3A. That is why this book says do not use the root, and ask your pharmacist first.",
  sources: [L("MATR3", "Agarita"), U("MATR3", "Agarita"), I(273862, "Agarita"), P("21870106", "Human study 2012: berberine slows drug-processing enzymes"), S.odefsey] },

{ id: "texas-persimmon", name: "Texas Persimmon", sci: "Diospyros texana", say: "per-SIM-un", uses: ["food"],
  photos: ph("texas-persimmon", ["Whole tree", "Leaves", "Ripe black fruit"]),
  local: "USDA records it in Bell, Burnet, Coryell and San Saba counties. iNaturalist has 24 sightings in Lampasas County.",
  where: "On rocky hillsides, in brushy places and in open woods.",
  when: "Pick fruit from late July to September, when it is black and soft.",
  spot: ["The bark is smooth and pale gray. It peels to show pink and white under it.", "The leaves are small, about 1 inch long, and rounded at the tip.", "Only female trees have fruit.", "The fruit is round, about 1 inch wide, and turns black when ripe."],
  part: "Ripe black fruit",
  does: "Texas persimmon fruit is sweet when it is soft and black. Some people say it tastes like prunes. Birds and deer love it too.",
  howto: [
   { name: "Eat fresh persimmons", time: "10 minutes", tools: ["Bowl", "Spoon"], need: ["10 soft, black persimmons"],
     steps: ["Pick only fruit that is black and soft when you press it.", "Leave green or hard fruit on the tree. It tastes very bitter.", "Rinse the fruit in cool water.", "Squeeze one fruit over the bowl. The pulp comes out.", "Pick out the seeds with the spoon.", "Eat the pulp with the spoon."] }
  ],
  safe: "The black juice stains hands and clothes. Wear old clothes.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional food.",
  more: "The Lady Bird Johnson Wildflower Center notes the fruit is edible once soft. The juice was used as a dye.",
  sources: [L("DITE3", "Texas persimmon"), U("DITE3", "Texas persimmon"), I(120505, "Texas persimmon")] },

{ id: "purple-coneflower", name: "Narrowleaf Purple Coneflower", sci: "Echinacea angustifolia", say: "ek-in-AY-shah", uses: ["everyday"],
  photos: ph("purple-coneflower", ["Whole plants", "Flower", "Flower from the side"]),
  local: "USDA records it in Burnet County. iNaturalist has sightings in the Lampasas area. It is not common here.",
  where: "On rocky prairies and open hillsides.",
  when: "It blooms in May, June and July.",
  spot: ["The flower has pale pink-purple petals that hang down.", "The center is a spiny brown-orange cone.", "The leaves are long, narrow and rough, like sandpaper.", "It grows 1 to 2 feet tall."],
  part: "Root (traditional). Please leave wild plants in the ground.",
  does: "Plains tribes used coneflower root for many problems. Today people use echinacea for colds. This plant is not common here, so please leave wild plants growing.",
  howto: [
   { name: "Grow your own coneflower instead of digging wild ones", time: "20 minutes to plant", tools: ["Hand trowel", "Watering can"], need: ["1 small Echinacea angustifolia plant from a native plant nursery"],
     steps: ["Buy 1 small plant from a native plant nursery.", "Pick a sunny spot with dry, rocky soil.", "Dig a hole as deep as the pot.", "Take the plant out of the pot.", "Set it in the hole.", "Fill the hole with soil.", "Press the soil down with your hands.", "Water it with 1 watering can of water.", "Water it 1 time a week for the first month.", "Enjoy the flowers. Ask your pharmacist before you use any echinacea product."] }
  ],
  safe: "Do not dig wild coneflower. It is uncommon here.",
  pharm: true, pharmWhy: "Echinacea was studied with two other HIV medicines. It did not change them in a big way, but it has not been studied with Odefsey.",
  look: [], lookTell: "",
  flags: { asteraceae: true }, ev: "limited", evNote: "May slightly lower the chance of a cold. Not studied with Odefsey.",
  more: "NCCIH says echinacea may slightly lower the chance of catching a cold, and it is unclear whether it shortens a cold. Two small studies in people with HIV tested echinacea with etravirine and with darunavir/ritonavir. Neither study tested rilpivirine or Odefsey. Echinacea is in the daisy family and can cause allergic reactions.",
  sources: [L("ECAN2", "Narrowleaf purple coneflower"), U("ECAN2", "Narrowleaf purple coneflower"), I(162167, "Narrowleaf purple coneflower", true), N("echinacea", "Echinacea"), S.echEtr, S.echDrv] },

{ id: "plantain", name: "Plantain (Wild Plantain)", sci: "Plantago lanceolata, P. rhodosperma and P. virginica", say: "PLAN-tin", uses: ["skin", "bugs"],
  photos: ph("plantain", ["Whole plant", "Leaves", "Flower spike"]),
  local: "USDA records redseed plantain in Lampasas and Bell counties, and Virginia plantain in Burnet and Coryell counties. Narrowleaf plantain has been seen in Lampasas County (iNaturalist).",
  where: "In lawns, along paths, in pastures and on roadsides.",
  when: "Pick leaves from March to June, while they are green and soft.",
  spot: ["The leaves grow in a flat ring (a rosette) on the ground.", "Each leaf has 3 to 5 strong lines (veins) that run from end to end.", "Tear a leaf slowly. You will see thin strings, like celery.", "Thin flower spikes stand up from the middle."],
  part: "Fresh leaves",
  does: "Plantain is a well-loved first-aid plant. People chew or crush the fresh leaf and put it on bug bites, stings and small scrapes.",
  howto: [
   { name: "Plantain leaf poultice for a bite or sting", time: "15 minutes", tools: ["Clean cutting board", "Metal spoon", "Bandage or clean cloth"], need: ["2 fresh plantain leaves", "Clean water"],
     steps: ["Wash your hands with soap and water.", "Wash the bite with clean water.", "Pick 2 fresh plantain leaves from a place with no weed spray.", "Rinse the leaves in clean water.", "Lay the leaves on the cutting board.", "Press the leaves with the back of the spoon 10 times until they are wet and dark green.", "Lay the wet leaves on the bite.", "Hold them on with the bandage or cloth.", "Leave them on for 10 minutes.", "Throw the leaves away."] }
  ],
  safe: "Do not pick plants from yards or roadsides that may have weed spray.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional use. Lab and animal studies only for skin.",
  more: "The European Medicines Agency lists narrowleaf plantain leaf as a traditional herbal medicine for sore mouth and throat and for coughs. A 2023 review of lab studies reports antimicrobial and other effects of extracts from broadleaf plantain (Plantago major), a related species. These were not studies of leaf poultices on people.",
  sources: [L("PLRH", "Redseed plantain"), U("PLRH", "Redseed plantain"), U("PLVI", "Virginia plantain"), I(53178, "Narrowleaf plantain"), E("plantaginis-lanceolatae-folium", "Narrowleaf plantain leaf"), P("37631007", "Antimicrobial and Other Biomedical Properties of Extracts from Plantago major (review, 2023)")] },

{ id: "wild-onion", name: "Drummond's Wild Onion", sci: "Allium drummondii", say: "AL-ee-um druh-MUN-dee-eye", uses: ["food"],
  photos: ph("wild-onion", ["Whole plant", "Flowers"]),
  local: "USDA records it in all 7 counties: Lampasas, Bell, Burnet, Coryell, Hamilton, Mills and San Saba. iNaturalist has 11 sightings in Lampasas County.",
  where: "In prairies, pastures and on rocky ground.",
  when: "It blooms in March, April and May. Pick leaves in spring.",
  spot: ["The leaves are thin, flat and grass-like.", "Small white or pink flowers grow in a round cluster on top of a bare stem.", "THE SMELL TEST: crush a leaf. It MUST smell like onion. No onion smell means DO NOT PICK."],
  part: "Leaves and small bulbs",
  does: "Wild onion is a spring food. The Cheyenne boiled wild onion with meat for flavor.",
  howto: [
   { name: "The onion smell test (do this every time)", time: "1 minute", tools: ["Your hands"], need: ["1 leaf from the plant"],
     steps: ["Pick 1 leaf.", "Crush the leaf between your fingers.", "Smell your fingers.", "If it smells like onion, it may be wild onion.", "If it does NOT smell like onion, put it down. Do not eat it.", "Wash your hands before you test the next plant, so the old onion smell does not fool you."] },
   { name: "Wild onion in scrambled eggs (a food recipe)", time: "15 minutes", tools: ["Skillet", "Knife", "Cutting board", "Spatula", "Bowl", "Fork"], need: ["10 wild onion leaves that passed the smell test", "3 eggs", "1 teaspoon butter", "1 pinch of salt"],
     steps: ["Rinse the onion leaves in cool water.", "Cut the leaves into pieces about as long as your fingernail.", "Crack 3 eggs into the bowl.", "Beat the eggs with the fork for 30 seconds.", "Melt 1 teaspoon of butter in the skillet on medium heat.", "Put the onion pieces in the skillet. Stir for 1 minute.", "Pour in the eggs.", "Stir with the spatula until the eggs are firm and not wet.", "Add 1 pinch of salt.", "Turn off the heat. Put the eggs on a plate."] }
  ],
  safe: "No onion smell means DO NOT PICK.",
  look: ["death-camas", "crow-poison"], lookTell: "Death camas and crow poison look like wild onion. They do NOT smell like onion. Always do the smell test.",
  flags: {}, ev: "traditional", evNote: "Traditional food.",
  more: "The Lady Bird Johnson Wildflower Center notes the Cheyenne boiled wild onion with meat, and warns that many bulb plants look like wild onions and some are toxic.",
  sources: [L("ALDR", "Drummond's onion"), U("ALDR", "Drummond's onion"), I(128731, "Drummond's onion"), L("ALCA3", "Meadow garlic (warning about look-alikes)")] },

{ id: "meadow-garlic", name: "Meadow Garlic", sci: "Allium canadense", say: "AL-ee-um kan-ah-DEN-see", uses: ["bugs", "food"],
  photos: ph("meadow-garlic", ["Flower head", "Flowers and bulblets", "Bulblets"]),
  local: "USDA records it in Lampasas, Bell, Burnet and Mills counties.",
  where: "In open woods and prairies.",
  when: "It blooms in May, June and July. Pick leaves and small bulbs in spring.",
  spot: ["The leaves are thin and grass-like.", "On top of the stem is a cluster of tiny bulbs (bulblets), sometimes with pink or white flowers.", "THE SMELL TEST: crush a leaf. It MUST smell like garlic or onion."],
  part: "Bulbs and leaves",
  does: "Meadow garlic is a wild food. People crushed the bulbs and put them on insect stings.",
  howto: [
   { name: "Crushed bulb for an insect sting (traditional)", time: "10 minutes", tools: ["Clean cutting board", "Metal spoon", "Clean cloth"], need: ["1 meadow garlic bulb that passed the smell test"],
     steps: ["Do the smell test. It must smell like garlic or onion.", "Rinse the bulb in clean water.", "Lay the bulb on the cutting board.", "Press it with the back of the spoon until it is mashed.", "Lay the mash on the sting.", "Leave it on for 5 minutes.", "Wipe it off with the clean cloth.", "If your skin burns or turns red, wash it off at once with soap and water."] }
  ],
  safe: "No onion or garlic smell means DO NOT PICK.",
  look: ["death-camas", "crow-poison"], lookTell: "Death camas and crow poison do NOT smell like onion or garlic. Always do the smell test.",
  flags: {}, ev: "traditional", evNote: "Traditional use only.",
  more: "The Lady Bird Johnson Wildflower Center reports crushed bulbs applied to insect stings, and bulbs eaten raw. It also warns that many bulb plants look like wild onions and some are toxic. Garlic-family plants are toxic to dogs; do not feed it to your dog.",
  sources: [L("ALCA3", "Meadow garlic"), U("ALCA3", "Meadow garlic"), I(126641, "Meadow garlic", true), ASPCA_FOODS] },

{ id: "mullein", name: "Mullein", sci: "Verbascum thapsus", say: "MULL-in", uses: ["everyday", "skin"],
  photos: ph("mullein", ["Whole plant", "Soft leaves", "Flowers"]),
  local: "USDA records it in Mills County. iNaturalist has 11 sightings in Lampasas County. It came from Europe long ago.",
  where: "In dry fields, along roads and in disturbed, rocky ground.",
  when: "Leaves grow all year. The tall flower stalk blooms in summer. Pick flowers when they are open.",
  spot: ["The first year it is a flat ring of big, gray-green leaves.", "The leaves feel very soft and fuzzy, like flannel.", "The second year it sends up 1 tall stalk, up to 6 feet high.", "Small yellow flowers open on the stalk."],
  part: "Flowers and leaves",
  does: "Mullein is a soft, gentle plant. In Europe, people make a tea from the flowers for a cough and a sore throat.",
  howto: [
   { name: "Dry mullein flowers", time: "10 minutes of work, plus 3 days of drying", tools: ["Paper plate", "Glass jar with a lid"], need: ["Open yellow mullein flowers"],
     steps: ["Pick open yellow flowers on a dry, sunny morning.", "Spread them on the paper plate in one layer.", "Put the plate in a dry room out of the sun.", "Wait 3 days.", "Touch a flower. If it is crisp, it is dry.", "Put the dry flowers in the jar.", "Close the lid. Write the name and date on it."] },
   { name: "Mullein flower tea (traditional)", time: "20 minutes", tools: ["Mug", "Kettle", "Coffee filter or clean cotton cloth"], need: ["Dried mullein flowers", "1 cup water"],
     steps: ["There is no verified amount for you. Ask your pharmacist how much to use.", "Heat 1 cup of water until it bubbles.", "Put the dried flowers in the mug.", "Pour the hot water over them.", "Set a timer for 10 minutes.", "Pour the tea through a coffee filter. The filter catches tiny hairs that can scratch your throat.", "Wait until the tea is warm, not hot, before you drink."] }
  ],
  safe: "Always strain mullein tea through a coffee filter.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional use only.",
  more: "The European Medicines Agency lists mullein flower as a traditional herbal medicine for cough related to colds. There are no strong studies in people.",
  sources: [E("verbasci-flos", "Mullein flower"), U("VETH", "Common mullein"), I(59029, "Common mullein")] },

{ id: "horehound", name: "Horehound", sci: "Marrubium vulgare", say: "HOR-hound", uses: ["everyday"],
  photos: ph("horehound", ["Whole plant", "Leaves", "Flowers in rings"]),
  local: "USDA records it in Lampasas, Bell, Burnet and San Saba counties. iNaturalist has 17 sightings in Lampasas County.",
  where: "In pastures, old corrals, roadsides and dry, disturbed ground.",
  when: "Pick the leafy tops in spring and early summer, before the burrs get hard.",
  spot: ["The stem is square.", "The leaves are gray-green, wrinkled and fuzzy.", "Small white flowers grow in rings around the stem.", "Later the flower rings turn into small burrs that stick to clothes.", "Crush a leaf. It smells strong and bitter."],
  part: "Leafy tops",
  does: "Horehound is an old cough plant. People made bitter teas and hard candy from it for coughs.",
  howto: [
   { name: "Dry horehound leaves", time: "10 minutes of work, plus 7 days of drying", tools: ["Scissors", "String", "Paper bag", "Glass jar with a lid"], need: ["10 leafy horehound stems"],
     steps: ["Cut the top 6 inches of 10 stems.", "Tie the cut ends together with string.", "Put the leafy ends in a paper bag.", "Hang the bag upside down in a dry room.", "Wait 7 days.", "Strip the dry leaves into the jar.", "Close the lid. Write the name and date on it.", "Ask your pharmacist how much to use in a tea. There is no verified amount for you."] }
  ],
  safe: "",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional use only.",
  more: "The European Medicines Agency lists horehound as a traditional herbal medicine for cough and for mild stomach upset. There are no strong studies in people.",
  sources: [E("marrubii-herba", "Horehound"), U("MAVU", "Horehound"), I(54605, "Horehound")] },

{ id: "elderberry", name: "Elderberry", sci: "Sambucus nigra subsp. canadensis", say: "EL-der-bear-ee", uses: ["food", "everyday"],
  photos: ph("elderberry", ["Whole bush", "Leaves", "Flowers", "Ripe berries"]),
  local: "USDA records it in Bell County. iNaturalist has a sighting in Lampasas County.",
  where: "Along creeks, in wet ditches and at the edges of thickets.",
  when: "Flowers bloom in May and June. Pick berries in summer, when every berry in the cluster is dark purple-black.",
  spot: ["It is a bush up to 12 feet tall with many stems.", "Each leaf has 5 to 11 leaflets with fine teeth on the edges.", "Leaves grow in pairs, across from each other.", "Tiny white flowers make wide, flat clusters, up to 10 inches across.", "Ripe berries are small, round and dark purple-black, in wide hanging clusters.", "The stems have soft white centers."],
  part: "Ripe berries (always cooked). Flowers.",
  does: "Elderberry is a much-loved old plant. People cook the ripe berries into jelly, pies and syrup. People make tea from the flowers for colds.",
  howto: [
   { name: "Cook elderberries for jelly", time: "1 hour", tools: ["Large pot", "Fork", "Potato masher", "Strainer lined with a clean cotton cloth", "Measuring cup"], need: ["4 cups ripe dark elderberries, with all stems removed", "Water", "1 box of fruit pectin (from the store)", "Sugar (the amount on the pectin box)"],
     steps: ["Cut off whole berry clusters that are all dark purple-black.", "Pull the berries off the stems with a fork.", "Throw away all stems, leaves and green or red berries.", "Rinse the berries in cool water.", "Put 4 cups of berries in the pot.", "Add water until it just covers the berries.", "Bring it to a boil.", "Turn the heat to low. Cook for 15 minutes.", "Mash the berries.", "Pour through the cloth-lined strainer into a bowl.", "Measure the juice.", "Follow the jelly recipe on the paper inside the pectin box."] }
  ],
  safe: "Never eat raw berries, green berries, leaves, stems or roots. Always cook ripe berries.",
  look: ["water-hemlock", "poison-hemlock", "pokeweed"], lookTell: "Water hemlock and poison hemlock also have flat white flower clusters. Elderberry is a woody bush with toothed leaflets in pairs. Pokeweed berries hang in a long single line on a pink stem. Elderberries grow in a wide, flat cluster.",
  flags: {}, ev: "limited", evNote: "Some small studies for colds and flu. Results are not clear.",
  more: "The Lady Bird Johnson Wildflower Center says elderberries are not edible fresh and raw, and that leaves, twigs, roots and unripe fruit are poisonous. NCCIH says raw or unripe elderberries and the leaves and stems contain cyanide-producing substances that can cause nausea, vomiting and diarrhea. NCCIH says only a small number of studies have looked at elderberry for colds and flu. The European Medicines Agency lists elder flower as a traditional herbal medicine for colds. There is no verified amount of flower tea for you; ask your pharmacist.",
  sources: [L("SANIC4", "Common elderberry"), U("SANIC4", "Elderberry"), I(84300, "Elderberry"), N("european-elder", "European Elder (Elderberry)"), E("sambuci-flos", "Elder flower")] },

{ id: "black-willow", name: "Black Willow", sci: "Salix nigra", say: "SAY-licks NYE-grah", uses: ["pain"],
  photos: ph("black-willow", ["Trees by a creek", "Narrow leaves", "Flowers (catkins)"]),
  local: "USDA records it in Lampasas, Bell, Burnet and San Saba counties. iNaturalist has a sighting in Lampasas County.",
  where: "On creek banks, by stock tanks and in low, wet ground.",
  when: "Collect bark in spring, from branches that have already fallen or were cut.",
  spot: ["It always grows near water.", "The leaves are long and thin, like a narrow knife, with fine teeth.", "The bark on old trunks is dark and deeply cracked.", "Fuzzy yellow-green flower spikes (catkins) come out in spring."],
  part: "Bark",
  does: "Willow bark is the old pain plant. People made willow bark tea for stiff joints and pain. Aspirin was first made from a chemical found in willow.",
  howto: [
   { name: "Collect and dry willow bark from a fallen branch", time: "30 minutes of work, plus 7 days of drying", tools: ["Pruning saw", "Vegetable peeler or small knife", "Baking sheet", "Glass jar with a lid"], need: ["1 fresh willow branch about as thick as your thumb"],
     steps: ["Do not cut bark from a living trunk. It can kill the tree.", "Use a branch that fell in a storm, or ask the landowner to cut 1 branch.", "Cut the branch into pieces 6 inches long.", "Peel the bark off with the vegetable peeler.", "Spread the bark strips on the baking sheet.", "Let them dry in a dry room for 7 days.", "Snap a strip. If it breaks with a snap, it is dry.", "Put the dry bark in the jar. Write the name and date on it.", "Ask your pharmacist before you make a tea. There is no verified amount for you."] }
  ],
  safe: "Do not use willow bark if aspirin is not safe for you.",
  pharm: true, pharmWhy: "Willow bark has salicylates, like aspirin. Odefsey's label warns that pain pills like NSAIDs can raise kidney risk with tenofovir. Willow may also raise bleeding risk.",
  look: [], lookTell: "",
  flags: { salicylate: true, bleeding: true, kidney: true }, ev: "limited", evNote: "Some studies in people for back pain used standardized extracts, not home bark.",
  more: "A Cochrane review found some evidence that standardized willow bark extracts helped short-term low-back pain. Home-dried bark has an unknown amount of salicin. The European Medicines Agency says not to use willow bark if you are allergic to salicylates. The USDA plant guide reports willow bark tea for stiff joints and rheumatic pains.",
  sources: [G("sani", "Black willow"), L("SANI", "Black willow"), U("SANI", "Black willow"), I(54847, "Black willow"), S.emaSalix, S.cochraneBack, S.odefsey] },

{ id: "pecan", name: "Pecan", sci: "Carya illinoinensis", say: "pih-KAHN", uses: ["food"],
  photos: ph("pecan", ["Whole tree", "Leaves and flowers", "Nut in its husk"]),
  local: "USDA records it in Lampasas, Bell and Mills counties. iNaturalist has sightings in Lampasas County.",
  where: "On creek and river bottoms, in rich, deep soil.",
  when: "Pick up nuts from October to December, after the green husks split open.",
  spot: ["It is a very tall tree.", "Each leaf has 9 to 17 long, pointed leaflets.", "The nut grows inside a green husk with 4 seams.", "The husk turns brown and splits open in fall."],
  part: "Nuts",
  does: "The pecan is the state tree of Texas. The nuts are a rich, healthy food.",
  howto: [
   { name: "Toasted pecans (a food recipe)", time: "20 minutes", tools: ["Nutcracker", "Bowl", "Baking sheet", "Oven", "Oven mitt"], need: ["2 cups pecans still in the shell"],
     steps: ["Pick up pecans with brown, split husks from under the tree.", "Throw away nuts with holes or dark stains.", "Crack each nut with the nutcracker.", "Pull out the nut meat. Put it in the bowl.", "Turn the oven to 350 degrees.", "Spread the nut meat on the baking sheet in one layer.", "Bake for 8 minutes.", "Take the sheet out with the oven mitt.", "Let the nuts cool for 10 minutes before you eat them."] }
  ],
  safe: "Skip pecans if you are allergic to tree nuts.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Food.",
  more: "The Lady Bird Johnson Wildflower Center lists the fruits as food. Pecans are a common food. Moldy nuts should be thrown away.",
  sources: [L("CAIL2", "Pecan"), U("CAIL2", "Pecan"), I(67593, "Pecan")] },

{ id: "cottonwood", name: "Eastern Cottonwood", sci: "Populus deltoides", say: "KOT-un-wood", uses: ["pain"],
  photos: ph("cottonwood", ["Whole tree", "Leaf", "Spring flowers (catkins)"]),
  local: "USDA records it in Bell and San Saba counties.",
  where: "On creek and river banks, in rich bottomland.",
  when: "Collect bark from fallen branches in spring.",
  spot: ["It is a very big tree near water.", "The leaves are shaped like a triangle, with rough teeth on the edges.", "The leaf stem is flat, so the leaves flutter in the wind.", "In late spring it drops white, cottony seeds."],
  part: "Bark",
  does: "Cottonwood bark has an aspirin-like chemical, like willow. Native people made bark tea for heartburn and as a tonic.",
  howto: [
   { name: "Collect bark from a fallen cottonwood branch", time: "30 minutes of work, plus 7 days of drying", tools: ["Pruning saw", "Vegetable peeler", "Baking sheet", "Glass jar with a lid"], need: ["1 fresh fallen cottonwood branch"],
     steps: ["Only use a branch that has already fallen, or ask the landowner.", "Cut the branch into pieces 6 inches long.", "Peel the bark off with the vegetable peeler.", "Spread the bark on the baking sheet.", "Dry it for 7 days in a dry room.", "Put the dry bark in the jar. Write the name and date on it.", "Ask your pharmacist before you use it. There is no verified amount for you."] }
  ],
  safe: "Do not use it if aspirin is not safe for you.",
  pharm: true, pharmWhy: "Cottonwood bark has an aspirin-like chemical. Aspirin-type pain medicines can raise kidney and bleeding risks.",
  look: [], lookTell: "",
  flags: { salicylate: true, bleeding: true, kidney: true }, ev: "traditional", evNote: "Traditional use only.",
  more: "The Lady Bird Johnson Wildflower Center reports bark teas for heartburn and as a tonic, and notes the bark contains an aspirin-like compound (Foster and Duke). No studies in people were found.",
  sources: [L("PODE3", "Eastern cottonwood"), U("PODE3", "Eastern cottonwood"), I(52119, "Eastern cottonwood", true)] },

{ id: "flameleaf-sumac", name: "Prairie Flameleaf Sumac", sci: "Rhus lanceolata", say: "ROOS lan-see-oh-LAH-tah", uses: ["food"],
  photos: ph("flameleaf-sumac", ["Bush in fall", "Fall leaves"]),
  local: "USDA records it in Lampasas, Bell, Burnet, Coryell, Mills and San Saba counties. iNaturalist has 14 sightings in Lampasas County.",
  where: "On rocky limestone hills and in grasslands.",
  when: "Pick the red berry clusters in September and October.",
  spot: ["It is a small tree or bush up to 20 feet tall.", "Each leaf has 13 or more narrow, shiny leaflets.", "The leaf stem has thin green wings between the leaflets.", "White flowers bloom in July and August.", "Cone-shaped clusters of fuzzy, dark red berries come in fall.", "The leaves turn bright red and orange in fall."],
  part: "Red berry clusters",
  does: "The red berries taste sour, like lemon. People soak them in water to make a pink drink called sumac-ade.",
  howto: [
   { name: "Sumac-ade (a food drink)", time: "45 minutes", tools: ["Large bowl", "Clean cotton cloth or coffee filter", "Pitcher", "Spoon"], need: ["4 red sumac berry clusters", "4 cups cool water", "2 tablespoons honey or sugar (if you want it)"],
     steps: ["Cut 4 red berry clusters on a dry day. Rain washes away the sour taste.", "Lick a berry. It should taste sour like lemon.", "Shake the clusters to knock off bugs.", "Put the clusters in the large bowl.", "Pour 4 cups of cool water over them. Do not use hot water. Hot water makes it bitter.", "Rub the berries in the water with your hands for 1 minute.", "Let it soak for 30 minutes.", "Pour the water through the cloth into the pitcher. The cloth catches the tiny hairs.", "Stir in 2 tablespoons of honey or sugar if you want it.", "Pour into a glass and drink it cold."] }
  ],
  safe: "Only pick sumac with RED berries. Poison ivy has white berries.",
  look: ["poison-ivy"], lookTell: "Poison ivy has only 3 leaflets on each leaf and white or gray berries. Flameleaf sumac has 13 or more leaflets and red berries.",
  flags: {}, ev: "traditional", evNote: "Traditional food drink.",
  more: "The Lady Bird Johnson Wildflower Center says the fruit soaked in water makes a lemony drink called sumac-ade. Sumac is in the same family as poison ivy and cashews; skip it if you are allergic to cashews or mangoes.",
  sources: [L("RHLA3", "Prairie flameleaf sumac"), U("RHLA3", "Prairie flameleaf sumac"), I(167826, "Prairie flameleaf sumac")] },

{ id: "dandelion", name: "Dandelion", sci: "Taraxacum officinale", say: "DAN-dee-ly-un", uses: ["food"],
  photos: ph("dandelion", ["Whole plant", "Leaves", "Flowers"]),
  local: "USDA records it in Bell County. iNaturalist has a sighting in Lampasas County.",
  where: "In lawns, yards, fields and along sidewalks.",
  when: "Pick young leaves in early spring, before the flowers open. Young leaves taste less bitter.",
  spot: ["The leaves grow in a flat ring on the ground.", "Each leaf has deep, sharp teeth on the edges.", "Each flower stem is hollow and has 1 yellow flower.", "Break a stem. White milky juice comes out.", "The flower turns into a white puffball."],
  part: "Young leaves and flowers",
  does: "Dandelion is a common food plant. People eat the young leaves as greens. The leaves and root were used in old remedies for the stomach and liver.",
  howto: [
   { name: "Cooked dandelion greens (a food recipe)", time: "15 minutes", tools: ["Skillet", "Colander", "Knife", "Cutting board", "Spatula"], need: ["2 cups young dandelion leaves", "1 tablespoon olive oil", "1 pinch of salt"],
     steps: ["Pick young leaves from a yard with no weed spray.", "Rinse the leaves 2 times in cool water.", "Shake off the water in the colander.", "Cut the leaves into pieces 2 inches long.", "Heat 1 tablespoon of olive oil in the skillet on medium heat.", "Put the leaves in the skillet.", "Stir with the spatula for 3 minutes, until the leaves are soft and dark green.", "Add 1 pinch of salt.", "Turn off the heat. Put the greens on a plate."] }
  ],
  safe: "Do not pick from lawns or roadsides that may have weed spray.",
  look: [], lookTell: "",
  flags: { asteraceae: true }, ev: "insufficient", evNote: "Food use is likely safe. Not enough studies for health uses.",
  more: "NCCIH says dandelion in food amounts is likely safe, and that there is not enough evidence for its health uses. NCCIH notes dandelion may cause allergic reactions in some people. The European Medicines Agency lists dandelion as a traditional herbal medicine for mild digestive problems.",
  sources: [N("dandelion", "Dandelion"), E("taraxaci-radix-cum-herba", "Dandelion root and herb"), U("TAOF", "Common dandelion"), I(967514, "Dandelion")] },

{ id: "goldenrod", name: "Tall Goldenrod", sci: "Solidago altissima", say: "GOLD-un-rod", uses: ["everyday"],
  photos: ph("goldenrod", ["Patch of plants", "Leaves on the stem", "Flower plume"]),
  local: "USDA records it in Bell and Coryell counties.",
  where: "Along roads, in old fields, prairies and open woods.",
  when: "It blooms in late summer and fall. Pick the leafy tops when the flowers are just opening.",
  spot: ["It grows 3 to 6 feet tall in big patches.", "Many narrow leaves grow up the stem.", "Each leaf has 3 main veins.", "Tiny yellow flowers grow on arching, one-sided plumes at the top."],
  part: "Leafy flowering tops",
  does: "In Europe, people make a goldenrod tea to help the body pass water.",
  howto: [
   { name: "Dry goldenrod tops", time: "10 minutes of work, plus 7 days of drying", tools: ["Scissors", "String", "Paper bag", "Glass jar with a lid"], need: ["10 goldenrod stems with flowers just opening"],
     steps: ["Cut the top 8 inches of 10 stems.", "Tie the cut ends together with string.", "Put the flower ends in a paper bag.", "Hang the bag upside down in a dry room.", "Wait 7 days.", "Strip the dry leaves and flowers into the jar.", "Close the lid. Write the name and date on it.", "Ask your pharmacist before you make a tea. There is no verified amount for you."] }
  ],
  safe: "Goldenrod makes you pass more water. Ask your doctor if you have kidney problems.",
  look: [], lookTell: "",
  flags: { asteraceae: true, kidney: true }, ev: "traditional", evNote: "Traditional use only.",
  more: "The European Medicines Agency lists European goldenrod (Solidago virgaurea, a related species) as a traditional herbal medicine to increase urine flow in minor urinary complaints. Tall goldenrod was not studied. Goldenrod is in the daisy family.",
  sources: [L("SOAL6", "Tall goldenrod"), U("SOAL6", "Tall goldenrod"), E("solidaginis-virgaureae-herba", "European goldenrod")] },

{ id: "hackberry", name: "Sugar Hackberry (Sugarberry)", sci: "Celtis laevigata", say: "HACK-bear-ee", uses: ["food"],
  photos: ph("hackberry", ["Whole tree", "Leaf", "Warty bark"]),
  local: "USDA records it in Burnet, Coryell and Mills counties. iNaturalist has 7 sightings in Lampasas County.",
  where: "Along creeks, in thickets and open woods. It also grows on fence lines.",
  when: "Pick ripe berries in fall and winter, when they are orange-red to dark purple.",
  spot: ["The bark is smooth and gray with corky bumps (warts).", "The leaves are long and pointed, and the 2 sides of the leaf base are not even.", "The berries are small and round, about the size of a pea.", "Each berry has a big, hard seed and a thin, sweet skin."],
  part: "Ripe berries",
  does: "The Comanche beat hackberries to a pulp, mixed it with fat, rolled it into balls and roasted them. Other tribes ate the berries fresh.",
  howto: [
   { name: "Eat ripe hackberries", time: "10 minutes", tools: ["Bowl"], need: ["1 handful ripe, dark hackberries"],
     steps: ["Pick berries that are orange-red or dark purple.", "Rinse them in cool water.", "Put 1 berry in your mouth.", "Suck the thin sweet skin off the hard seed.", "Spit out the seed. It is very hard. Do not bite it."] }
  ],
  safe: "",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional food.",
  more: "The USDA plant guide reports that the Comanche, Acoma, Navajo and Tewa ate sugarberry fruit.",
  sources: [G("cela", "Sugarberry"), U("CELA", "Sugarberry"), I(81792, "Sugarberry")] },

{ id: "red-mulberry", name: "Red Mulberry", sci: "Morus rubra", say: "MULL-bear-ee", uses: ["food"],
  photos: ph("red-mulberry", ["Whole tree", "Leaves and fruit", "Ripe berries"]),
  local: "USDA records it in Bell, Burnet and Coryell counties.",
  where: "In shady woods, along creeks and in ravines.",
  when: "Pick berries in late spring and early summer, when they are dark purple-black and soft.",
  spot: ["It is a small tree.", "The leaves are big and rough on top, with teeth on the edges.", "Some leaves have 2 or 3 lobes, like a mitten.", "Break a leaf stem. Milky sap comes out.", "The berries look like long blackberries."],
  part: "Ripe berries",
  does: "The Comanche ate red mulberries as food. The ripe berries are sweet and juicy.",
  howto: [
   { name: "Pick and eat ripe mulberries", time: "20 minutes", tools: ["Old bed sheet", "Bowl"], need: ["A tree with dark, ripe berries"],
     steps: ["Lay the old sheet on the ground under the branches.", "Shake 1 branch gently.", "Ripe berries will fall on the sheet.", "Pick out only dark purple-black berries.", "Leave red or green berries. They can upset your stomach.", "Rinse the berries in cool water.", "Eat them fresh within 2 days. Keep them in the fridge."] }
  ],
  safe: "Eat only ripe, dark berries. Unripe berries and the milky sap can upset your stomach.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional food.",
  more: "The USDA plant guide reports the Comanche used the fruit as food. The Lady Bird Johnson Wildflower Center warns that unripe fruit and milky sap have low toxicity and can cause stomach upset.",
  sources: [G("moru2", "Red mulberry"), L("MORU2", "Red mulberry"), U("MORU2", "Red mulberry"), I(54801, "Red mulberry", true)] },

{ id: "heartleaf-nettle", name: "Heartleaf Nettle", sci: "Urtica chamaedryoides", say: "ur-TEE-kah", uses: ["pain", "food"],
  photos: ph("heartleaf-nettle", ["Whole plant"]),
  local: "USDA records it in Bell County. iNaturalist has a sighting in Lampasas County.",
  where: "In shady, moist places by creeks and under trees.",
  when: "Look for young plants from February to April.",
  spot: ["It is a small plant, about 1 foot tall.", "The leaves are shaped like a heart, with teeth on the edges.", "Leaves grow in pairs, across from each other.", "The stem and leaves have tiny stinging hairs.", "If you touch it, your skin stings and itches for about 1 hour."],
  part: "Young leaves",
  does: "Heartleaf nettle is a small Texas cousin of stinging nettle. Stinging nettle is an old spring green and an old joint-pain plant. See the Stinging Nettle herb page for more.",
  howto: [
   { name: "Pick nettle safely", time: "15 minutes", tools: ["Thick rubber or leather gloves", "Long sleeves", "Scissors", "Paper bag"], need: ["A patch of young nettle"],
     steps: ["Put on long sleeves.", "Put on thick gloves.", "Hold the top of 1 plant with your glove.", "Cut off the top 4 leaves with the scissors.", "Drop the leaves in the paper bag.", "Keep your gloves on until the leaves are cooked or dried.", "Cooking or drying the leaves stops the sting.", "Ask your pharmacist before you use nettle as a tea. There is no verified amount for you."] }
  ],
  safe: "Always wear gloves.",
  look: [], lookTell: "",
  flags: {}, ev: "insufficient", evNote: "One small study of nettle stings for joint pain. Not strong evidence.",
  more: "The European Medicines Agency lists stinging nettle leaf (Urtica dioica) for traditional use. A small 1999 exploratory study looked at nettle stings on the skin for thumb and finger joint pain. Heartleaf nettle itself has not been studied.",
  sources: [U("URCH3", "Heartleaf nettle"), I(170079, "Heartleaf nettle"), S.emaNettle, S.nettleSting] },

{ id: "texas-redbud", name: "Texas Redbud", sci: "Cercis canadensis var. texensis", say: "RED-bud", uses: ["food"],
  photos: ph("texas-redbud", ["Tree in bloom", "Flowers"]),
  local: "USDA records it in Lampasas, Bell, Coryell, Mills and San Saba counties. iNaturalist has 6 sightings in Lampasas County.",
  where: "On rocky limestone hillsides and canyon slopes.",
  when: "It blooms in March and April, before the leaves come out.",
  spot: ["It is a small tree.", "In March, the bare branches are covered with small pink-purple flowers.", "The leaves are round, shiny and thick, shaped like a heart.", "Flat brown seed pods hang down in summer."],
  part: "Flowers",
  does: "Redbud flowers are a spring food. They taste a little sour. In Mexico people fry the flowers. People also add them to salads.",
  howto: [
   { name: "Redbud flowers on a salad (a food recipe)", time: "15 minutes", tools: ["Bowl", "Colander"], need: ["1 cup redbud flowers", "2 cups salad greens", "2 tablespoons salad dressing"],
     steps: ["Pick 1 cup of open pink flowers. Pull them off the branch with your fingers.", "Rinse the flowers in the colander with cool water.", "Shake off the water.", "Put 2 cups of salad greens in the bowl.", "Add 2 tablespoons of salad dressing.", "Stir the salad.", "Sprinkle the flowers on top.", "Eat it the same day."] }
  ],
  safe: "Eat only the flowers.",
  look: [], lookTell: "",
  flags: {}, ev: "traditional", evNote: "Traditional food.",
  more: "The Lady Bird Johnson Wildflower Center says the flowers are fried in Mexico, and are sour and sometimes pickled for salads.",
  sources: [L("CECAT", "Texas redbud"), U("CECAT", "Texas redbud"), I(48502, "Eastern redbud")] },

{ id: "mexican-hat", name: "Mexican Hat", sci: "Ratibida columnifera", say: "rah-TIB-ih-dah", uses: ["skin"],
  photos: ph("mexican-hat", ["Whole plants", "Flower", "Yellow flower form"]),
  local: "USDA records it in Bell, Burnet, Coryell, Hamilton and San Saba counties. iNaturalist has 37 sightings in Lampasas County.",
  where: "In prairies, pastures and along roadsides.",
  when: "It blooms from May to October.",
  spot: ["It is 1 to 3 feet tall.", "The flower has a tall brown cone in the middle, like the top of a hat.", "The petals hang down like a hat brim.", "The petals are red with yellow edges, or all yellow.", "The leaves are cut into thin parts, like fingers."],
  part: "Leaves and stems",
  does: "Plains tribes boiled the leaves and stems and used the water as a skin wash for poison ivy itch.",
  howto: [
   { name: "Mexican hat skin wash (traditional)", time: "40 minutes", tools: ["Scissors", "Pot with a lid", "Strainer", "Bowl", "Clean washcloth"], need: ["1 cup cut leaves and stems", "4 cups water"],
     steps: ["First, test it. Rub 1 crushed leaf on the inside of your arm. Wait 24 hours. If your skin gets red or itchy, do not use it.", "Cut leaves and stems to fill 1 cup.", "Rinse them in cool water.", "Put them in the pot with 4 cups of water.", "Bring the water to a boil.", "Turn the heat to low. Put on the lid. Cook for 15 minutes.", "Turn off the heat.", "Wait 20 minutes, until the water is cool to touch.", "Pour it through the strainer into the bowl.", "Dip the washcloth in the bowl.", "Gently pat the itchy skin with the wet cloth for 2 minutes.", "Throw away what is left at the end of the day."] }
  ],
  safe: "Do the 24-hour skin test first.",
  look: [], lookTell: "",
  flags: { asteraceae: true }, ev: "traditional", evNote: "Traditional use only.",
  more: "The Lady Bird Johnson Wildflower Center reports (from Kindscher) a tea from the leaves and stalks for stomach ache, a tea from the flowers for headache, and boiled leaves and stems as a wash for snakebite and poison ivy. There are no studies in people. A snakebite needs 911, not a plant wash. Mexican hat is in the daisy family.",
  sources: [L("RACO3", "Mexican hat"), U("RACO3", "Mexican hat"), I(78836, "Mexican hat")] },

{ id: "beautyberry", name: "American Beautyberry", sci: "Callicarpa americana", say: "BYOO-tee-bear-ee", uses: ["bugs", "pain"],
  photos: ph("beautyberry", ["Leaves and berries", "Flowers", "Purple berries"]),
  local: "USDA records it in Bell County. iNaturalist has a sighting in Lampasas County. It is not common here. It is easy to buy at native plant nurseries.",
  where: "In shady woods and moist thickets near creeks.",
  when: "Pick leaves from May to October. The purple berries come in August and September.",
  spot: ["It is a bush 3 to 6 feet tall.", "The leaves are big and soft, with teeth on the edges.", "Leaves grow in pairs, across from each other.", "Bright purple berries grow in tight balls around the stem, where the leaves join."],
  part: "Leaves",
  does: "Beautyberry leaves have natural chemicals that keep mosquitoes and ticks away. USDA scientists found these chemicals. In tick tests, one chemical worked about as well as DEET. Native tribes also used root and leaf tea in sweat baths for rheumatism.",
  howto: [
   { name: "Crushed leaf rub before yard work (not yet tested on skin)", time: "5 minutes", tools: ["Your hands"], need: ["6 fresh beautyberry leaves"],
     steps: ["Know this: the lab tests used chemicals taken out of the leaves. Crushed leaves on skin have not been tested.", "First, test it. Rub 1 crushed leaf on the inside of your arm. Wait 24 hours. If your skin gets red or itchy, do not use it.", "Pick 6 fresh leaves.", "Roll 1 leaf between your hands until it is wet and smells green.", "Rub the wet leaf on your arm, from wrist to elbow.", "Use 1 new leaf for each arm, each lower leg and the back of your neck.", "Wash your hands with soap and water.", "Do not rub leaves on your dog. It has not been tested on dogs."] },
   { name: "Grow a beautyberry bush by the porch", time: "30 minutes to plant", tools: ["Shovel", "Watering can"], need: ["1 beautyberry plant in a pot from a native plant nursery"],
     steps: ["Pick a spot with morning sun and afternoon shade.", "Dig a hole 2 times as wide as the pot.", "Take the plant out of the pot.", "Set it in the hole.", "Fill the hole with soil.", "Press the soil down with your hands.", "Water it with 2 watering cans of water.", "Water it 1 time a week in summer."] }
  ],
  safe: "Do not eat the leaves. Do not use it on your dog.",
  look: [], lookTell: "",
  flags: {}, ev: "limited", evNote: "Lab tests only. Not tested on skin.",
  more: "USDA Agricultural Research Service scientists isolated callicarpenal and intermedeol from beautyberry leaves. In lab tests on cloth, these chemicals repelled mosquitoes and blacklegged and lone star ticks; in one tick test, callicarpenal and intermedeol were not different from DEET. The USDA plant guide reports that tribes used a decoction of roots, leaves and branches in sweat baths for fevers and rheumatism.",
  sources: [G("caam2", "American beautyberry"), L("CAAM2", "American beautyberry"), U("CAAM2", "American beautyberry"), I(49193, "American beautyberry"), P("17380408", "Repellency of two terpenoid compounds isolated from Callicarpa americana against ticks (2007)"), P("16028979", "Mosquito bite deterrent terpenoids from leaves of American beautyberry (2005)")] },

{ id: "passionflower", name: "Purple Passionflower (Maypop)", sci: "Passiflora incarnata", say: "PASH-un-flower", uses: ["sleep", "food"],
  photos: ph("passionflower", ["Vine", "Flower", "Fruit and flower"]),
  local: "iNaturalist has 7 sightings in Lampasas County.",
  where: "Climbing on fences, bushes and along field edges and roadsides.",
  when: "Flowers bloom from June to September. Pick fruit from July to October, when it is yellow-green and wrinkled.",
  spot: ["It is a climbing vine with curly tendrils.", "Each leaf has 3 deep lobes, like a hand with 3 fingers.", "The flower is big and purple, with a ring of wavy, fringe-like threads.", "The fruit is a green egg-shaped ball, about the size of a hen's egg."],
  part: "Leaves and flowers (for tea). Ripe fruit (food).",
  does: "Passionflower is a calm, gentle plant. People drink the tea to settle the nerves before sleep. Native tribes ate the fruit fresh or made juice and syrup from it.",
  howto: [
   { name: "Dry passionflower leaves for tea", time: "15 minutes of work, plus 7 days of drying", tools: ["Scissors", "Paper plate", "Glass jar with a lid"], need: ["20 passionflower leaves and flowers"],
     steps: ["Cut 20 leaves and flowers in summer.", "Rinse them in cool water.", "Pat them dry with a towel.", "Spread them on the paper plate in one layer.", "Put the plate in a dry room out of the sun.", "Wait 7 days.", "Crumble 1 leaf. If it breaks into crumbs, it is dry.", "Put the dry leaves in the jar. Write the name and date on it.", "Ask your pharmacist how much to use. There is no verified amount for you."] },
   { name: "Eat a ripe maypop fruit", time: "5 minutes", tools: ["Knife", "Spoon"], need: ["1 ripe maypop fruit"],
     steps: ["Pick a fruit that is yellow-green and a little wrinkled.", "Shake it next to your ear. If it rattles a little, it is ripe.", "Cut the fruit in half with the knife.", "Scoop out the seeds and the jelly around them with the spoon.", "Eat the jelly. Swallow the seeds or spit them out.", "Throw away the skin."] }
  ],
  safe: "The tea can make you sleepy. Do not drive after you drink it.",
  look: [], lookTell: "",
  flags: { sedative: true }, ev: "limited", evNote: "Some small studies in people for sleep and worry.",
  more: "NCCIH says passionflower may help with anxiety, but there is not enough research to be sure. A 2020 double-blind study in 110 adults with insomnia found passionflower extract for 2 weeks increased total sleep time measured in a sleep lab. The USDA plant guide reports that tribes ate the fruit raw or made syrup and juice. The Lady Bird Johnson Wildflower Center notes tea to soothe nerves (Castleman).",
  sources: [G("pain6", "Purple passionflower"), L("PAIN6", "Purple passionflower"), I(51453, "Purple passionflower"), N("passionflower", "Passionflower"), E("passiflorae-herba", "Passionflower"), P("31714321", "Passionflower and sleep in insomnia: randomized placebo-controlled study (2020)")] },

{ id: "purslane", name: "Purslane", sci: "Portulaca oleracea", say: "PURS-lin", uses: ["food"],
  photos: ph("purslane", ["Whole plant", "Thick leaves", "Flower"]),
  local: "iNaturalist has sightings in Lampasas County.",
  where: "In gardens, cracks in sidewalks, and bare, sunny ground.",
  when: "Pick from June to September, in the hot months.",
  spot: ["It grows flat on the ground.", "The stems are thick, smooth and red.", "The leaves are thick and juicy, shaped like a small paddle.", "Tiny yellow flowers open in the morning.", "Break a stem. It is clear and juicy inside. It is NOT milky."],
  part: "Leaves and stems",
  does: "Purslane is a juicy summer green. A study found it has more omega-3 fat than spinach.",
  howto: [
   { name: "Purslane and tomato salad (a food recipe)", time: "10 minutes", tools: ["Bowl", "Knife", "Cutting board", "Colander"], need: ["1 cup purslane leaves and tender stems", "1 tomato", "1 tablespoon olive oil", "1 teaspoon lemon juice", "1 pinch of salt"],
     steps: ["Rinse the purslane 2 times in cool water.", "Pull off the leaves and the soft stem tips.", "Put 1 cup in the bowl.", "Cut the tomato into bite-size pieces.", "Put the tomato in the bowl.", "Add 1 tablespoon olive oil, 1 teaspoon lemon juice and 1 pinch of salt.", "Stir with a spoon.", "Eat it the same day."] }
  ],
  safe: "Eat small servings. Purslane has oxalate. Ask your doctor if you have kidney stones.",
  look: [], lookTell: "Spotted spurge also grows flat on the ground. Spurge has thin stems and milky white sap. Purslane has thick, juicy stems and clear sap.",
  flags: { kidney: true }, ev: "traditional", evNote: "Food. Rich in omega-3 fat.",
  more: "A 1992 study found purslane leaves had more alpha-linolenic acid (an omega-3 fat), vitamin E and vitamin C than spinach. Purslane also contains oxalate.",
  sources: [P("1354675", "Common purslane: a source of omega-3 fatty acids and antioxidants (1992)"), U("POOL", "Little hogweed (purslane)"), I(1571188, "Common purslane")] },

{ id: "black-walnut", name: "Black Walnut", sci: "Juglans nigra", say: "JOO-glanz", uses: ["food", "skin"],
  photos: ph("black-walnut", ["Whole tree", "Leaves", "Green fruit"]),
  local: "USDA records it in Bell County.",
  where: "In rich soil on creek bottoms and in fields.",
  when: "Pick up the fallen nuts in September and October.",
  spot: ["It is a tall tree.", "Each leaf has 15 to 23 pointed leaflets.", "The fruit is a round green ball about the size of a tennis ball.", "The green hull turns black and stains your hands brown."],
  part: "Nuts. The green hull (traditional).",
  does: "Black walnuts have a rich, strong taste. The Cherokee ate the nuts. The Comanche made a paste from the leaves and green hulls for ringworm on the skin.",
  howto: [
   { name: "Hull and dry black walnuts", time: "1 hour of work, plus 14 days of drying", tools: ["Rubber gloves", "Old shoes", "Hammer", "Bucket of water", "Old window screen or wire rack"], need: ["20 fallen black walnuts"],
     steps: ["Put on rubber gloves. The hulls stain skin brown for days.", "Pick up 20 fallen walnuts with green or yellow-green hulls.", "Throw away nuts with black, slimy or moldy hulls.", "Put on old shoes.", "Step on each nut and roll it under your shoe to break the hull off.", "Drop the hard nuts in the bucket of water.", "Throw away nuts that float. They are empty.", "Lay the good nuts on the screen in a dry, shady place.", "Wait 14 days.", "Crack each nut with the hammer on a hard floor.", "Pick out the nut meat."] }
  ],
  safe: "Keep moldy walnuts and hulls away from your dog.",
  look: [], lookTell: "",
  flags: { dog: true }, ev: "traditional", evNote: "Food. Traditional skin use only.",
  more: "The USDA plant guide reports the Cherokee ate the fruit, and the Comanche made a paste from the leaves and husks for ringworm. The ASPCA says moldy walnuts and hulls can cause tremors and seizures in dogs. Skip it if you are allergic to tree nuts.",
  sources: [G("juni", "Black walnut"), U("JUNI", "Black walnut"), WALNUT_DOG] }
];

// Wild food recipes for the Farmhouse Recipe Book. Built from the plant pages so the steps match.
// Food recipes only. Jelly uses the pectin box recipe. No medicinal amounts.
if (window.RECIPES && window.RECIPE_CATS) {
  window.RECIPE_CATS.push({ id: "wild", name: "Wild Foods from Lampasas" });
  const R = [
    ["flameleaf-sumac", 0, "sumac-ade", "mug", "Sumac-ade (Wild Pink Lemonade)", "A cold, sour drink made from red sumac berries.", "The Lady Bird Johnson Wildflower Center lists sumac-ade as a food use. It is a drink, not a medicine.", "Skip it if you are allergic to cashews or mangoes."],
    ["mesquite", 0, "mesquite-flour", "jar", "Mesquite Pod Flour", "A sweet flour made from dry mesquite pods. Mix it into pancakes or bread.", "Native people of the Southwest ground mesquite pods into flour (USDA plant guide). It is a food.", "Throw away moldy pods."],
    ["agarita", 1, "agarita-jelly", "jar", "Agarita Berry Jelly", "A bright red jelly from wild agarita berries.", "The Lady Bird Johnson Wildflower Center lists agarita berries for jelly. It is a food.", "Use only the berries. Do not use the yellow root."],
    ["prickly-pear", 0, "prickly-pear-fruit", "hands", "Fresh Prickly Pear Fruit (Tunas)", "Sweet purple cactus fruit, cleaned and peeled.", "Prickly pear fruit is a traditional food (Lady Bird Johnson Wildflower Center; University of Nevada Extension).", "The tiny spines stick in skin. Always wear thick gloves."],
    ["lemon-beebalm", 0, "horsemint-tea", "flowermug", "Lemon Horsemint Tea", "A warm, lemony leaf tea.", "The Lady Bird Johnson Wildflower Center lists lemon beebalm leaves for flavoring and tea. There are no health studies.", "Stop if it upsets your stomach."],
    ["wild-onion", 1, "wild-onion-eggs", "chicken", "Wild Onion Scrambled Eggs", "Scrambled eggs with wild onion leaves.", "Wild onion is a traditional spring food (Lady Bird Johnson Wildflower Center). It is a food.", "Do the onion smell test on every leaf. Do not feed onion to your dog."],
    ["dandelion", 0, "dandelion-greens", "leaf", "Cooked Dandelion Greens", "Soft cooked greens with olive oil.", "NCCIH says dandelion in food amounts is likely safe. There is not enough evidence for health uses.", "Do not pick from sprayed lawns."],
    ["purslane", 0, "purslane-salad", "leaf", "Purslane and Tomato Salad", "A juicy summer salad.", "A 1992 study found purslane leaves have more omega-3 fat than spinach. It is a food.", "Purslane has oxalate. Eat small servings if you get kidney stones."],
    ["elderberry", 0, "elderberry-jelly", "jar", "Cooked Elderberry Jelly", "A dark purple jelly from cooked, ripe elderberries.", "The Lady Bird Johnson Wildflower Center lists cooked ripe elderberries for jelly. Raw berries are not safe.", "Never eat raw berries, green berries, leaves, stems or roots."],
    ["texas-persimmon", 0, "persimmon-fresh", "hands", "Fresh Texas Persimmons", "Sweet black fruit eaten with a spoon.", "The Lady Bird Johnson Wildflower Center says the fruit is edible when soft and black.", "Green fruit tastes very bitter. The juice stains."]
  ];
  R.forEach(([pid, k, id, art, title, purpose, evidence, side]) => {
    const w = window.WILD.find((x) => x.id === pid); if (!w || !w.howto[k]) return;
    const h = w.howto[k];
    window.RECIPES.push({ id, title, art, cats: ["wild"].concat(w.uses.includes("sleep") ? ["sleep"] : []), herbs: [], wild: pid,
      purpose, ingredients: h.need.concat(h.tools.map((t) => "Tool: " + t)), steps: h.steps, time: h.time,
      traditional: w.does, evidence, side, safety: "Rule number 1: never eat a wild plant unless you are 100% sure what it is. " + (w.safe || ""),
      sources: w.sources.filter((s) => !/PubMed 21870106|^odefsey$/.test(s.t)) });
  });
}
})();
