    const projectsData = {"eee": {"name": "Electrical & Electronics Engineering (EEE)", "short": "EEE", "icon": "⚡", "color": "#f59e0b", "tagline": "Explore energy data, then build towards electrical-system AI.", "description": "Electrical principles remain the foundation. AI adds ways to explore recorded signals, compare forecasts, and investigate simulated control problems. Start with household appliance activity or thermal-image exploration; move to solar forecasting and motor signals; attempt grid stability or microgrid control after studying the prerequisites. Beginner means basic Python with guided examples; intermediate means independent data preparation and model evaluation; advanced means domain knowledge plus deeper modelling. Levels describe the starting scope, not a guaranteed completion time.", "projects": []}, "ece": {"name": "Electronics & Communication Engineering (ECE)", "short": "ECE", "icon": "📡", "color": "#3b82f6", "tagline": "Start with signals you can see, hear, and measure.", "description": "Signal processing and communication theory help you understand what a model is learning. Use AI as an approach to compare with conventional estimators and detectors. Start with voice activity detection; progress to radio-signal classification or PCB images; try MIMO estimation and learned equalisation once you know the signal theory. Beginner means basic Python with guided examples; intermediate means independent data preparation and model evaluation; advanced means domain knowledge plus deeper modelling. Levels describe the starting scope, not a guaranteed completion time.", "projects": []}, "civil": {"name": "Civil & Structural Engineering", "short": "Civil", "icon": "🏗️", "color": "#10b981", "tagline": "Connect materials and infrastructure questions with data.", "description": "Engineering judgement, inspection, and physical models remain essential. Student AI projects can help explore recorded measurements and image patterns within a defined scope. Start with concrete strength, road images, or visible safety equipment; progress to crack or flood analysis; explore graph learning and traffic control as advanced projects. Beginner means basic Python with guided examples; intermediate means independent data preparation and model evaluation; advanced means domain knowledge plus deeper modelling. Levels describe the starting scope, not a guaranteed completion time.", "projects": []}, "agriculture": {"name": "Agriculture & Smart Farming", "short": "Agriculture", "icon": "🌱", "color": "#84cc16", "tagline": "Use familiar farming questions to begin learning AI.", "description": "Crop knowledge and field observations give meaning to agricultural data. Models can help you explore patterns, but results from one dataset may not transfer to another farm or season. Start with soil moisture, leaf images, or grain appearance; progress to yield and hive audio; try simulated robotics or greenhouse control when ready. Beginner means basic Python with guided examples; intermediate means independent data preparation and model evaluation; advanced means domain knowledge plus deeper modelling. Levels describe the starting scope, not a guaranteed completion time.", "projects": []}, "business": {"name": "Business, Finance & Management", "short": "Business", "icon": "📈", "color": "#8b5cf6", "tagline": "Turn a business question into a measurable experiment.", "description": "Business knowledge helps define useful targets and costs. Spreadsheets, statistics, and simple rules remain useful baselines when you evaluate a more complex model. Start with churn prediction or invoice fields; progress to demand, reviews, and recommendations; attempt document assistants or simulated pricing after learning evaluation methods. Beginner means basic Python with guided examples; intermediate means independent data preparation and model evaluation; advanced means domain knowledge plus deeper modelling. Levels describe the starting scope, not a guaranteed completion time.", "projects": []}, "healthcare": {"name": "Healthcare & Biomedical Sciences", "short": "Healthcare", "icon": "🏥", "color": "#ef4444", "tagline": "Learn from health research data with care and curiosity.", "description": "Healthcare AI learning starts with approved data, well-defined labels, and careful evaluation. Models support research questions; a student result does not establish clinical usefulness. Start with prepared ECG features; move to retinal images or recorded instrument detection; attempt segmentation, federated learning, or retrospective risk models with suitable supervision. Beginner means basic Python with guided examples; intermediate means independent data preparation and model evaluation; advanced means domain knowledge plus deeper modelling. Levels describe the starting scope, not a guaranteed completion time.", "projects": []}, "cs": {"name": "Computer Science & Software Systems", "short": "CS", "icon": "💻", "color": "#7c3aed", "tagline": "Build useful software while learning how to evaluate AI.", "description": "Reliable AI software depends on sound programming, testing, and data handling. Start with text classification or notes search; progress to recommendations and logs; explore grounded assistants and model monitoring when ready. The level describes the starting scope: beginner projects use guided baselines, intermediate projects compare methods independently, and advanced projects need deeper domain and modelling skills.", "projects": []}, "mechanical": {"name": "Mechanical Engineering", "short": "ME", "icon": "⚙️", "color": "#64748b", "tagline": "Connect machines, measurements, and models.", "description": "Mechanical principles and measurement quality remain the foundation. These projects use recorded data or simulation to investigate a manageable engineering question. Start with temperature forecasts or part images; progress to tool wear and vibration; explore simulated control and design optimisation after building the prerequisites. The level describes the starting scope: beginner projects use guided baselines, intermediate projects compare methods independently, and advanced projects need deeper domain and modelling skills.", "projects": []}, "environment": {"name": "Environmental Science", "short": "ENV", "icon": "🌍", "color": "#059669", "tagline": "Use data to explore environmental questions with care.", "description": "Environmental models depend on measurement quality, time, and location. Explore the evidence and its uncertainty before drawing conclusions beyond the study area. Start with pollution records, waste images, or rainfall; progress to satellite mapping; explore spatial uncertainty and planning trade-offs with suitable background. The level describes the starting scope: beginner projects use guided baselines, intermediate projects compare methods independently, and advanced projects need deeper domain and modelling skills.", "projects": []}, "education": {"name": "Education & Learning Sciences", "short": "EDU", "icon": "📚", "color": "#e11d48", "tagline": "Build learning tools that support teachers and students.", "description": "Educational judgement stays with teachers and learners. Begin with synthetic or approved de-identified data and evaluate usefulness without making consequential decisions about students. Start with resource tagging, FAQ search, or synthetic quiz data; progress to feedback evaluation; explore adaptive learning in simulation with teacher review. The level describes the starting scope: beginner projects use guided baselines, intermediate projects compare methods independently, and advanced projects need deeper domain and modelling skills.", "projects": []}};

    const deptMetadata = {
      eee: {
        name: "Electrical & Electronics Engineering (EEE)",
        shortName: "Electrical (EEE)",
        icon: "⚡",
        color: "#3b82f6",
        bg: "rgba(59, 130, 246, 0.2)",
        glow: "rgba(59, 130, 246, 0.45)",
        synergy: "Energy forecasting, recorded-signal analysis, and simulated control."
      },
      ece: {
        name: "Electronics & Communication Engineering (ECE)",
        shortName: "Telecom & ECE",
        icon: "📡",
        color: "#0284c7",
        bg: "rgba(2, 132, 199, 0.2)",
        glow: "rgba(2, 132, 199, 0.45)",
        synergy: "Audio activity, PCB inspection, and wireless-signal experiments."
      },
      civil: {
        name: "Civil & Structural Engineering",
        shortName: "Civil Engineering",
        icon: "🏗️",
        color: "#0ea5e9",
        bg: "rgba(14, 165, 233, 0.2)",
        glow: "rgba(14, 165, 233, 0.45)",
        synergy: "Concrete strength, inspection images, and traffic simulations."
      },
      agriculture: {
        name: "Agriculture & Smart Farming",
        shortName: "Smart Agriculture",
        icon: "🌱",
        color: "#2563eb",
        bg: "rgba(37, 99, 235, 0.2)",
        glow: "rgba(37, 99, 235, 0.45)",
        synergy: "Moisture forecasting, crop images, and yield analysis."
      },
      business: {
        name: "Business, Finance & Management",
        shortName: "FinTech & Business",
        icon: "📈",
        color: "#6366f1",
        bg: "rgba(99, 102, 241, 0.2)",
        glow: "rgba(99, 102, 241, 0.45)",
        synergy: "Customer churn, demand forecasting, and document analysis."
      },
      healthcare: {
        name: "Healthcare & Biomedical Sciences",
        shortName: "Healthcare & Bio",
        icon: "🏥",
        color: "#38bdf8",
        bg: "rgba(56, 189, 248, 0.2)",
        glow: "rgba(56, 189, 248, 0.45)",
        synergy: "ECG learning, retinal images, and research-model evaluation."
      },
  "cs": {
    "name": "Computer Science & Software Systems",
    "shortName": "Computer Science",
    "icon": "\ud83d\udcbb",
    "color": "#7c3aed",
    "bg": "rgba(124, 58, 237, 0.2)",
    "glow": "rgba(124, 58, 237, 0.45)",
    "synergy": "Testable Python tools, search, model evaluation, and small AI applications."
  },
  "mechanical": {
    "name": "Mechanical Engineering",
    "shortName": "Mechanical Engineering",
    "icon": "\u2699\ufe0f",
    "color": "#64748b",
    "bg": "rgba(100, 116, 139, 0.2)",
    "glow": "rgba(100, 116, 139, 0.45)",
    "synergy": "Machine measurements, manufacturing images, and simulated design experiments."
  },
  "environment": {
    "name": "Environmental Science",
    "shortName": "Environmental Science",
    "icon": "\ud83c\udf0d",
    "color": "#059669",
    "bg": "rgba(5, 150, 105, 0.2)",
    "glow": "rgba(5, 150, 105, 0.45)",
    "synergy": "Environmental records, satellite images, forecasting, and uncertainty."
  },
  "education": {
    "name": "Education & Learning Sciences",
    "shortName": "Education",
    "icon": "\ud83d\udcda",
    "color": "#e11d48",
    "bg": "rgba(225, 29, 72, 0.2)",
    "glow": "rgba(225, 29, 72, 0.45)",
    "synergy": "Resource search, synthetic learning analytics, and teacher-reviewed AI feedback."
  }
    };

    // WHY COURSES ARE ESSENTIAL FOR EACH DISCIPLINE
    const essentialDisciplineData = {
      eee: {
        name: "Electrical & Electronics Engineering (EEE)",
        icon: "⚡",
        deptKey: "eee",
        shiftSummary: "Electrical principles remain the foundation. AI adds ways to explore recorded signals, compare forecasts, and investigate simulated control problems. Start with household appliance activity or thermal-image exploration; move to solar forecasting and motor signals; attempt grid stability or microgrid control after studying the prerequisites.",
        python: {
          title: "Python: Start with the Data",
          desc: "Plot recorded measurements, clean time series, and automate small calculations.",
          keySkills: "Signal plots, timestamps, reproducible notebooks."
        },
        ml: {
          title: "Machine Learning: Build and Compare",
          desc: "Compare simple models for energy use, solar output, or battery measurements.",
          keySkills: "Regression, held-out time periods, baseline comparisons."
        },
        dl: {
          title: "Deep Learning: Extend When Ready",
          desc: "Explore sequence models, image analysis, and simulated control after building a baseline.",
          keySkills: "Neural training, simulation checks, uncertainty."
        },
        roiMetric: "Your evidence of progress: a runnable notebook, a fair baseline comparison, and an explanation of errors and limitations. Outcomes depend on your data and experiments."
      },
      ece: {
        name: "Electronics & Communication Engineering (ECE / Telecom)",
        icon: "📡",
        deptKey: "ece",
        shiftSummary: "Signal processing and communication theory help you understand what a model is learning. Use AI as an approach to compare with conventional estimators and detectors. Start with voice activity detection; progress to radio-signal classification or PCB images; try MIMO estimation and learned equalisation once you know the signal theory.",
        python: {
          title: "Python: Start with the Data",
          desc: "Load recorded audio or radio samples and visualise their patterns.",
          keySkills: "Arrays, sampling, signal visualisation."
        },
        ml: {
          title: "Machine Learning: Build and Compare",
          desc: "Build and evaluate small classifiers for signal activity or device labels.",
          keySkills: "Feature extraction, class-level metrics, session-based splits."
        },
        dl: {
          title: "Deep Learning: Extend When Ready",
          desc: "Compare neural estimators and sequence models in documented simulations.",
          keySkills: "Neural estimators, simulated channels, robustness."
        },
        roiMetric: "Your evidence of progress: a runnable notebook, a fair baseline comparison, and an explanation of errors and limitations. Outcomes depend on your data and experiments."
      },
      civil: {
        name: "Civil & Structural Engineering",
        icon: "🏗️",
        deptKey: "civil",
        shiftSummary: "Engineering judgement, inspection, and physical models remain essential. Student AI projects can help explore recorded measurements and image patterns within a defined scope. Start with concrete strength, road images, or visible safety equipment; progress to crack or flood analysis; explore graph learning and traffic control as advanced projects.",
        python: {
          title: "Python: Start with the Data",
          desc: "Clean material-test tables, organise sensor records, and plot results.",
          keySkills: "Tables, units, plots, and data quality."
        },
        ml: {
          title: "Machine Learning: Build and Compare",
          desc: "Compare models for measured strength or historical water-level data.",
          keySkills: "Regression, meaningful errors, site-aware validation."
        },
        dl: {
          title: "Deep Learning: Extend When Ready",
          desc: "Explore crack segmentation and structural signals with carefully separated test data.",
          keySkills: "Segmentation, time series, physical interpretation."
        },
        roiMetric: "Your evidence of progress: a runnable notebook, a fair baseline comparison, and an explanation of errors and limitations. Outcomes depend on your data and experiments."
      },
      agriculture: {
        name: "Agriculture & Smart Farming",
        icon: "🌱",
        deptKey: "agriculture",
        shiftSummary: "Crop knowledge and field observations give meaning to agricultural data. Models can help you explore patterns, but results from one dataset may not transfer to another farm or season. Start with soil moisture, leaf images, or grain appearance; progress to yield and hive audio; try simulated robotics or greenhouse control when ready.",
        python: {
          title: "Python: Start with the Data",
          desc: "Work with weather tables, sensor readings, and prepared image data.",
          keySkills: "Sensor records, missing readings, time-series plots."
        },
        ml: {
          title: "Machine Learning: Build and Compare",
          desc: "Compare moisture forecasts and yield estimates with simple baselines.",
          keySkills: "Forecasting, season-based splits, feature comparisons."
        },
        dl: {
          title: "Deep Learning: Extend When Ready",
          desc: "Explore crop images and simulated robotic tasks with field-aware evaluation.",
          keySkills: "Image classification, segmentation, simulation."
        },
        roiMetric: "Your evidence of progress: a runnable notebook, a fair baseline comparison, and an explanation of errors and limitations. Outcomes depend on your data and experiments."
      },
      business: {
        name: "Business, Finance & Quantitative Management",
        icon: "📈",
        deptKey: "business",
        shiftSummary: "Business knowledge helps define useful targets and costs. Spreadsheets, statistics, and simple rules remain useful baselines when you evaluate a more complex model. Start with churn prediction or invoice fields; progress to demand, reviews, and recommendations; attempt document assistants or simulated pricing after learning evaluation methods.",
        python: {
          title: "Python: Start with the Data",
          desc: "Clean tables, work with dates, and produce repeatable analyses.",
          keySkills: "Data cleaning, dates, summaries, notebooks."
        },
        ml: {
          title: "Machine Learning: Build and Compare",
          desc: "Build models for churn, demand, or suspicious historical transactions.",
          keySkills: "Classification, forecasting, leakage prevention."
        },
        dl: {
          title: "Deep Learning: Extend When Ready",
          desc: "Explore text retrieval and recommendation models when a simpler approach is insufficient.",
          keySkills: "Text evaluation, embeddings, recommendation metrics."
        },
        roiMetric: "Your evidence of progress: a runnable notebook, a fair baseline comparison, and an explanation of errors and limitations. Outcomes depend on your data and experiments."
      },
      healthcare: {
        name: "Healthcare, Biomedical & Life Sciences",
        icon: "🏥",
        deptKey: "healthcare",
        shiftSummary: "Healthcare AI learning starts with approved data, well-defined labels, and careful evaluation. Models support research questions; a student result does not establish clinical usefulness. Start with prepared ECG features; move to retinal images or recorded instrument detection; attempt segmentation, federated learning, or retrospective risk models with suitable supervision.",
        python: {
          title: "Python: Start with the Data",
          desc: "Plot de-identified signals and check units, timestamps, and missing data.",
          keySkills: "Signal plots, de-identification, dataset documentation."
        },
        ml: {
          title: "Machine Learning: Build and Compare",
          desc: "Compare research-label predictions with transparent statistical baselines.",
          keySkills: "Patient-level splits, calibration, class-level error."
        },
        dl: {
          title: "Deep Learning: Extend When Ready",
          desc: "Study imaging and sequence models while separating patients between data splits.",
          keySkills: "Segmentation, bias analysis, research reproducibility."
        },
        roiMetric: "Your evidence of progress: a runnable notebook, a fair baseline comparison, and an explanation of errors and limitations. Outcomes depend on your data and experiments."
      },
      cs: {
        name: "Computer Science & Software Systems",
        icon: "💻",
        deptKey: "cs",
        shiftSummary: "Reliable AI software still depends on sound programming, testing, and data handling. Start with a clear user task and add a model only where it helps. Start with Python and a small tabular model; progress to APIs and retrieval; explore transformers and model monitoring after learning how to evaluate outputs.",
        python: {
          title: "Python: Start with the Data",
          desc: "Write readable functions, organise projects, and test small components.",
          keySkills: "Functions, tests, APIs, and versioned environments."
        },
        ml: {
          title: "Machine Learning: Build and Compare",
          desc: "Compare ranking, classification, or anomaly-detection models with clear baselines.",
          keySkills: "Train/test splits, metrics, reproducible inference."
        },
        dl: {
          title: "Deep Learning: Extend When Ready",
          desc: "Explore neural retrieval and language-model outputs with fixed evaluation examples.",
          keySkills: "Retrieval, output checks, model limitations."
        },
        roiMetric: "Your evidence of progress: a runnable notebook, a fair baseline comparison, and an explanation of errors and limitations. Outcomes depend on your data and experiments."
      },
  "mechanical": {
    "name": "Mechanical Engineering",
    "icon": "\u2699\ufe0f",
    "deptKey": "mechanical",
    "shiftSummary": "Mechanical principles and measurement quality remain the foundation. These projects use recorded data or simulation to investigate a manageable engineering question. Start with temperature forecasts or part images; progress to tool wear and vibration; explore simulated control and design optimisation after building the prerequisites.",
    "python": {
      "title": "Python: Start with the Data",
      "desc": "Load a small permitted dataset, check its units and labels, and create plots that help you understand the question.",
      "keySkills": "Data cleaning, plots, reusable functions, and reproducible notebooks."
    },
    "ml": {
      "title": "Machine Learning: Build and Compare",
      "desc": "Try a simple baseline, compare one improvement, and test on examples that were not used to choose your model.",
      "keySkills": "Feature preparation, appropriate splits, meaningful metrics, and error analysis."
    },
    "dl": {
      "title": "Deep Learning: Extend When Ready",
      "desc": "Consider a neural method when the task, labels, and computing budget support it. Compare its results with the simpler baseline.",
      "keySkills": "Neural training, validation curves, robustness checks, and clear limitations."
    },
    "roiMetric": "Your evidence of progress: a runnable notebook, a fair comparison, and a clear explanation of results. Benefits depend on the dataset and the experiment."
  },
  "environment": {
    "name": "Environmental Science",
    "icon": "\ud83c\udf0d",
    "deptKey": "environment",
    "shiftSummary": "Environmental models depend on measurement quality, time, and location. Explore the evidence and its uncertainty before drawing conclusions beyond the study area. Start with pollution records, waste images, or rainfall; progress to satellite mapping; explore spatial uncertainty and planning trade-offs with suitable background.",
    "python": {
      "title": "Python: Start with the Data",
      "desc": "Load a small permitted dataset, check its units and labels, and create plots that help you understand the question.",
      "keySkills": "Data cleaning, plots, reusable functions, and reproducible notebooks."
    },
    "ml": {
      "title": "Machine Learning: Build and Compare",
      "desc": "Try a simple baseline, compare one improvement, and test on examples that were not used to choose your model.",
      "keySkills": "Feature preparation, appropriate splits, meaningful metrics, and error analysis."
    },
    "dl": {
      "title": "Deep Learning: Extend When Ready",
      "desc": "Consider a neural method when the task, labels, and computing budget support it. Compare its results with the simpler baseline.",
      "keySkills": "Neural training, validation curves, robustness checks, and clear limitations."
    },
    "roiMetric": "Your evidence of progress: a runnable notebook, a fair comparison, and a clear explanation of results. Benefits depend on the dataset and the experiment."
  },
  "education": {
    "name": "Education & Learning Sciences",
    "icon": "\ud83d\udcda",
    "deptKey": "education",
    "shiftSummary": "Educational judgement stays with teachers and learners. Begin with synthetic or approved de-identified data and evaluate usefulness without making consequential decisions about students. Start with resource tagging, FAQ search, or synthetic quiz data; progress to feedback evaluation; explore adaptive learning in simulation with teacher review.",
    "python": {
      "title": "Python: Start with the Data",
      "desc": "Load a small permitted dataset, check its units and labels, and create plots that help you understand the question.",
      "keySkills": "Data cleaning, plots, reusable functions, and reproducible notebooks."
    },
    "ml": {
      "title": "Machine Learning: Build and Compare",
      "desc": "Try a simple baseline, compare one improvement, and test on examples that were not used to choose your model.",
      "keySkills": "Feature preparation, appropriate splits, meaningful metrics, and error analysis."
    },
    "dl": {
      "title": "Deep Learning: Extend When Ready",
      "desc": "Consider a neural method when the task, labels, and computing budget support it. Compare its results with the simpler baseline.",
      "keySkills": "Neural training, validation curves, robustness checks, and clear limitations."
    },
    "roiMetric": "Your evidence of progress: a runnable notebook, a fair comparison, and a clear explanation of results. Benefits depend on the dataset and the experiment."
  }
    };

    // 3 FLAGSHIP COURSES DATA
    const coursesData = {
      python: {
        id: "python",
        title: "Python for AI & Scientific Computing",
        short: "Python for AI",
        icon: "🐍",
        color: "#38bdf8",
        glow: "rgba(56, 189, 248, 0.4)",
        price: "$29",
        badge: "Beginner foundations, then practical extensions",
        freeDesc: "New to programming? Start with variables, conditions, loops, and functions. Build towards data analysis with NumPy and Pandas, then return to advanced Python topics when you need them.",
        paidDesc: "Explore practical Python project work after the basics. Check the selected course details for available notebooks, review support, and access terms before enrolling.",
        // playlistUrl: "https:www.youtube.com/watch?v=kqtD5dpn9C8&list=PLKnIA16_Rmvb1m_BqV_eE9dJ3pW3_j_z1",
        // embedUrl: "https:www.youtube.com/embed/kqtD5dpn9C8",
        playlistName: "Python for Data Science & AI Foundations",
        freeFeatures: [
          "Beginner Python: variables, conditions, loops, and functions",
          "Organise your work with reusable functions and simple classes",
          "Use NumPy arrays and understand basic matrix operations",
          "Clean and explore tables with Pandas",
          "Explain your findings with clear plots",
          "Practise debugging and simple problem solving"
        ],
        paidFeatures: [
          "Practical project topics for applying your Python skills",
          "Data collection and cleaning exercises with permitted sources",
          "Optional performance profiling after your code works correctly",
          "Testing, type hints, and project organisation practice",
          "Check the course details for review and support arrangements",
          "Check completion requirements and any certificate terms before enrolling"
        ],
        modules: [
          { num: "MODULE 01", title: "Python Basics: Your First Working Program", desc: "Practise variables, data types, conditions, loops, and functions. Finish with a small script you can explain and debug.", tier: "free" },
          { num: "MODULE 02", title: "Reusable Code and Simple Classes", desc: "Organise repeated work into functions and classes. Explore inheritance and special methods after the basic design is clear.", tier: "free" },
          { num: "MODULE 03", title: "NumPy: Working with Numerical Data", desc: "Explore arrays, shapes, indexing, and matrix operations. Compare loops with array operations on small examples.", tier: "free" },
          { num: "MODULE 04", title: "Pandas: Cleaning and Exploring Tables", desc: "Read a table, check missing values, group records, and create plots. Add time-based operations when your project needs them.", tier: "free" },
          { num: "MODULE 05", title: "Practical Projects and Testing", desc: "Build a small data workflow, record dependencies, and add meaningful tests. Extend the project only after the first version works.", tier: "paid" },
          { num: "MODULE 06", title: "Advanced Python Extensions", desc: "Explore profiling, asynchronous work, packaging, or containers when there is a clear need. You do not need all of these for your first capstone.", tier: "paid" }
        ]
      },
      ml: {
        id: "ml",
        title: "Machine Learning: From Your First Model to Capstone Practice",
        short: "Machine Learning",
        icon: "🤖",
        color: "#2563eb",
        glow: "rgba(37, 99, 235, 0.4)",
        price: "$49",
        badge: "Learn with the CampusX 100 Days of ML series",
        freeDesc: "Use the free CampusX video series alongside this suggested learning path. Start with one clear prediction task, then learn how to prepare data, compare models, and interpret errors. The steps below organise your learning; they are not a verified day-by-day map of the playlist.",
        paidDesc: "Explore 200 capstone project outlines across 10 disciplines, from guided beginner baselines to advanced investigations. Choose one manageable scope, keep an experiment log, and build evidence you can explain. Check which teaching resources and support are available for your selected track.",
        // playlistUrl: "https:www.youtube.com/watch?v=ZftI2fEz0Fw&list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH",
        // embedUrl: "https:www.youtube.com/embed/ZftI2fEz0Fw?list=PLKnIA16_Rmvbr7zKYQuBfsVkjoLcJgxHH",
        playlistName: "100 Days of Machine Learning by CampusX",
        freeFeatures: [
          "Explore the CampusX 100 Days of Machine Learning videos",
          "Understand loss, model fitting, and why a baseline matters",
          "Prepare data with transformations fitted on training data only",
          "Start with regression and classification before exploring ensembles",
          "Explore clustering and dimensionality reduction when useful",
          "Use suitable metrics, cross-validation, and a separate final test set"
        ],
        paidFeatures: [
          "200 project outlines across 10 disciplines, with beginner, intermediate, and advanced scopes",
          "Project-specific data suggestions; check access and permitted use",
          "Optional dashboards and APIs after the model has been evaluated",
          "Use a documented notebook to record your experiments and results",
          "Build evidence for your portfolio; confirm any review or certificate offering",
          "Check available learner-support channels and response arrangements"
        ],
        modules: [
          { num: "STEP 01", title: "Start with a Clear Question", desc: "Choose a target, identify who the work is for, and define a simple baseline. Learn the difference between regression, classification, and clustering.", tier: "free" },
          { num: "STEP 02", title: "Get to Know Your Data", desc: "Load permitted data, check units and labels, inspect missing values, and make a few useful plots.", tier: "free" },
          { num: "STEP 03", title: "Prepare Features without Leakage", desc: "Separate training and test data. Learn scaling, encoding, and pipelines fitted using training data only.", tier: "free" },
          { num: "STEP 04", title: "Handle Missing Values and Unusual Records", desc: "Compare simple data-cleaning choices. Record what you changed and why, rather than automatically deleting difficult examples.", tier: "free" },
          { num: "STEP 05", title: "Build and Understand a Regression Model", desc: "Start with linear regression, inspect errors, and explore regularisation or dimensionality reduction when relevant.", tier: "free" },
          { num: "STEP 06", title: "Compare Classifiers and Ensembles", desc: "Try a simple classifier before trees and boosting. Choose metrics that reflect the costs of different mistakes.", tier: "free" },
          { num: "STEP 07", title: "Explore Clusters and Anomalies", desc: "Study grouping methods and their assumptions. An unusual point is a starting point for investigation, not proof of a problem.", tier: "free" },
          { num: "STEP 08", title: "Make Your Work Reproducible", desc: "Save preprocessing and model settings, rerun the notebook, and test on held-out data. A small demo is enough before exploring deployment.", tier: "free" },
          { num: "CAPSTONE PRACTICE", title: "Choose from 200 Capstone Project Outlines", desc: "Explore 20 projects in each of 10 disciplines. Pick a level that matches your background, complete a starting baseline, compare one improvement, and present evidence for your conclusions.", tier: "paid" }
        ]
      },
      dl: {
        id: "dl",
        title: "Deep Learning, Computer Vision & Transformers",
        short: "Deep Learning",
        icon: "🧠",
        color: "#8b5cf6",
        glow: "rgba(139, 92, 246, 0.4)",
        price: "$59",
        badge: "Build on Python and Machine Learning foundations",
        freeDesc: "Start with small neural networks and learn what happens during training. Once you can evaluate a baseline, explore images, sequences, and attention models. Some mathematical and programming preparation will help.",
        paidDesc: "Explore practical neural-network experiments with a manageable dataset. Compare against simpler models before considering larger architectures, optimisation, or device deployment. GPU availability and course resources should be checked in advance.",
        // playlistUrl: "https:www.youtube.com/watch?v=aircAruvnKk&list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi",
        // embedUrl: "https:www.youtube.com/embed/aircAruvnKk",
        playlistName: "Neural Networks & Deep Learning Foundations",
        freeFeatures: [
          "Understand neurons, activations, and small feed-forward networks",
          "Learn how gradients and loss guide model training",
          "Practise with tensors, automatic differentiation, and small batches",
          "Explore image classification before advanced object detection",
          "Compare sequence models with simple time-series baselines",
          "Build intuition for attention before larger transformer experiments"
        ],
        paidFeatures: [
          "Notebook-based experiments; check dataset and GPU availability",
          "Vision tasks with labelled test sets and error analysis",
          "Optional transformer experiments after the baseline works",
          "Measure speed and prediction changes when optimising models",
          "Device deployment as an optional supervised extension",
          "Check course completion and certificate details before enrolling"
        ],
        modules: [
          { num: "MODULE 01", title: "Your First Small Neural Network", desc: "Build intuition for layers, activations, and forward passes. Train on a small dataset and compare with a simpler model.", tier: "free" },
          { num: "MODULE 02", title: "Understand Training and Overfitting", desc: "Explore gradients, loss, optimisers, and regularisation. Use training and validation curves to guide your decisions.", tier: "free" },
          { num: "MODULE 03", title: "Learn from Images", desc: "Begin with transfer learning for classification. Explore detection or segmentation after you have suitable labels and an evaluation plan.", tier: "free" },
          { num: "MODULE 04", title: "Learn from Sequences", desc: "Study RNNs, LSTMs, and related models. Compare with simple forecasts and keep future data out of training.", tier: "free" },
          { num: "MODULE 05", title: "Explore Attention and Transformers", desc: "Learn attention and positional information using small examples. Try a pretrained model when your task and computing budget justify it.", tier: "paid" },
          { num: "MODULE 06", title: "Evaluate and Share Your Model", desc: "Record your environment and results. Treat export, quantisation, and edge deployment as optional advanced work, and measure their trade-offs.", tier: "paid" }
        ]
      }
    };

    // State Variables
    const heroDisciplineWhyAI = {
      eee: {
        deptKey: 'eee',
        name: 'Electrical & Electronic Engineering (EEE)',
        icon: '⚡',
        tagline: 'Explore energy data, then build towards electrical-system AI.',
        classicalLimit: "Electrical principles remain the foundation. AI adds ways to explore recorded signals, compare forecasts, and investigate simulated control problems.",
        aiBreakthrough: "Start with household appliance activity or thermal-image exploration; move to solar forecasting and motor signals; attempt grid stability or microgrid control after studying the prerequisites.",
        careerWhy: "Use your project to show how you frame a problem, work with data, test an idea, and explain your decisions. These are useful skills to discuss in coursework, research, and interviews; a project does not guarantee a job or qualification.",
        blueprint: "Exploring Power Grid Stability with Physics-Informed AI",
        blueprintIndex: 0
      },
      ece: {
        deptKey: 'ece',
        name: 'Electronics & Communication Engineering (ECE / Telecom)',
        icon: '📡',
        tagline: 'Start with signals you can see, hear, and measure.',
        classicalLimit: "Signal processing and communication theory help you understand what a model is learning. Use AI as an approach to compare with conventional estimators and detectors.",
        aiBreakthrough: "Start with voice activity detection; progress to radio-signal classification or PCB images; try MIMO estimation and learned equalisation once you know the signal theory.",
        careerWhy: "Use your project to show how you frame a problem, work with data, test an idea, and explain your decisions. These are useful skills to discuss in coursework, research, and interviews; a project does not guarantee a job or qualification.",
        blueprint: "Learning-Based Channel Estimation in a MIMO Simulation",
        blueprintIndex: 0
      },
      civil: {
        deptKey: 'civil',
        name: 'Civil & Structural Engineering',
        icon: '🏗️',
        tagline: 'Connect materials and infrastructure questions with data.',
        classicalLimit: "Engineering judgement, inspection, and physical models remain essential. Student AI projects can help explore recorded measurements and image patterns within a defined scope.",
        aiBreakthrough: "Start with concrete strength, road images, or visible safety equipment; progress to crack or flood analysis; explore graph learning and traffic control as advanced projects.",
        careerWhy: "Use your project to show how you frame a problem, work with data, test an idea, and explain your decisions. These are useful skills to discuss in coursework, research, and interviews; a project does not guarantee a job or qualification.",
        blueprint: "Detecting Concrete Cracks in Images",
        blueprintIndex: 0
      },
      agriculture: {
        deptKey: 'agriculture',
        name: 'Smart Agriculture & Biosystems',
        icon: '🌱',
        tagline: 'Use familiar farming questions to begin learning AI.',
        classicalLimit: "Crop knowledge and field observations give meaning to agricultural data. Models can help you explore patterns, but results from one dataset may not transfer to another farm or season.",
        aiBreakthrough: "Start with soil moisture, leaf images, or grain appearance; progress to yield and hive audio; try simulated robotics or greenhouse control when ready.",
        careerWhy: "Use your project to show how you frame a problem, work with data, test an idea, and explain your decisions. These are useful skills to discuss in coursework, research, and interviews; a project does not guarantee a job or qualification.",
        blueprint: "Exploring Crop Stress in Multispectral Images",
        blueprintIndex: 0
      },
      business: {
        deptKey: 'business',
        name: 'FinTech, Business & Quantitative Management',
        icon: '📈',
        tagline: 'Turn a business question into a measurable experiment.',
        classicalLimit: "Business knowledge helps define useful targets and costs. Spreadsheets, statistics, and simple rules remain useful baselines when you evaluate a more complex model.",
        aiBreakthrough: "Start with churn prediction or invoice fields; progress to demand, reviews, and recommendations; attempt document assistants or simulated pricing after learning evaluation methods.",
        careerWhy: "Use your project to show how you frame a problem, work with data, test an idea, and explain your decisions. These are useful skills to discuss in coursework, research, and interviews; a project does not guarantee a job or qualification.",
        blueprint: "Fraud Detection in Historical Transaction Data",
        blueprintIndex: 0
      },
      healthcare: {
        deptKey: 'healthcare',
        name: 'Healthcare, Biomedical & Life Sciences',
        icon: '🏥',
        tagline: 'Learn from health research data with care and curiosity.',
        classicalLimit: "Healthcare AI learning starts with approved data, well-defined labels, and careful evaluation. Models support research questions; a student result does not establish clinical usefulness.",
        aiBreakthrough: "Start with prepared ECG features; move to retinal images or recorded instrument detection; attempt segmentation, federated learning, or retrospective risk models with suitable supervision.",
        careerWhy: "Use your project to show how you frame a problem, work with data, test an idea, and explain your decisions. These are useful skills to discuss in coursework, research, and interviews; a project does not guarantee a job or qualification.",
        blueprint: "Retinal Image Classification for a Research Prototype",
        blueprintIndex: 0
      },
      cs: {
        deptKey: 'cs',
        name: 'Computer Science & Software Systems',
        icon: '💻',
        tagline: 'Build software that you can test, understand, and improve.',
        classicalLimit: "Reliable AI software still depends on sound programming, testing, and data handling. Start with a clear user task and add a model only where it helps.",
        aiBreakthrough: "Start with Python and a small tabular model; progress to APIs and retrieval; explore transformers and model monitoring after learning how to evaluate outputs.",
        careerWhy: "Use your project to show how you frame a problem, work with data, test an idea, and explain your decisions. These are useful skills to discuss in coursework, research, and interviews; a project does not guarantee a job or qualification.",
        blueprint: "Email Spam Classification",
        blueprintIndex: 0
      },
  "mechanical": {
    "deptKey": "mechanical",
    "name": "Mechanical Engineering",
    "icon": "\u2699\ufe0f",
    "tagline": "Connect machines, measurements, and models.",
    "classicalLimit": "Mechanical principles and measurement quality remain the foundation. These projects use recorded data or simulation to investigate a manageable engineering question.",
    "aiBreakthrough": "Start with temperature forecasts or part images; progress to tool wear and vibration; explore simulated control and design optimisation after building the prerequisites.",
    "careerWhy": "Use your work to demonstrate problem framing, data preparation, evaluation, and clear communication. A student project can support a portfolio, but does not guarantee employment or professional qualification.",
    "blueprint": "Machine Temperature Forecasting",
    "blueprintIndex": 0
  },
  "environment": {
    "deptKey": "environment",
    "name": "Environmental Science",
    "icon": "\ud83c\udf0d",
    "tagline": "Use data to explore environmental questions with care.",
    "classicalLimit": "Environmental models depend on measurement quality, time, and location. Explore the evidence and its uncertainty before drawing conclusions beyond the study area.",
    "aiBreakthrough": "Start with pollution records, waste images, or rainfall; progress to satellite mapping; explore spatial uncertainty and planning trade-offs with suitable background.",
    "careerWhy": "Use your work to demonstrate problem framing, data preparation, evaluation, and clear communication. A student project can support a portfolio, but does not guarantee employment or professional qualification.",
    "blueprint": "Air Pollution Concentration Forecasting",
    "blueprintIndex": 0
  },
  "education": {
    "deptKey": "education",
    "name": "Education & Learning Sciences",
    "icon": "\ud83d\udcda",
    "tagline": "Build learning tools that support teachers and students.",
    "classicalLimit": "Educational judgement stays with teachers and learners. Begin with synthetic or approved de-identified data and evaluate usefulness without making consequential decisions about students.",
    "aiBreakthrough": "Start with resource tagging, FAQ search, or synthetic quiz data; progress to feedback evaluation; explore adaptive learning in simulation with teacher review.",
    "careerWhy": "Use your work to demonstrate problem framing, data preparation, evaluation, and clear communication. A student project can support a portfolio, but does not guarantee employment or professional qualification.",
    "blueprint": "Study-Time and Quiz-Score Exploration",
    "blueprintIndex": 0
  }
    };

