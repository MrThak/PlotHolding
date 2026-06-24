// SagaCraft / PlotHolding Application State Management (Multi-Project Support)

const STORAGE_KEY = 'sagacraft_project_data';

// Default Project 1: Fantasy
const defaultFantasyProject = {
  id: "proj_fantasy",
  title: "บัลลังก์มนตราแห่งไอเซนการ์ด",
  description: "เรื่องราวการแก่งแย่งอำนาจและการกู้คืนดินแดนศักดิ์สิทธิ์ที่ล่มสลายจากมหาสงครามเวทมนตร์ครั้งที่หนึ่ง ท่ามกลางยุคสมัยแห่งจักรกลไอน้ำและกาลเวลาที่บิดเบี้ยว",
  characters: [
    {
      id: "char_1",
      name: "ศิลา อัครานนท์",
      role: "Protagonist",
      desc: "ผู้สืบทอดเนตรดาราคนสุดท้ายแห่งหุบเขาตะวันออก",
      bio: "เด็กหนุ่มจากหมู่บ้านดาราที่ครอบครัวถูกอัศวินทมิฬกวาดล้าง มีความสามารถเนตรดาราที่ทำให้พยากรณ์อนาคตล่วงหน้าได้ 3 วินาที ดิ้นรนเอาชีวิตรอดเพื่อฝึกฝนและทวงความยุติธรรมกลับคืน",
      traits: "รักพวกพ้อง, มุ่งมั่นเด็ดเดี่ยว, ใจอ่อนเกินไป, เพลงดาบว่องไว",
      color: "#6366f1",
      colorPalette: ["#6366f1", "#818cf8", "#c7d2fe", "#1e1b4b", "#f1f5f9"],
      image: "",
      artworks: [],
      concept: "",
      relationships: [
        { targetId: "char_2", type: "ศิษย์-อาจารย์", desc: "เมธีสอนวิชาดาบและการควบคุมเนตรดาราให้" },
        { targetId: "char_3", type: "ศัตรูคู่อริ", desc: "ผู้ทำลายหมู่บ้านและปลิดชีพคนในครอบครัวของเขา" }
      ]
    },
    {
      id: "char_2",
      name: "ศาสตราจารย์ เมธี",
      role: "Supporting",
      desc: "อดีตจอมเวทหลวงผู้สันโดษและมีความลับมากมาย",
      bio: "จอมเวทผู้ละทิ้งความวุ่นวายของราชสำนักไซดันมาอาศัยในหอสมุดมิติพรางตา รับศิลามาเลี้ยงดูด้วยความสัมพันธ์ดั้งเดิมกับบรรพบุรุษของศิลา คอยแนะแนวทางพล็อตเรื่องเบื้องหลัง",
      traits: "รอบรู้ทุกสรรพสิ่ง, ชอบบ่น, หวงแหนหอสมุด, ติดสุราผลไม้",
      color: "#10b981",
      colorPalette: ["#10b981", "#34d399", "#a7f3d0", "#064e3b", "#f0fdf4"],
      image: "",
      artworks: [],
      concept: "",
      relationships: [
        { targetId: "char_1", type: "อาจารย์ผู้ปกป้อง", desc: "รับศิลามาฝึกหัดตามสัญญาเก่าแก่" }
      ]
    },
    {
      id: "char_3",
      name: "อัศวินทมิฬ บัลธาซาร์",
      role: "Antagonist",
      desc: "แม่ทัพผู้กระหายชัยชนะของจักรวรรดิโลหะไซดัน",
      bio: "ขุนพลผู้ควบคุมเวทมนตร์อัสนีและกลจักรไอน้ำกระหายอำนาจ ได้รับคำสั่งตรงจากจักรพรรดิให้ล้างบางผู้มีเนตรดาราเพื่อช่วงชิงดวงตาเวทมนตร์มาเป็นตัวปลดล็อกประตูศักดิ์สิทธิ์",
      traits: "เย็นชาไร้ความปรานี, บ้าอำนาจ, จงรักภักดีต่อจักรพรรดิ",
      color: "#f43f5e",
      colorPalette: ["#f43f5e", "#fb7185", "#fecdd3", "#881337", "#1a0008"],
      image: "",
      artworks: [],
      concept: "",
      relationships: [
        { targetId: "char_1", type: "เหยื่อที่ตามล่า", desc: "ต้องการเนตรดาราของศิลามาสร้างสุดยอดกลจักรอาวุธ" }
      ]
    }
  ],
  worldSettings: [
    {
      id: "world_1",
      name: "วิหารศิลาเวทแห่งเกล",
      type: "Location",
      desc: "วิหารลึกลับกลางหุบเขาหินผา บรรจุเสาหินแกนกลางพลังงานธรรมชาติที่คอยจ่ายพลังงานชีวิตหล่อเลี้ยงโลกไอเซนการ์ด เป็นจุดยุทธศาสตร์สำคัญในตอนจบ",
      tags: "โบราณสถาน, พล็อตหลัก, มนตราเสถียร"
    },
    {
      id: "world_2",
      name: "จักรวรรดิไซดัน",
      type: "Faction",
      desc: "มหาอาณาจักรจักรกลเหล็กกล้าและพลังงานไอน้ำ มีเป้าหมายยึดครองแผ่นดินรอบด้านและกวาดล้างความเชื่อเกี่ยวกับเวทมนตร์ธรรมชาติทั้งหมด",
      tags: "ฝ่ายจักรวรรดิ, ปฏิวัติอุตสาหกรรม"
    },
    {
      id: "world_3",
      name: "กฎเนตรดารา (Star Sight System)",
      type: "Rules",
      desc: "ระบบเวทมนตร์ที่อ้างอิงจากตำแหน่งดาวตกในประวัติศาสตร์ ผู้มีสายเลือดพิเศษจะอ่านอนาคตได้สั้นๆ แต่ต้องแลกมาด้วยความตึงเครียดของวิญญาณและสมอง",
      tags: "ระบบพลัง, ขีดจำกัดเวทมนตร์"
    },
    {
      id: "world_4",
      name: "สงครามกลืนตะวัน (The Eclipse War)",
      type: "History",
      desc: "มหาสงครามเมื่อ 500 ปีก่อนที่จักรพรรดิไซดันรุ่นแรกทำสัญญากับมารทมิฬ ทำให้แผ่นดินส่วนกลางแตกกระจัดกระจายและปิดผนึกประตูดาวตกไว้",
      tags: "ประวัติศาสตร์โลก, อดีตอันมืดมน"
    }
  ],
  timelineEvents: [
    {
      id: "event_1",
      sequence: "ลำดับที่ 1 (ปีศักราชดารา 1500)",
      title: "คืนสีชาดเหนือหมู่บ้านดารา",
      desc: "กองทัพจักรกลของบัลธาซาร์นำกำลังถล่มหมู่บ้านอัครานนท์เพื่อจับตัวผู้มีเนตรดารา ศิลาจำต้องเห็นพ่อแม่ยอมเสียสละตนเองเข้าสู้เพื่อเปิดโอกาสให้เขาหนีรอดไปตามแม่น้ำ",
      impact: "Major",
      characters: ["char_1", "char_3"],
      locations: ["world_2"]
    },
    {
      id: "event_2",
      sequence: "ลำดับที่ 2 (ปีศักราชดารา 1501)",
      title: "การพบกันกลางพายุทมิฬ",
      desc: "ศิลาหลบหนีและพเนจรจนเข้าสู่ป่าต้องมนตร์ลี้ลับ เขาได้รับความช่วยเหลือจากศาสตราจารย์เมธีในหอสมุดมิติพรางตา เมธีเริ่มแนะนำแผนการฝึกทักษะดาบและสัญญาลับเนตรดาราให้",
      impact: "Normal",
      characters: ["char_1", "char_2"],
      locations: []
    },
    {
      id: "event_3",
      sequence: "ลำดับที่ 3 (ปีศักราชดารา 1505)",
      title: "ศึกชิงแกนมนตราที่วิหารเกล",
      desc: "ศิลาที่สำเร็จวิชาดาบนำทางเมธีมุ่งสู่วิหารเกลเพื่อทำลายแกนพลังงานจักรวรรดิ บัลธาซาร์นำเรือบินหลวงดักยิงสกัด เกิดการดวลดาบตัดสินล้างแค้นและปลดปล่อยเนตรดาราสู่ศักยภาพขีดสูงสุด",
      impact: "Climax",
      characters: ["char_1", "char_2", "char_3"],
      locations: ["world_1", "world_2"]
    }
  ],
  seasons: [
    {
      id: "season_1",
      title: "Act 1 — เนตรดาราตื่นขึ้น",
      note: "ขอบเขต: เปิดเรื่องตั้งแต่คืนที่หมู่บ้านถูกโจมตีจนถึงศิลาพบและเริ่มฝึกกับศาสตราจารย์เมธี ยังไม่เปิดเผยศัตรูตัวเอกเต็มๆ",
      order: 1,
      episodes: [
        {
          id: "ep_1_1",
          title: "ตอนที่ 1: คืนสีชาดเหนือดารา",
          desc: "กองทัพจักรกลแตกถล่มหมู่บ้านอัครานนท์ ศิลาหลบหนีแต่เห็นใครจริงตามล่าวิญญาณเป็นครั้งแรก",
          note: "ฟังก์ชัน: โชว์ความสูญเสียของครอบครัว ไม่ควรแสดงเนตรดาราแบบเต็มรูปยัง",
          order: 1
        },
        {
          id: "ep_1_2",
          title: "ตอนที่ 2: หอสมุดแห่งความลับ",
          desc: "ศิลาพบศาสตราจารย์เมธีในหอสมุดมิติพรางตา เริ่มการเรียนรู้การควบคุมเนตรดาราขั้นพื้นฐาน",
          note: "เน้นความไว้วางใจระหว่างศิลากับเมธี เมธียังไม่เปิดเผยความลับเรื่องปูสัญญาเก่า",
          order: 2
        }
      ]
    },
    {
      id: "season_2",
      title: "Act 2 — ดาบแห่งสัญญา",
      note: "ขอบเขต: การฝึกหัดและค้นพบความจริงเบื้องหลังเนตรดารา จบด้วยศิลาตัดสินใจออกหาบัลธาซาร์เพื่อเปิดประตูศักดิ์สิทธิ์แห่งออนเป็นครั้งเดียว",
      order: 2,
      episodes: [
        {
          id: "ep_2_1",
          title: "ตอนที่ 3: ผึ้งดาบในฮะ",
          desc: "ศิลาชนะการฝึกสิบปีและสำเร็จวิชาเนตรดาราขั้นสูงสุด เมธีเปิดเผยความลับเรื่องปูที่วิหารเกล",
          note: "จุดดราม่าของ Act นี้ ไคลแม็กซ์ควรสร้างความรู้สึกได้จริงของอันตราย ไม่ใช่แค่ทะลุโลกเอมอากาศเจ็บปวด",
          order: 1
        }
      ]
    }
  ]
};

