import { ProvinceEntry } from '../types/adlaw';

export const PH_PROVINCES: ProvinceEntry[] = [
  // Metro Manila (NCR)
  {
    name: 'Metro Manila',
    region: 'Metro Manila',
    places: [
      { name: 'Manila', type: 'city', lat: 14.5995, lng: 120.9842, isTop5: true },
      { name: 'Quezon City', type: 'city', lat: 14.676, lng: 121.0437, isTop5: true },
      { name: 'Makati City', type: 'city', lat: 14.5547, lng: 121.0244 },
      { name: 'Pasig City', type: 'city', lat: 14.5764, lng: 121.0851 },
      { name: 'Taguig City', type: 'city', lat: 14.5176, lng: 121.0509 },
      { name: 'Caloocan', type: 'city', lat: 14.6577, lng: 120.984 },
      { name: 'Paranaque City', type: 'city', lat: 14.4793, lng: 121.0198 },
      { name: 'Pasay City', type: 'city', lat: 14.5378, lng: 121.0014 },
      { name: 'Mandaluyong', type: 'city', lat: 14.5794, lng: 121.0359 },
      { name: 'Marikina', type: 'city', lat: 14.6507, lng: 121.1029 },
      { name: 'Las Piñas', type: 'city', lat: 14.4445, lng: 120.9939 },
      { name: 'Muntinlupa City', type: 'city', lat: 14.4081, lng: 121.0415 },
    ],
  },
  // Luzon (38 provinces)
  {
    name: 'Abra',
    region: 'Luzon',
    places: [{ name: 'Bangued', type: 'municipality', lat: 17.596, lng: 120.6186 }],
  },
  {
    name: 'Albay',
    region: 'Luzon',
    places: [
      { name: 'Legazpi', type: 'city', lat: 13.1391, lng: 123.7438 },
      { name: 'Tabaco', type: 'city', lat: 13.3586, lng: 123.7336 },
      { name: 'Daraga', type: 'municipality', lat: 13.1494, lng: 123.7117 },
    ],
  },
  {
    name: 'Apayao',
    region: 'Luzon',
    places: [{ name: 'Kabugao', type: 'municipality', lat: 18.0247, lng: 121.1825 }],
  },
  {
    name: 'Aurora',
    region: 'Luzon',
    places: [{ name: 'Baler', type: 'municipality', lat: 15.7586, lng: 121.5625 }],
  },
  {
    name: 'Bataan',
    region: 'Luzon',
    places: [
      { name: 'Balanga', type: 'city', lat: 14.6761, lng: 120.5361 },
      { name: 'Mariveles', type: 'municipality', lat: 14.4333, lng: 120.4833 },
    ],
  },
  {
    name: 'Batanes',
    region: 'Luzon',
    places: [{ name: 'Basco', type: 'municipality', lat: 20.4487, lng: 121.9702 }],
  },
  {
    name: 'Batangas',
    region: 'Luzon',
    places: [
      { name: 'Batangas City', type: 'city', lat: 13.7565, lng: 121.0583 },
      { name: 'Lipa', type: 'city', lat: 13.9411, lng: 121.1631 },
      { name: 'Tanauan', type: 'city', lat: 14.0863, lng: 121.1497 },
      { name: 'Nasugbu', type: 'municipality', lat: 14.0728, lng: 120.6317 },
    ],
  },
  {
    name: 'Benguet',
    region: 'Luzon',
    places: [
      { name: 'Baguio', type: 'city', lat: 16.4023, lng: 120.596, isTop5: true },
      { name: 'La Trinidad', type: 'municipality', lat: 16.455, lng: 120.5875 },
    ],
  },
  {
    name: 'Bulacan',
    region: 'Luzon',
    places: [
      { name: 'Malolos', type: 'city', lat: 14.8527, lng: 120.816 },
      { name: 'San Jose del Monte', type: 'city', lat: 14.8139, lng: 121.0453 },
      { name: 'Meycauayan', type: 'city', lat: 14.7369, lng: 120.9608 },
    ],
  },
  {
    name: 'Cagayan',
    region: 'Luzon',
    places: [
      { name: 'Tuguegarao', type: 'city', lat: 17.6132, lng: 121.727 },
      { name: 'Aparri', type: 'municipality', lat: 18.3564, lng: 121.6378 },
    ],
  },
  {
    name: 'Camarines Norte',
    region: 'Luzon',
    places: [{ name: 'Daet', type: 'municipality', lat: 14.1122, lng: 122.9553 }],
  },
  {
    name: 'Camarines Sur',
    region: 'Luzon',
    places: [
      { name: 'Naga City', type: 'city', lat: 13.6218, lng: 123.1948 },
      { name: 'Iriga', type: 'city', lat: 13.4322, lng: 123.4114 },
    ],
  },
  {
    name: 'Catanduanes',
    region: 'Luzon',
    places: [{ name: 'Virac', type: 'municipality', lat: 13.5847, lng: 124.2375 }],
  },
  {
    name: 'Cavite',
    region: 'Luzon',
    places: [
      { name: 'Tagaytay', type: 'city', lat: 14.1153, lng: 120.9621 },
      { name: 'Bacoor', type: 'city', lat: 14.4624, lng: 120.9645 },
      { name: 'Dasmariñas', type: 'city', lat: 14.3294, lng: 120.9367 },
      { name: 'Imus', type: 'city', lat: 14.4297, lng: 120.9367 },
    ],
  },
  {
    name: 'Ifugao',
    region: 'Luzon',
    places: [
      { name: 'Lagawe', type: 'municipality', lat: 16.7989, lng: 121.1194 },
      { name: 'Banaue', type: 'municipality', lat: 16.9242, lng: 121.0558 },
    ],
  },
  {
    name: 'Ilocos Norte',
    region: 'Luzon',
    places: [
      { name: 'Laoag', type: 'city', lat: 18.1987, lng: 120.5936 },
      { name: 'Batac', type: 'city', lat: 18.0553, lng: 120.5647 },
      { name: 'Pagudpud', type: 'municipality', lat: 18.5614, lng: 120.7869 },
    ],
  },
  {
    name: 'Ilocos Sur',
    region: 'Luzon',
    places: [
      { name: 'Vigan', type: 'city', lat: 17.5747, lng: 120.3869 },
      { name: 'Candon', type: 'city', lat: 17.1942, lng: 120.4481 },
    ],
  },
  {
    name: 'Isabela',
    region: 'Luzon',
    places: [
      { name: 'Ilagan', type: 'city', lat: 17.1486, lng: 121.8892 },
      { name: 'Cauayan', type: 'city', lat: 16.9278, lng: 121.7706 },
      { name: 'Santiago', type: 'city', lat: 16.6897, lng: 121.5486 },
    ],
  },
  {
    name: 'Kalinga',
    region: 'Luzon',
    places: [{ name: 'Tabuk', type: 'city', lat: 17.4189, lng: 121.4442 }],
  },
  {
    name: 'La Union',
    region: 'Luzon',
    places: [
      { name: 'San Fernando (LU)', type: 'city', lat: 16.6159, lng: 120.3209 },
      { name: 'San Juan (LU)', type: 'municipality', lat: 16.6744, lng: 120.3358 },
    ],
  },
  {
    name: 'Laguna',
    region: 'Luzon',
    places: [
      { name: 'Calamba', type: 'city', lat: 14.2117, lng: 121.1653 },
      { name: 'Santa Rosa', type: 'city', lat: 14.3122, lng: 121.1114 },
      { name: 'San Pablo', type: 'city', lat: 14.0642, lng: 121.3233 },
      { name: 'Los Baños', type: 'municipality', lat: 14.1667, lng: 121.2417 },
    ],
  },
  {
    name: 'Marinduque',
    region: 'Luzon',
    places: [{ name: 'Boac', type: 'municipality', lat: 13.4464, lng: 121.84 }],
  },
  {
    name: 'Masbate',
    region: 'Luzon',
    places: [{ name: 'Masbate City', type: 'city', lat: 12.3719, lng: 123.6247 }],
  },
  {
    name: 'Mountain Province',
    region: 'Luzon',
    places: [
      { name: 'Bontoc', type: 'municipality', lat: 17.0875, lng: 120.9756 },
      { name: 'Sagada', type: 'municipality', lat: 17.0839, lng: 120.9014 },
    ],
  },
  {
    name: 'Nueva Ecija',
    region: 'Luzon',
    places: [
      { name: 'Cabanatuan', type: 'city', lat: 15.4865, lng: 120.9665 },
      { name: 'Palayan', type: 'city', lat: 15.5414, lng: 121.0847 },
      { name: 'San Jose (NE)', type: 'city', lat: 15.7928, lng: 120.9922 },
    ],
  },
  {
    name: 'Nueva Vizcaya',
    region: 'Luzon',
    places: [{ name: 'Bayombong', type: 'municipality', lat: 16.4814, lng: 121.1497 }],
  },
  {
    name: 'Occidental Mindoro',
    region: 'Luzon',
    places: [{ name: 'San Jose (OM)', type: 'municipality', lat: 12.3528, lng: 121.0675 }],
  },
  {
    name: 'Oriental Mindoro',
    region: 'Luzon',
    places: [
      { name: 'Calapan', type: 'city', lat: 13.4117, lng: 121.1803 },
      { name: 'Puerto Galera', type: 'municipality', lat: 13.5022, lng: 120.9542 },
    ],
  },
  {
    name: 'Palawan',
    region: 'Luzon',
    places: [
      { name: 'Puerto Princesa', type: 'city', lat: 9.7392, lng: 118.7353 },
      { name: 'El Nido', type: 'municipality', lat: 11.1956, lng: 119.4075 },
      { name: 'Coron', type: 'municipality', lat: 11.9986, lng: 120.2043 },
    ],
  },
  {
    name: 'Pampanga',
    region: 'Luzon',
    places: [
      { name: 'San Fernando (PAM)', type: 'city', lat: 15.0286, lng: 120.6897 },
      { name: 'Angeles', type: 'city', lat: 15.145, lng: 120.5887 },
    ],
  },
  {
    name: 'Pangasinan',
    region: 'Luzon',
    places: [
      { name: 'Dagupan', type: 'city', lat: 16.0433, lng: 120.3333 },
      { name: 'Lingayen', type: 'municipality', lat: 16.0211, lng: 120.2319 },
      { name: 'Alaminos', type: 'city', lat: 16.1564, lng: 119.9811 },
    ],
  },
  {
    name: 'Quezon',
    region: 'Luzon',
    places: [
      { name: 'Lucena', type: 'city', lat: 13.9374, lng: 121.6172 },
      { name: 'Tayabas', type: 'city', lat: 14.0272, lng: 121.5917 },
    ],
  },
  {
    name: 'Quirino',
    region: 'Luzon',
    places: [{ name: 'Cabarroguis', type: 'municipality', lat: 16.5125, lng: 121.5228 }],
  },
  {
    name: 'Rizal',
    region: 'Luzon',
    places: [
      { name: 'Antipolo', type: 'city', lat: 14.5863, lng: 121.1753 },
      { name: 'Tanay', type: 'municipality', lat: 14.4978, lng: 121.2856 },
    ],
  },
  {
    name: 'Romblon',
    region: 'Luzon',
    places: [{ name: 'Romblon', type: 'municipality', lat: 12.5778, lng: 122.2708 }],
  },
  {
    name: 'Sorsogon',
    region: 'Luzon',
    places: [{ name: 'Sorsogon City', type: 'city', lat: 12.9742, lng: 124.0058 }],
  },
  {
    name: 'Tarlac',
    region: 'Luzon',
    places: [{ name: 'Tarlac City', type: 'city', lat: 15.4755, lng: 120.5963 }],
  },
  {
    name: 'Zambales',
    region: 'Luzon',
    places: [
      { name: 'Olongapo', type: 'city', lat: 14.8292, lng: 120.2828 },
      { name: 'Iba', type: 'municipality', lat: 15.3278, lng: 119.9781 },
    ],
  },
  // Visayas (16 provinces)
  {
    name: 'Aklan',
    region: 'Visayas',
    places: [
      { name: 'Kalibo', type: 'municipality', lat: 11.7061, lng: 122.3649 },
      { name: 'Malay (Boracay)', type: 'municipality', lat: 11.9674, lng: 121.9248 },
    ],
  },
  {
    name: 'Antique',
    region: 'Visayas',
    places: [{ name: 'San Jose de Buenavista', type: 'municipality', lat: 10.745, lng: 121.9411 }],
  },
  {
    name: 'Biliran',
    region: 'Visayas',
    places: [{ name: 'Naval', type: 'municipality', lat: 11.5631, lng: 124.3975 }],
  },
  {
    name: 'Bohol',
    region: 'Visayas',
    places: [
      { name: 'Tagbilaran', type: 'city', lat: 9.65, lng: 123.85 },
      { name: 'Panglao', type: 'municipality', lat: 9.5792, lng: 123.7453 },
    ],
  },
  {
    name: 'Capiz',
    region: 'Visayas',
    places: [{ name: 'Roxas City', type: 'city', lat: 11.5853, lng: 122.7511 }],
  },
  {
    name: 'Cebu',
    region: 'Visayas',
    places: [
      { name: 'Cebu City', type: 'city', lat: 10.3157, lng: 123.8854, isTop5: true },
      { name: 'Lapu-Lapu City', type: 'city', lat: 10.3103, lng: 123.9494 },
      { name: 'Mandaue City', type: 'city', lat: 10.3236, lng: 123.9222 },
      { name: 'Talisay City', type: 'city', lat: 10.2447, lng: 123.8494 },
      { name: 'Danao City', type: 'city', lat: 10.5214, lng: 124.0272 },
    ],
  },
  {
    name: 'Eastern Samar',
    region: 'Visayas',
    places: [
      { name: 'Borongan', type: 'city', lat: 11.6081, lng: 125.4328 },
      { name: 'Guiuan', type: 'municipality', lat: 11.0333, lng: 125.7247 },
    ],
  },
  {
    name: 'Guimaras',
    region: 'Visayas',
    places: [{ name: 'Jordan', type: 'municipality', lat: 10.6531, lng: 122.5964 }],
  },
  {
    name: 'Iloilo',
    region: 'Visayas',
    places: [
      { name: 'Iloilo City', type: 'city', lat: 10.7202, lng: 122.5621, isTop5: true },
      { name: 'Passi', type: 'city', lat: 11.1078, lng: 122.6417 },
    ],
  },
  {
    name: 'Leyte',
    region: 'Visayas',
    places: [
      { name: 'Tacloban', type: 'city', lat: 11.2543, lng: 124.9617 },
      { name: 'Ormoc', type: 'city', lat: 11.005, lng: 124.6075 },
    ],
  },
  {
    name: 'Negros Occidental',
    region: 'Visayas',
    places: [
      { name: 'Bacolod', type: 'city', lat: 10.6765, lng: 122.9509 },
      { name: 'Silay', type: 'city', lat: 10.8, lng: 122.9764 },
      { name: 'Kabankalan', type: 'city', lat: 9.9889, lng: 122.815 },
    ],
  },
  {
    name: 'Negros Oriental',
    region: 'Visayas',
    places: [
      { name: 'Dumaguete', type: 'city', lat: 9.3068, lng: 123.3054 },
      { name: 'Bais', type: 'city', lat: 9.5917, lng: 123.1225 },
    ],
  },
  {
    name: 'Northern Samar',
    region: 'Visayas',
    places: [{ name: 'Catarman', type: 'municipality', lat: 12.4989, lng: 124.6378 }],
  },
  {
    name: 'Samar',
    region: 'Visayas',
    places: [
      { name: 'Catbalogan', type: 'city', lat: 11.7753, lng: 124.8861 },
      { name: 'Calbayog', type: 'city', lat: 12.0667, lng: 124.6 },
    ],
  },
  {
    name: 'Siquijor',
    region: 'Visayas',
    places: [{ name: 'Siquijor', type: 'municipality', lat: 9.2142, lng: 123.515 }],
  },
  {
    name: 'Southern Leyte',
    region: 'Visayas',
    places: [{ name: 'Maasin', type: 'city', lat: 10.1336, lng: 124.8447 }],
  },
  // Mindanao (27 provinces)
  {
    name: 'Agusan del Norte',
    region: 'Mindanao',
    places: [
      { name: 'Butuan City', type: 'city', lat: 8.9475, lng: 125.5406, isTop5: true },
      { name: 'Cabadbaran', type: 'city', lat: 9.1233, lng: 125.5347 },
    ],
  },
  {
    name: 'Agusan del Sur',
    region: 'Mindanao',
    places: [
      { name: 'Bayugan', type: 'city', lat: 8.7144, lng: 125.7478 },
      { name: 'Prosperidad', type: 'municipality', lat: 8.5994, lng: 125.9153 },
    ],
  },
  {
    name: 'Basilan',
    region: 'Mindanao',
    places: [
      { name: 'Isabela City', type: 'city', lat: 6.7042, lng: 121.9711 },
      { name: 'Lamitan', type: 'city', lat: 6.6525, lng: 122.1375 },
    ],
  },
  {
    name: 'Bukidnon',
    region: 'Mindanao',
    places: [
      { name: 'Malaybalay', type: 'city', lat: 8.1575, lng: 125.1278 },
      { name: 'Valencia', type: 'city', lat: 7.9064, lng: 125.0942 },
    ],
  },
  {
    name: 'Camiguin',
    region: 'Mindanao',
    places: [{ name: 'Mambajao', type: 'municipality', lat: 9.2506, lng: 124.7222 }],
  },
  {
    name: 'Cotabato',
    region: 'Mindanao',
    places: [{ name: 'Kidapawan', type: 'city', lat: 7.0083, lng: 125.0894 }],
  },
  {
    name: 'Davao de Oro',
    region: 'Mindanao',
    places: [{ name: 'Nabunturan', type: 'municipality', lat: 7.6061, lng: 125.9658 }],
  },
  {
    name: 'Davao del Norte',
    region: 'Mindanao',
    places: [
      { name: 'Tagum City', type: 'city', lat: 7.4478, lng: 125.8078 },
      { name: 'Panabo City', type: 'city', lat: 7.3081, lng: 125.6842 },
    ],
  },
  {
    name: 'Davao del Sur',
    region: 'Mindanao',
    places: [
      { name: 'Davao City', type: 'city', lat: 7.1907, lng: 125.4553, isTop5: true },
      { name: 'Digos City', type: 'city', lat: 6.7497, lng: 125.3572 },
    ],
  },
  {
    name: 'Davao Occidental',
    region: 'Mindanao',
    places: [{ name: 'Malita', type: 'municipality', lat: 6.4097, lng: 125.6164 }],
  },
  {
    name: 'Davao Oriental',
    region: 'Mindanao',
    places: [{ name: 'Mati City', type: 'city', lat: 6.955, lng: 126.2167 }],
  },
  {
    name: 'Dinagat Islands',
    region: 'Mindanao',
    places: [{ name: 'San Jose (DI)', type: 'municipality', lat: 10.0089, lng: 125.5706 }],
  },
  {
    name: 'Lanao del Norte',
    region: 'Mindanao',
    places: [
      { name: 'Iligan', type: 'city', lat: 8.228, lng: 124.2452 },
      { name: 'Tubod', type: 'municipality', lat: 8.0558, lng: 123.7908 },
    ],
  },
  {
    name: 'Lanao del Sur',
    region: 'Mindanao',
    places: [{ name: 'Marawi', type: 'city', lat: 8.0, lng: 124.2917 }],
  },
  {
    name: 'Maguindanao del Norte',
    region: 'Mindanao',
    places: [{ name: 'Cotabato City', type: 'city', lat: 7.2236, lng: 124.2464 }],
  },
  {
    name: 'Maguindanao del Sur',
    region: 'Mindanao',
    places: [{ name: 'Buluan', type: 'municipality', lat: 6.7167, lng: 124.7833 }],
  },
  {
    name: 'Misamis Occidental',
    region: 'Mindanao',
    places: [
      { name: 'Oroquieta', type: 'city', lat: 8.4858, lng: 123.8047 },
      { name: 'Ozamiz', type: 'city', lat: 8.1483, lng: 123.8406 },
    ],
  },
  {
    name: 'Misamis Oriental',
    region: 'Mindanao',
    places: [
      { name: 'Cagayan de Oro', type: 'city', lat: 8.4542, lng: 124.6319 },
      { name: 'Gingoog', type: 'city', lat: 8.8211, lng: 125.1031 },
    ],
  },
  {
    name: 'Sarangani',
    region: 'Mindanao',
    places: [{ name: 'Alabel', type: 'municipality', lat: 6.1014, lng: 125.2886 }],
  },
  {
    name: 'South Cotabato',
    region: 'Mindanao',
    places: [
      { name: 'General Santos', type: 'city', lat: 6.1164, lng: 125.1716 },
      { name: 'Koronadal', type: 'city', lat: 6.5008, lng: 124.8469 },
    ],
  },
  {
    name: 'Sultan Kudarat',
    region: 'Mindanao',
    places: [{ name: 'Tacurong', type: 'city', lat: 6.6928, lng: 124.6764 }],
  },
  {
    name: 'Sulu',
    region: 'Mindanao',
    places: [{ name: 'Jolo', type: 'municipality', lat: 6.0522, lng: 121.0022 }],
  },
  {
    name: 'Surigao del Norte',
    region: 'Mindanao',
    places: [
      { name: 'Surigao City', type: 'city', lat: 9.789, lng: 125.495 },
      { name: 'Siargao (Dapa)', type: 'municipality', lat: 9.7589, lng: 126.0531 },
    ],
  },
  {
    name: 'Surigao del Sur',
    region: 'Mindanao',
    places: [
      { name: 'Tandag', type: 'city', lat: 9.0783, lng: 126.1986 },
      { name: 'Bislig', type: 'city', lat: 8.2117, lng: 126.3197 },
    ],
  },
  {
    name: 'Tawi-Tawi',
    region: 'Mindanao',
    places: [{ name: 'Bongao', type: 'municipality', lat: 5.0292, lng: 119.7731 }],
  },
  {
    name: 'Zamboanga del Norte',
    region: 'Mindanao',
    places: [
      { name: 'Dipolog', type: 'city', lat: 8.5833, lng: 123.3417 },
      { name: 'Dapitan', type: 'city', lat: 8.6542, lng: 123.4239 },
    ],
  },
  {
    name: 'Zamboanga del Sur',
    region: 'Mindanao',
    places: [
      { name: 'Zamboanga City', type: 'city', lat: 6.9214, lng: 122.079 },
      { name: 'Pagadian', type: 'city', lat: 7.8258, lng: 123.437 },
    ],
  },
  {
    name: 'Zamboanga Sibugay',
    region: 'Mindanao',
    places: [{ name: 'Ipil', type: 'municipality', lat: 7.7844, lng: 122.5861 }],
  },
];

export const TOTAL_PROVINCES_COUNT = PH_PROVINCES.length; // 82 (Metro Manila + 81 provinces)
export const TOTAL_PLACES_COUNT = PH_PROVINCES.reduce(
  (sum, p) => sum + p.places.length,
  0
);
