// ===== Sample page data =====
//
// Page fields for the 4-block moderator layout:
//   mainQuestion:       main discussion question
//   activityHint:       hint describing the whiteboard activity
//   followUpQuestions:  follow-up questions (array of strings)
//   moderatorRef:       moderator reference material

// Commonly reused image paths
const GAME_LOGOS = ['logos/logo-1.png', 'logos/logo-2.png', 'logos/logo-3.png'];
const TCM_IMG = ['reference/reference-1.png'];
const CN_MOOD = ['mood/mood-1.png', 'mood/mood-2.png'];
const JP_MOOD = ['mood/mood-3.png', 'mood/mood-4.png'];
const KR_MOOD = ['mood/mood-5.png', 'mood/mood-6.png'];
const CN_VEHICLE = ['vehicle/vehicle-1.png'];
const JP_VEHICLE = ['vehicle/vehicle-2.png'];
const KR_VEHICLE = ['vehicle/vehicle-3.png'];
const PLAYLIST_CN = [
  'playlist/card-01.png', 'playlist/card-02.png', 'playlist/card-03.png', 'playlist/card-04.png'
];
const PLAYLIST_JP = [
  'playlist/card-05.png', 'playlist/card-06.png', 'playlist/card-07.png', 'playlist/card-08.png'
];
const PLAYLIST_KR = [
  'playlist/card-09.png', 'playlist/card-10.png', 'playlist/card-11.png', 'playlist/card-12.png'
];
const PLAYLIST_ALL = [
  'playlist/card-01.png', 'playlist/card-02.png', 'playlist/card-03.png',
  'playlist/card-04.png', 'playlist/card-05.png', 'playlist/card-06.png',
  'playlist/card-07.png', 'playlist/card-08.png', 'playlist/card-09.png',
  'playlist/card-10.png', 'playlist/card-11.png', 'playlist/card-12.png'
];