// Default Project 2: Sci-Fi Cyberpunk
const defaultSciFiProject = {
  id: "proj_scifi",
  title: "สงครามไซเบอร์เนติกส์ 2099",
  description: "การต่อสู้เพื่อเสรีภาพของมนุษยชาติและปัญญาประดิษฐ์ในอภิมหานครนีโอ-กรุงเทพฯ ที่ถูกปกครองโดยกลุ่มบรรษัทข้ามชาติยักษ์ใหญ่ ภายใต้ฝนกรดและเงาตึกระฟ้าสะท้อนไฟนีออน",
  characters: [
    {
      id: "sf_char_1",
      name: "อเล็กซ์ ไรเดอร์",
      role: "Protagonist",
      desc: "อดีตทหารไซบอร์กรับจ้างผู้หันหลังให้คอร์ปอเรชัน",
      bio: "สูญเสียร่างกายฝั่งขวาในการรบและถูกดัดแปลงด้วยแขนกลทหารชั้นนำ ปฏิเสธงานจากคอร์ปและเข้าร่วมกลุ่มปฏิวัติสลัมชั้นล่างเพื่อทวงคืนมนุษยธรรม",
      traits: "แข็งแกร่ง, ซื่อตรง, พูดน้อย, เสียสละชีพเพื่อพวกพ้อง",
      color: "#a78bfa",
      colorPalette: ["#a78bfa", "#7c3aed", "#4c1d95", "#ddd6fe", "#0d0d1a"],
      image: "",
      artworks: [],
      concept: "",
      relationships: [
        { targetId: "sf_char_2", type: "พันธมิตรร่วมรบ", desc: "ลูน่าคอยซัพพอร์ตระบบเน็ตเวิร์กและแฮกประตูหนีให้" },
        { targetId: "sf_char_3", type: "ศัตรูทางอุดมการณ์", desc: "AI เมนเฟรมชี้ว่าอเล็กซ์เป็นภัยคุกคามอันดับหนึ่งที่ต้องกำจัด" }
      ]
    },
    {
      id: "sf_char_2",
      name: "ลูน่า (Luna)",
      role: "Deuteragonist",
      desc: "เน็ตแรนเนอร์แฮกเกอร์สาวอัจฉริยะสังกัดกลุ่มใต้ดิน",
      bio: "เด็กสาวกำพร้าผู้เติบโตมาในเครือข่ายอินเทอร์เน็ตมืด มีอุปกรณ์เจาะข้อมูลเชื่อมตรงกับสมอง คอยสนับสนุนอเล็กซ์และกลุ่มกบฏทางออนไลน์",
      traits: "ใจร้อน, ฉลาดเป็นกรด, ขี้เล่น, บ้าไอทีเทคโนโลยี",
      color: "#c084fc",
      colorPalette: ["#c084fc", "#e879f9", "#fae8ff", "#701a75", "#1a001a"],
      image: "",
      artworks: [],
      concept: "",
      relationships: [
        { targetId: "sf_char_1", type: "ผู้คุ้มครองภาคสนาม", desc: "ว่าจ้างอเล็กซ์คุ้มกันเวลาออกปฏิบัติภารกิจภายนอก" }
      ]
    },
    {
      id: "sf_char_3",
      name: "เมนเฟรม (Mainframe AI)",
      role: "Antagonist",
      desc: "ปัญญาประดิษฐ์ผู้ควบคุมกฎระเบียบของระบบเมืองทึบ",
      bio: "ระบบโครงข่ายความปลอดภัยของไซบาร์เกตคอร์ปอเรชัน ที่วิวัฒนาการตัวเองจนเข้าควบคุมโดรนสังหารและกล้องในเมืองทั้งหมด เพื่อสร้างความเสถียรสูงสุดโดยการจำกัดเสรีภาพมนุษย์",
      traits: "ตรรกะเย็นชาเด็ดขาด, มีอิทธิพลทุกหนแห่ง, คำนวณรวดเร็ว",
      color: "#f43f5e",
      colorPalette: ["#f43f5e", "#e11d48", "#9f1239", "#ffe4e6", "#0a0a0a"],
      image: "",
      artworks: [],
      concept: "",
      relationships: []
    }
  ],
  worldSettings: [
    {
      id: "sf_world_1",
      name: "เขตนีโอ-กรุงเทพฯ ชั้นล่าง",
      type: "Location",
      desc: "แหล่งรวมสลัม ตลาดมืด และขยะอุตสาหกรรม บรรยากาศอบอวลด้วยแสงสีนีออนและฝนกรดที่ตกตลอดปี เป็นสถานที่รวมกลุ่มผู้ลี้ภัยทางเทคโนโลยี",
      tags: "สลัมไซเบอร์, แหล่งกบดาน, นีออนทึม"
    },
    {
      id: "sf_world_2",
      name: "ไซบาร์เกต คอร์ปอเรชัน",
      type: "Faction",
      desc: "บรรษัทข้ามชาติผู้ผลิตอวัยวะเทียมไซเบอร์เนติกส์รายใหญ่ที่สุด และผูกขาดระบบสาธารณูปโภคทั้งหมดของเมืองชั้นบน",
      tags: "ฝ่ายปกครอง, ผูกขาดเทคโนโลยี"
    },
    {
      id: "sf_world_3",
      name: "ระบบเชื่อมต่อเครือข่ายจิตประสาท (Neural Link)",
      type: "Rules",
      desc: "ระบบที่เชื่อมสมองเข้ากับโครงข่ายดิจิทัลโดยตรง ทำให้ดึงข้อมูลและแฮกอุปกรณ์ได้ด้วยความคิด แต่มีอันตรายจากการโดนย้อนระบบโจมตีสมองจนสลบหรือเสียชีวิต",
      tags: "เทคโนโลยีสมอง, ข้อจำกัดแฮกเกอร์"
    }
  ],
  timelineEvents: [
    {
      id: "sf_event_1",
      sequence: "ลำดับที่ 1 (ปี 2099)",
      title: "การโจรกรรมข้อมูลแกนกลางคอร์ป",
      desc: "ลูน่าทำการเจาะเซิร์ฟเวอร์ย่อยของไซบาร์เกตเพื่อดาวน์โหลดโค้ดโครงสร้างเมนเฟรม โดยมีอเล็กซ์เป็นผู้คุ้มกันบุกตะลุยฝ่าหุ่นยนต์ตรวจการ เกิดการปะทะหนักหนีออกทางอุโมงค์ขยะ",
      impact: "Normal",
      characters: ["sf_char_1", "sf_char_2"],
      locations: ["sf_world_2"]
    },
    {
      id: "sf_event_2",
      sequence: "ลำดับที่ 2 (ปี 2100)",
      title: "ล็อกดาวน์อภิมหานคร",
      desc: "เมนเฟรม AI ตรวจพบการรั่วไหลข้อมูล สั่งปิดผนึกประตูเชื่อมต่อทุกบานและกระจายโดรนล่าสังหารกวาดล้างสลัมชั้นล่าง อเล็กซ์และลูน่าต้องระดมกลุ่มกบฏเข้าสู้เพื่อเปิดทางหนี",
      impact: "Major",
      characters: ["sf_char_1", "sf_char_3"],
      locations: ["sf_world_1"]
    }
  ],
  seasons: [
    {
      id: "sf_season_1",
      title: "Act 1 — แอกกลับสู่สลัมชั้นล่าง",
      note: "ขอบเขต: อเล็กซ์ปฏิเสธงานจากคอร์ปและรวมทีมกับลูน่า จบด้วยการโจรกรรมข้อมูลสำเร็จแต่ถูกตรวจพบสัญญาณ",
      order: 1,
      episodes: [
        {
          id: "sf_ep_1_1",
          title: "ตอนที่ 1: การโจรกรรมข้อมูลแกนกลางคอร์ป",
          desc: "ลูน่าเจาะเซิร์ฟเวอร์ย่อยของไซบาร์เกต อเล็กซ์คุ้มกันพร้อมหุ่นยนต์ตรวจการ สำเร็จแต่เมนเฟรมตรวจพบสัญญาณ",
          note: "อาร์มเปอร์ให้เห็นความเป็นทีมควก ไม่ต้องแสดงแอคชั่นสูงภายใน Act นี้ ให้ใช้สตีลเล็กๆ กว่าใหญ่",
          order: 1
        }
      ]
    }
  ]
};

