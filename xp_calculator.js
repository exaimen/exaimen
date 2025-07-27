const xpData = [
  // İlkel Çağ
  {stage: "İlkel Çağ", feature: "gathering", xp: 10},
  {stage: "İlkel Çağ", feature: "cave", xp: 100},
  {stage: "İlkel Çağ", feature: "fire", xp: 100},
  {stage: "İlkel Çağ", feature: "primitive_tools", xp: 100},
  {stage: "İlkel Çağ", feature: "hunting", xp: 100},
  {stage: "İlkel Çağ", feature: "stone_tools", xp: 120},
  {stage: "İlkel Çağ", feature: "gatherer_groups", xp: 120},
  {stage: "İlkel Çağ", feature: "primitive_clothing", xp: 120},
  {stage: "İlkel Çağ", feature: "language", xp: 120},
  {stage: "İlkel Çağ", feature: "fire_making", xp: 120},
  {stage: "İlkel Çağ", feature: "tribal_structure", xp: 150},
  {stage: "İlkel Çağ", feature: "primitive_art", xp: 150},
  {stage: "İlkel Çağ", feature: "hunting_traps", xp: 150},
  {stage: "İlkel Çağ", feature: "shelters", xp: 150},
  {stage: "İlkel Çağ", feature: "primitive_music", xp: 150},
  {stage: "İlkel Çağ", feature: "primitive_trade", xp: 175},
  {stage: "İlkel Çağ", feature: "division_of_labor", xp: 175},
  {stage: "İlkel Çağ", feature: "domestication", xp: 175},
  {stage: "İlkel Çağ", feature: "flint_weapons", xp: 175},
  {stage: "İlkel Çağ", feature: "property", xp: 175},
  {stage: "İlkel Çağ", feature: "adaptation", xp: 200},
  {stage: "İlkel Çağ", feature: "primitive_crafts", xp: 200},
  {stage: "İlkel Çağ", feature: "legends_birth", xp: 200},
  {stage: "İlkel Çağ", feature: "coordinated_hunting", xp: 200},
  {stage: "İlkel Çağ", feature: "leadership", xp: 200},

  // Antik Mısır  
  {stage: "Antik Mısır", feature: "nile_farming", xp: 220},
  {stage: "Antik Mısır", feature: "irrigation_systems", xp: 220},
  {stage: "Antik Mısır", feature: "hieroglyphs", xp: 220},
  {stage: "Antik Mısır", feature: "pyramids", xp: 220},
  {stage: "Antik Mısır", feature: "pharaoh", xp: 220},
  {stage: "Antik Mısır", feature: "gods_system", xp: 240},
  {stage: "Antik Mısır", feature: "temple_construction", xp: 240},
  {stage: "Antik Mısır", feature: "egyptian_law", xp: 240},
  {stage: "Antik Mısır", feature: "egyptian_art", xp: 240},
  {stage: "Antik Mısır", feature: "trade_ships", xp: 240},
  {stage: "Antik Mısır", feature: "goldwork", xp: 260},
  {stage: "Antik Mısır", feature: "medical_plants", xp: 260},
  {stage: "Antik Mısır", feature: "regular_army", xp: 260},
  {stage: "Antik Mısır", feature: "war_chariots", xp: 260},
  {stage: "Antik Mısır", feature: "kadesh_treaty", xp: 260},
  {stage: "Antik Mısır", feature: "markets", xp: 280},
  {stage: "Antik Mısır", feature: "ship_trade", xp: 280},
  {stage: "Antik Mısır", feature: "caravans", xp: 280},
  {stage: "Antik Mısır", feature: "currency", xp: 280},
  {stage: "Antik Mısır", feature: "nile_transport", xp: 280},
  {stage: "Antik Mısır", feature: "temples", xp: 300},
  {stage: "Antik Mısır", feature: "gods", xp: 300},
  {stage: "Antik Mısır", feature: "afterlife", xp: 300},
  {stage: "Antik Mısır", feature: "priesthood", xp: 300},
  {stage: "Antik Mısır", feature: "book_dead", xp: 300},

  // Antik Roma
  {stage: "Antik Roma", feature: "seven_hills", xp: 320},
  {stage: "Antik Roma", feature: "republic", xp: 320},
  {stage: "Antik Roma", feature: "legions", xp: 320},
  {stage: "Antik Roma", feature: "roads_system", xp: 320},
  {stage: "Antik Roma", feature: "senate", xp: 320},
  {stage: "Antik Roma", feature: "aqueducts", xp: 340},
  {stage: "Antik Roma", feature: "colosseum", xp: 340},
  {stage: "Antik Roma", feature: "forum", xp: 340},
  {stage: "Antik Roma", feature: "caesar", xp: 340},
  {stage: "Antik Roma", feature: "expansion", xp: 340},
  {stage: "Antik Roma", feature: "empire", xp: 360},
  {stage: "Antik Roma", feature: "pax_romana", xp: 360},
  {stage: "Antik Roma", feature: "christianity", xp: 360},
  {stage: "Antik Roma", feature: "architecture", xp: 360},
  {stage: "Antik Roma", feature: "law", xp: 360},
  {stage: "Antik Roma", feature: "constantine", xp: 380},
  {stage: "Antik Roma", feature: "constantinople", xp: 380},
  {stage: "Antik Roma", feature: "split_empire", xp: 380},
  {stage: "Antik Roma", feature: "barbarian_invasions", xp: 380},
  {stage: "Antik Roma", feature: "culture_spread", xp: 380},
  {stage: "Antik Roma", feature: "fall_rome", xp: 400},
  {stage: "Antik Roma", feature: "byzantine", xp: 400},
  {stage: "Antik Roma", feature: "legacy_law", xp: 400},
  {stage: "Antik Roma", feature: "language_influence", xp: 400},
  {stage: "Antik Roma", feature: "architectural_legacy", xp: 400},

  // Antik Çin
  {stage: "Antik Çin", feature: "xia_dynasty", xp: 420},
  {stage: "Antik Çin", feature: "dynasties", xp: 420},
  {stage: "Antik Çin", feature: "writing_chinese", xp: 420},
  {stage: "Antik Çin", feature: "spring_autumn", xp: 420},
  {stage: "Antik Çin", feature: "confucian_ethics", xp: 420},
  {stage: "Antik Çin", feature: "daoism", xp: 440},
  {stage: "Antik Çin", feature: "war_art", xp: 440},
  {stage: "Antik Çin", feature: "china_unification", xp: 440},
  {stage: "Antik Çin", feature: "great_wall_construction", xp: 440},
  {stage: "Antik Çin", feature: "unified_writing", xp: 440},
  {stage: "Antik Çin", feature: "terracotta", xp: 460},
  {stage: "Antik Çin", feature: "bureaucracy", xp: 460},
  {stage: "Antik Çin", feature: "silk_road", xp: 460},
  {stage: "Antik Çin", feature: "martial_arts", xp: 460},
  {stage: "Antik Çin", feature: "medicine_traditional", xp: 460},
  {stage: "Antik Çin", feature: "porcelain", xp: 480},
  {stage: "Antik Çin", feature: "rebellion_yellow", xp: 480},
  {stage: "Antik Çin", feature: "red_cliff", xp: 480},
  {stage: "Antik Çin", feature: "buddhist_temples", xp: 480},
  {stage: "Antik Çin", feature: "reunification", xp: 480},
  {stage: "Antik Çin", feature: "iron_production", xp: 500},
  {stage: "Antik Çin", feature: "sixteen_kingdoms", xp: 500},
  {stage: "Antik Çin", feature: "north_south_dynasties", xp: 500},
  {stage: "Antik Çin", feature: "tea_culture", xp: 500},
  {stage: "Antik Çin", feature: "shan_shui_literature", xp: 500},

  // Orta Çağ Şərq
  {stage: "Orta Çağ Şərq", feature: "empire_weakness", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "islam_religion_rise", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "rashidun_caliphate", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "islamic_conquests", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "islam_rise", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "quran_revelation", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "caliphate_system", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "arab_expansion", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "mecca_medina", xp: 520},
  {stage: "Orta Çağ Şərq", feature: "umayyad_caliphate", xp: 540},
  {stage: "Orta Çağ Şərq", feature: "abbasid_caliphate", xp: 540},
  {stage: "Orta Çağ Şərq", feature: "spain_conquest", xp: 540},
  {stage: "Orta Çağ Şərq", feature: "baghdad_founding", xp: 540},
  {stage: "Orta Çağ Şərq", feature: "house_wisdom", xp: 540},
  {stage: "Orta Çağ Şərq", feature: "thousand_nights", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "al_khwarizmi", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "ibn_sina", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "islamic_architecture", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "trade_routes", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "translation_movement", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "agricultural_revolution", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "andalusia", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "fatimid_rule", xp: 560},
  {stage: "Orta Çağ Şərq", feature: "islamic_science", xp: 540},
  {stage: "Orta Çağ Şərq", feature: "arabic_numerals", xp: 540},
  {stage: "Orta Çağ Şərq", feature: "seljuk_rise", xp: 580},
  {stage: "Orta Çağ Şərq", feature: "manzikert_battle", xp: 580},
  {stage: "Orta Çağ Şərq", feature: "nizamiyya_madrasa", xp: 580},
  {stage: "Orta Çağ Şərq", feature: "first_crusade", xp: 580},
  {stage: "Orta Çağ Şərq", feature: "jerusalem_conquest", xp: 580},
  {stage: "Orta Çağ Şərq", feature: "jerusalem_retaken", xp: 600},
  {stage: "Orta Çağ Şərq", feature: "third_crusade", xp: 600},
  {stage: "Orta Çağ Şərq", feature: "baghdad_invasion", xp: 600},
  {stage: "Orta Çağ Şərq", feature: "ottoman_rise", xp: 600},
  {stage: "Orta Çağ Şərq", feature: "constantinople_conquest", xp: 600}
];

// Hər çağın XP-sini hesabla
const stageXP = {};
xpData.forEach(item => {
  if (!stageXP[item.stage]) {
    stageXP[item.stage] = 0;
  }
  stageXP[item.stage] += item.xp;
});

console.log("=== ÇAĞ BAZINDA XP TOPLAMI ===");
let totalXP = 0;
Object.keys(stageXP).forEach(stage => {
  console.log(`${stage}: ${stageXP[stage]} XP`);
  totalXP += stageXP[stage];
});

console.log(`\nTOPLAM XP: ${totalXP}`);

// Orta Çağ Şərq kartlarını say
const middleEastCards = xpData.filter(item => item.stage === "Orta Çağ Şərq");
console.log(`\nOrta Çağ Şərq kart sayısı: ${middleEastCards.length}`);
