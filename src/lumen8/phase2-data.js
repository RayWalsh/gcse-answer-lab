// Original authored drills; deliberately separate from the 128 written questions.
const P2_DRILLS=[
  {
    "id": "command-1",
    "skill": "Command word decoder",
    "kind": "choice",
    "title": "Decode the command word",
    "case": "A local florist wants to research customer preferences.",
    "question": "Explain one benefit of market research to a business. (3 marks)",
    "prompt": "What does Explain require you to do?",
    "choices": [
      "State three different benefits.",
      "Give one valid benefit and develop why or how it happens.",
      "Recommend a research method and justify it."
    ],
    "correct": [
      1
    ],
    "why": "Explain requires a point and developed reasoning. Three disconnected facts do not demonstrate the causal link.",
    "skillId": "command",
    "types": [
      "explain"
    ]
  },
  {
    "id": "mistake-1",
    "skill": "Spot the mistake",
    "kind": "choice",
    "title": "Find the missing reasoning",
    "case": "A café starts offering online pre-ordering.",
    "question": "Explain one benefit of online pre-ordering to the café.",
    "sample": "Online pre-ordering means customers can order online. Therefore, it is good for the business.",
    "prompt": "What is the most important weakness?",
    "choices": [
      "It does not explain how ordering online helps the café.",
      "It uses the word therefore.",
      "It needs a longer definition of a café."
    ],
    "correct": [
      0
    ],
    "why": "The answer repeats the claim and gives a vague outcome. A connective does not establish a cause and effect.",
    "skillId": "mistake",
    "types": [
      "explain",
      "outline",
      "analyse",
      "justify"
    ]
  },
  {
    "id": "chain-1",
    "skill": "Build a chain",
    "kind": "order",
    "title": "Build the reasoning chain",
    "case": "A cycle repair shop offers collection and delivery.",
    "prompt": "Arrange the three ideas from cause to business consequence.",
    "choices": [
      "More customers may choose the repair shop.",
      "Customers no longer need to transport their bikes themselves.",
      "Sales revenue may increase."
    ],
    "correct": [
      1,
      0,
      2
    ],
    "why": "Convenience changes customer behaviour, which can affect sales. Each step explains the next; the words alone are not what earn credit.",
    "skillId": "chain",
    "types": [
      "explain",
      "analyse"
    ]
  },
  {
    "id": "case-1",
    "skill": "Case detail detective",
    "kind": "choice",
    "title": "Find the relevant case detail",
    "case": "A bakery receives frequent requests for dairy-free cakes. It also recently painted its shop blue and is open six days a week.",
    "question": "Outline one benefit of offering dairy-free cakes to this bakery. (2 marks)",
    "prompt": "Which detail best supports a relevant point?",
    "choices": [
      "The shop was painted blue.",
      "The bakery is open six days a week.",
      "Customers have asked for dairy-free cakes."
    ],
    "correct": [
      2
    ],
    "why": "The repeated requests show existing demand. A relevant detail supports the point; simply naming any fact from the case is not application.",
    "skillId": "case",
    "types": [
      "outline",
      "analyse",
      "justify"
    ]
  },
  {
    "id": "stronger-1",
    "skill": "Choose the stronger answer",
    "kind": "choice",
    "title": "Which answer develops the idea?",
    "case": "A clothing repair business offers a collection service.",
    "question": "Explain one benefit of providing a convenient service.",
    "prompt": "Which answer explains the benefit more clearly?",
    "choices": [
      "It is convenient so the business will be better and successful.",
      "Customers save travel time, so more may choose the service, increasing sales revenue.",
      "Convenience is an important customer need and the service is convenient."
    ],
    "correct": [
      1
    ],
    "why": "The stronger response explains how saving time could affect customer choice and sales. It presents a plausible chain, not just a positive claim.",
    "skillId": "stronger",
    "types": [
      "explain",
      "outline",
      "analyse",
      "justify"
    ]
  },
  {
    "id": "link-1",
    "skill": "Missing link",
    "kind": "choice",
    "title": "Complete the explanation",
    "case": "A stationery shop uses market research to identify popular products.",
    "sample": "The shop may buy products customers want. [Missing link] Unsold stock may fall, reducing wasted spending.",
    "prompt": "Which link explains how the result might happen?",
    "choices": [
      "Customers are more likely to buy the chosen products.",
      "Market research is a business activity.",
      "The owner may choose a different shop colour."
    ],
    "correct": [
      0
    ],
    "why": "Higher likelihood of sales connects the stock choice to less unsold stock. A relevant intermediate effect makes the explanation coherent.",
    "skillId": "link",
    "types": [
      "explain",
      "analyse"
    ]
  },
  {
    "id": "marks-1",
    "skill": "Next mark opportunity",
    "kind": "choice",
    "title": "What would improve this answer?",
    "case": "A local gym is deciding whether to reduce prices or improve equipment. Nearby competitors offer lower prices, but replacing equipment would be expensive.",
    "question": "Justify which option the gym should select. (9 marks)",
    "sample": "I recommend reducing prices because competitors charge less.",
    "prompt": "What is the next most valuable addition?",
    "choices": [
      "Repeat the recommendation in a conclusion.",
      "Add more adjectives about the gym.",
      "Develop how lower prices could affect customer choice, and weigh this against the impact on revenue or costs."
    ],
    "correct": [
      2
    ],
    "why": "A supported judgement needs developed, case-specific reasons and relevant trade-offs. This is a coaching priority, not a guarantee of an extra mark.",
    "skillId": "marks",
    "types": [
      "justify"
    ]
  },
  {
    "id": "command-2",
    "skillId": "command",
    "kind": "choice",
    "title": "Decode Outline",
    "case": "A shoe shop has seen demand for waterproof shoes grow.",
    "question": "Outline one benefit to the shop of stocking waterproof shoes. (2 marks)",
    "sample": "",
    "prompt": "Which approach best addresses the question?",
    "choices": [
      "Give a relevant benefit linked to the demand for waterproof shoes.",
      "Explain two unrelated benefits in depth.",
      "Recommend the best supplier."
    ],
    "correct": [
      0
    ],
    "why": "Outline requires a relevant point applied to the specific business; extra unrelated detail does not replace application.",
    "types": [
      "outline"
    ],
    "skill": "Command word decoder"
  },
  {
    "id": "command-3",
    "skillId": "command",
    "kind": "choice",
    "title": "Decode Analyse",
    "case": "A sandwich shop is extending its opening hours.",
    "question": "Analyse the impact of longer opening hours on the shop. (6 marks)",
    "sample": "",
    "prompt": "What should the answer demonstrate?",
    "choices": [
      "An unsupported decision about the best opening hours.",
      "Developed cause-and-effect reasoning linked to this shop.",
      "A definition of opening hours."
    ],
    "correct": [
      1
    ],
    "why": "Analyse needs developed contextual reasoning about how changes happen and why they matter; a final judgement is not required.",
    "types": [
      "analyse"
    ],
    "skill": "Command word decoder"
  },
  {
    "id": "command-4",
    "skillId": "command",
    "kind": "choice",
    "title": "Decode Justify",
    "case": "A florist is choosing between online orders and a larger shop.",
    "question": "Justify which option the florist should choose. (9 marks)",
    "sample": "",
    "prompt": "What is most important for a justified choice?",
    "choices": [
      "Describe both options without choosing.",
      "Choose online orders because technology is good.",
      "Develop contextual reasons and relevant trade-offs to support a choice."
    ],
    "correct": [
      2
    ],
    "why": "Justify requires supported judgement; it is not just a list of advantages or personal preference.",
    "types": [
      "justify"
    ],
    "skill": "Command word decoder"
  },
  {
    "id": "mistake-2",
    "skillId": "mistake",
    "kind": "choice",
    "title": "Find the unsupported claim",
    "case": "A market stall buys more stock after a survey.",
    "question": "Explain one benefit of carrying out market research.",
    "sample": "Research helps the market stall because market research is important.",
    "prompt": "What is missing?",
    "choices": [
      "An explanation of how the research affects a decision and its consequence.",
      "An additional connective.",
      "A longer definition of market research."
    ],
    "correct": [
      0
    ],
    "why": "The answer needs a causal explanation of the benefit, not a repeated claim.",
    "types": [
      "explain",
      "analyse"
    ],
    "skill": "Spot the mistake"
  },
  {
    "id": "case-2",
    "skillId": "case",
    "kind": "choice",
    "title": "Choose relevant evidence",
    "case": "A dog-grooming salon has a waiting list at weekends, uses purple towels and recently changed its logo.",
    "question": "Outline one benefit of offering more weekend appointments. (2 marks)",
    "sample": "",
    "prompt": "Which detail supports a relevant benefit?",
    "choices": [
      "Purple towels.",
      "The recent logo change.",
      "The waiting list at weekends."
    ],
    "correct": [
      2
    ],
    "why": "The waiting list indicates unmet demand. It helps explain why extra appointments may attract customers rather than merely naming a case fact.",
    "types": [
      "outline",
      "analyse",
      "justify"
    ],
    "skill": "Case detail detective"
  },
  {
    "id": "chain-2",
    "skillId": "chain",
    "kind": "order",
    "title": "Connect costs to profit",
    "case": "A small business adopts a machine that reduces material waste.",
    "question": "",
    "sample": "",
    "prompt": "Put the ideas in causal order.",
    "choices": [
      "Fewer bought-in materials are wasted.",
      "Profit may rise if revenue and other costs remain unchanged.",
      "Total material costs may fall."
    ],
    "correct": [
      0,
      2,
      1
    ],
    "why": "Reducing waste can lower costs; lower costs may increase profit, all else equal.",
    "types": [
      "explain",
      "analyse"
    ],
    "skill": "Build a chain"
  },
  {
    "id": "stronger-2",
    "skillId": "stronger",
    "kind": "choice",
    "title": "Choose contextual reasoning",
    "case": "A florist receives many requests for same-day delivery but has only one van.",
    "question": "Analyse a possible benefit of introducing same-day delivery. (6 marks)",
    "sample": "",
    "prompt": "Which response develops a relevant effect?",
    "choices": [
      "Same-day delivery is a service, and services are good.",
      "Meeting the existing requests could attract customers who need flowers quickly, raising sales; the single van may limit how many orders the florist can handle.",
      "The florist has one van and delivers flowers."
    ],
    "correct": [
      1
    ],
    "why": "The second response uses customer demand to develop an effect and considers a relevant limitation. It is not stronger merely because it is longer.",
    "types": [
      "analyse",
      "justify"
    ],
    "skill": "Choose the stronger answer"
  },
  {
    "id": "link-2",
    "skillId": "link",
    "kind": "choice",
    "title": "Link the effect to the business",
    "case": "A shop introduces card payments.",
    "question": "",
    "sample": "Customers without cash can now make purchases. [Missing link] Sales revenue could increase.",
    "prompt": "Which missing idea links those effects?",
    "choices": [
      "More visitors who would otherwise leave may buy something.",
      "The shop sells products.",
      "Customers like money."
    ],
    "correct": [
      0
    ],
    "why": "The intermediate link explains how accepting cards could change purchase behaviour and revenue.",
    "types": [
      "explain",
      "analyse"
    ],
    "skill": "Missing link"
  },
  {
    "id": "marks-2",
    "skillId": "marks",
    "kind": "choice",
    "title": "Make the recommendation convincing",
    "case": "A bakery's regular customers value quality but ingredient costs are rising.",
    "question": "Justify whether the bakery should increase prices or use cheaper ingredients. (9 marks)",
    "sample": "I recommend increasing prices to cover higher costs.",
    "prompt": "What would strengthen the judgement?",
    "choices": [
      "Use the word therefore several times.",
      "Explain how higher prices affect the margin and consider whether price-sensitive customers might switch; connect the recommendation to the customers' preference for quality.",
      "Repeat that ingredients cost more."
    ],
    "correct": [
      1
    ],
    "why": "A justified decision develops the reasons, considers a relevant condition and relates it to the business context. This is not an awarded mark.",
    "types": [
      "justify"
    ],
    "skill": "Next mark opportunity"
  }
];
