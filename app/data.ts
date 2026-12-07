export const links = {
  email: "sabarinathb362@gmail.com",
  github: "https://github.com/sabarinathb362",
  linkedin: "https://www.linkedin.com/in/sabarinath-b-277a27197/",
  stackoverflow: "https://stackoverflow.com/users/18058330/sabarinathb362",
  resume: "/sabarinath_b_resume.pdf",
  paper: "https://doi.org/10.1109/SCEECS65031.2026.11429959",
};

export type Project = {
  id: string; title: string; kind: string; tags: string[]; body: string;
  points: string[]; stack: string[]; figures: { value: number; suffix: string; label: string; dec?: number }[];
  link?: { label: string; href: string };
};

export const projects: Project[] = [
  {
    id: "resumex", title: "ResumeX", kind: "Hybrid RAG resume assessment and job matching", tags: ["2026", "NLP", "RAG"],
    body: "A local-first platform that scores a resume against a job description. Dense and BM25 retrieval find the evidence, fine-tuned BGE embeddings rank it, and a local LLM explains it. The ATS score itself is deterministic, so the model can't invent what the resume doesn't say.",
    points: ["Hybrid dense + BM25 retrieval", "Fine-tuned BGE embeddings", "Runs fully local on Ollama"],
    stack: ["Python", "FastAPI", "React", "BGE", "Ollama"], figures: [],
  },
  {
    id: "wildlife", title: "Wildlife detection and alert system", kind: "Infrared-triggered YOLO with IoT alerts", tags: ["2025", "IEEE Xplore", "Computer vision"],
    body: "Built for villages at the forest edge. A PIR sensor wakes the camera, YOLOv11s checks what's there, and a NodeMCU sends the alert. Running inference only when something warm moves keeps it on low power.",
    points: ["PIR gate before every inference", "YOLOv11s detection", "NodeMCU alerts"],
    stack: ["Python", "YOLOv11s", "NodeMCU"], figures: [],
    link: { label: "Read the paper", href: "https://doi.org/10.1109/SCEECS65031.2026.11429959" },
  },
  {
    id: "cmgf", title: "Cross-modal guided filtering", kind: "Edge-preserving open-vocabulary semantic segmentation", tags: ["Research", "Computer vision"],
    body: "Open-vocabulary segmenters know what a wall is but blur where it ends. I designed a Cross-Modal Guided Filter that uses high-resolution shallow features to sharpen SED's coarse cost maps, inside all three stages of its Gradual Fusion Decoder, with no fine-tuning.",
    points: ["Closed-form local linear filter, box filters via average pooling", "Variance clamping for mixed precision", "Full 2,000-image ADE20K-150 validation"],
    stack: ["PyTorch", "OpenCLIP", "ConvNeXt", "SED", "Detectron2"],
    figures: [
      { value: 0.55, suffix: " pp", label: "best Boundary-IoU gain", dec: 2 },
      { value: 99.7, suffix: "%", label: "baseline mIoU kept (3×3)", dec: 1 },
      { value: 1.34, suffix: " ms", label: "per decoder block", dec: 2 },
    ],
  },
  {
    id: "fruit", title: "Fruit freshness with self-supervised learning", kind: "SimCLR + ResNet-50", tags: ["Deep learning", "Self-supervised"],
    body: "Labelling rotten fruit is slow, so the model learns first without labels: SimCLR pulls two augmented views of the same fruit together and pushes everything else apart. A ResNet-50 on top of those features then classifies freshness.",
    points: ["Contrastive pre-training on unlabelled images", "ResNet-50 backbone", "Less labelled data needed"],
    stack: ["PyTorch", "SimCLR", "ResNet-50"],
    figures: [
      { value: 97.25, suffix: "%", label: "accuracy", dec: 2 },
      { value: 3.7, suffix: "×", label: "training efficiency", dec: 1 },
    ],
  },
  {
    id: "spark", title: "CSV vs Avro vs Parquet on Spark", kind: "Serialization formats under distributed workloads", tags: ["Big data", "Benchmarking"],
    body: "11,077,206 NYC Yellow Taxi trips, serialized three ways and run through filter, aggregate, group-by, order-by and join workloads on Spark 4.0.1, under normal and constrained resources, with shuffle, GC and spill pulled from the event logs.",
    points: ["Five workloads, repeated runs", "Constrained-resource experiments", "500k-row decode-overhead isolation"],
    stack: ["PySpark", "Spark 4.0.1", "Avro", "Parquet", "Matplotlib"],
    figures: [
      { value: 5.3, suffix: "×", label: "smaller as Parquet", dec: 1 },
      { value: 11077206, suffix: "", label: "records", dec: 0 },
    ],
  },
  {
    id: "gru", title: "Predictive maintenance for military robots", kind: "Attention-based GRU failure prediction", tags: ["2025", "Time series"],
    body: "A GRU with attention reads sensor sequences from robotic systems and predicts failure before it happens. SHAP shows which signals pushed each prediction.",
    points: ["Attention over sensor sequences", "SHAP explanations"],
    stack: ["Python", "TensorFlow", "GRU", "SHAP"],
    figures: [
      { value: 96.3, suffix: "%", label: "accuracy", dec: 1 },
      { value: 100, suffix: "%", label: "failure recall", dec: 0 },
    ],
  },
  {
    id: "meter", title: "Smart energy meter", kind: "Prepaid billing, theft detection, appliance monitoring", tags: ["2026", "IoT"],
    body: "An ESP32 meter that tracks consumption per appliance, deducts from a prepaid balance, flags theft by comparing phase and neutral current, and streams everything to a live MQTT dashboard.",
    points: ["Appliance-level tracking", "Differential-current theft detection", "Live MQTT dashboard"],
    stack: ["ESP32", "MQTT", "Wokwi", "Proteus"], figures: [],
  },
];

