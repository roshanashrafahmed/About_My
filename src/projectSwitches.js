// Admin switches for the Projects section.
// Keys are used in Firestore (config/site, see firestore.rules) and in localStorage.

// Show or hide only the link on a project card.
export const PROJECT_LINK_SWITCHES = [
  { key: 'airlineLink', label: 'Airline Ticket Booking', hint: 'GitHub source code' },
  { key: 'ainextLink', label: 'AiNext', hint: 'Animation & gaming website' },
  { key: 'chatbotLink', label: 'Chatbot', hint: 'Chatbot demo' },
  { key: 'iwmsLink', label: 'IWMS', hint: 'Waste management web app' },
  { key: 'ascentLink', label: 'HRMS – Ascent', hint: 'Ascent HR portal' },
  { key: 'stylcoveLink', label: 'HRMS – Stylcove', hint: 'Stylcove HR portal' },
];

// Show or hide only the screenshots of a project.
export const PROJECT_IMAGE_SWITCHES = [
  { key: 'iwmsImages', label: 'IWMS', hint: 'Waste management web app' },
  { key: 'ascentImages', label: 'HRMS – Ascent', hint: 'Ascent HR portal' },
  { key: 'stylcoveImages', label: 'HRMS – Stylcove', hint: 'Stylcove HR portal' },
];
const KEYS = [...PROJECT_LINK_SWITCHES, ...PROJECT_IMAGE_SWITCHES].map((p) => p.key);

// Everything is visible unless it was explicitly switched off.
export function projectSettingsFrom(config) {
  return Object.fromEntries(KEYS.map((key) => [key, config[key] !== false]));
}

export function readLocalProjectSettings() {
  return Object.fromEntries(KEYS.map((key) => {
    try { return [key, localStorage.getItem(key) !== 'false']; } catch { return [key, true]; }
  }));
}
