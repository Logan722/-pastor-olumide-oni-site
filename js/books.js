/* Book list: one entry per free book, oldest first (the last entry is the newest).
   Add a new book at the END (plus its page in /books and cover in /img/covers).
   themes: one or more of the topic filters on the books page. chapters: chapter titles, used by search.
   release: optional "YYYY-MM-DD" (a Sunday). The book stays hidden until midnight Central time on that day,
   so several weekly books can be queued in one update. */
window.BOOK_THEMES = ["Prayer & Spiritual Warfare", "Breakthrough & Elevation", "Destiny & Purpose", "Peace in Hard Times", "Restoration & Joy", "Faith & Devotion"];
window.BOOKS = [
 {
  "slug": "a-living-sacrifice",
  "title": "A Living Sacrifice",
  "category": "Consecration · Vol. 1",
  "desc": "On presenting your body a living sacrifice, holy and acceptable unto God. A call to daily surrender rooted in Romans 12.",
  "cover": "img/covers/a-living-sacrifice.jpg",
  "themes": [
   "Faith & Devotion"
  ],
  "chapters": [
   "What Is A Living Sacrifice?",
   "The Motivation For A Living Sacrifice",
   "The Marks of a Living Sacrifice",
   "The Mindset of a Living Sacrifice",
   "The Manifestation of a Living Sacrifice"
  ]
 },
 {
  "slug": "your-delay-is-over",
  "title": "Your Delay Is Over",
  "category": "Faith & Breakthrough",
  "desc": "A prophetic word over every season of waiting. Every delay has an expiry date — God is never late.",
  "cover": "img/covers/your-delay-is-over.jpg",
  "themes": [
   "Breakthrough & Elevation"
  ],
  "chapters": [
   "Your Delay Has An Expiry Date",
   "Delay Is Only a Section, Not Your Story",
   "Let God Take Over Your Case",
   "Resist the Enemy's Delay Tactics",
   "God Is Never Late"
  ]
 },
 {
  "slug": "your-season-of-lifting-is-here",
  "title": "Your Season Of Lifting Is Here",
  "category": "Promotion & Elevation",
  "desc": "When God decides it is your time, no gate stays closed. A declaration over every destiny awaiting divine lifting.",
  "cover": "img/covers/your-season-of-lifting-is-here.jpg",
  "themes": [
   "Breakthrough & Elevation"
  ],
  "chapters": [
   "God Can Lift You In A Moment",
   "It's Time To Climb The Destiny Ladder",
   "Step To Your Next Level",
   "When God's Power Locates You",
   "God Will Restore Your Destiny"
  ]
 },
 {
  "slug": "positioned-by-god",
  "title": "Positioned by God",
  "category": "Purpose & Positioning",
  "desc": "Your life is not random. You have been positioned by God for a purpose, and that purpose includes greatness.",
  "cover": "img/covers/positioned-by-god.jpg",
  "themes": [
   "Destiny & Purpose"
  ],
  "chapters": [
   "Positioned To Advance The Vision",
   "Divine Assurance of Greatness",
   "The Nature And Manifestation Of Greatness",
   "God Will Renew Your Hope",
   "God Turns Evil Plans Into Divine Purposes"
  ]
 },
 {
  "slug": "you-will-rejoice-again",
  "title": "You Will Rejoice Again",
  "category": "Restoration & Joy",
  "desc": "God will restore the years the locust has eaten. Your season of sorrow is over, and your season of joy has begun.",
  "cover": "img/covers/you-will-rejoice-again.jpg",
  "themes": [
   "Restoration & Joy"
  ],
  "chapters": [
   "The Night Will End",
   "The Power Of Joy",
   "Your Joy Is Coming",
   "Don’t Empower Your Problem",
   "God Never Forgets His Promises"
  ]
 },
 {
  "slug": "your-destiny-is-unstoppable",
  "title": "Your Destiny Is Unstoppable",
  "category": "Destiny & Purpose",
  "desc": "What God upholds cannot be pulled down by hell. Your destiny is not your idea — it is tied to God's counsel, and it cannot be stopped.",
  "cover": "img/covers/your-destiny-is-unstoppable.jpg",
  "themes": [
   "Destiny & Purpose"
  ],
  "chapters": [
   "Ordained For Greatness From The Womb",
   "The Hand Of God Upholds What Hell Tries To Pull Down",
   "Afflictions Are Real, But Destiny Is Not Caged",
   "Survival, Recovery, And The Reversal Of Evil Plans",
   "You Will Rise Again"
  ]
 },
 {
  "slug": "peace-in-the-midst-of-storms",
  "title": "Peace In The Midst Of Storms",
  "category": "Peace & Spiritual Warfare",
  "desc": "God not only calms storms around you. He also calms storms within you. Peace is not the absence of battle — it is the presence of Christ.",
  "cover": "img/covers/peace-in-the-midst-of-storms.jpg",
  "themes": [
   "Peace in Hard Times",
   "Prayer & Spiritual Warfare"
  ],
  "chapters": [
   "Understanding The Reality Of Life's Storms",
   "Engaging God In The Battle Against Storms",
   "The Spiritual Roots And Sources Of Storms",
   "There Is Peace Through Christ, The Prince Of Peace",
   "Living In Expectation And Prophetic Victory"
  ]
 },
 {
  "slug": "life-and-impact-of-my-spiritual-mother",
  "title": "Life And Impact Of My Spiritual Mother",
  "category": "Legacy & Tribute",
  "desc": "A tribute to Prophetess Ajadi Hannah — her commitment, prayer life, prophetic grace, intercession, and wisdom as a spiritual guide.",
  "cover": "img/covers/life-and-impact-of-my-spiritual-mother.jpg",
  "themes": [
   "Faith & Devotion"
  ],
  "chapters": [
   "A Woman Of Uncommon Commitment",
   "She Tarried And Heaven Answered",
   "She Was A Prophetess",
   "She Was An Unrelenting Intercessor",
   "She Was A Spiritual Guide"
  ]
 },
 {
  "slug": "let-your-grace-speak",
  "title": "Let Your Grace Speak",
  "category": "Grace & Divine Help",
  "desc": "Grace is not only what God gives us to be saved. Grace is what God releases to help us live, grow, endure, and finish well.",
  "cover": "img/covers/let-your-grace-speak.jpg",
  "themes": [
   "Faith & Devotion"
  ],
  "chapters": [
   "Grace Is The Reason For Greatness",
   "When Grace Speaks, Life Changes",
   "Grace Must Increase For Every Season",
   "Sufficient Grace And The Promise Of Strength",
   "Receiving Grace Through Christ And Walking In It"
  ]
 },
 {
  "slug": "positioned-by-god-for-greatness",
  "title": "Positioned By God For Greatness",
  "category": "Destiny & Purpose",
  "desc": "Your life is not random. You have been positioned by God for a purpose, and that purpose includes greatness.",
  "cover": "img/covers/positioned-by-god-for-greatness.jpg",
  "themes": [
   "Destiny & Purpose"
  ],
  "chapters": [
   "Positioned To Advance The Vision",
   "Divine Assurance Of Greatness",
   "The Nature And Manifestation Of Greatness",
   "God Will Renew Your Hope",
   "God Turns Evil Plans Into Divine Purposes"
  ]
 },
 {
  "slug": "when-your-peace-is-under-attack",
  "title": "When Your Peace Is Under Attack",
  "category": "Peace & Spiritual Warfare",
  "desc": "Peace is not merely the absence of trouble. It is the presence of God in the midst of trouble.",
  "cover": "img/covers/when-your-peace-is-under-attack.jpg",
  "themes": [
   "Peace in Hard Times",
   "Prayer & Spiritual Warfare"
  ],
  "chapters": [
   "The Danger Of Losing Your Peace",
   "Peace As God's Blessing And Security",
   "Peace In Daily Life, Health, And The Family",
   "Understanding Protects Peace",
   "Standing In Prayer Against Every Enemy Of Your Peace"
  ]
 },
 {
  "slug": "preparation-for-manifestation",
  "title": "Preparation For Manifestation",
  "category": "Purpose & Preparation",
  "desc": "Preparation is not a single act. It is a lifestyle. When prayer, faith, obedience, patience, focus, and discipline come together, manifestation becomes inevitable.",
  "cover": "img/covers/preparation-for-manifestation.jpg",
  "themes": [
   "Destiny & Purpose"
  ],
  "chapters": [
   "The Foundation For Greatness",
   "Preparation As The Gateway To Power",
   "The Rewards Of Preparation",
   "Divine Turnaround Through Preparation",
   "Your Present Position Is A Product Of Past Preparation"
  ]
 },
 {
  "slug": "connecting-to-your-next-miracle",
  "title": "Connecting To Your Next Miracle",
  "category": "Faith & Miracles",
  "desc": "A miracle is the visible expression of God’s power working in human circumstances. Your next miracle may be closer than you imagine.",
  "cover": "img/covers/connecting-to-your-next-miracle.jpg",
  "themes": [
   "Breakthrough & Elevation",
   "Faith & Devotion"
  ],
  "chapters": [
   "The Power To Connect",
   "Understanding The Nature Of A Miracle",
   "Faith, Patience, And Time Of Your Miracle",
   "Keys That Unlock Your Next Miracle",
   "Your Miracle Time Has Come"
  ]
 },
 {
  "slug": "restoration-is-possible",
  "title": "Restoration Is Possible",
  "category": "Restoration & Rebuilding",
  "desc": "The God of Scripture specializes in rebuilding what appears broken beyond repair. No ruin is too broken for God.",
  "cover": "img/covers/restoration-is-possible.jpg",
  "themes": [
   "Restoration & Joy"
  ],
  "chapters": [
   "Vision Is The Beginning Of Restoration",
   "Reclaiming Lost Grounds",
   "Restoration Begins With One Stone At A Time",
   "From Wilderness To Habitation",
   "Divine Helpers And Supernatural Restoration"
  ]
 },
 {
  "slug": "the-prayer-that-moves-heaven",
  "title": "The Prayer That Moves Heaven",
  "category": "Prayer & Power",
  "desc": "There is a kind of prayer that fills space, and there is a kind that moves heaven. The difference is not the volume of words, but the alignment of the heart.",
  "cover": "img/covers/the-prayer-that-moves-heaven.jpg",
  "themes": [
   "Prayer & Spiritual Warfare"
  ],
  "chapters": [
   "The Altar Must Be Repaired",
   "The Prayer That Answers By Fire",
   "Faith That Refuses To Quit",
   "The Posture That Moves Heaven",
   "When Heaven Responds, Earth Must Follow"
  ]
 },
 {
  "slug": "persevering-faith",
  "title": "Persevering Faith",
  "category": "Faith & Endurance",
  "desc": "There is a kind of faith that begins well, and there is a kind that finishes well and strong. The difference between the two is perseverance.",
  "cover": "img/covers/persevering-faith.jpg",
  "themes": [
   "Faith & Devotion"
  ],
  "chapters": [
   "Burden Before Breakthrough",
   "Prayer That Opens Doors",
   "Rising To Build Amidst Resistance",
   "Holding Tools And Weapons Together",
   "Finishing Strong And Guarding The Victory"
  ]
 },
 {
  "slug": "freedom-through-gods-power-and-authority",
  "title": "Freedom Through God's Power and Authority",
  "category": "Freedom & Deliverance",
  "desc": "Freedom is not achieved by human effort alone. It is released, enforced, and sustained by God's power and authority.",
  "cover": "img/covers/freedom-through-gods-power-and-authority.jpg",
  "themes": [
   "Prayer & Spiritual Warfare",
   "Restoration & Joy"
  ],
  "chapters": [
   "When God Says It Is Time",
   "The Release By Divine Authority",
   "The Journey From Bondage To Purpose",
   "Rebuilding Through God's Power",
   "Establishing Lasting Freedom"
  ]
 },
 {
  "slug": "moving-to-the-next-level",
  "title": "Moving To The Next Level",
  "category": "Progress & Elevation",
  "desc": "God's movement is always upward. A call to break free from stagnation and rise to the next level with God.",
  "cover": "img/covers/moving-to-the-next-level.jpg",
  "themes": [
   "Breakthrough & Elevation"
  ],
  "chapters": [
   "An Illiterate Becomes A Special Adviser",
   "The Days Of Little Beginnings",
   "The Purpose Driven Progress",
   "Eleven Dangers Of Standing Still",
   "Tips On How To Move To The Next Level"
  ]
 },
 {
  "slug": "dealing-with-organized-battles",
  "title": "Dealing With Organized Battles",
  "category": "Spiritual Warfare & Victory",
  "desc": "When the enemy organizes, God intervenes. How to recognize organized battles and overcome them through Christ and prayer.",
  "cover": "img/covers/dealing-with-organized-battles.jpg",
  "themes": [
   "Prayer & Spiritual Warfare"
  ],
  "chapters": [
   "Woman Survives Attacks After 30 Years",
   "What Is Organized Battle?",
   "Sources Of Organized Battles",
   "God's Intervention In Organized Battles",
   "How To Deal With Organized Battles"
  ]
 },
 {
  "slug": "arresting-the-evil-signs",
  "title": "Arresting The Evil Signs",
  "category": "Spiritual Warfare & Discernment",
  "desc": "Evil signs announce evils to come. Learn to discern them by the Spirit of God and arrest them before they manifest, through grace, anointing, faith and prayer.",
  "cover": "img/covers/arresting-the-evil-signs.jpg",
  "release": "2026-12-20",
  "themes": [
   "Prayer & Spiritual Warfare"
  ],
  "chapters": [
   "The Sign Of Death",
   "Don't Take Chances",
   "Beware Of Betrayers",
   "The Dream Sign",
   "Cases That Require Higher Anointing"
  ]
 },
 {
  "slug": "your-opposition-and-your-opportunity",
  "title": "Your Opposition And Your Opportunity",
  "category": "Breakthrough & Victory",
  "desc": "Every opportunity comes with opposition. How the Holy Spirit pushes you past internal and external oppositions into the door God has opened.",
  "cover": "img/covers/your-opposition-and-your-opportunity.jpg",
  "release": "2026-12-27",
  "themes": [
   "Breakthrough & Elevation",
   "Destiny & Purpose"
  ],
  "chapters": [
   "You Need A 'Dangerous' Push",
   "To Every Opportunity, There Is Opposition",
   "The Holy Spirit And Your Victory",
   "Dealing With Your Internal Oppositions",
   "Dealing With External Oppositions"
  ]
 },
 {
  "slug": "never-stop-praying",
  "title": "Never Stop Praying",
  "category": "Prayer & Spiritual Growth",
  "desc": "Great destinies attract great attacks, and prayer is how they survive. What happens when we stop praying, why people stop, and why you never should.",
  "cover": "img/covers/never-stop-praying.jpg",
  "release": "2027-01-03",
  "themes": [
   "Prayer & Spiritual Warfare",
   "Faith & Devotion"
  ],
  "chapters": [
   "To Every Great Destiny, There Is Great Satanic Attack",
   "When You Stop Praying",
   "The Possibilities Of Prayer",
   "12 Reasons Behind Prayerlessness",
   "When God Does Not Answer Your Prayer"
  ]
 },
 {
  "slug": "hard-difficult-but-not-impossible",
  "title": "Hard, Difficult But Not Impossible",
  "category": "Faith & Miracles",
  "desc": "Life brings hard and difficult seasons, but nothing is impossible with God. True stories of impossible situations turned around, and how to survive hard times.",
  "cover": "img/covers/hard-difficult-but-not-impossible.jpg",
  "release": "2027-01-10",
  "themes": [
   "Peace in Hard Times",
   "Faith & Devotion"
  ],
  "chapters": [
   "Divorce Without Notice",
   "The Impossible Is Possible",
   "Promotion Resisted But Granted",
   "What Wrong Prayers Can Do",
   "How To Survive Hard and Difficult Times"
  ]
 },
 {
  "slug": "deliverance-from-deep-affliction",
  "title": "Deliverance From Deep Affliction",
  "category": "Deliverance & Restoration",
  "desc": "Some afflictions run deep. How to recognize the signs and mission of deep affliction, and the deliverance God has provided through the blood of Jesus.",
  "cover": "img/covers/deliverance-from-deep-affliction.jpg",
  "release": "2027-01-17",
  "themes": [
   "Prayer & Spiritual Warfare",
   "Restoration & Joy"
  ],
  "chapters": [
   "Parents-In-Law Afflicted Their Children For 9 Years",
   "When Parents Unite To Afflict Their Children",
   "The Mission Of Deep Afflictions",
   "Signs Of Deep Afflictions",
   "How To Deal With Deep Afflictions"
  ]
 },
 {
  "slug": "except-the-lord-builds-the-house",
  "title": "Except The Lord Builds The House",
  "category": "Vision & Kingdom Building",
  "desc": "Why build for God? Five church building projects, from Mowe to Kubwa, show how buildings serve evangelism, education, worship and vision for generations.",
  "cover": "img/covers/except-the-lord-builds-the-house.jpg",
  "release": "2027-01-24",
  "themes": [
   "Destiny & Purpose",
   "Faith & Devotion"
  ],
  "chapters": [
   "Building As A Means Of Evangelization: MFM South West 9, Mowe Ultra-modern Auditorium In Focus",
   "Building As A Means Of Revenue Generation: MFM Prayer City Chalet, Glory House In Focus",
   "Building As A Means Of Providing Education: MFM Lagos Region 1 And Arapagi Blocks Of Schools In Focus",
   "Building A Permanent Place Of Worship: MFM Lagos Island 4-Storey Building In Focus",
   "Building As A Means Of Vision Continuation: MFM Kubwa Regional Headquarters' Splendid Auditorium In Focus"
  ]
 }
];

/* Weekly releases: hide queued books until their release day (midnight US Central = 06:00 UTC). */
window.BOOKS = window.BOOKS.filter(function (b) {
  return !b.release || new Date(b.release + 'T06:00:00Z').getTime() <= Date.now();
});