export const experience = [
  {
    when: "2026 – now",
    role: "Live-in-Labs® volunteer",
    org: "Chidambaranthapuram village",
    body: "Community-based research and fieldwork with the village.",
  },
  {
    when: "Aug 2026",
    role: "Flood relief",
    org: "Kuttanad",
    body: "Organised with friends: collected essential supplies and distributed them to families hit by the floods across Kuttanad.",
  },
];

export const education = [
  { when: "2024 – now", place: "Amrita Vishwa Vidyapeetham, Kollam", what: "B.Tech, AI and Data Science", score: "CGPA 8.03" },
  { when: "2021 – 2023", place: "Sree Narayana Public School, Kollam", what: "Class XII, CBSE", score: "90%" },
  { when: "2015 – 2021", place: "Trinity Lyceum, Kollam", what: "Class X, ICSE", score: "92.2%" },
];

export const skills: [string, string][] = [
  ["Languages", "Python, Java, JavaScript, R"],
  ["Web", "HTML, CSS, React"],
  ["Data", "MySQL, MongoDB"],
  ["Tools", "Git, MATLAB, ANSYS Workbench, Blender, Photoshop, GIMP"],
  ["Video", "Premiere Pro, DaVinci Resolve"],
  ["Games", "Unreal Engine, Godot"],
];

export const hackathons = [
  ["IBM Z Datathon", "IBM / Shooting Stars Foundation", "Oct 2026"],
  ["Bharatiya Antariksh Hackathon", "ISRO", "2026"],
  ["MCP to the Moon", "NitroStack / Wekan, Amrita", "Jul 2026"],
  ["National AI/ML Hackathon", "YUVAAN by AVEVA, IIT Hyderabad", "2026"],
  ["Tata Imagination Challenge", "Tata Group", "2025"],
  ["AI/ML Applications workshop", "NIT Kurukshetra", "Aug 2024"],
  ["AI/ML with Python workshop", "NIT Calicut", "Sep 2024"],
  ["Data Mining workshop", "NIT Calicut", "Sep 2024"],
];

export const certs = [
  ["Developing Large Language Models", "DataCamp", "Mar 2026"],
  ["Deep Learning in Python", "DataCamp", "Feb 2026"],
  ["Data Science for Engineers", "NPTEL", "2025"],
  ["MATLAB Onramp", "MathWorks", "Apr 2025"],
];

export const internship = {
  role: "AI Research & Development Intern",
  org: "AMMACHI Labs",
  unit: "CWEGE, Amrita Vishwa Vidyapeetham",
  place: "Kollam, Kerala",
  when: "Mar 2026 – Sep 2026",
  months: 6,
  logo: "/logos/ammachi-labs.jpg",
  body: "Six months on the research side of applied AI: working with large language models, testing AI systems, building intelligent automation, and evaluating how these systems hold up in real-world use.",
  areas: [
    ["Large language models", "Working with LLMs for research applications"],
    ["AI testing", "Testing how AI systems behave and fail"],
    ["Intelligent automation", "Automating research workflows with AI"],
    ["System evaluation", "Measuring how systems perform in real-world conditions"],
  ],
};
