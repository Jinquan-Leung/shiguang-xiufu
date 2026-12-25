// 《中國歷史知多少：時空文物修復師》內容資料
// 全部採用香港繁體中文。修訂內容時，請同步檢查資料來源與事實。

import { makePuzzleParts, puzzleZoneIds } from "./puzzle-shapes.js";

export const APP_INFO = Object.freeze({
  name: "中國歷史知多少",
  subtitle: "時空文物修復師",
  competition: "國民身份認同應用程式設計比賽 2026/27",
  theme: "歷史與自然",
  school: "鳳溪廖潤琛紀念學校",
  team: "第 1 隊",
  member: "司徒俊成（5A・學號 21）",
  version: "1.1.0",
});

export const ERAS = Object.freeze([
  {
    id: "qin",
    order: 1,
    char: "秦",
    stationName: "秦・兵馬俑",
    timelineSub: "揭開地下軍團的色彩之謎",
    color: "qin",
    accent: "#D0745B",
    passportLabel: "兵馬俑",
    questions: [
      {
        id: "qin-q1",
        clue: "它們是秦代陶製的地下軍團，每張臉都不一樣。",
        prompt: "這支地下軍團，原本是甚麼顏色？",
        options: ["只有灰白色", "原本有彩繪", "全部金色"],
        answer: 1,
        hint: "想一想：考古學家在陶俑表面找到過顏料留下的痕跡。",
        explanation:
          "兵馬俑原本有紅、綠、藍、紫等彩繪；出土後接觸空氣，顏料容易褪色或剝落。",
      },
      {
        id: "qin-q2",
        clue: "它的主人統一六國，是中國歷史上第一位皇帝。",
        prompt: "兵馬俑是為哪位皇帝建造的陪葬品？",
        options: ["漢武帝", "唐太宗", "秦始皇"],
        answer: 2,
        hint: "它的主人自稱「始皇帝」。",
        explanation: "兵馬俑是秦始皇陵的陪葬坑，位於陝西西安。",
      },
      {
        id: "qin-q3",
        clue: "人們用「千人千面」來形容這一支地下軍團。",
        prompt: "為甚麼人們說兵馬俑「千人千面」？",
        options: ["每張臉都不一樣", "全部由木頭雕成", "只有士兵，沒有戰馬"],
        answer: 0,
        hint: "先想想「千人千面」四個字是甚麼意思。",
        explanation:
          "兵馬俑以陶土製成，面容、表情和髮式各不相同；坑中還有戰馬和戰車。",
      },
    ],
    repair: {
      type: "paint",
      heading: "按色痕補回兵馬俑彩繪",
      instruction: "對照虛線位內淡淡的色痕示意，選出相同顏料補上。",
      progressLabel: "配對顏料",
      completeText: "兵馬俑的彩繪已按色痕補回！",
      layerLabel: "彩繪",
      colorWord: "顏料",
      parts: [
        { id: "red", label: "朱紅", color: "#C85B43", target: "shoulder" },
        { id: "green", label: "石綠", color: "#4D9881", target: "chest" },
        { id: "blue", label: "石青", color: "#4F83A4", target: "band" },
        { id: "purple", label: "紫", color: "#7C5CA1", target: "belt" },
      ],
      zones: ["shoulder", "chest", "belt", "band"],
    },
    codex: {
      eyebrow: "秦朝 · 陶俑",
      title: "兵馬俑",
      tags: ["秦", "彩繪", "世界文化遺產"],
      facts: [
        "兵馬俑原本<strong>有彩繪</strong>，有紅、綠、藍、紫等顏色。",
        "埋在地下兩千多年，出土後接觸空氣，顏料會<strong>很快褪色</strong>。",
        "今日的文物修復師用科技保護彩繪，讓更多人看見這段歷史。",
      ],
      today: "文物修復，是把先民的智慧交到下一代手上。",
      hk: null,
      source: "秦始皇帝陵博物院",
      photo: {
        src: "assets/photos/qin-terracotta.webp",
        alt: "博物館展出的兵馬俑陶馬與兩尊武士俑",
        caption: "秦始皇陵兵馬俑：陶馬與兩尊武士俑（陝西臨潼）",
        note: "照片中的陶俑今日多呈灰褐色；互動彩繪是按出土顏料痕跡設計的教學示意，並非個別兵馬俑的完整復原。",
        credit: "BabelStone",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Terracotta_horse_and_two_soldiers.jpg",
        aspect: "wide",
        width: 1200,
        height: 900,
      },
    },
  },
  {
    id: "han",
    order: 2,
    char: "漢",
    stationName: "漢・絲綢之路",
    timelineSub: "連起東西的駝鈴",
    color: "han",
    accent: "#C79A4B",
    passportLabel: "五銖錢",
    questions: [
      {
        id: "han-q1",
        clue: "公元前2世紀，他帶着使團由長安出發，走進未知的西域。",
        prompt: "漢武帝派誰出使西域，促進了絲綢之路的開拓？",
        options: ["鄭和", "張騫", "玄奘"],
        answer: 1,
        hint: "想一想：他是漢武帝派出的使節，曾兩次出使西域。",
        explanation:
          "張騫兩次出使西域，加強漢朝與西域的聯繫，促進東西方商貿和文化交流。",
      },
      {
        id: "han-q2",
        clue: "中國的絲綢、漆器西傳；西域的葡萄、香料東來。",
        prompt: "為甚麼這條古代商路叫做「絲綢之路」？",
        options: [
          "沿路以絲綢為主要交易品之一",
          "路上所有貨物都是絲綢",
          "道路由絲綢鋪成",
        ],
        answer: 0,
        hint: "想一想：外國人最想買的中國貨品是甚麼？",
        explanation:
          "中國的絲綢經這條路線向西傳播，故稱絲綢之路；沿路也交流瓷器、香料、技術和宗教。",
      },
      {
        id: "han-q3",
        clue: "1955年，深水埗發現了一座東漢時期的磚室墓。",
        prompt: "下列哪一處是香港的漢代考古遺跡？",
        options: ["大埔碗窰", "宋王臺", "李鄭屋漢墓"],
        answer: 2,
        hint: "想一想：香港目前發現的東漢墓室叫甚麼名字？",
        explanation:
          "李鄭屋漢墓位於深水埗，屬東漢時期，是香港重要的考古發現。",
      },
    ],
    repair: {
      type: "place",
      heading: "把五銖錢拼回原貌",
      instruction: "拖曳六塊不規則碎片，按錢幣的紋路與形狀拼回原貌；位置不會標示。",
      progressLabel: "拼合六塊",
      completeText: "五銖錢已修復完成！",
      puzzle: { image: "assets/photos/han-wuzhu.webp", width: 1000, height: 1000 },
      parts: makePuzzleParts("han", "h", "五銖錢碎片"),
      zones: puzzleZoneIds("h"),
    },
    codex: {
      eyebrow: "漢朝 · 銅錢",
      title: "五銖錢",
      tags: ["漢", "絲綢之路", "圓形方孔"],
      facts: [
        "五銖錢在<strong>漢武帝</strong>時期開始鑄造，圓形方孔，是漢代主要流通貨幣。",
        "絲綢之路連結中國與中亞、西亞等地；中國的絲綢、漆器西傳，西域的物產也東來。",
        "位於香港深水埗的<strong>李鄭屋漢墓</strong>屬東漢時期，是香港重要的考古發現。",
      ],
      today:
        "今天的香港仍是國際貿易與文化交流的城市；古代絲路的故事提醒我們，交流讓文明更豐富。",
      hk: {
        title: "香港足跡｜李鄭屋漢墓",
        text: "1955年在深水埗發現，屬東漢時期墓室，現為李鄭屋漢墓博物館。",
      },
      source: "中國國家博物館；康文署博物館",
      photo: {
        src: "assets/photos/han-wuzhu.webp",
        alt: "六枚青銅色漢代五銖錢，圓形方孔，排列成三行",
        caption: "漢代五銖錢（成都武侯祠博物館藏）",
        note: "照片展示六枚五銖錢；圓形方孔，錢面鑄有「五銖」二字。",
        credit: "Shizhao",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Wu_zhu.jpg",
        aspect: "square",
        width: 1000,
        height: 1000,
      },
    },
  },
  {
    id: "tang",
    order: 3,
    char: "唐",
    stationName: "唐・長安城",
    timelineSub: "國際大都會的萬千氣象",
    color: "tang",
    accent: "#5E9A86",
    passportLabel: "唐三彩馬",
    questions: [
      {
        id: "tang-q1",
        clue: "唐朝的長安城，是當時世界上最繁華的城市之一。",
        prompt: "唐朝首都長安，是今天的哪座城市？",
        options: ["南京", "西安", "洛陽"],
        answer: 1,
        hint: "它在今天的陝西省，也是兵馬俑所在的城市。",
        explanation: "唐朝首都長安，即今天的陝西省西安市。",
      },
      {
        id: "tang-q2",
        clue: "一種色彩鮮豔的陶器，常用作唐代的陪葬品。",
        prompt: "唐三彩以哪三種釉色為主？",
        options: ["黃、綠、白", "紅、黑、金", "藍、紫、銀"],
        answer: 0,
        hint: "唐三彩的釉色鮮豔，常見的包括落葉黃、草綠和白色。",
        explanation:
          "唐三彩以黃、綠、白三色最常見，也有褐、藍等釉色；它是唐代低溫鉛釉陶器。",
      },
      {
        id: "tang-q3",
        clue: "長安城住了不少外國商人、使節和留學生。",
        prompt: "這最能說明唐朝的長安是怎樣的都市？",
        options: [
          "封閉、不和外界來往",
          "開放、繁榮的國際城市",
          "只有貴族居住的村莊",
        ],
        answer: 1,
        hint: "有來自不同地方的人聚居，代表城市與外界有交流。",
        explanation:
          "唐朝對外交流頻繁，長安成為多元文化匯聚的國際大都會。",
      },
    ],
    repair: {
      type: "paint",
      heading: "為唐三彩馬配對釉色",
      instruction: "唐三彩以黃、綠、白為主，也有褐釉；對照淡色釉痕示意，選出相同釉色補上。",
      progressLabel: "配對釉色",
      completeText: "唐三彩馬的釉色已按痕跡補上！",
      layerLabel: "釉色",
      colorWord: "釉色",
      parts: [
        { id: "amber", label: "琥珀黃", color: "#D9A441", target: "mane" },
        { id: "jade", label: "翠綠", color: "#4F9A7C", target: "saddle" },
        { id: "ivory", label: "乳白", color: "#F2E6C8", target: "tail" },
        { id: "brown", label: "赭褐", color: "#9B6B43", target: "collar" },
      ],
      zones: ["mane", "saddle", "tail", "collar"],
    },
    codex: {
      eyebrow: "唐朝 · 釉陶",
      title: "唐三彩馬",
      tags: ["唐", "唐三彩", "長安"],
      facts: [
        "唐三彩是唐代的低溫鉛釉陶器，釉色以<strong>黃、綠、白</strong>為主，也有褐、藍等顏色。",
        "唐代的長安（今西安）是國際大都會，不少外國商人、使節和留學生在此生活。",
        "唐三彩常用作陪葬品，造型有馬、駱駝和人物等，展現唐代的生活面貌。",
      ],
      today:
        "唐三彩鮮豔的釉色，讓我們看見唐代開放、多元的社會風貌。",
      hk: null,
      source: "故宮博物院",
      photo: {
        src: "assets/photos/tang-sancai-horse.webp",
        alt: "博物館展出的唐三彩馬，身披琥珀、綠、乳白等釉色",
        caption: "唐・三彩馬（懿德太子墓出土，8 世紀初）",
        note: "實物以琥珀、綠、乳白等釉色相間；互動補色為教學示意。",
        credit: "Gary Lee Todd",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Tang_sancai_horse,_Prince_Yide_tomb.JPG",
        aspect: "wide",
        width: 800,
        height: 600,
      },
    },
  },
  {
    id: "song",
    order: 4,
    char: "宋",
    stationName: "宋・活字印刷",
    timelineSub: "一粒活字，印出知識的力量",
    color: "song",
    accent: "#B88942",
    passportLabel: "活字印刷",
    questions: [
      {
        id: "song-q1",
        clue: "北宋時期，一位工匠發明了一種可以重複使用的印刷方法。",
        prompt: "活字印刷術由誰發明？",
        options: ["蔡倫", "畢昇", "張衡"],
        answer: 1,
        hint: "想一想：課本裡和活字印刷連在一起的名字。",
        explanation:
          "北宋畢昇發明泥活字印刷術，沈括在《夢溪筆談》中記載了這個方法。",
      },
      {
        id: "song-q2",
        clue: "先做一粒粒可以移動的字，再把它們排成版面。",
        prompt: "活字印刷和雕版印刷相比，最大的好處是甚麼？",
        options: [
          "字粒可以重複使用、重新排列",
          "不需要任何材料",
          "可以自動翻譯外語",
        ],
        answer: 0,
        hint: "想一想：為甚麼叫「活」字？",
        explanation:
          "活字可以重排、重用；比起每次整塊雕版，更省時、更靈活。",
      },
      {
        id: "song-q3",
        clue: "從前用鉛字排版，今天在螢幕上拉動方塊排字。",
        prompt:
          "哪一種今天的技術，延續了活字印刷「字粒可重排」的概念？",
        options: ["手抄報", "電腦排版及打印", "石刻碑文"],
        answer: 1,
        hint: "想想你現在閱讀的書本和網頁，是怎樣排出來的？",
        explanation:
          "今天的電腦字粒和排版印刷，仍然延續活字「每個字可重新排列」的智慧。",
      },
    ],
    repair: {
      type: "place",
      heading: "把木活字版拼回原貌",
      instruction: "拖曳六塊不規則碎片，按木紋、字粒與框架的線索拼回這件活字版；位置不會標示。",
      progressLabel: "拼合六塊",
      completeText: "活字版面已修復完成！",
      puzzle: { image: "assets/photos/song-movable-type.webp", width: 1200, height: 900 },
      parts: makePuzzleParts("song", "s", "木活字版碎片"),
      zones: puzzleZoneIds("s"),
    },
    codex: {
      eyebrow: "北宋 · 印刷技術",
      title: "活字印刷",
      tags: ["宋", "活字印刷", "四大發明"],
      facts: [
        "北宋<strong>畢昇</strong>發明泥活字印刷術，沈括在《夢溪筆談》中記載了這個方法。",
        "活字用膠泥刻成，燒硬後可以<strong>重新排列、重複使用</strong>，比雕版更靈活。",
        "印刷術讓知識更容易傳播，是中國古代四大發明之一。",
      ],
      today:
        "由活字到電腦字粒，今天的排版印刷仍延續著「逐字排列、重複使用」的智慧。",
      hk: null,
      source: "中國國家博物館",
      photo: {
        src: "assets/photos/song-movable-type.webp",
        alt: "博物館展櫃中的木活字版，方格內整齊排列著反刻漢字",
        caption: "寧夏博物館藏木活字版（明末至清初）",
        note: "畢昇的泥活字沒有實物傳世；圖中為後世的木活字實物。",
        credit: "BabelStone",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Ningxia_Museum_wooden_moveable_print_frame.jpg",
        aspect: "wide",
        width: 1200,
        height: 900,
      },
    },
  },
  {
    id: "ming",
    order: 5,
    char: "明",
    stationName: "明・鄭和下西洋",
    timelineSub: "遠航與青花",
    color: "ming",
    accent: "#4E8D7A",
    passportLabel: "青花瓷",
    questions: [
      {
        id: "ming-q1",
        clue: "1405年起，一支龐大的船隊由中國出發，走向海洋。",
        prompt: "鄭和下西洋發生在哪一個朝代？",
        options: ["唐朝", "宋朝", "明朝"],
        answer: 2,
        hint: "想一想：派鄭和出使的永樂皇帝，是哪個朝代的人？",
        explanation: "明成祖永樂年間，鄭和七次率船隊下西洋。",
      },
      {
        id: "ming-q2",
        clue: "鄭和船隊有過萬人，滿載絲綢和瓷器，到訪沿途多個國家。",
        prompt: "鄭和下西洋有甚麼主要作用？",
        options: [
          "建立海外殖民地",
          "發展貿易與建立外交聯繫",
          "尋找新的大陸",
        ],
        answer: 1,
        hint: "船隊帶着禮品和貨物，到訪沿途多個國家，與當地人交流。",
        explanation:
          "鄭和率船隊七下西洋，最遠到非洲東岸和紅海沿岸，促進貿易、外交和文化交流。",
      },
      {
        id: "ming-q3",
        clue: "香港大埔有一處古代窰址，明代開始燒製一種藍白相間的瓷器。",
        prompt: "大埔碗窰自明代開始主要燒製哪一種瓷器？",
        options: ["青花瓷", "唐三彩", "景泰藍"],
        answer: 0,
        hint: "它的名字有「青」和「花」，顏色藍白相間。",
        explanation:
          "古物古蹟辦事處：大埔碗窰自明代開始生產青花瓷器，是香港重要的古窰址。",
      },
    ],
    repair: {
      type: "place",
      heading: "把青花瓷碎片拼回原貌",
      instruction: "拖曳六塊不規則瓷片，按瓶身的青花、曲線與釉面拼回明代瓷瓶；位置不會標示。",
      progressLabel: "拼合六塊",
      completeText: "青花瓷已修復完成！",
      puzzle: { image: "assets/photos/ming-blue-white-vase.webp", width: 900, height: 1350 },
      parts: makePuzzleParts("ming", "m", "青花瓷碎片"),
      zones: puzzleZoneIds("m"),
    },
    codex: {
      eyebrow: "明朝 · 瓷器",
      title: "青花瓷",
      tags: ["明", "青花瓷", "海上交流"],
      facts: [
        "青花瓷以鈷藍顏料在白色瓷胎上繪圖，再罩上透明釉高溫燒成。",
        "明代<strong>鄭和七下西洋</strong>，最遠到達非洲東岸和紅海沿岸，促進貿易與文化交流。",
        "<strong>大埔碗窰</strong>自明代開始生產青花瓷器，是香港重要的古窰址。",
      ],
      today:
        "青花瓷至今仍是中國文化的重要象徵；大埔碗窰的遺址讓我們看見香港的陶瓷歷史。",
      hk: {
        title: "香港足跡｜大埔碗窰",
        text: "古物古蹟辦事處：碗窰自明代開始生產青花瓷器，是香港重要的古窰址。",
      },
      source: "古物古蹟辦事處；中國國家博物館",
      photo: {
        src: "assets/photos/ming-blue-white-vase.webp",
        alt: "博物館展出的明代青花瓷瓶，白底藍花，瓶身飾纏枝蓮紋",
        caption: "明・萬曆青花纏枝蓮紋瓶",
        note: "青花以鈷藍顏料繪於白瓷胎上，再罩透明釉高溫燒成。",
        credit: "Windmemories",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
        sourceUrl:
          "https://commons.wikimedia.org/wiki/File:20241025_Blue_and_White_Porcelain_Vase_with_Interlocking_Lotus_Design_of_Wanli_Reign,_Ming_Dynasty.jpg",
        aspect: "tall",
        width: 900,
        height: 1350,
      },
    },
  },
]);

export const TOTAL_ERAS = ERAS.length;
export const TOTAL_QUESTIONS = ERAS.reduce(
  (sum, era) => sum + era.questions.length,
  0,
);
export const TOTAL_PARTS = ERAS.reduce(
  (sum, era) => sum + era.repair.parts.length,
  0,
);

export function getEra(eraId) {
  return ERAS.find((era) => era.id === eraId) || null;
}

export function getNextEra(eraId) {
  const index = ERAS.findIndex((era) => era.id === eraId);
  return index >= 0 && index + 1 < ERAS.length ? ERAS[index + 1] : null;
}
