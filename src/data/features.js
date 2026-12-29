import { artwork } from '../assets/images.js'
import {
  PRESETS_URL,
  MOBILE_URL,
  TEMPLATEBUILD_URL,
  WALLPAPERS_URL,
  CAPLAYGROUND_URL,
} from './site.js'

export const tweakCategories = [
  {
    name: 'Liquid Glass',
    count: 120,
    text: 'iOS 26 and iOS 27 glass effects: outlines, reflections, blur, dock and widget shine, Mac-style glass and older glass drawing methods.',
    items: [
      'Remove Dock Glass',
      'Clearer Glass',
      'Remove Glass Highlights',
      'Stop Glass Reflections Moving',
      'Mac-Style Glass',
      'Use Flat App Icons',
      'Hide Glass Icon Outlines',
      'Reduce Bright Highlights',
      'Glass in Older Apps',
      'Glass Background Filter',
    ],
  },
  {
    name: 'SpringBoard',
    count: 178,
    text: 'Lock screen, Home Screen, StandBy, animations, Dynamic Island, camera controls and many smaller system behaviours.',
    items: [
      'Show Dynamic Island in Screenshots',
      'Hide Low Battery Alerts',
      'Keep AirDrop Open to Everyone',
      'Stay Unlocked After Interface Restart',
      'Keep Screen Awake While Charging',
      'Stage Manager over AirPlay',
      'Lock Screen Auto-Lock Time',
      'Hide Home Screen Search Button',
      'Use Fixed iPad Tab Bar',
      'Stop Icons Moving with Tilt',
    ],
  },
  {
    name: 'Internal Options',
    count: 53,
    text: 'Apple diagnostic and internal switches: build info in the status bar, hidden Home Screen icons, debug gestures and test settings.',
    items: [
      'Show System Build in Status Bar',
      'Show Hidden Home Screen Icons',
      'Show Touch Points',
      'Enable App Store Test Gesture',
      'Show Notes Test Settings',
      'Play a Paste Sound',
      'Show Button Hints in Screenshots',
      'Hide Clock Icon Second Hand',
      'Limit Frame Rate to 60 FPS',
      'Disable Collection View Prefetching',
    ],
  },
]

export const statusBarGroups = [
  {
    title: 'Primary SIM',
    items: [
      'Change Carrier Text',
      'Change Service Badge Text',
      'Change Signal Strength',
      'Change Data Network Type',
    ],
  },
  {
    title: 'Secondary SIM',
    items: [
      'Secondary Carrier Name',
      'Secondary Service Badge',
      'Secondary Cellular Signal Bars',
      'Secondary Data Network Type',
    ],
  },
  {
    title: 'Text Overrides',
    items: [
      'Change Status Bar Time Text',
      'Change Status Bar Date Text',
      'Change Breadcrumb Text',
      'Change Battery Detail Text',
    ],
  },
  {
    title: 'Signal & Battery',
    items: [
      'Change Wi-Fi Signal Strength',
      'Change Battery Icon Capacity',
      'Show Numeric Cellular Strength',
      'Show Numeric Wi-Fi Strength',
    ],
  },
  {
    title: 'Icon Visibility',
    items: [
      'Hide Focus Mode icon',
      'Hide Airplane Mode icon',
      'Hide Cellular Service icon',
      'Hide Wi-Fi icon',
      'Hide Battery icon',
      'Hide Bluetooth icon',
      'Hide Alarm icon',
      'Hide Location icon',
      'Hide Rotation Lock icon',
      'Hide AirPlay icon',
      'Hide CarPlay icon',
      'Hide VPN icon',
      'Hide Voice Control icon',
      'Hide Liquid Detection Warning icon',
      'Hide Silent Bell icon (iOS 27+)',
    ],
  },
  {
    title: 'Additional Options',
    items: ['Silly Mode'],
  },
]

export const statusBarNote =
  'iOS 27 supports carrier names, service badges, cellular bars, fixed network labels, clock text, battery percentage, Wi-Fi bars, breadcrumb text, and hiding the Bluetooth, Alarm, Location, Rotation Lock, Focus, VPN and Silent Bell icons. Leave a carrier name blank to hide the label. These are visual overrides, not connection changes.'

const d = (key, title, desc, category, note) => ({ key, title, desc, category, note })

