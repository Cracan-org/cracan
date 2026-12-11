// Page content for cracan.org. Keep legal information general, sourced, and
// framed as "check with a lawyer" — CRACAN is not a law firm.

// Volunteer skill ids must stay in sync with SKILLS in firestore.rules.
export const skills = [
  ['organizing', 'Organizing', 'Bring people together, run meetups, build a local chapter.'],
  ['court-watch', 'Court watching', 'Show up to hearings so people aren’t alone in the courtroom.'],
  ['legal', 'Legal background', 'Attorneys, paralegals and law students who can review guides.'],
  ['records', 'Public records', 'File and track records requests for footage, reports and policies.'],
  ['translation', 'Translation', 'Help us reach people in Spanish and other languages.'],
  ['support', 'Peer support', 'Listen to and encourage people going through it.'],
  ['outreach', 'Outreach', 'Spread the word online, in your neighborhood, at events.'],
  ['research', 'Research', 'Find resources, deadlines and organizations for new places.'],
  ['writing', 'Writing', 'Turn complicated processes into plain-language guides.'],
  ['tech', 'Web & tech', 'Help build and run the site and community tools.'],
  ['design', 'Design & media', 'Graphics, video and photography.'],
  ['food-handout', 'Food handouts', 'Help prepare or distribute food to neighbors.'],
  ['cleanups', 'Neighborhood cleanups', 'Help clean shared spaces in your neighborhood.'],
  ['fundraising', 'Fundraising', 'Grants, donors and partnerships that keep this going.'],
];

// Kinds of events CRACAN plans to run. No dates or places here: only list a
// real, scheduled event once organizers have confirmed it.
export const eventTypes = [
  ['Mutual aid', 'Food & supply handouts', 'Meals, groceries, hygiene kits and warm clothing for neighbors who need them.'],
  ['Community care', 'Neighborhood cleanups', 'Trash pick-up, sidewalk clearing and park care, with gear provided.'],
  ['Civil rights', 'Court watching', 'Sitting in on hearings so neighbors don’t face court alone.'],
  ['Civic action', 'Police commission & council watch', 'Following oversight and city council meetings and speaking during public comment.'],
  ['Education', 'Know-your-rights workshops', 'Your rights in police encounters, saving evidence, and filing public records requests.'],
];

export const availability = [
  ['events', 'For specific events or actions'],
  ['monthly', 'A few hours a month'],
  ['weekly', 'A few hours a week'],
];

export const firstSteps = [
  'Get safe and get medical care if you were hurt. Keep every medical record and bill.',
  'Write down what happened as soon as you can: date, time, place, and the order of events.',
  'Note names, badge numbers, patrol car or unit numbers, and agency names.',
  'Write down witnesses and how to reach them.',
  'Save photos, videos, texts, voicemails and receipts. Back them up somewhere besides your phone.',
  'Request records quickly: incident reports, body-camera and dash-camera video, dispatch audio. Some agencies only keep footage for a limited time.',
  'Keep copies of everything you file and everything you receive, with the date you sent or got it.',
  'Talk to a lawyer before posting details online or talking to the other side about your case.',
];

// [what, deadline, detail, source label, source url]
export const deadlines = [
  ['Claim against a California city, county or state agency (for money damages)', 'Usually 6 months',
    'Under the California Government Claims Act you generally must file a written claim with the agency within six months of the incident before you can sue it in state court.',
    'California DGS: Government Claims', 'https://www.dgs.ca.gov/ORIM/Services/Page-Content/Office-of-Risk-and-Insurance-Management-Services-List-Folder/Government-Claims'],
  ['Federal civil rights lawsuit (42 U.S.C. § 1983) in California', 'Usually 2 years',
    'Federal civil rights claims borrow the state’s personal-injury time limit, which in California is generally two years from the violation.',
    'N.D. Cal. help for people without a lawyer', 'https://cand.uscourts.gov/pro-se-litigants/'],
  ['Discrimination complaint with the California Civil Rights Department', '3 years (job) · 1 year (most others)',
    'Employment complaints generally must reach CRD within three years of the last harm; most other kinds, such as housing, within one year.',
    'CRD complaint process', 'https://calcivilrights.ca.gov/complaintprocess/'],
  ['Federal job discrimination charge with the EEOC', '180 or 300 days',
    'Usually 180 days, extended to 300 days where a state agency also enforces the law (as in California).',
    'EEOC: filing a charge', 'https://www.eeoc.gov/filing-charge-discrimination'],
];

// [where, what for, url]
export const reportTo = [
  ['U.S. Department of Justice, Civil Rights Division', 'Report a civil rights violation by police, government, employers, housing, schools and more.', 'https://civilrights.justice.gov'],
  ['FBI tip line', 'Report abuse of power by an official acting under “color of law,” such as excessive force.', 'https://tips.fbi.gov'],
  ['California Civil Rights Department', 'Discrimination in work, housing, businesses and state programs in California.', 'https://calcivilrights.ca.gov/complaintprocess/'],
  ['California Attorney General', 'Statewide consumer, civil rights and public-agency concerns.', 'https://oag.ca.gov'],
  ['Oakland Community Police Review Agency', 'Complaints about Oakland Police Department officers.', 'https://www.oaklandca.gov/Government/Departments/Community-Police-Review-Agency'],
  ['HUD fair housing', 'Housing discrimination anywhere in the U.S.', 'https://www.hud.gov/fairhousing'],
];

