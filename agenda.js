// ===== Sample agenda: topic list =====
//
// ===== Field reference =====
// id:              unique identifier
// title:           topic title (shown in the agenda index)
// module:          module name
// duration:        planned duration (minutes)
// group:           target group  'all' | 'tcm' | 'nontcm'
// objective:       research objective of the topic
// moderatorScript: moderator script (moderator view only)
// displayItems:    keywords shown on the audience / participant view
const AGENDA = [

  // ============================
  // Section
  // ============================
  {
    id: 'intro',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 8,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample Topic Title', 'Sample Topic Title']
  },

  // ============================
  // Section
  // ============================

  // 1.1
  {
    id: 'mod1-1',
    title: 'Sample Page Title',
    module: 'Module',
    duration: 15,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3']
  },

  // 1.2
  {
    id: 'mod1-2a',
    title: 'Sample Page Title',
    module: 'Module',
    duration: 8,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3']
  },

  {
    id: 'mod1-2b',
    title: 'Sample Page Title',
    module: 'Module',
    duration: 8,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3']
  },

  // 1.3
  {
    id: 'mod1-3a',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 8,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3']
  },

  {
    id: 'mod1-3b',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 3,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod1-3c',
    title: 'Sample Page Title',
    module: 'Module',
    duration: 5,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3']
  },

  {
    id: 'mod1-3d',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 3,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3']
  },

  {
    id: 'mod1-3e',
    title: 'Sample Page Title',
    module: 'Module',
    duration: 5,
    group: 'tcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1']
  },

  // 1.4
  {
    id: 'mod1-4',
    title: 'Sample Page Title',
    module: 'Module',
    duration: 5,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3']
  },

  // Section
  {
    id: 'break1',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 5,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: 'Sample moderator script text.',
    displayItems: []
  },

  // ============================
  // Section
  // ============================

  // Section
  {
    id: 'mod2a-1',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 10,
    group: 'nontcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod2a-2',
    title: 'Sample Activity Name',
    module: 'Module',
    duration: 5,
    group: 'nontcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod2a-3',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 5,
    group: 'nontcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: ['Sample option 1', 'Sample option 2', 'Sample option 3']
  },

  // Section
  {
    id: 'mod2b-1',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 5,
    group: 'tcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod2b-2',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 10,
    group: 'tcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod2b-3',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 10,
    group: 'tcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod2b-4',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 8,
    group: 'tcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod2b-5',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 8,
    group: 'tcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  // Section
  {
    id: 'break2',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 5,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: 'Sample moderator script text.',
    displayItems: []
  },

  // ============================
  // Section
  // ============================

  // 3.0
  {
    id: 'mod3-intro',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 3,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: 'Sample main discussion question.',
    displayItems: ['Sample option 1']
  },

  // 3.1
  {
    id: 'mod3-cn-mood',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 10,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-cn-vehicles',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 8,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-cn-playlist',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 12,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-cn-summary',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 5,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  // 3.2
  {
    id: 'mod3-jp-mood',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 10,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-jp-vehicles',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 8,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-jp-playlist',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 12,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-jp-summary',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 5,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  // 3.3
  {
    id: 'mod3-kr-mood',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 10,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-kr-vehicles',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 8,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-kr-playlist',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 12,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  {
    id: 'mod3-kr-summary',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 5,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  // 3.4
  {
    id: 'mod3-intention',
    title: 'Sample Page Title',
    module: 'Module',
    duration: 3,
    group: 'tcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },
  {
    id: 'mod3-intention-nontcm',
    title: 'Sample Page Title',
    module: 'Module',
    duration: 3,
    group: 'nontcm',
    objective: 'Sample research objective for this topic.',
    moderatorScript: '',
    displayItems: []
  },

  // ============================
  // Section
  // ============================
  {
    id: 'closing',
    title: 'Sample Topic Title',
    module: 'Module',
    duration: 2,
    group: 'all',
    objective: 'Sample research objective for this topic.',
    moderatorScript: 'Sample moderator script text.',
    displayItems: []
  }

];

module.exports = AGENDA;