export const daemonGroups = [
  {
    title: 'Apps & Media',
    items: [
      d('gamecenter', 'Game Center', 'Stops Game Center sign-in, achievements and online game features.', 'Apps & Media'),
      d('tips', 'Tips', "Stops the Tips app's background suggestions updating.", 'Apps & Media'),
      d('news', 'Apple News', 'Stops Apple News content updating in the background.', 'Apps & Media'),
      d('passbook', 'Wallet (PassBook)', 'Stops Wallet passes loading or updating.', 'Apps & Media'),
      d('videosubscriptions', 'TV Provider Sign-In', 'Stops apps signing in to a TV provider or checking access.', 'Apps & Media'),
      d('shazam', 'Shazam', 'Stops the device identifying songs with Music Recognition.', 'Apps & Media'),
      d('gamekit', 'GameKit Service', 'Interrupts game features that depend on this helper.', 'Apps & Media'),
      d('reminders', 'Reminders', 'Stops reminders syncing or alerts arriving.', 'Apps & Media'),
    ],
  },
  {
    title: 'Connections & Devices',
    items: [
      d('vpn', 'VPN', 'Stops IPsec VPNs connecting.', 'Connections & Devices'),
      d('chineselan', 'Chinese WLAN (WAPI)', 'Stops connections to Wi-Fi networks using WAPI security.', 'Connections & Devices'),
      d('airprint', 'AirPrint', 'Stops printing from this device with AirPrint.', 'Connections & Devices'),
      d('tethering', 'Personal Hotspot', 'Stops this device sharing its internet connection with other devices.', 'Connections & Devices'),
      d('airplay', 'AirPlay', 'Stops AirPlay streaming and connections.', 'Connections & Devices'),
      d('sidecar', 'Sidecar', 'Interrupts companion-display features.', 'Connections & Devices'),
    ],
  },
  {
    title: 'Siri & Intelligence',
    items: [
      d('voicecontrol', 'Voice Control & Siri', 'Stops Siri requests and related voice features.', 'Siri & Intelligence'),
      d('speech', 'Speech Recognition', 'Stops features that turn spoken words into text.', 'Siri & Intelligence'),
      d('safari-suggestions', 'Safari Suggestions', 'Stops online suggestions used by Safari and other system search features.', 'Siri & Intelligence'),
      d('mock-location', 'Mock Location', "Stops development tools simulating the device's location.", 'Siri & Intelligence'),
      d('coreduet', 'CoreDuet Suggestions', 'Stops suggestions based on app use and other activity updating.', 'Siri & Intelligence'),
      d('duet-heuristic', 'Background Task Scheduling', 'Interrupts when background work runs.', 'Siri & Intelligence'),
      d('duet-expert', 'Activity Suggestions', 'Interrupts activity-based suggestions and background task scheduling.', 'Siri & Intelligence'),
    ],
  },
  {
    title: 'Accounts & Cloud',
    items: [
      d('icloud', 'iCloud Media Tasks', 'Stops cloud music and media tasks handled by this service.', 'Accounts & Cloud'),
      d('family', 'Family Sharing', 'Stops family information syncing and Family Sharing notifications arriving.', 'Accounts & Cloud'),
      d('webbookmarks', 'Safari Bookmarks', 'Stops Safari bookmarks updating or syncing.', 'Accounts & Cloud'),
      d('followup', 'Follow-Up Reminders', 'Stops system reminders to finish account setup or resolve account issues.', 'Accounts & Cloud'),
    ],
  },
  {
    title: 'Accessibility & Controls',
    items: [
      d('assistivetouch', 'AssistiveTouch', "Stops AssistiveTouch's on-screen controls.", 'Accessibility & Controls'),
    ],
  },
  {
    title: 'Reports & Diagnostics',
    items: [
      d('diagnostics', 'Diagnostics', 'Stops system troubleshooting tools and reports.', 'Reports & Diagnostics'),
      d('crashreports', 'Crash Reports & Logs', 'Stops many crash-report and system-log services.', 'Reports & Diagnostics'),
      d('wifilogging', 'Wi-Fi Logging', 'Stops Wi-Fi troubleshooting logs.', 'Reports & Diagnostics'),
      d('symptomsd', 'Network Health Reporting', 'Stops network and app health troubleshooting information being collected.', 'Reports & Diagnostics'),
      d('usagetracking', 'Usage Tracking Agent', 'Stops app-usage reports; existing Screen Time restrictions can remain.', 'Reports & Diagnostics'),
      d('appleads', 'Apple Ads', 'Stops several Apple ad and ad-privacy helpers.', 'Reports & Diagnostics'),
      d('feedback', 'Feedback Assistant', 'Stops Feedback Assistant completing background work.', 'Reports & Diagnostics'),
      d('settingsstats', 'Settings Stats', 'Stops collecting reports about how Settings is used.', 'Reports & Diagnostics'),
      d('wifianalytics', 'Wi-Fi Analytics', 'Stops collecting Wi-Fi usage and connection reports.', 'Reports & Diagnostics'),
      d('analyticshelper', 'Analytics Helper', 'Stops the listed system usage-report services.', 'Reports & Diagnostics'),
      d('audioanalytics', 'Audio Analytics', 'Stops collecting audio troubleshooting reports.', 'Reports & Diagnostics'),
      d('ecosystemanalytics', 'Ecosystem Analytics', 'Stops collecting reports about activity across Apple devices.', 'Reports & Diagnostics'),
      d('callanalytics', 'Call Analytics', 'Stops call-quality troubleshooting reports.', 'Reports & Diagnostics'),
      d('insight', 'Insight', 'The effect of stopping this service is unknown.', 'Reports & Diagnostics'),
      d('metrics', 'Metrics', 'Stops collecting system measurements used for troubleshooting.', 'Reports & Diagnostics'),
      d('statistical', 'Statistical Diagnostics', 'Stops collecting system measurements used to investigate problems.', 'Reports & Diagnostics'),
      d('wirelessdiag', 'Wireless Diagnostics', 'Stops wireless troubleshooting tools and reports.', 'Reports & Diagnostics'),
      d('sociald', 'Social Accounts', 'Interrupts social-account features.', 'Reports & Diagnostics'),
    ],
  },
  {
    title: 'System Services',
    items: [
      d('healthkit', 'HealthKit', 'Stops apps reading or updating Health data.', 'System Services'),
      d('triald', 'Feature Trials (Triald)', "Stops Apple's feature trials and related background downloads.", 'System Services'),
      d('liveactivitiesd', 'Live Activity Updates', 'Stops Live Activities updating on the Lock Screen and Dynamic Island.', 'System Services'),
      d('chronod', 'Widget Refreshing', 'Stops widgets refreshing in the background.', 'System Services'),
      d('stickersd', 'Sticker Service', 'Interrupts sticker creation or makes stickers unavailable in apps.', 'System Services'),
      d('contactsd', 'Contacts Service', 'Stops contacts being read, edited or synced.', 'System Services'),
    ],
  },
  {
    title: 'Risky tweaks',
    items: [
      d('ota', 'OTA Updates', 'Requests disabling the listed software-update services. Does not modify MobileAsset preferences or guarantee that every update mechanism is blocked.', 'Risky tweaks', 'Risky: blocks iOS updates, including security fixes.'),
      d('mediaexperience', 'Now Playing & Remote Controls', 'Interrupts Now Playing information and remote playback controls.', 'Risky tweaks', 'Listed under Risky tweaks in the app.'),
      d('location', 'Location Services', 'Stops apps getting your location, including Maps and location sharing.', 'Risky tweaks', 'Risky: turns off location services, including Find My and emergency location.'),
      d('maps', 'Maps', 'Stops place searches or map information loading.', 'Risky tweaks', 'Listed under Risky tweaks in the app.'),
      d('spotlight', 'Spotlight', 'Stops search results and suggestions updating or appearing.', 'Risky tweaks', 'Listed under Risky tweaks in the app.'),
      d('atwakeup', 'ATWAKEUP', 'Reported to cause repeated interface restarts with AirPods when disabled.', 'Risky tweaks', 'Risky: can restart the interface with AirPods connected.'),
      d('thermal', 'Thermal Monitor (thermalmonitord)', 'May cause instability or interfere with temperature-related system behavior.', 'Risky tweaks', 'Risky: may cause instability.'),
    ],
  },
]

