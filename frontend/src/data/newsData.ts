import { NewsItem } from '../types/adlaw';

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'pagasa-daily-bulletin',
    source: 'DOST-PAGASA',
    category: 'pagasa',
    author: 'DOST-PAGASA Weather Forecasting Division',
    timeLabel: '4:00 AM PHT',
    dateLabelTl: 'Dis 10, 2026',
    dateLabelEn: 'Dec 10, 2026',
    titleTl: '24-Hour Public Weather Forecast: Amihan at Easterlies',
    titleEn: '24-Hour Public Weather Forecast: Amihan and Easterlies',
    summaryTl:
      'Amihan ang nakaaapekto sa Northern Luzon habang easterlies ang nagdadala ng isolated rainshowers sa Metro Manila at natitirang bahagi ng bansa.',
    summaryEn:
      'Northeast Monsoon affects Northern Luzon while easterlies bring isolated rainshowers across Metro Manila and the rest of the country.',
    leadTl:
      'Bahagyang maulap hanggang maulap ang panahon ngayong araw, may chance ng afternoon thunderstorms sa Metro Manila, Visayas, at Mindanao.',
    leadEn:
      'Partly cloudy to cloudy skies prevail today, with chances of afternoon thunderstorms across Metro Manila, Visayas, and Mindanao.',
    bodyTl: [
      'Ayon sa DOST-PAGASA 4:00 AM weather bulletin, ang Northeast Monsoon (Amihan) ay nagdadala ng malamig na simoy at mahinang ulan sa Cagayan Valley, Cordillera, at Ilocos Region.',
      'Sa Metro Manila, Calabarzon, at Visayas, easterlies ang umiiral—kaya mainit sa tanghali at may isolated thunderstorms o biglaang buhos ng ulan sa hapon at gabi.',
      'Sa Caraga (kabilang ang Butuan City) at Davao Region, mas madalas ang pag-ulan kaya pinapayuhan ang mga residente sa low-lying areas na maging alerto sa posibleng flash floods.',
      'Moderate to strong winds ang mararanasan sa eastern seaboards ng Luzon at Visayas; pinag-iingat ang maliliit na sasakyang pandagat.',
    ],
    bodyEn: [
      'According to the DOST-PAGASA 4:00 AM weather bulletin, the Northeast Monsoon (Amihan) brings cool breezes and light rains over Cagayan Valley, Cordillera, and the Ilocos Region.',
      'In Metro Manila, Calabarzon, and the Visayas, easterlies prevail—resulting in warm midday conditions followed by isolated afternoon or evening thunderstorms.',
      'Caraga (including Butuan City) and the Davao Region may experience more frequent rainshowers; residents in low-lying areas are advised to watch for possible flash floods.',
      'Moderate to strong winds are expected over eastern seaboards of Luzon and Visayas; small sea craft are advised to exercise caution.',
    ],
    url: 'https://www.pagasa.dost.gov.ph/weather',
  },
  {
    id: 'inquirer-thunderstorms',
    source: 'Inquirer.net',
    category: 'typhoon',
    author: 'Inquirer Weather Desk',
    timeLabel: '7:15 AM PHT',
    dateLabelTl: 'Dis 10, 2026',
    dateLabelEn: 'Dec 10, 2026',
    titleTl:
      'Easterlies at Amihan magdadala ng ulan sa malaking bahagi ng bansa ngayong Huwebes',
    titleEn:
      'Easterlies and Amihan to bring scattered rainshowers across PH on Thursday',
    summaryTl:
      'Mainit at humid sa tanghali pero may chance ng biglaang afternoon downpour sa Metro Manila, Cebu, at Davao.',
    summaryEn:
      'Warm and humid midday conditions with sudden afternoon downpours possible across Metro Manila, Cebu, and Davao.',
    leadTl:
      'Pinaghahanda ang mga commuter sa Metro Manila sa posibleng localized thunderstorms bandang late afternoon hanggang rush hour.',
    leadEn:
      'Metro Manila commuters are advised to prepare for possible localized thunderstorms during late afternoon through rush hour.',
    bodyTl: [
      'Ayon sa ulat ng Inquirer.net batay sa datos ng PAGASA, nananatiling walang aktibong bagyo sa loob ng Philippine Area of Responsibility (PAR) ngayong umaga.',
      'Gayunpaman, ang mainit na easterlies mula sa Pasipiko ay nagpapataas ng humidity kaya mabilis mabuo ang ulap-ulan sa hapon.',
      'Forecast temperature range: Metro Manila 24–32°C, Cebu City 26–31°C, Davao City 24–32°C, at Baguio 16–24°C.',
      'Magbaon ng payong o foldable raincoat kung may afternoon errands o biyahe pauwi.',
    ],
    bodyEn: [
      'Inquirer.net reports, citing PAGASA data, that no tropical cyclone is currently active inside the Philippine Area of Responsibility (PAR) this morning.',
      'However, warm Pacific easterlies keep humidity elevated, fueling rapid afternoon thunderstorm cloud buildup.',
      'Forecast temperature ranges: Metro Manila 24–32°C, Cebu City 26–31°C, Davao City 24–32°C, and Baguio 16–24°C.',
      'Keep an umbrella or foldable raincoat handy for afternoon errands and the evening commute.',
    ],
    url: 'https://newsinfo.inquirer.net/',
  },
  {
    id: 'gma-heat-index',
    source: 'GMA Integrated News',
    category: 'heat',
    author: 'GMA Integrated News Weather Desk',
    timeLabel: '9:30 AM PHT',
    dateLabelTl: 'Dis 10, 2026',
    dateLabelEn: 'Dec 10, 2026',
    titleTl:
      'Heat index warning: Ilang lungsod sa Luzon at Mindanao posibleng umabot sa Caution level',
    titleEn:
      'Heat index watch: Several Luzon and Mindanao cities forecast to hit Caution levels',
    summaryTl:
      'Dahil sa mataas na humidity, nasa 34°C–39°C ang feels-like heat index mula 11 AM hanggang 3 PM; paalala na mag-hydrate.',
    summaryEn:
      'Elevated humidity pushes feels-like heat index to 34°C–39°C from 11 AM to 3 PM; public reminded to hydrate.',
    leadTl:
      'Kahit Disyembre na, nananatiling mataas ang daytime heat index sa mga urban center dahil sa mahinang hangin sa tanghali.',
    leadEn:
      'Even in December, daytime heat index readings remain elevated across urban centers due to light midday winds.',
    bodyTl: [
      'Iniulat ng GMA Integrated News na ang kumbinasyon ng 31°C–34°C air temperature at 65%+ humidity ay nagreresulta sa ramdam na init na 35°C hanggang 39°C.',
      'Pinapayuhan ang outdoor workers, delivery riders, at commuters na uminom ng tubig regular at magpahinga sa lilim tuwing tanghali.',
      'Iwasan muna ang matagal na exposure sa direktang sikat ng araw sa pagitan ng 10:00 AM at 3:00 PM.',
    ],
    bodyEn: [
      'GMA Integrated News reports that combining 31°C–34°C air temperatures with 65%+ humidity produces perceived heat index readings between 35°C and 39°C.',
      'Outdoor workers, delivery riders, and commuters are advised to drink water regularly and take shade breaks around midday.',
      'Limit prolonged direct sun exposure between 10:00 AM and 3:00 PM.',
    ],
    url: 'https://www.gmanetwork.com/news/scitech/weather/',
  },
  {
    id: 'abscbn-caraga-rains',
    source: 'ABS-CBN News',
    category: 'typhoon',
    author: 'ABS-CBN News Weather Team',
    timeLabel: '11:05 AM PHT',
    dateLabelTl: 'Dis 10, 2026',
    dateLabelEn: 'Dec 10, 2026',
    titleTl:
      'Heavy rainfall advisory nakataas sa Caraga at ilang bahagi ng Mindanao kabilang ang Butuan City',
    titleEn:
      'Heavy rainfall advisory raised over Caraga and parts of Mindanao including Butuan City',
    summaryTl:
      'Alerto ang lokal na DRRMO sa Agusan del Norte para sa posibleng pagbaha sa mabababang barangay mula hapon hanggang gabi.',
    summaryEn:
      'Local DRRMOs in Agusan del Norte are on alert for possible flooding in low-lying barangays from afternoon through night.',
    leadTl:
      'Nakaantabay ang mga rescue unit sa Butuan City at kalapit na bayan habang patuloy ang pagbuhos ng ulan dulot ng trough at easterlies.',
    leadEn:
      'Rescue units in Butuan City and nearby municipalities remain on standby as persistent rain clouds linger.',
    bodyTl: [
      'Batay sa rainfall advisory na binanggit ng ABS-CBN News, maaaring umabot sa moderate hanggang heavy rainfall ang buhos ng ulan sa Butuan City mula 3:00 PM hanggang madaling araw.',
      'Pinapayuhan ang mga commuter na mag-adjust ng Oras ng Uwi kung kinakailangan at iwasan ang mga flooded road sections.',
      'Patuloy na makinig sa mga official local government at DOST-PAGASA advisories.',
    ],
    bodyEn: [
      'Based on the latest rainfall advisory covered by ABS-CBN News, moderate to heavy rains may impact Butuan City from 3:00 PM through early morning.',
      'Commuters are urged to adjust return schedules when needed and avoid crossing flooded street sections.',
      'Stay tuned to official LGU and DOST-PAGASA advisories.',
    ],
    url: 'https://news.abs-cbn.com/news',
  },
  {
    id: 'rappler-urban-heat',
    source: 'Rappler',
    category: 'heat',
    author: 'Rappler Environment Desk',
    timeLabel: '1:20 PM PHT',
    dateLabelTl: 'Dis 10, 2026',
    dateLabelEn: 'Dec 10, 2026',
    titleTl:
      'Urban heat at alinsangan sa Metro Manila: Bakit mataas pa rin ang feels-like temp?',
    titleEn:
      'Urban heat and humidity in Metro Manila: Why feels-like temps stay high',
    summaryTl:
      'Ipinaliwanag ng mga eksperto ang epekto ng semento, traffic heat, at 65%+ humidity sa pang-araw-araw na commute comfort.',
    summaryEn:
      'Experts explain how concrete surfaces, traffic heat, and 65%+ humidity impact daily commute comfort.',
    leadTl:
      'Kahit malamig ang simoy ng hangin sa madaling araw, mabilis umiinit ang dense city corridors pagdating ng tanghali.',
    leadEn:
      'Even with cool early-morning breezes, dense urban corridors warm rapidly by midday.',
    bodyTl: [
      'Sa pagsusuri ng Rappler, ang urban heat island effect sa Metro Manila ay nagpapataas ng ambient temperature ng 2°C hanggang 4°C kumpara sa rural areas.',
      'Kapag sinamahan ito ng 65% humidity mula sa easterlies, bumabagal ang paglamig ng katawan kaya mas ramdam ang pagod sa biyahe.',
      'Mga simpleng hakbang: magsuot ng light cotton, magbaon ng malamig na tubig, at i-check ang hourly Heat & Humid gauge bago lumabas.',
    ],
    bodyEn: [
      'Rappler analysis highlights that Metro Manila urban heat island effects raise ambient temperatures by 2°C to 4°C compared with surrounding rural areas.',
      'Combined with 65% humidity from Pacific easterlies, sweat evaporation slows down and commute fatigue increases.',
      'Practical steps: wear light cotton, carry chilled water, and check the hourly Heat & Humid gauge before heading out.',
    ],
    url: 'https://www.rappler.com/nation/weather/',
  },
];