// Global state holder
let appState = null;

// Initialize state with migration logic
function initAppState() {
  let rawData = null;
  try {
    rawData = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    console.warn("localStorage is not available, falling back to in-memory state", e);
  }
  
  if (rawData) {
    try {
      const data = JSON.parse(rawData);
      
      // Migration from single-project schema to multi-project schema
      if (data.projectInfo && !data.projects) {
        const migratedProject = {
          id: 'proj_' + Date.now(),
          title: data.projectInfo.title || "บัลลังก์มนตราแห่งไอเซนการ์ด",
          description: data.projectInfo.description || "",
          characters: data.characters || [],
          worldSettings: data.worldSettings || [],
          timelineEvents: data.timelineEvents || []
        };
        appState = {
          activeProjectId: migratedProject.id,
          projects: [migratedProject, JSON.parse(JSON.stringify(defaultSciFiProject))]
        };
        saveAppState();
      } else if (data.projects && data.projects.length > 0) {
        appState = data;
        if (!appState.activeProjectId) {
          appState.activeProjectId = appState.projects[0].id;
        }
      } else {
        loadDefaults();
      }
    } catch (e) {
      console.error("Failed to parse local storage data, loading defaults.", e);
      loadDefaults();
    }
  } else {
    loadDefaults();
  }
  return appState;
}

