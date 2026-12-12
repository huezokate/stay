/*
 * config.js: everything you might want to change lives here.
 * Edit a value, commit, push. GitHub Pages redeploys in about a minute.
 * This repo is public, so never put secrets in this file.
 */
window.STAY_CONFIG = {
  // true lets Google list the page. false hides it from search engines.
  indexable: true,

  // Prices also appear in the search-engine data near the top of index.html
  // (the "offers" block). If you change a price here, change it there too.

  packages: [
    {
      id: "afternoons",
      name: "Afternoons with a local",
      pricePerDay: 70,
      blurb: "For people who want the mountain on their own and a friend for the rest of the day.",
      bullets: [
        "A bed in a shared room at my place",
        "Mornings are yours: ride, ski or sleep in",
        "Trails, stories and sunset after my shift",
        "Dinner where the locals eat",
      ],
    },
    {
      id: "full-day",
      name: "A full day together",
      pricePerDay: 99,
      featured: true,
      blurb: "Booked on my days off, so we can spend the whole day up here.",
      bullets: [
        "A bed in a shared room at my place",
        "A few laps together in the morning",
        "Scenic trail or snowshoe in the afternoon",
        "Hot springs at sunset, then dinner like a local",
      ],
    },
  ],

  extraGuestPerDay: 0, // added per day for each guest after the first
  maxGuests: 2,
  callPrice: 0, // 0 shows the call as free. Set to 20 once Calendly payments are connected.

  calendlyUrl: "https://calendly.com/huezokate/30min",
  formspreeEndpoint: "https://formspree.io/f/mkjbrwyp",
  contactEmail: "stay@katehuezo.com",

  // FAQ. Answers may contain simple HTML.
  faq: [
    {
      q: "Is the room private?",
      a: "No. It's a shared room at my place, and I'd rather tell you now than surprise you when you get here. If you need your own room, ask on the call and I'll point you to good places nearby.",
    },
    {
      q: "Are there pets?",
      a: "Yes, a small, friendly dog lives here. If you have allergies, tell me on the call.",
    },
    {
      q: "What if we don't click?",
      a: "That's what the call is for. If it doesn't feel right for either of us, we don't book. No hard feelings.",
    },
    {
      q: "Do I need to ski?",
      a: "No. Trails, snowshoes, hot springs and good food all work without skis. If you do ride, mornings are yours.",
    },
    {
      q: "What's not included?",
      a: "Lift tickets, gear, meals and gas. I'll tell you where to find the good deals.",
    },
    {
      q: "What if I just want tips?",
      a: "Book the call. Fifteen minutes is enough for a solid local plan, and you don't have to stay.",
    },
    {
      q: "Can we talk in Russian or Ukrainian?",
      a: 'Yes. <span lang="ru">Можно по-русски.</span> <span lang="uk">Можна українською.</span> The call and the whole stay can happen in either language.',
    },
  ],
};
