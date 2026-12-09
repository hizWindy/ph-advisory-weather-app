import { NewsItem } from '../types/adlaw';

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'pagasa-daily-bulletin',
    source: 'DOST-PAGASA',
    category: 'pagasa',
    author: 'DOST-PAGASA Weather Forecasting Division',
    timeLabel: '4:00 AM',
    dateLabelTl: 'Dis 7, 2026',
    dateLabelEn: 'Dec 7, 2026',
    titleTl: 'Pang-araw-araw na Ulat-Panahon',
    titleEn: 'Daily Weather Forecast Bulletin',
    summaryTl:
      'Easterlies ang umiiral: bahagyang maulap hanggang maulap, may pulu-pulong pag-ulan o pagkulog-pagkidlat sa buong bansa.',
    summaryEn:
      'Easterlies prevailing: partly cloudy to cloudy skies with isolated rainshowers or thunderstorms nationwide.',
    leadTl:
      'Patuloy na nakaaapekto ang easterlies sa silangang bahagi ng bansa habang binabantayan ang isang Low Pressure Area sa silangan ng Mindanao.',
    leadEn:
      'Easterlies continue to bring warm, humid air across the archipelago while a Low Pressure Area is monitored east of Mindanao.',
    bodyTl: [
      'Ayon sa DOST-PAGASA, makararanas ang Metro Manila at natitirang bahagi ng bansa ng bahagyang maulap hanggang sa maulap na papawirin na may pulu-pulong pag-ulan o pagkulog-pagkidlat lalo na sa hapon at gabi.',
      'Ang rehiyon ng Caraga, kabilang ang Lungsod ng Butuan, ay makararanas ng mas madalas na pag-ulan dahil sa pinagsamang epekto ng easterlies at trough ng Low Pressure Area.',
      'Katamtaman hanggang malakas ang hanging umiiral mula silangan patungong hilagang-silangan sa silangang baybayin ng bansa, at magiging katamtaman naman sa ibang lugar.',
      'Pinapayuhan ang publiko at mga disaster risk reduction office na mag-ingat sa posibleng flash floods o landslides sa mga lugar na may tuluy-tuloy na pag-ulan.',
    ],
    bodyEn: [
      'DOST-PAGASA reports that Metro Manila and the rest of the archipelago will experience partly cloudy to cloudy skies with isolated rainshowers or thunderstorms, especially in the afternoon and evening.',
      'Caraga region, including Butuan City, may experience heavier rain bands due to the combined effects of the easterlies and a Low Pressure Area trough.',
      'Moderate to strong winds from the east to northeast will prevail over the eastern seaboards, with slight to moderate coastal waters elsewhere.',
      'Local disaster risk reduction offices and residents in flood- and landslide-prone areas are advised to stay alert for sudden heavy downpours.',
    ],
    url: 'https://www.pagasa.dost.gov.ph/',
  },
  {
    id: 'inquirer-thunderstorms',
    source: 'Inquirer.net',
    category: 'typhoon',
    author: 'Mary Joy Salcedo',
    timeLabel: '7:16 AM',
    dateLabelTl: 'Dis 7, 2026',
    dateLabelEn: 'Dec 7, 2026',
    titleTl:
      'Humid weather with chances of localized thunderstorms to prevail in PH on Monday',
    titleEn:
      'Humid weather with chances of localized thunderstorms to prevail in PH on Monday',
    summaryTl:
      'Mainit at maalinsangan sa buong bansa dahil sa easterlies; posible ang biglaang buhos ng ulan, kasama ang Metro Manila.',
    summaryEn:
      'Warm and humid weather nationwide due to easterlies; sudden localized downpours remain possible including Metro Manila.',
    leadTl:
      'Mainit at maalinsangan sa buong bansa dahil sa easterlies; posible ang biglaang buhos ng ulan, kasama ang Metro Manila.',
    leadEn:
      'Warm and humid conditions prevail across the Philippines due to easterlies; sudden downpours possible in Metro Manila.',
    bodyTl: [
      'Inaasahan ng PAGASA ang mainit at maalinsangang panahon sa buong bansa ngayong Lunes, Dis 7, dahil sa patuloy na epekto ng easterlies, o mainit na hangin mula sa Karagatang Pasipiko.',
      'Ayon kay PAGASA weather specialist Aldczar Aurelio, maaaring magdala ang localized thunderstorms ng biglaang buhos o pulu-pulong ulan sa Luzon, Visayas at Mindanao, kasama ang Metro Manila.',
      'Temperatura: Metro Manila 24–32°C, Baguio City 16–24°C, Zamboanga City 24–33°C at Cebu City 26–31°C.',
      'Walang gale warning sa mga baybayin ng bansa. Binabantayan din ang isang LPA mga 660 km silangan ng Surigao del Sur.',
    ],
    bodyEn: [
      'PAGASA expects warm and humid weather nationwide on Monday, Dec 7, driven by persistent easterlies—warm winds blowing in from the Pacific Ocean.',
      'According to PAGASA weather specialist Aldczar Aurelio, localized thunderstorms may bring sudden downpours across Luzon, Visayas, and Mindanao, including Metro Manila.',
      'Forecast temperatures: Metro Manila 24–32°C, Baguio City 16–24°C, Zamboanga City 24–33°C, and Cebu City 26–31°C.',
      'No gale warning is hoisted over Philippine seaboards. Weather forecasters are also monitoring an LPA roughly 660 km east of Surigao del Sur.',
    ],
    url: 'https://newsinfo.inquirer.net/',
  },
  {
    id: 'gma-heat-index',
    source: 'GMA Integrated News',
    category: 'heat',
    author: 'GMA Integrated News Weather Desk',
    timeLabel: '9:30 AM',
    dateLabelTl: 'Dis 7, 2026',
    dateLabelEn: 'Dec 7, 2026',
    titleTl:
      'Heat index sa Tuguegarao at General Santos, posibleng umabot sa antas na Mag-ingat hanggang Delikado',
    titleEn:
      'Heat index in Tuguegarao and General Santos may reach Caution to Danger thresholds',
    summaryTl:
      'Pinapayuhan ang mga residente sa Hilagang Luzon at Soccsksargen na uminom ng sapat na tubig at iwasan ang tirik na araw.',
    summaryEn:
      'Residents in Northern Luzon and Soccsksargen are advised to hydrate regularly and avoid midday sun exposure.',
    leadTl:
      'Umabot sa 38°C hanggang 42°C ang naitalang heat index sa ilang bahagi ng Cagayan Valley at Mindanao.',
    leadEn:
      'Recorded heat index values reached 38°C to 42°C across parts of Cagayan Valley and Mindanao.',
    bodyTl: [
      'Nagpaalala ang mga eksperto sa kalusugan at DOST-PAGASA na ang mataas na halumigmig ay nagpapataas ng heat index kahit nasa 33°C hanggang 34°C lamang ang aktuwal na temperatura ng hangin.',
      'Sa Tuguegarao City, posibleng umabot sa 42°C ang ramdam na init pagsapit ng ala-una ng hapon.',
      'Pinapayuhan ang mga nagtatrabaho sa labas at mga estudyante na magdala ng tubig, magsuot ng maluwag at preskong damit, at magpahinga sa lilim tuwing tanghali.',
    ],
    bodyEn: [
      'Health authorities and DOST-PAGASA reminded the public that elevated humidity pushes perceived heat index levels sharply higher even when air temperatures read 33°C to 34°C.',
      'In Tuguegarao City, peak afternoon heat index values may reach 42°C around 1:00 PM.',
      'Outdoor workers and commuters are urged to drink water frequently, wear light breathable clothing, and seek shade during midday hours.',
    ],
    url: 'https://www.gmanetwork.com/news/',
  },
  {
    id: 'abscbn-caraga-rains',
    source: 'ABS-CBN News',
    category: 'typhoon',
    author: 'ABS-CBN News Weather Team',
    timeLabel: '11:05 AM',
    dateLabelTl: 'Dis 7, 2026',
    dateLabelEn: 'Dec 7, 2026',
    titleTl:
      'Heavy rainfall advisory nakataas sa ilang bahagi ng Caraga kabilang ang Butuan',
    titleEn:
      'Heavy rainfall advisory raised over parts of Caraga including Butuan City',
    summaryTl:
      'Nagbabala ang mga lokal na DRRMO sa posibleng pagbaha sa mabababang lugar mula hapon hanggang madaling araw.',
    summaryEn:
      'Local DRRMOs warn of possible flooding in low-lying barangays from late afternoon through early morning.',
    leadTl:
      'Nakaantabay ang mga rescue unit sa Agusan del Norte at Surigao del Norte dahil sa makakapal na kaulapan.',
    leadEn:
      'Emergency response units in Agusan del Norte and Surigao del Norte are on standby due to dense rain clouds.',
    bodyTl: [
      'Ayon sa pinakahuling rainfall advisory, maaaring bumuhos ang katamtaman hanggang malakas na ulan sa Butuan City at kalapit na bayan mula 3:00 PM hanggang 3:00 AM.',
      'Pinapayuhan ang mga commuter na planuhin nang maaga ang biyahe pauwi at iwasan ang pagtawid sa mga bahang kalsada.',
    ],
    bodyEn: [
      'Based on the latest rainfall advisory, moderate to heavy rain showers may affect Butuan City and nearby municipalities from 3:00 PM through 3:00 AM.',
      'Commuters are advised to plan afternoon travel early and avoid crossing flooded roads.',
    ],
    url: 'https://news.abs-cbn.com/',
  },
  {
    id: 'rappler-urban-heat',
    source: 'Rappler',
    category: 'heat',
    author: 'Rappler Environment Desk',
    timeLabel: '1:20 PM',
    dateLabelTl: 'Dis 7, 2026',
    dateLabelEn: 'Dec 7, 2026',
    titleTl:
      'Bakit mas ramdam ang init sa Metro Manila kahit Disyembre na?',
    titleEn:
      'Why Metro Manila still feels humid and warm even in December',
    summaryTl:
      'Ipinaliwanag ng mga meteorologist ang papel ng easterlies at urban heat island effect sa antas ng alinsangan.',
    summaryEn:
      'Meteorologists explain how easterlies and the urban heat island effect keep afternoon humidity elevated.',
    leadTl:
      'Kahit papalamig na ang hangin sa gabi, nananatiling mataas ang heat index sa tanghali at hapon sa mga lungsod.',
    leadEn:
      'Even as nights turn cooler, midday heat index readings stay elevated across dense urban centers.',
    bodyTl: [
      'Kapag hindi pa tuluyang lumalakas ang Amihan, ang mainit at mamasa-masang hangin mula sa Pasipiko ang nagpapanatili ng 60%–70% halumigmig sa Metro Manila.',
      'Pinapabagal ng mataas na halumigmig ang pag-evaporate ng pawis kaya mas mataas ng 3°C hanggang 5°C ang ramdam kumpara sa aktuwal na temperatura.',
    ],
    bodyEn: [
      'During breaks in the Northeast Monsoon (Amihan), warm moisture-laden easterlies keep Metro Manila humidity between 60% and 70%.',
      'High humidity slows sweat evaporation, making the air feel 3°C to 5°C warmer than the thermometer reading.',
    ],
    url: 'https://www.rappler.com/',
  },
];