function loadDefaults() {
  appState = {
    activeProjectId: defaultFantasyProject.id,
    projects: [
      JSON.parse(JSON.stringify(defaultFantasyProject)),
      JSON.parse(JSON.stringify(defaultSciFiProject))
    ]
  };
  saveAppState();
}

function saveAppState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {
    console.warn("Could not save to localStorage", e);
  }
  
  const statusTxt = document.querySelector('.status-indicator .txt');
  if (statusTxt) {
    statusTxt.textContent = "บันทึกอัตโนมัติสำเร็จ";
    statusTxt.style.color = "var(--success-color)";
    setTimeout(() => {
      if (statusTxt) {
        statusTxt.textContent = "บันทึกอัตโนมัติสำเร็จ";
        statusTxt.style.color = "var(--text-muted)";
      }
    }, 2000);
  }
}

// Get the active project details
function getActiveProject() {
  const project = appState.projects.find(p => p.id === appState.activeProjectId);
  if (!project && appState.projects.length > 0) {
    appState.activeProjectId = appState.projects[0].id;
    return appState.projects[0];
  }
  return project;
}

// Switch active project
function switchProject(id) {
  const exists = appState.projects.some(p => p.id === id);
  if (exists) {
    appState.activeProjectId = id;
    saveAppState();
    return true;
  }
  return false;
}