const AGENDA_PAGES = {

  // ============================
  // Section
  // ============================
  'intro': [
    {
      id: 'intro-p1',
      pageCode: 'P1-1',
      pageTitle: '',
      pageContent: '',
      displayItems: [],
      imageUrls: ['cover/cover-1.png', 'cover/cover-2.png'],
      moderatorScript: '',
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      activity: null
    },
    {
      id: 'intro-p2',
      pageCode: 'P1-2',
      pageTitle: '',
      pageContent: '',
      displayItems: [],
      coverText: 'Sample Cover Title',
      coverImage: 'reference/reference-1.png',
      mainQuestion: 'Sample main discussion question.',
      activity: null
    },
    {
      id: 'intro-p3',
      pageCode: 'P1-3',
      pageTitle: '',
      pageContent: '',
      displayItems: [],
      twoColumnLayout: {
        left: { title: 'Sample Topic Title', items: ['Sample option 1', 'Sample option 2'] },
        right: { title: 'Sample Topic Title', items: ['Sample option 1'] }
      },
      mainQuestion: 'Sample main discussion question.',
      activity: null
    }
  ],

  // ============================
  // Section
  // ============================
  'mod1-1': [
    {
      id: 'mod1-1-p1',
      pageCode: 'P2-1',
      pageTitle: 'Sample Page Title',
      pageContent: 'Sample page description text.',
      displayItems: [],
      mainQuestion: 'Sample main discussion question.',
      activity: null
    }
  ],

  'mod1-2a': [
    // P3-1
    {
      id: 'mod1-2a-p1',
      pageCode: 'P3-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      activity: null
    },
    // P3-2
    {
      id: 'mod1-2a-p2',
      pageCode: 'P3-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 2,
        type: 'multi-select',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        items: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5', 'Sample option 6', 'Sample option 7', 'Sample option 8'],
        maxSelect: 2
      }
    }
  ],

  'mod1-2b': [
    // P3-3
    {
      id: 'mod1-2b-p1',
      pageCode: 'P3-3',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      activity: null
    },
    // P3-4
    {
      id: 'mod1-2b-p2',
      pageCode: 'P3-4',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 3,
        type: 'multi-select',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        items: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5', 'Sample option 6', 'Sample option 8'],
        maxSelect: 2
      }
    }
  ],

  'mod1-3a': [
    // P4-1
    {
      id: 'mod1-3a-p1',
      pageCode: 'P4-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      followUpQuestions: ['Sample follow-up question 1.'],
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 4,
        type: 'categorize-2zone',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        items: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5', 'Sample option 6', 'Sample option 7', 'Sample option 8', 'Sample option 9', 'Sample option 8'],
        categories: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        maxPerCategory: 1
      }
    }
  ],

  'mod1-3b': [
    // P4-2
    {
      id: 'mod1-3b-p1',
      pageCode: 'P4-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      mainQuestion: 'Sample main discussion question.',
      activity: null
    }
  ],

  'mod1-3c': [
    // P4-3
    {
      id: 'mod1-3c-p1',
      pageCode: 'P4-3',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      mainQuestion: 'Sample main discussion question.',
      moderatorRef: 'Sample moderator reference text.',
      activity: null
    }
  ],

  'mod1-3d': [
    // P4-4
    {
      id: 'mod1-3d-p1',
      pageCode: 'P4-4',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      mainQuestion: 'Sample main discussion question.',
      activity: null
    }
  ],

  'mod1-3e': [
    // P5
    {
      id: 'mod1-3e-p1',
      pageCode: 'P4-5',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 3'],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      moderatorRef: 'Sample moderator reference text.',
      sectionOrder: ['main', 'images', 'ref', 'activityHint', 'activity'],
      activity: {
        id: 5,
        type: 'text-input',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        placeholder: 'Type here...'
      }
    }
  ],

  'mod1-4': [
    // P6-1
    {
      id: 'mod1-4-p1',
      pageCode: 'P5',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 6,
        type: 'multi-select',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        items: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5', 'Sample option 6', 'Sample option 7', 'Sample option 8', 'Sample option 8'],
        maxSelect: 2
      }
    }
  ],

  // Section
  break1: [
    {
      id: 'break1-p1',
      pageCode: 'P6',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      mainQuestion: '',
      activity: null
    }
  ],

  // ============================
  // Section
  // ============================
  'mod2a-1': [
    // P8-1
    {
      id: 'mod2a-1-p1',
      pageCode: 'P7-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      moderatorRef: 'Sample moderator reference text.',
      sectionOrder: ['main', 'ref', 'followUp'],
      activity: null
    },
    // P8-2
    {
      id: 'mod2a-1-p2',
      pageCode: 'P7-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      videoLinks: ['Sample option 1'],
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.'
      ],
      moderatorRef: 'Sample moderator reference text.',
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'activityHint', 'activity', 'followUp', 'ref'],
      activity: {
        id: 7,
        type: 'text-list',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        fields: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        requireReason: false
      }
    }
  ],

  'mod2a-2': [
    // P8-3
    {
      id: 'mod2a-2-p1',
      pageCode: 'P8',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      moderatorRef: 'Sample moderator reference text.',
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'ref', 'activityHint', 'activity'],
      activity: {
        id: 8,
        type: 'text-list',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        fields: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        requireReason: false
      }
    }
  ],

  'mod2a-3': [
    // P9-1
    {
      id: 'mod2a-3-p1',
      pageCode: 'P9',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3'],
      imageUrls: GAME_LOGOS,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.'
      ],
      moderatorRef: 'Sample moderator reference text.',
      sectionOrder: ['main', 'images', 'ref', 'followUp'],
      activity: null
    }
  ],

  // ============================
  // Section
  // ============================
  'mod2b-1': [
    // P8-1
    {
      id: 'mod2b-1-p1',
      pageCode: 'P10',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      moderatorRef: 'Sample moderator reference text.',
      sectionOrder: ['main', 'ref', 'followUp'],
      activity: null
    }
  ],

  'mod2b-2': [
    // P9-1
    {
      id: 'mod2b-2-p1',
      pageCode: 'P11',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      postActivityFollowUps: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.'
      ],
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity', 'postFollowUp'],
      activity: {
        id: 9,
        type: 'complex-eval',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        parts: [
          { key: 'Sample text', label: 'Sample text', type: 'text-input', placeholder: 'Type here...' },
          { key: 'Sample text', label: 'Sample text', type: 'rating-1-5', ratingLabel: 'Sample rating label' }
        ]
      }
    }
  ],

  'mod2b-3': [
    // P9-2
    {
      id: 'mod2b-3-p1',
      pageCode: 'P12-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      moderatorRef: 'Sample moderator reference text.',
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'ref', 'activityHint', 'activity', 'followUp'],
      activity: {
        id: 10,
        type: 'text-list',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        fields: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        requireReason: false
      },
      followUpQuestions: ['Sample follow-up question 1.']
    },
    // P9-3
    {
      id: 'mod2b-3-p2',
      pageCode: 'P12-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      activity: null
    }
  ],

  'mod2b-4': [
    // P10-1
    {
      id: 'mod2b-4-p1',
      pageCode: 'P13-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      moderatorRef: 'Sample moderator reference text.',
      activity: null
    },
    // P10-2
    {
      id: 'mod2b-4-p2',
      pageCode: 'P13-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: ['screenshots/screenshot-5.png', 'screenshots/screenshot-6.png'],
      mainQuestion: 'Sample main discussion question.',
      activity: null
    },
    // P10-3
    {
      id: 'mod2b-4-p3',
      pageCode: 'P13-3',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: ['screenshots/screenshot-3.png'],
      mainQuestion: 'Sample main discussion question.',
      activity: null
    },
    // P10-4
    {
      id: 'mod2b-4-p4',
      pageCode: 'P13-4',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: ['screenshots/screenshot-4.png'],
      mainQuestion: 'Sample main discussion question.',
      activity: null
    }
  ],

  'mod2b-5': [
    // P10-1
    {
      id: 'mod2b-5-p1',
      pageCode: 'P14-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.'
      ],
      moderatorRef: 'Sample moderator reference text.',
      sectionOrder: ['main', 'images', 'ref', 'followUp'],
      activity: null
    },
    // P10-2
    {
      id: 'mod2b-5-p2',
      pageCode: 'P14-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: ['screenshots/screenshot-1.png', 'screenshots/screenshot-2.png'],
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.'
      ],
      activity: null
    }
  ],

  // Section
  break2: [
    {
      id: 'break2-p1',
      pageCode: 'P15',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      mainQuestion: '',
      activity: null
    }
  ],

  // ============================
  // Section
  // ============================
  'mod3-intro': [
    // P13
    {
      id: 'mod3-intro-p1',
      pageCode: 'P16-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: ['Sample option 3'],
      imageUrls: TCM_IMG,
      mainQuestion: 'Sample main discussion question.',
      activity: null
    }
  ],

  // 3.1
  'mod3-cn-mood': [
    // P13-1
    {
      id: 'mod3-cn-mood-p1',
      pageCode: 'P16-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: CN_MOOD,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 11,
        type: 'text-list',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        fields: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        requireReason: false
      }
    },
    // P13-2
    {
      id: 'mod3-cn-mood-p2',
      pageCode: 'P16-3',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: CN_MOOD,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.',
        'Sample follow-up question 3.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 12,
        type: 'three-box',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        boxes: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        hasRating: true,
        ratingScale: 5,
        ratingLabel: 'Sample rating label',
        ratingLabels: ['Sample option 1', 'Sample option 2', 'Sample option 3']
      }
    }
  ],

  'mod3-cn-vehicles': [
    // P14
    {
      id: 'mod3-cn-vehicles-p1',
      pageCode: 'P17',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: CN_VEHICLE,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.',
        'Sample follow-up question 3.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 13,
        type: 'complex-eval',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        parts: [
          { key: 'Sample text', label: 'Sample text', type: 'rating-1-5' },
          { key: 'Sample text', label: 'Sample text', type: 'rating-1-5' },
          { key: 'Sample text', label: 'Sample text', type: 'text-input', placeholder: 'Type here...' },
          { key: 'Sample text', label: 'Sample text', type: 'text-input', placeholder: 'Type here...' }
        ]
      }
    }
  ],

  'mod3-cn-playlist': [
    // P15-1
    {
      id: 'mod3-cn-playlist-p1',
      pageCode: 'P18-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_CN,
      mainQuestion: 'Sample main discussion question.',
      activity: null
    },
    // P15-2
    {
      id: 'mod3-cn-playlist-p2',
      pageCode: 'P18-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_CN,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 14,
        type: 'text-input',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        placeholder: 'Type here...'
      }
    },
    // P15-3
    {
      id: 'mod3-cn-playlist-p3',
      pageCode: 'P18-3',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_CN,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 15,
        type: 'vote',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        options: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5', 'Sample option 8', 'Sample option 7', 'Sample option 8']
      }
    },
    // P15-4
    {
      id: 'mod3-cn-playlist-p4',
      pageCode: 'P18-4',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: ['screenshots/screenshot-8.png', 'screenshots/screenshot-7.png'],
      largeImages: true,
      mainQuestion: 'Sample main discussion question.',
      activity: null
    }
  ],

  'mod3-cn-summary': [
    // P16
    {
      id: 'mod3-cn-summary-p1',
      pageCode: 'P19',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: [...CN_MOOD, ...CN_VEHICLE, ...PLAYLIST_CN],
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 16,
        type: 'three-box',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        boxes: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ]
      }
    }
  ],

  // 3.2
  'mod3-jp-mood': [
    {
      id: 'mod3-jp-mood-p1',
      pageCode: 'P20-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: JP_MOOD,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 17,
        type: 'text-list',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        fields: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        requireReason: false
      }
    },
    {
      id: 'mod3-jp-mood-p2',
      pageCode: 'P20-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: JP_MOOD,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.',
        'Sample follow-up question 3.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 18,
        type: 'three-box',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        boxes: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        hasRating: true,
        ratingScale: 5,
        ratingLabel: 'Sample rating label',
        ratingLabels: ['Sample option 1', 'Sample option 2', 'Sample option 3']
      }
    }
  ],

  'mod3-jp-vehicles': [
    {
      id: 'mod3-jp-vehicles-p1',
      pageCode: 'P21',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: JP_VEHICLE,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.',
        'Sample follow-up question 3.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 19,
        type: 'complex-eval',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        parts: [
          { key: 'Sample text', label: 'Sample text', type: 'rating-1-5' },
          { key: 'Sample text', label: 'Sample text', type: 'rating-1-5' },
          { key: 'Sample text', label: 'Sample text', type: 'text-input', placeholder: 'Type here...' },
          { key: 'Sample text', label: 'Sample text', type: 'text-input', placeholder: 'Type here...' }
        ]
      }
    }
  ],

  'mod3-jp-playlist': [
    {
      id: 'mod3-jp-playlist-p1',
      pageCode: 'P22-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_JP,
      mainQuestion: 'Sample main discussion question.',
      activity: null
    },
    {
      id: 'mod3-jp-playlist-p2',
      pageCode: 'P22-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_JP,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 20,
        type: 'text-input',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        placeholder: 'Type here...'
      }
    },
    {
      id: 'mod3-jp-playlist-p3',
      pageCode: 'P22-3',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_JP,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 21,
        type: 'vote',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        options: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5', 'Sample option 8', 'Sample option 7', 'Sample option 8']
      }
    },
    {
      id: 'mod3-jp-playlist-p4',
      pageCode: 'P22-4',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: ['playlist/card-06.png'],
      mainQuestion: 'Sample main discussion question.',
      activity: null
    }
  ],

  'mod3-jp-summary': [
    {
      id: 'mod3-jp-summary-p1',
      pageCode: 'P23',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: [...JP_MOOD, ...JP_VEHICLE, ...PLAYLIST_JP],
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 22,
        type: 'three-box',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        boxes: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ]
      }
    }
  ],

  // 3.3
  'mod3-kr-mood': [
    {
      id: 'mod3-kr-mood-p1',
      pageCode: 'P24-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: KR_MOOD,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 23,
        type: 'text-list',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        fields: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        requireReason: false
      }
    },
    {
      id: 'mod3-kr-mood-p2',
      pageCode: 'P24-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: KR_MOOD,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.',
        'Sample follow-up question 3.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 24,
        type: 'three-box',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        boxes: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ],
        hasRating: true,
        ratingScale: 5,
        ratingLabel: 'Sample rating label',
        ratingLabels: ['Sample option 1', 'Sample option 2', 'Sample option 3']
      }
    }
  ],

  'mod3-kr-vehicles': [
    {
      id: 'mod3-kr-vehicles-p1',
      pageCode: 'P25',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: KR_VEHICLE,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.',
        'Sample follow-up question 3.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 25,
        type: 'complex-eval',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        parts: [
          { key: 'Sample text', label: 'Sample text', type: 'rating-1-5' },
          { key: 'Sample text', label: 'Sample text', type: 'rating-1-5' },
          { key: 'Sample text', label: 'Sample text', type: 'text-input', placeholder: 'Type here...' },
          { key: 'Sample text', label: 'Sample text', type: 'text-input', placeholder: 'Type here...' }
        ]
      }
    }
  ],

  'mod3-kr-playlist': [
    {
      id: 'mod3-kr-playlist-p1',
      pageCode: 'P26-1',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_KR,
      mainQuestion: 'Sample main discussion question.',
      activity: null
    },
    {
      id: 'mod3-kr-playlist-p2',
      pageCode: 'P26-2',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_KR,
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: ['Sample follow-up question 1.'],
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 26,
        type: 'text-input',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        placeholder: 'Type here...'
      }
    },
    {
      id: 'mod3-kr-playlist-p3',
      pageCode: 'P26-3',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: PLAYLIST_KR,
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 27,
        type: 'vote',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        options: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5', 'Sample option 8', 'Sample option 7', 'Sample option 8']
      }
    }
  ],

  'mod3-kr-summary': [
    {
      id: 'mod3-kr-summary-p1',
      pageCode: 'P27',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      imageUrls: [...KR_MOOD, ...KR_VEHICLE, ...PLAYLIST_KR],
      mainQuestion: 'Sample main discussion question.',
      followUpQuestions: [
        'Sample follow-up question 1.',
        'Sample follow-up question 2.'
      ],
      activityHint: 'Sample activity hint for the moderator.',
      sectionOrder: ['main', 'images', 'followUp', 'activityHint', 'activity'],
      activity: {
        id: 28,
        type: 'three-box',
        name: 'Sample Activity Name',
        instructions: 'Sample activity instructions.',
        boxes: [
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' },
          { key: 'Sample text', label: 'Sample text' }
        ]
      }
    }
  ],

  // 3.4
  'mod3-intention': [
    // P28
    {
      id: 'mod3-intention-p1',
      pageCode: 'P28',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 29,
        name: 'Sample Page Title',
        instructions: 'Sample activity instructions.',
        type: 'rating-1-5',
        ratingLabels: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5']
      }
    }
  ],

  'mod3-intention-nontcm': [
    // P29
    {
      id: 'mod3-intention-nontcm-p1',
      pageCode: 'P29',
      pageTitle: 'Sample Page Title',
      pageContent: '',
      displayItems: [],
      mainQuestion: 'Sample main discussion question.',
      activityHint: 'Sample activity hint for the moderator.',
      activity: {
        id: 30,
        name: 'Sample Page Title',
        instructions: 'Sample activity instructions.',
        type: 'rating-1-5',
        ratingLabels: ['Sample option 1', 'Sample option 2', 'Sample option 3', 'Sample option 4', 'Sample option 5']
      }
    }
  ],

  // ============================
  // Section
  // ============================
  closing: [
    {
      id: 'closing-p1',
      pageCode: 'P30',
      pageTitle: 'Sample Page Title',
      pageContent: 'Sample Page Title',
      displayItems: [],
      mainQuestion: '',
      activity: null
    }
  ]

};

module.exports = AGENDA_PAGES;
