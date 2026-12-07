/**
 * Payo Weather App — Bilingual Copy Dictionary (Taglish & English)
 * Co-authored by UI/UX Designer & JC | Developer-ready for Miguel
 *
 * Covers all 5 screen sections:
 *  1. Top Header & City Picker
 *  2. Hero Temp Row
 *  3. Payo Card
 *  4. Heat Card (OK, Mag-ingat, Delikado)
 *  5. Hourly Forecast Strip
 */

export const COPY = {
  tl: {
    langName: 'Taglish',
    common: {
      retry: 'Subukan ulit',
      close: 'Isara',
      loadingGeneral: 'Kinukuha ang pinakabagong lagay ng panahon…',
      pagasaReminder:
        'Paalala: I-check ang opisyal na abiso at babala ng PAGASA para sa pinakabagong lagay ng panahon.',
    },
    // Section 1: Top Header & City Picker
    header: {
      updatedPrefix: 'Updated',
      pickerTitle: 'Pumili ng Lungsod',
      searchPlaceholder: 'Pumili o mag-search ng lungsod',
      selectedBadge: 'Kasalukuyang napili',
      loading: 'Hinahanap ang iyong lokasyon…',
      empty: 'Walang nahanap na lungsod. Subukan ang ibang lungsod.',
      error: 'Hindi makuha ang lokasyon. I-check ang GPS o koneksyon.',
    },
    // Section 2: Hero Temp Row
    hero: {
      feelsLikePrefix: 'Feels',
      loading: 'Kinukuha ang temperatura…',
      empty: 'Wala pang datos ng temperatura ngayon.',
      error: 'Hindi ma-load ang kasalukuyang temperatura.',
    },
    // Section 3: Payo Card
    payo: {
      title: 'Payo for today',
      aiBadge: 'AI-written',
      loading: 'Inihahanda ang payo para sa araw na ito…',
      empty: 'Wala pang payo ngayon. I-check muna ang forecast sa ibaba.',
      error: 'Hindi magawa ang payo ngayon. Tingnan muna ang opisyal na abiso ng PAGASA.',
    },
    // Section 4: Heat Card
    heat: {
      title: 'Lagay ng Init',
      indexPrefix: 'Heat Index:',
      levels: {
        ok: {
          label: 'OK',
          subtitle: 'Komportable',
          tips: [
            'Komportable ang init ngayon—puwede ang normal na lakad sa labas.',
            'Uminom pa rin ng tubig paminsan-minsan lalo na kung naglalakad.',
          ],
        },
        caution: {
          label: 'Mag-ingat',
          subtitle: 'Matinding Init',
          tips: [
            'Uminom ng tubig kada 30 minuto kahit hindi pa nauuhaw.',
            'Magpahinga sa lilim at iwasan ang mabigat na gawain mula 10 AM–3 PM.',
          ],
        },
        danger: {
          label: 'Delikado',
          subtitle: 'Panganib sa Heat Stroke',
          tips: [
            'Manatili sa loob ng bahay o malamig na lugar; mataas ang panganib ng heat stroke.',
            'Magpalamig agad gamit ang tubig o basang tuwalya kung nahihilo o nanghihina.',
          ],
        },
      },
      loading: 'Sinusuri ang heat index…',
      empty: 'Walang datos ng heat index sa oras na ito.',
      error: 'Hindi ma-load ang heat index at mga paalala sa init.',
    },
    // Section 5: Hourly Forecast Strip
    hourly: {
      title: 'Susunod na Oras',
      loading: 'Kinukuha ang hourly forecast…',
      empty: 'Walang available na hourly forecast ngayon.',
      error: 'Hindi ma-load ang forecast. Subukan ulit.',
    },
  },

  en: {
    langName: 'English',
    common: {
      retry: 'Try again',
      close: 'Close',
      loadingGeneral: 'Getting the latest weather update…',
      pagasaReminder:
        'Reminder: Check official PAGASA advisories and warnings for the latest weather updates.',
    },
    // Section 1: Top Header & City Picker
    header: {
      updatedPrefix: 'Updated',
      pickerTitle: 'Choose a City',
      searchPlaceholder: 'Select or search for a city',
      selectedBadge: 'Currently selected',
      loading: 'Finding your location…',
      empty: 'No matching cities found. Try another city name.',
      error: 'Couldn’t get your location. Check your GPS or connection.',
    },
    // Section 2: Hero Temp Row
    hero: {
      feelsLikePrefix: 'Feels',
      loading: 'Loading current temperature…',
      empty: 'No temperature data available right now.',
      error: 'Couldn’t load the current temperature.',
    },
    // Section 3: Payo Card
    payo: {
      title: 'Advice for today',
      aiBadge: 'AI-written',
      loading: 'Preparing today’s weather advice…',
      empty: 'No advice available right now. Check the forecast below.',
      error: 'Couldn’t generate advice right now. Please check official PAGASA advisories first.',
    },
    // Section 4: Heat Card
    heat: {
      title: 'Heat Level',
      indexPrefix: 'Heat Index:',
      levels: {
        ok: {
          label: 'OK',
          subtitle: 'Comfortable',
          tips: [
            'The heat is comfortable right now—normal outdoor trips are fine.',
            'Still drink water from time to time, especially when walking outside.',
          ],
        },
        caution: {
          label: 'Caution',
          subtitle: 'Extreme Heat',
          tips: [
            'Drink water every 30 minutes even before you feel thirsty.',
            'Rest in the shade and avoid heavy activity from 10 AM–3 PM.',
          ],
        },
        danger: {
          label: 'Danger',
          subtitle: 'Heat Stroke Risk',
          tips: [
            'Stay indoors or in a cool area; heat stroke risk is high.',
            'Cool down right away with water or a damp towel if you feel dizzy or weak.',
          ],
        },
      },
      loading: 'Checking heat index…',
      empty: 'No heat index data available right now.',
      error: 'Couldn’t load the heat index and heat safety tips.',
    },
    // Section 5: Hourly Forecast Strip
    hourly: {
      title: 'Next Few Hours',
      loading: 'Loading hourly forecast…',
      empty: 'No hourly forecast available right now.',
      error: 'Couldn’t load the forecast. Try again.',
    },
  },
};

/**
 * Helper for Miguel:
 * const t = getCopy(lang); // 'tl' (default) or 'en'
 * t.hourly.error -> "Hindi ma-load ang forecast. Subukan ulit."
 */
export function getCopy(lang = 'tl') {
  return COPY[lang] || COPY.tl;
}