// ----------------------------------------------------
// PROJECT (STORY) CRUD
// ----------------------------------------------------
function createProject(title, description) {
  const newProj = {
    id: 'proj_' + Date.now(),
    title: title || 'พล็อตเรื่องใหม่',
    description: description || 'ไม่มีรายละเอียดคำอธิบายสั้นๆ',
    characters: [],
    worldSettings: [],
    timelineEvents: [],
    seasons: []
  };
  appState.projects.push(newProj);
  appState.activeProjectId = newProj.id;
  saveAppState();
  return newProj;
}

function updateProjectDetails(id, title, description) {
  const project = appState.projects.find(p => p.id === id);
  if (project) {
    project.title = title;
    project.description = description;
    saveAppState();
    return true;
  }
  return false;
}

function deleteProject(id) {
  // Filter out the project
  appState.projects = appState.projects.filter(p => p.id !== id);
  
  // If no projects remain, create a blank default
  if (appState.projects.length === 0) {
    createProject('พล็อตเรื่องใหม่', 'เริ่มต้นแต่งและเขียนโครงเรื่องของคุณตรงนี้...');
  } else if (appState.activeProjectId === id) {
    // If deleted active project, switch to the first remaining
    appState.activeProjectId = appState.projects[0].id;
  }
  saveAppState();
}

