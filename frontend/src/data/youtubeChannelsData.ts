export interface YouTubeStudyChannel {
  id: string;
  nameEn: string;
  nameTa: string;
  handle: string;
  channelUrl: string;
  playlistsUrl: string;
  educatorEn: string;
  educatorTa: string;
  targetExams: string[];
  languageMediumEn: string;
  languageMediumTa: string;
  descriptionEn: string;
  descriptionTa: string;
  keyPlaylistsEn: string[];
  keyPlaylistsTa: string[];
  accentBarCls: string;
  badgeCls: string;
}

export const YOUTUBE_STUDY_CHANNELS: YouTubeStudyChannel[] = [
  {
    id: 'yt-online-tnpsc-coaching',
    nameEn: 'Online TNPSC Coaching',
    nameTa: 'ஆன்லைன் டிஎன்பிஎஸ்சி கோச்சிங் (Online TNPSC Coaching)',
    handle: '@onlinetnpsccoaching',
    channelUrl: 'https://www.youtube.com/@onlinetnpsccoaching',
    playlistsUrl: 'https://www.youtube.com/@onlinetnpsccoaching/playlists',
    educatorEn: 'Samacheer Kalvi Structured Playlist Series',
    educatorTa: 'சமச்சீர் கல்வி பாடத்திட்ட வரிசை',
    targetExams: ['Group 1', 'Group 2 & 2A', 'Group 4 & VAO'],
    languageMediumEn: 'Tamil & English (Bilingual)',
    languageMediumTa: 'தமிழ் & ஆங்கிலம்',
    descriptionEn:
      'Structured chapter-by-chapter playlists covering 6th to 12th Standard Samacheer Kalvi school textbooks, Unit 8 & Unit 9 heritage modules, General English, and 100-day TNPSC study plans.',
    descriptionTa:
      '6 முதல் 12-ஆம் வகுப்பு வரையிலான சமச்சீர் கல்விப் பாடப்புத்தகங்கள், யூனிட் 8 & 9, பொது ஆங்கிலம் மற்றும் தேர்வுத் திட்டமிடல் குறித்த வரிசைப்படுத்தப்பட்ட வீடியோ பாடத்தொகுப்புகள்.',
    keyPlaylistsEn: [
      '6th–12th Samacheer Polity, Economy & Geography',
      'Unit 8 & Unit 9 (TN History, Heritage & Administration)',
      'Indian National Movement (INM) & Static GK',
      'Group 4, Group 2/2A & General English Study Plans',
    ],
    keyPlaylistsTa: [
      '6–12 சமச்சீர் அரசியலமைப்பு, பொருளாதாரம் & புவியியல்',
      'யூனிட் 8 & யூனிட் 9 (தமிழக வரலாறு & வளர்ச்சி நிர்வாகம்)',
      'இந்திய தேசிய இயக்கம் (INM) & பொது அறிவு',
      'குரூப் 4, குரூப் 2/2A & பொது ஆங்கிலம் வழிகாட்டி',
    ],
    accentBarCls: 'from-rose-500 via-red-500 to-orange-500',
    badgeCls: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  {
    id: 'yt-gk-shankar-sir',
    nameEn: 'GK SHANKAR Sir',
    nameTa: 'ஜி.கே. சங்கர் சார் (GK SHANKAR Sir)',
    handle: '@GKSHANKARSIR',
    channelUrl: 'https://www.youtube.com/@GKSHANKARSIR',
    playlistsUrl: 'https://www.youtube.com/@GKSHANKARSIR/playlists',
    educatorEn: 'One-Shot Revisions, Live Marathons & PYQ Analysis',
    educatorTa: 'ஒரே வீடியோ முழுத் திருப்புதல் & முந்தைய வினாத்தாள் ஆய்வு',
    targetExams: ['Group 1', 'Group 2 & 2A', 'Group 4 & VAO'],
    languageMediumEn: 'Tamil & Bilingual GS',
    languageMediumTa: 'தமிழ் & இருமொழி பொது அறிவு',
    descriptionEn:
      'Comprehensive 6th–12th Samacheer One-Shot revision classes, 50-hour live marathons, Group 4 & Group 1/2 PYQ discussions, General Tamil, General English, and Aptitude shortcut playlists.',
    descriptionTa:
      '6–12 சமச்சீர் பாடங்களின் முழுமையான One-Shot திருப்புதல் வகுப்புகள், நேரலை மாரத்தான் வகுப்புகள், முந்தைய ஆண்டு வினாத்தாள் (PYQ) விவாதம், பொதுத்தமிழ் மற்றும் கணிதக் குறுக்குவழிகள்.',
    keyPlaylistsEn: [
      '6th–12th Polity & Economics One-Shot Revision',
      'Group 4 & Group 1/2 Official PYQ Discussions',
      '50-Hour Live Marathon & Last-Minute Revision',
      'General Tamil, General English & Maths Shortcuts',
    ],
    keyPlaylistsTa: [
      '6–12 அரசியலமைப்பு & பொருளாதாரம் One-Shot திருப்புதல்',
      'குரூப் 4 & குரூப் 1/2 முந்தைய வினாத்தாள் (PYQ) விளக்கம்',
      '50 மணி நேர நேரலை மாரத்தான் திருப்புதல்',
      'பொதுத்தமிழ், பொது ஆங்கிலம் & கணிதக் குறுக்குவழிகள்',
    ],
    accentBarCls: 'from-indigo-500 via-violet-500 to-purple-600',
    badgeCls: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    id: 'yt-gurunath-ias-academy',
    nameEn: 'Gurunath IAS Academy',
    nameTa: 'குருநாத் ஐஏஎஸ் அகாடமி (Gurunath IAS Academy)',
    handle: '@gurunathiasacademy6153',
    channelUrl: 'https://www.youtube.com/@gurunathiasacademy6153',
    playlistsUrl: 'https://www.youtube.com/@gurunathiasacademy6153/playlists',
    educatorEn: 'Sathish Gurunath & Faculty • Full-Subject Marathons',
    educatorTa: 'சதீஷ் குருநாத் • முழுப் பாட மாரத்தான் வகுப்புகள்',
    targetExams: ['Group 1', 'Group 2 & 2A', 'Group 4 & VAO'],
    languageMediumEn: 'Tamil & Bilingual GS',
    languageMediumTa: 'தமிழ் & பொது அறிவு',
    descriptionEn:
      'High-yield single-video marathon classes, Samacheer 6th–12th subject revisions (INM, Polity, Geography, Economy, General Tamil), and exam-focused Aptitude shortcut sessions.',
    descriptionTa:
      'இந்திய தேசிய இயக்கம், அரசியலமைப்பு, புவியியல், பொருளாதாரம், பொதுத்தமிழ் மற்றும் கணிதம் ஆகிய பாடங்களுக்கான முழுமையான மாரத்தான் திருப்புதல் வகுப்புகள்.',
    keyPlaylistsEn: [
      'Full-Subject Marathon Classes (INM, Polity, Geography)',
      'General Tamil Grammar & Literature Complete Revision',
      'Aptitude & Mental Ability Exam Shortcut Tricks',
      '6th–12th School Book High-Yield Exam Strategy',
    ],
    keyPlaylistsTa: [
      'முழுப் பாட மாரத்தான் வகுப்புகள் (INM, அரசியல், புவியியல்)',
      'பொதுத்தமிழ் இலக்கணம் & இலக்கியம் முழுத் திருப்புதல்',
      'கணிதம் & திறனறிவு எளிய குறுக்குவழிகள்',
      '6–12 பள்ளிப் பாடப்புத்தக முக்கிய வினாக்கள் திருப்புதல்',
    ],
    accentBarCls: 'from-emerald-500 via-teal-500 to-cyan-600',
    badgeCls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
];
