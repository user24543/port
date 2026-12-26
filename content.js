/* Everything you'd want to edit lives here.
   The metrics and projects are illustrative: replace them with real ones before
   launch, then remove the two .footnote lines in index.html. */
window.CONTENT = {
  availability: "Open for new projects in 2027",

  contact: { email: "mattiapizzetti2@gmail.com" },

  metrics: [
    { id: "reach", value: 48, suffix: "M", label: "people reached",
      context: "Unique accounts across organic and paid, all client work combined." },
    { id: "views", value: 310, suffix: "M", label: "content views",
      context: "Short video, mostly TikTok and Reels." },
    { id: "followers", value: 1.2, decimals: 1, suffix: "M", label: "followers managed",
      context: "Total audience on accounts I planned or ran." },
    { id: "growth", value: 212, prefix: "+", suffix: "%", label: "average engagement lift",
      context: "First six months of a strategy compared with the six before." },
    { id: "roas", value: 4.6, decimals: 1, suffix: "×", label: "return on ad spend",
      context: "Blended across paid social campaigns that reused winning organic posts." }
  ],

  projects: [
    {
      id: "forno",
      title: "The 6 a.m. dough", brand: "Forno Nove", category: "Food and hospitality, neighbourhood bakery group",
      summary: "A bakery that posted product photos became a series people waited for.",
      role: "Strategy, series format, scripts, community",
      challenge: "Good bread, flat feed. Posts looked like a menu and reached mostly existing customers.",
      strategy: "Make the early shift the show. One baker, one recurring question, one payoff per video.",
      execution: ["Three episodes a week, shot on a phone in the real kitchen", "Comments became the next episode's brief", "Best performers boosted within a 5 km radius"],
      results: [["6.4M", "views in 16 weeks"], ["+38K", "followers"], ["+27%", "weekday morning sales"]],
      chart: { label: "Median views per post", before: 2100, after: 61000 },
      colors: ["#ff4fa3", "#ffe3f0"], art: "bread",
      screens: ["Who eats the first loaf?", "Dough, day 2. Don't touch.", "You asked for the burnt one"],
      images: []   // e.g. ["img/forno-1.webp", "img/forno-2.webp", "img/forno-3.webp"]
    },
    {
      id: "kiosk",
      title: "Drop without a drop", brand: "Kiosk Supply", category: "Fashion, independent streetwear label",
      summary: "A launch built around a kiosk that only opened when the audience unlocked it.",
      role: "Creative direction, launch plan, creator casting",
      challenge: "A small label releasing into a week full of bigger launches, with a tiny media budget.",
      strategy: "Turn waiting into a game with a visible progress bar, so every share changed something.",
      execution: ["Teaser carousel with a locked shutter", "12 micro-creators each holding one clue", "Shutter opened live once the share goal was met"],
      results: [["11.2M", "campaign reach"], ["9.8%", "engagement rate"], ["48h", "to sell out"]],
      chart: { label: "Site visits in launch week", before: 4000, after: 37000 },
      colors: ["#5a37ff", "#e3ddff"], art: "kiosk",
      screens: ["The shutter is closed", "Clue 7 of 12", "OPEN. Go."],
      images: []
    },
    {
      id: "lowtide",
      title: "Line-up by the people", brand: "Lowtide Festival", category: "Music and events, three-day coastal festival",
      summary: "Second-year festival that let its audience announce the line-up.",
      role: "Social strategy, content calendar, paid social",
      challenge: "Ticket sales stalled between the line-up reveal and the event: four quiet months.",
      strategy: "Stretch one announcement into many, and give fans something to make and send.",
      execution: ["Each artist revealed through a fan-made remix format", "Weekly stories with polls that changed real decisions", "Retargeting built from video viewers, not cold audiences"],
      results: [["4.6×", "ad return"], ["+71%", "early ticket sales"], ["23K", "fan-made posts"]],
      chart: { label: "Tickets sold per week in the quiet months", before: 90, after: 410 },
      colors: ["#00a7a0", "#d5f7f3"], art: "wave",
      screens: ["Guess the headliner", "Your remix, our stage", "Last 200 tickets"],
      images: []
    }
  ],

  expertise: [
    { name: "Social strategy", line: "Deciding what an account is for before deciding what it posts.", gets: ["Platform roles", "90-day plan", "What to stop doing"], icon: "map" },
    { name: "Content strategy", line: "Repeatable formats with a reason to come back, instead of one-off ideas.", gets: ["Series formats", "Editorial calendar", "Hook library"], icon: "stack" },
    { name: "Audience growth", line: "Finding who already cares and giving them something worth passing on.", gets: ["Audience map", "Share triggers", "Creator partners"], icon: "sprout" },
    { name: "Creative direction", line: "A look and a voice people recognise before they read the handle.", gets: ["Visual rules", "Shoot briefs", "Tone of voice"], icon: "eye" },
    { name: "Digital marketing", line: "Paid spend behind posts that have already proved they work.", gets: ["Campaign structure", "Creative testing", "Retargeting"], icon: "mega" },
    { name: "Trend research", line: "Separating a passing sound from a shift in how people behave.", gets: ["Weekly trend notes", "Fit or skip calls", "Early formats"], icon: "radar" },
    { name: "Platform analytics", line: "Reading retention, saves and sends to decide what happens next.", gets: ["Simple dashboard", "Monthly readout", "Next tests"], icon: "bars" },
    { name: "Brand positioning", line: "One clear idea of why someone should follow, said the same way everywhere.", gets: ["Position statement", "Content pillars", "Profile rewrite"], icon: "flag" }
  ]
};