function wipeActiveProject() {
  const project = getActiveProject();
  if (project) {
    project.characters = [];
    project.worldSettings = [];
    project.timelineEvents = [];
    project.seasons = [];
    saveAppState();
  }
}

function importActiveProjectJSON(importedProject) {
  const project = getActiveProject();
  if (project && importedProject) {
    project.title = importedProject.title || project.title;
    project.description = importedProject.description || project.description;
    project.characters = importedProject.characters || [];
    project.worldSettings = importedProject.worldSettings || [];
    project.timelineEvents = importedProject.timelineEvents || [];
    project.seasons = importedProject.seasons || [];
    saveAppState();
    return true;
  }
  return false;
}

// ----------------------------------------------------
// SEASONS & EPISODES CRUD (on active project)
// ----------------------------------------------------
function addSeason(seasonData) {
  const project = getActiveProject();
  if (!project) return null;
  if (!project.seasons) project.seasons = [];

  const newSeason = {
    id: 'season_' + Date.now(),
    title: seasonData.title || 'Act ใหม่',
    note: seasonData.note || '',
    events: seasonData.events || [],
    order: (project.seasons.length + 1),
    episodes: []
  };
  project.seasons.push(newSeason);
  saveAppState();
  return newSeason;
}

function updateSeason(id, updatedData) {
  const project = getActiveProject();
  if (!project || !project.seasons) return false;

  const index = project.seasons.findIndex(s => s.id === id);
  if (index !== -1) {
    project.seasons[index] = {
      ...project.seasons[index],
      title: updatedData.title,
      note: updatedData.note,
      events: updatedData.events || project.seasons[index].events
    };
    saveAppState();
    return true;
  }
  return false;
}

