/*
 * MATHRIX (The Mathrix Club): everything you are likely to edit lives in this file.
 * Values marked REPLACE are placeholders. The site works with them,
 * but links and numbers will not reach a real person or folder until you swap them.
 */
/*
 * Brand. Change these two lines to rename the site everywhere: header, hero, badges,
 * footer, status bar, page titles and the messages the site writes for WhatsApp.
 * In the tagline, *word* sets that word in the italic serif.
 */
var SITE_BRAND_NAME = 'MATHRIX';
var SITE_TAGLINE = 'Pro *Learning* Experience';

window.MATHRIX_CONFIG = {
  club: {
    name: SITE_BRAND_NAME,
    email: 'mathrix.club@example.com' // REPLACE: public club inbox (only used if form.method is 'email')
  },

  /*
   * "Write to the club" form delivery. Pick one with `method`:
   *  - 'whatsapp' (default): opens WhatsApp with the message written out, addressed to `whatsappTo`.
   *    The visitor presses send. Digits only, with country code and no "+".
   *  - 'email': opens the visitor's email app addressed to `recipient`.
   *  - If `endpoint` is set (for example 'https://formspree.io/f/xxxxxxx') the form posts JSON there instead
   *    and neither of the above is used.
   */
  form: {
    method: 'whatsapp',
    whatsappTo: '201515137637', // Mohamed Adham, Head President. Change to whoever should receive messages.
    endpoint: '',
    recipient: 'mathrix.club@example.com' // REPLACE if you switch method to 'email'
  },

  /* "Join the club" application form (Google Forms). Every Join button opens it. */
  joinUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfGk-kp5m56VD3BRX3lu_V45_3PZ622IF4Fu-AncMoL8FH44g/viewform',

  /* Official club Google Drive folder ("Resources: Presentations & Materials"). Opens from the Study Hub banner and every workbench link without its own `drive` link. */
  driveRoot: 'https://drive.google.com/drive/u/0/mobile/folders/186KTTxTpmV7JM3TuDDq7GVU6Qvn-Vciq',

  /*
   * YouTube playlists shown in the Study Hub (strip and mind map), per grade and subject.
   * Add `lo: 'LO1'` (or 'LO2', ...) to any entry to show its Learning Outcome as a badge before the title.
   * To add a playlist, copy a line and paste its link from YouTube.
   */
  playlistsUrl: 'https://www.youtube.com/@themathrix/playlists',
  playlists: [
    { grade: '10', subject: 'math', title: 'Math G10 S1', url: 'https://www.youtube.com/playlist?list=PLbqO2Py1BqB8' },
    { grade: '10', subject: 'mechanics', title: 'Mechanics G10 S1', url: 'https://www.youtube.com/playlist?list=PLa5SDAS5FSNg' },
    { grade: '11', subject: 'math', title: 'Math G11 S1', url: 'https://www.youtube.com/playlist?list=PLenm7VhOODfo' },
    { grade: '11', subject: 'mechanics', title: 'Mechanics G11 S1', url: 'https://www.youtube.com/playlist?list=PLbgcBms6Ua6c' }
  ],

  /*
   * YouTube channel stats.
   * The page reads data/youtube-stats.json, which the "Refresh YouTube stats" GitHub Action rewrites
   * every 6 hours using the repository secret YT_API_KEY. There is no API key in this file on purpose:
   * anything here is public. If that file cannot be read, the `snapshot` below is shown with its date.
   */
  youtube: {
    subscribeUrl: 'https://youtube.com/@themathrix',
    channelId: 'UCRvzYUcd-Fm7SScCaC7UHNg',
    snapshot: { subscribers: 319, views: 17228, asOf: '2026-12-15' }
  },

  socials: [
    {
      id: 'youtube',
      label: 'YouTube',
      handle: '@themathrix',
      blurb: 'Worked examples and short concept videos.',
      cta: 'Watch on YouTube',
      url: 'https://youtube.com/@themathrix'
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'The Mathrix Club NCSS',
      blurb: 'Club news and updates from the team.',
      cta: 'Connect on LinkedIn',
      url: 'https://www.linkedin.com/in/the-mathrix-club-ncss-4877b7426/'
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@themathrixclub',
      blurb: 'Problem of the week, events and behind the scenes.',
      cta: 'Follow on Instagram',
      url: 'https://www.instagram.com/themathrixclub'
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      handle: 'Community group',
      blurb: 'Announcements and quick questions with other members.',
      cta: 'Join the group',
      url: 'https://chat.whatsapp.com/J8ZzUVp8UQrC1eQ2vUs3Za?s=cl&p=a&ilr=1'
    }
  ],

  /* People students should message. `whatsapp` is digits only, with country code and no "+". */
  contacts: [
    {
      name: 'Mohamed Adham',
      role: 'Head President',
      phone: '+20 15 15137637',
      whatsapp: '201515137637',
      message: 'Hi Mohamed, I found you on the MATHRIX website and would like to join the club.'
    },
    {
      name: 'Mohamed Anwar',
      role: 'Vice Head President',
      phone: '+20 10 94164045',
      whatsapp: '201094164045',
      message: 'Hi Mohamed, I found you on the MATHRIX website and have a question.'
    }
  ],

  /*
   * Clubs. MATHRIX is the only club today, and the site shows only what is listed here.
   * To add a club later (for example Physics or Chemistry): copy the block below, give it
   * its own id, name and subjects, add its topics to study-data.js with `subject` set to one
   * of those subject ids, and add a matching subject button in index.html (data-subject).
   */
  clubs: [
    { id: 'mathrix', name: SITE_BRAND_NAME, subjects: [{ id: 'math', label: 'Math' }, { id: 'mechanics', label: 'Mechanics' }] }
  ],

  /* Leadership. `group` controls the section; `tone` is the avatar colour (cyan, mint or both). */
  /* `bio` and `email` are optional: leave them out and the card simply omits them. */
  team: [
    {
      group: 'Founders',
      role: 'Founder',
      name: 'El-Sayed Waleed',
      phone: '+20 12 25357312',
      whatsapp: '201225357312',
      tone: 'both'
    },
    {
      group: 'Founders',
      role: 'Co-Founder',
      name: 'Siraj Eldeen',
      phone: '+20 10 00448421',
      whatsapp: '201000448421',
      tone: 'both'
    },
    {
      group: 'Presidents',
      role: 'Head President',
      name: 'Mohamed Adham',
      phone: '+20 15 15137637',
      whatsapp: '201515137637',
      tone: 'cyan'
    },
    {
      group: 'Presidents',
      role: 'Vice Head President',
      name: 'Mohamed Anwar',
      phone: '+20 10 94164045',
      whatsapp: '201094164045',
      tone: 'mint'
    }
  ]
};