export const extrasCards = [
  {
    title: 'PosterBoard',
    image: artwork.posterboard,
    text: 'Animated wallpapers and descriptors. Import .tendies files, browse wallpapers from Cowabunga and CaPlayground, install device-specific wallpapers in MercuryPoster and customize community wallpapers with .batter files.',
    bullets: [
      'Download wallpapers from Cowabunga and CaPlayground',
      'Import wallpaper loops from .tendies files',
      'Check packages, templates tab and video preview',
    ],
    links: [
      { label: 'Wallpapers site', href: WALLPAPERS_URL },
      { label: 'CaPlayground', href: CAPLAYGROUND_URL },
    ],
  },
  {
    title: 'Templates',
    icon: 'file',
    text: 'Custom operations and file editing. Build your own .batter templates in TemplateBuild, a visual editor with switches, sliders, text boxes and choice lists. It checks the template with GoldenNugget rules, previews it on a virtual iPhone and submits it to the community catalog.',
    links: [{ label: 'Open TemplateBuild', href: TEMPLATEBUILD_URL }],
  },
  {
    title: 'Icon Themes',
    image: artwork.iconThemes,
    text: 'Theme a Home Screen icon with a custom image and label without jailbreaking. Tapping the icon still opens the real app. WebClips launch "Add to Home Screen" shortcuts, so existing icon shortcuts stay untouched. Download icon packs or pick apps from your iPhone.',
    bullets: ['Add Icon', 'Download Icon Packs', 'Apps on iPhone', 'Reset Icon Themes'],
  },
  {
    title: 'Passcode Themes',
    image: artwork.passcodeTheme,
    text: 'Customize the Passcode keypad with a theme package (.passthm): images, sub-labels and bold keys. Themes are written straight to the device over USB or Wi-Fi with AirLift, with no reboot. Options cover keypad language, bold keys and the target TelephonyUI.',
    bullets: ['Theme', 'Options', 'Write to device'],
  },
  {
    title: 'Community Catalog & Presets',
    image: artwork.communityCatalog,
    text: 'Browse presets and templates made by the community, or share your own with portable presets (.gnmpreset, YAML and JSON), archive assets and share codes.',
    links: [{ label: 'Community Catalog', href: PRESETS_URL }],
  },
  {
    title: 'GoldenNugget Mobile',
    image: artwork.mobile,
    text: 'The companion app runs on your iPhone without a computer. Pair it from the Mobile Helper in the desktop app and send the pairing file to the mobile app.',
    links: [{ label: 'Mobile repository', href: MOBILE_URL }],
  },
]