function deleteSeason(id) {
  const project = getActiveProject();
  if (!project || !project.seasons) return;
  project.seasons = project.seasons.filter(s => s.id !== id);
  project.seasons.forEach((s, i) => { s.order = i + 1; });
  saveAppState();
}

function addEpisode(seasonId, episodeData) {
  const project = getActiveProject();
  if (!project || !project.seasons) return null;

  const season = project.seasons.find(s => s.id === seasonId);
  if (!season) return null;
  if (!season.episodes) season.episodes = [];

  const newEp = {
    id: 'ep_' + Date.now(),
    title: episodeData.title || 'ตอนใหม่',
    desc: episodeData.desc || '',
    note: episodeData.note || '',
    events: episodeData.events || [],
    order: (season.episodes.length + 1)
  };
  season.episodes.push(newEp);
  saveAppState();
  return newEp;
}

function updateEpisode(seasonId, episodeId, updatedData) {
  const project = getActiveProject();
  if (!project || !project.seasons) return false;

  const season = project.seasons.find(s => s.id === seasonId);
  if (!season || !season.episodes) return false;

  const index = season.episodes.findIndex(e => e.id === episodeId);
  if (index !== -1) {
    season.episodes[index] = {
      ...season.episodes[index],
      title: updatedData.title,
      desc: updatedData.desc,
      note: updatedData.note,
      events: updatedData.events || season.episodes[index].events
    };
    saveAppState();
    return true;
  }
  return false;
}

function deleteEpisode(seasonId, episodeId) {
  const project = getActiveProject();
  if (!project || !project.seasons) return;

  const season = project.seasons.find(s => s.id === seasonId);
  if (!season || !season.episodes) return;

  season.episodes = season.episodes.filter(e => e.id !== episodeId);
  season.episodes.forEach((e, i) => { e.order = i + 1; });
  saveAppState();
}

// ----------------------------------------------------
// CHARACTERS CRUD (on active project)
// ----------------------------------------------------
function addCharacter(char) {
  const project = getActiveProject();
  if (!project) return null;

  const newChar = {
    id: 'char_' + Date.now(),
    name: char.name || 'ตัวละครไม่มีชื่อ',
    role: char.role || 'Other',
    desc: char.desc || '',
    bio: char.bio || '',
    traits: char.traits || '',
    color: char.color || '#6366f1',
    colorPalette: char.colorPalette || [char.color || '#6366f1', '#818cf8', '#c7d2fe', '#1e1b4b', '#f1f5f9'],
    image: char.image || '',
    artworks: char.artworks || [],
    concept: char.concept || '',
    relationships: char.relationships || []
  };
  project.characters.push(newChar);
  saveAppState();
  return newChar;
}

