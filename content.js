/* Everything you'd want to edit lives here.
   Metrics, chart series and projects are illustrative: replace them with real ones
   before launch, then remove the two .footnote lines in index.html. */
window.CONTENT = {
  email: "mattiapizzetti2@gmail.com",

  metrics: [
    { value: 48, suffix: "M", label: "People reached.", context: "Unique accounts across organic and paid, all client work combined.",
      color: "#ff6a2b", chart: "area", title: "Reach, built up over 12 months (millions)", series: [2,5,8,11,15,19,24,29,33,38,43,48] },
    { value: 310, suffix: "M", label: "Content views.", context: "Short video, mostly TikTok and Reels.",
      color: "#ffb52b", chart: "bars", title: "Views per month (millions)", series: [11,14,18,17,22,25,24,29,34,33,39,44] },
    { value: 1.2, decimals: 1, suffix: "M", label: "Followers managed.", context: "Total audience on accounts I planned or ran.",
      color: "#4d8dff", chart: "area", title: "Followers across accounts (millions)", series: [.31,.36,.42,.49,.55,.63,.71,.80,.89,.99,1.09,1.2] },
    { value: 212, prefix: "+", suffix: "%", label: "Engagement lift.", context: "First six months of a strategy compared with the six before.",
      color: "#b7f23a", chart: "bars", title: "Engagement, indexed (before = 100)", series: [96,104,99,101,98,102,188,230,268,314,388,500], split: 6 },
    { value: 4.6, decimals: 1, suffix: "×", label: "Return on ad spend.", context: "Paid social campaigns that reused winning organic posts.",
      color: "#ff5cab", chart: "ring", title: "Each euro spent against revenue returned", series: [1, 4.6] }
  ],

  projects: [
    { id: "forno", title: "The 6 a.m. dough", brand: "Forno Nove", category: "Food and hospitality, neighbourhood bakery group",
      summary: "A bakery that posted product photos became a series people waited for.",
      role: "Strategy, series format, scripts, community",
      challenge: "Good bread, flat feed. Posts looked like a menu and reached mostly existing customers.",
      strategy: "Make the early shift the show. One baker, one recurring question, one payoff per video.",
      execution: ["Three episodes a week, shot on a phone in the real kitchen", "Comments became the next episode's brief", "Best performers boosted within a 5 km radius"],
      results: [["6.4M","views in 16 weeks"],["+38K","followers"],["+27%","weekday morning sales"]],
      chart: { label: "Median views per post", before: 2100, after: 61000 },
      color: "#ff8a2b", post: "Who eats the first loaf?" },
    { id: "kiosk", title: "Drop without a drop", brand: "Kiosk Supply", category: "Fashion, independent streetwear label",
      summary: "A launch built around a kiosk that only opened when the audience unlocked it.",
      role: "Creative direction, launch plan, creator casting",
      challenge: "A small label releasing into a week full of bigger launches, with a tiny media budget.",
      strategy: "Turn waiting into a game with a visible progress bar, so every share changed something.",
      execution: ["Teaser carousel with a locked shutter", "12 micro-creators each holding one clue", "Shutter opened live once the share goal was met"],
      results: [["11.2M","campaign reach"],["9.8%","engagement rate"],["48h","to sell out"]],
      chart: { label: "Site visits in launch week", before: 4000, after: 37000 },
      color: "#8b6bff", post: "The shutter is closed." },
    { id: "lowtide", title: "Line-up by the people", brand: "Lowtide Festival", category: "Music and events, three-day coastal festival",
      summary: "A second-year festival that let its audience announce the line-up.",
      role: "Social strategy, content calendar, paid social",
      challenge: "Ticket sales stalled between the line-up reveal and the event: four quiet months.",
      strategy: "Stretch one announcement into many, and give fans something to make and send.",
      execution: ["Each artist revealed through a fan-made remix format", "Weekly stories with polls that changed real decisions", "Retargeting built from video viewers, not cold audiences"],
      results: [["4.6×","ad return"],["+71%","early ticket sales"],["23K","fan-made posts"]],
      chart: { label: "Tickets sold per week in the quiet months", before: 90, after: 410 },
      color: "#1fd1bd", post: "Your remix, our stage." }
  ],

  skills: [
    ["Social strategy","Deciding what an account is for before deciding what it posts."],
    ["Content strategy","Repeatable formats with a reason to come back."],
    ["Audience growth","Finding who already cares and giving them something worth passing on."],
    ["Creative direction","A look and a voice people recognise before they read the handle."],
    ["Digital marketing","Paid spend behind posts that have already proved they work."],
    ["Trend research","Separating a passing sound from a shift in how people behave."],
    ["Platform analytics","Reading retention, saves and sends to decide what happens next."],
    ["Brand positioning","One clear idea of why someone should follow, said the same way everywhere."]
  ]
};