export const legalHelp = [
  ['ACLU of Northern California', 'Civil rights information and requests for legal assistance.', 'https://www.aclunc.org'],
  ['National Lawyers Guild, SF Bay Area', 'Movement lawyers, legal observers and referrals.', 'https://www.nlgsf.org'],
  ['LawHelpCA', 'Find free and low-cost legal aid anywhere in California.', 'https://www.lawhelpca.org'],
  ['Bay Area Legal Aid', 'Free civil legal help for low-income Bay Area residents.', 'https://baylegal.org'],
  ['Federal court help for people without a lawyer (N.D. Cal.)', 'Free Legal Help Center and guides for representing yourself.', 'https://cand.uscourts.gov/pro-se-litigants/'],
  ['California Courts Self-Help', 'Official guides and forms for California state court.', 'https://selfhelp.courts.ca.gov'],
];

export const worldwide = [
  ['National human rights institutions (GANHRI)', 'Most countries have an official human rights body that takes complaints. Find yours here.', 'https://ganhri.org'],
  ['Front Line Defenders', 'Emergency support for human rights defenders at risk.', 'https://www.frontlinedefenders.org'],
];

export const guidelines = [
  ['Protect people', 'Never post someone’s home address, phone number, or other private details. No threats, harassment, or hate.'],
  ['Protect your case', 'Don’t share details of an open case, evidence, or documents in public spaces. What you post can be used against you.'],
  ['Share experience, not legal advice', 'Say what worked for you, but point people to a lawyer for decisions about their own case.'],
  ['Disagree with respect', 'We come from many places and views. Challenge ideas, not people.'],
  ['Keep it lawful and peaceful', 'We organize for change through lawful, nonviolent action.'],
  ['Speak up', 'If something feels wrong or unsafe, tell a moderator or email us. Moderators can remove posts and members who break these guidelines.'],
];

// English strings for the Get Help guide; content.es.js mirrors this shape.
export const helpEn = {
  lang: 'en',
  path: '/help',
  otherPath: '/es/ayuda',
  otherLabel: 'Leer en español',
  eyebrow: 'Get help',
  title: 'Your rights were violated. Here’s what to do next.',
  lead: 'General information to help you act quickly and find the right people. It isn’t legal advice, and every situation is different, so talk to a lawyer about your own case.',
  emergency: ['In danger right now?', 'Call 911 in the U.S., or your local emergency number. CRACAN is not an emergency service.'],
  toc: ['1. First steps', '2. Deadlines', '3. Where to report', '4. Find legal help', '5. Outside the U.S.'],
  tocLabel: 'On this page',
  firstTitle: 'First steps: write it down and save everything',
  firstIntro: 'Memories fade and records disappear. Do these as soon as you can. Keep your notes and files on your own device; don’t send them to CRACAN.',
  print: 'Print this checklist',
  firstSteps,
  deadlinesTitle: 'Deadlines you can’t afford to miss',
  deadlinesIntro: 'Many people lose strong cases only because they filed too late. These are common time limits in California and under federal law. There are exceptions, and some can be shorter, so confirm yours with a lawyer right away.',
  deadlines,
  reportTitle: 'Where to report it',
  reportIntro: 'Reporting creates an official record and can lead to investigations or policy changes. It usually does not stop the clock on lawsuit deadlines.',
  reportLabel: 'Where to report',
  reportTo,
  lawyerTitle: 'Find legal help',
  lawyerIntro: 'Many civil rights lawyers offer a free first consultation, and some take cases with no upfront fee. If you’re representing yourself, the court help centers below are free.',
  lawyerLabel: 'Legal help',
  legalHelp,
  worldTitle: 'Outside the United States',
  worldIntro: ['We’re building guides country by country. Until yours is ready, start here. If you know the system where you live, ', 'volunteer as a researcher', ' and help us write it.'],
  worldLabel: 'International resources',
  worldwide,
  joinEyebrow: 'You don’t have to do this alone',
  joinTitle: 'Connect with people who’ve been there.',
  joinText: 'Join the CRACAN community to share experiences, find support, and take action together.',
  joinButton: 'See the community',
  notice: null,
};

// What a CRACAN chapter typically does (shown on /chapters).
export const chapterRoles = [
  ['Support neighbors', 'Help people after a rights violation find the guide, the deadlines and a lawyer, and make sure no one goes through it alone.'],
  ['Show up together', 'Court watching, city council and police commission meetings, and public comment.'],
  ['Mutual aid', 'Food and supply handouts, cleanups and other ways neighbors take care of each other.'],
  ['Teach and share', 'Know-your-rights workshops and local guides to agencies, deadlines and legal help.'],
];