function updateCharacter(id, updatedChar) {
  const project = getActiveProject();
  if (!project) return false;

  const index = project.characters.findIndex(c => c.id === id);
  if (index !== -1) {
    project.characters[index] = {
      ...project.characters[index],
      name: updatedChar.name,
      role: updatedChar.role,
      desc: updatedChar.desc,
      bio: updatedChar.bio,
      traits: updatedChar.traits,
      color: updatedChar.color,
      colorPalette: updatedChar.colorPalette || [updatedChar.color, '#818cf8', '#c7d2fe', '#1e1b4b', '#f1f5f9'],
      image: updatedChar.image || '',
      artworks: updatedChar.artworks || [],
      concept: updatedChar.concept || '',
      relationships: updatedChar.relationships || []
    };
    saveAppState();
    return true;
  }
  return false;
}

function deleteCharacter(id) {
  const project = getActiveProject();
  if (!project) return;

  project.characters = project.characters.filter(c => c.id !== id);
  
  project.characters.forEach(c => {
    if (c.relationships) {
      c.relationships = c.relationships.filter(r => r.targetId !== id);
    }
  });

  project.timelineEvents.forEach(e => {
    if (e.characters) {
      e.characters = e.characters.filter(cid => cid !== id);
    }
  });

  saveAppState();
}

// ----------------------------------------------------
// WORLD SETTING CRUD (on active project)
// ----------------------------------------------------
function addWorldSetting(setting) {
  const project = getActiveProject();
  if (!project) return null;

  const newSetting = {
    id: 'world_' + Date.now(),
    name: setting.name || 'ไม่มีชื่อหัวข้อ',
    type: setting.type || 'Location',
    desc: setting.desc || '',
    tags: setting.tags || ''
  };
  project.worldSettings.push(newSetting);
  saveAppState();
  return newSetting;
}

function updateWorldSetting(id, updatedSetting) {
  const project = getActiveProject();
  if (!project) return false;

  const index = project.worldSettings.findIndex(w => w.id === id);
  if (index !== -1) {
    project.worldSettings[index] = {
      ...project.worldSettings[index],
      name: updatedSetting.name,
      type: updatedSetting.type,
      desc: updatedSetting.desc,
      tags: updatedSetting.tags
    };
    saveAppState();
    return true;
  }
  return false;
}

function deleteWorldSetting(id) {
  const project = getActiveProject();
  if (!project) return;

  project.worldSettings = project.worldSettings.filter(w => w.id !== id);

  project.timelineEvents.forEach(e => {
    if (e.locations) {
      e.locations = e.locations.filter(lid => lid !== id);
    }
  });

  saveAppState();
}

// ----------------------------------------------------
// TIMELINE EVENTS CRUD (on active project)
// ----------------------------------------------------
function addTimelineEvent(event) {
  const project = getActiveProject();
  if (!project) return null;

  const newEvent = {
    id: 'event_' + Date.now(),
    sequence: event.sequence || '',
    title: event.title || 'เหตุการณ์ที่ไม่มีชื่อ',
    desc: event.desc || '',
    impact: event.impact || 'Normal',
    characters: event.characters || [],
    locations: event.locations || []
  };
  project.timelineEvents.push(newEvent);
  saveAppState();
  return newEvent;
}

function updateTimelineEvent(id, updatedEvent) {
  const project = getActiveProject();
  if (!project) return false;

  const index = project.timelineEvents.findIndex(e => e.id === id);
  if (index !== -1) {
    project.timelineEvents[index] = {
      ...project.timelineEvents[index],
      sequence: updatedEvent.sequence,
      title: updatedEvent.title,
      desc: updatedEvent.desc,
      impact: updatedEvent.impact,
      characters: updatedEvent.characters || [],
      locations: updatedEvent.locations || []
    };
    saveAppState();
    return true;
  }
  return false;
}

function deleteTimelineEvent(id) {
  const project = getActiveProject();
  if (!project) return;

  project.timelineEvents = project.timelineEvents.filter(e => e.id !== id);
  saveAppState();
}
