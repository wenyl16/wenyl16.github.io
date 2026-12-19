// Newest first within each year. Use the issue year for published articles.
// "online" denotes early access. Keep both records of the preprint together.
const papers = [
  {
    year: 2026, type: "journal", topics: ["learning", "dispatch"],
    title: "Parameterizing the active-reactive power flexibility region of distribution systems via a physics-informed neural network",
    authors: "X. Yang, Y. Wen, J. Zhao, T. Gao",
    venue: "Electric Power Systems Research", online: true,
    doi: "10.1016/j.epsr.2026.114401"
  },
  {
    year: 2026, type: "journal", topics: ["resources", "learning"],
    title: "Estimation of aggregate flexibility regions for distributed flexible resources using limited information",
    authors: "Z. Wang, Y. Wen",
    venue: "Applied Energy", online: true,
    doi: "10.1016/j.apenergy.2026.129041"
  },
  {
    year: 2026, type: "journal", topics: ["dispatch", "resources"],
    title: "Polytopic approximation of parameterized feasible sets",
    authors: "Y. Wen, X. Zhu, B. Zhao, Y. Guo",
    venue: "Control Engineering Practice", details: "174, 107022",
    doi: "10.1016/j.conengprac.2026.107022"
  },
  {
    year: 2026, type: "preprint", topics: ["learning", "dispatch"],
    title: "Learning efficient representations of complex constraints for scalable optimization",
    authors: "Y. Wen, Y. Guo, B. Zhao, W. Qi, Z. Hu, C. Jones, J. Sun",
    venue: "arXiv", details: "2603.08283", url: "https://arxiv.org/abs/2603.08283",
    keywords: "PolyFormer learning efficient reformulations for scalable optimization under complex physical constraints",
    links: { "Research Square": "https://doi.org/10.21203/rs.3.rs-10603995/v1", "GitHub": "https://github.com/wenyl16/PolyFormer" }
  },
  {
    year: 2026, type: "conference", topics: ["resources"],
    title: "A calculation method for flexible resource baseline power based on Nash Bargaining Game",
    authors: "H. Li, Y. Wen, Z. Hu, X. Duan",
    venue: "IEEE Power & Energy Society General Meeting (PESGM)", details: "1–5",
    doi: "10.1109/PESGM58988.2026.11693608"
  },
  {
    year: 2025, type: "journal", topics: ["resources"],
    title: "Equivalent Storage Homogenization of Thermostatically Controlled Loads via Dynamic Programming",
    authors: "Y. Wen, B. Zhao, Y. Guo, Z. Hu",
    venue: "IEEE Transactions on Smart Grid", details: "16(6), 5693–5696",
    doi: "10.1109/TSG.2025.3605065"
  },
  {
    year: 2025, type: "journal", topics: ["dispatch", "resources"],
    title: "Quantifying and Optimizing the Time-Coupled Flexibilities at the Distribution-Level for TSO-DSO Coordination",
    authors: "Y. Wen, Y. Guo, Z. Hu, G. Hug",
    venue: "IEEE Transactions on Power Systems", details: "40(6), 5071–5085",
    doi: "10.1109/TPWRS.2025.3563041"
  },
  {
    year: 2025, type: "journal", topics: ["dispatch"],
    title: "Multiple Joint Chance Constraints Approximation for Uncertainty Modeling in Dispatch Problems",
    authors: "Y. Wen, Y. Guo, Z. Hu, G. Hug",
    venue: "IEEE Transactions on Power Systems", details: "40(1), 662–675",
    doi: "10.1109/TPWRS.2024.3415652"
  },
  {
    year: 2024, type: "conference", topics: ["resources"],
    title: "Virtual power consumption rights trading mechanism for multiple prosumers in distribution systems",
    authors: "Y. Wen, Z. Hu, Y. Du, Y. Bao, X. Cheng",
    venue: "6th International Conference on Energy, Power and Grid (ICEPG)", details: "1843–1847",
    doi: "10.1109/ICEPG63230.2024.10775852"
  },
  {
    year: 2024, type: "journal", topics: ["resources", "dispatch"],
    title: "Distributed Energy Resource Management System with improved convergence",
    authors: "L.-Z. Shan, K. Yamane, T. Ono, T. Kawamura, W.-C. Wu, Z.-C. Hu, Q. Wang, Y.-L. Wen",
    venue: "Applied Energy", details: "371, 123566",
    doi: "10.1016/j.apenergy.2024.123566"
  },
  {
    year: 2024, type: "journal", topics: ["resources"],
    title: "Stochastic Modeling for the Aggregated Flexibility of Distributed Energy Resources",
    authors: "Y. Wen, Y. Guo, Z. Hu, G. Hug",
    venue: "Electric Power Systems Research", details: "234, 110628",
    doi: "10.1016/j.epsr.2024.110628"
  },
  {
    year: 2024, type: "journal", topics: ["resources", "dispatch"],
    title: "Improved Inner Approximation for Aggregating Power Flexibility in Active Distribution Networks and Its Applications",
    authors: "Y. Wen, Z. Hu, J. He, Y. Guo",
    venue: "IEEE Transactions on Smart Grid", details: "15(4), 3653–3665",
    doi: "10.1109/TSG.2023.3340157"
  },
  {
    year: 2024, type: "journal", topics: ["dispatch"],
    title: "Centralized Distributionally Robust Chance-Constrained Dispatch of Integrated Transmission-Distribution Systems",
    authors: "Y. Wen, Z. Hu, X. Chen, Z. Bao, C. Liu",
    venue: "IEEE Transactions on Power Systems", details: "39(2), 2947–2959",
    doi: "10.1109/TPWRS.2023.3318515"
  },
  {
    year: 2024, type: "journal", topics: ["resources", "dispatch"],
    title: "Modeling Techniques and a Hierarchical Coordinated Control Framework for Various-Type Flexible Resources",
    authors: "X. Tian, Y. Wen, Z. Lu, X. Hou, Z. Hu",
    venue: "Distributed Energy", details: "9(1), 10–18",
    zh: { title: "多类型灵活资源的建模与分层式协调控制架构", authors: "田新成、文艺林、卢泽汉、侯鑫垚、胡泽春", venue: "分布式能源" },
    doi: "10.16513/j.2096-2185.DE.2409102",
    url: "https://www.sciopen.com/article/10.16513/j.2096-2185.DE.2409102?issn=2096-2185"
  },
  {
    year: 2024, type: "journal", topics: ["dispatch"],
    title: "Modeling of Frequency Security Constraints and Quantification of Frequency Control Reserve Capacities for Unit Commitment",
    authors: "L. Liu, Z. Hu, Y. Wen, Y. Ma",
    venue: "IEEE Transactions on Power Systems", details: "39(1), 2080–2092",
    doi: "10.1109/TPWRS.2023.3252502"
  },
  {
    year: 2023, type: "journal", topics: ["resources", "dispatch"],
    title: "Aggregate Temporally Coupled Power Flexibility of DERs Considering Distribution System Security Constraints",
    authors: "Y. Wen, Z. Hu, L. Liu",
    venue: "IEEE Transactions on Power Systems", details: "38(4), 3884–3896",
    doi: "10.1109/TPWRS.2022.3196708"
  },
  {
    year: 2023, type: "journal", topics: ["dispatch", "resources"],
    title: "Bidding and Charging Scheduling Optimization for the Urban Electric Bus Operator",
    authors: "X. Duan, Z. Hu, Y. Song, Y. Cui, Y. Wen",
    venue: "IEEE Transactions on Smart Grid", details: "14(1), 489–501",
    doi: "10.1109/TSG.2022.3197429"
  },
  {
    year: 2022, type: "journal", topics: ["resources"],
    title: "Aggregate Feasible Region of DERs: Exact Formulation and Approximate Models",
    authors: "Y. Wen, Z. Hu, S. You, X. Duan",
    venue: "IEEE Transactions on Smart Grid", details: "13(6), 4405–4423",
    doi: "10.1109/TSG.2022.3179998"
  },
  {
    year: 2022, type: "journal", topics: ["dispatch", "resources"],
    title: "Bidding Strategy of Charging Operator Participating in Peak Regulation Market Based on Distributionally Robust Chance Constraint",
    authors: "Y. Wen, Z. Hu, J. Ning, L. Liu",
    venue: "Automation of Electric Power Systems", details: "46(7), 23–32",
    zh: { title: "基于分布鲁棒机会约束的充电运营商参与调峰市场投标策略", authors: "文艺林、胡泽春、宁剑、刘礼恺", venue: "电力系统自动化" },
    doi: "10.7500/AEPS20210716004",
    url: "https://opaj.napstic.cn/periodicalArticle/0120220402920828"
  },
  {
    year: 2021, type: "conference", topics: ["dispatch", "resources"],
    title: "Data-Driven Scheduling of Electric Boiler with Thermal Storage for Providing Power Balancing Service",
    authors: "L. Liu, Z. Hu, J. Ning, Y. Wen",
    venue: "IEEE/IAS Industrial and Commercial Power System Asia (I&CPS Asia)", details: "627–632",
    doi: "10.1109/ICPSAsia52756.2021.9621470"
  },
  {
    year: 2020, type: "conference", topics: ["dispatch", "resources"],
    title: "Coordinated charging strategy for electric vehicle charging station based on demand prediction",
    authors: "Y. Wen, Z. Hu",
    venue: "IEEE 4th Conference on Energy Internet and Energy System Integration (EI2)", details: "659–664",
    doi: "10.1109/EI250167.2020.9346989"
  },
  {
    year: 2020, type: "journal", topics: ["dispatch", "resources"],
    title: "Coordinated operation of hydrogen refuelling and fast charging combo station under normal and contingent conditions",
    authors: "Z. Bao, S. You, Z. Hu, Y. Wen",
    venue: "Energy Conversion and Economics", details: "1(3), 171–183",
    doi: "10.1049/enc2.12012"
  }
];
