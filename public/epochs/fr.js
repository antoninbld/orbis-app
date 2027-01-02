// Libellés français des deux fonds historiques, chargés à la demande.
const names = {
  "Beaver Lake Cree": "Cris de Beaver Lake",
  "Big Stone Cree": "Cris de Big Stone",
  "Sturgeon Lake Cree": "Cris de Sturgeon Lake",
  "Moose Cree": "Cris de Moose Factory",
  "New River Shasta": "Shastas de la New River",
  "White Mountain Apache": "Apaches des Montagnes Blanches",
  "San Carlos Apache": "Apaches de San Carlos",
  "Shoalwater Bay": "Baie de Shoalwater",
  "Me-Wuk (Lake Miwok)": "Miwoks du lac",
  "Me-Wuk (Bay Miwok)": "Miwoks de la baie",
  "Cape Fear": "Cap Fear",
  "Kelly Lake Metis Settlement Society": "Métis de Kelly Lake",
  "Taku River Tlingit": "Tlingits de la rivière Taku",
  "Te’mexw Treaty Association": "Association du traité Te’mexw",
  "Hul'qumi'num Treaty Group": "Groupe du traité Hul’qumi’num",
  "White River-Kluane": "Rivière Blanche et Kluane",
  "Salmon River": "Rivière Salmon",
  "Pit River": "Rivière Pit",
  "Italy/Sardinia": "Italie",
  Togoland: "Togo allemand",
  "       ": "Territoire non renseigné",
  "Aboriginal Tasmanians": "Aborigènes de Tasmanie",
  "Acadian Peninsula (UK)": "Péninsule acadienne · Royaume-Uni",
  Africa: "Afrique",
  Ainu: "Aïnous",
  Ainus: "Aïnous",
  Air: "Aïr",
  "Akimel O'odham (Upper Pima)": "Akimel O’odham",
  Albania: "Albanie",
  Algeria: "Algérie",
  "Algeria (FR)": "Algérie française",
  "Algeria (France)": "Algérie · France",
  Algiers: "Alger",
  "Almohad Caliphate": "Califat almohade",
  "Amazon hunter-gatherers": "Chasseurs-cueilleurs d’Amazonie",
  "Andean hunter-gatherers": "Chasseurs-cueilleurs des Andes",
  "Andean states and chiefdoms": "États et chefferies des Andes",
  Andorra: "Andorre",
  "Angevin Empire": "Empire Plantagenêt",
  "Anglo-Egyptian Sudan": "Soudan anglo-égyptien",
  "Angola (Portugal)": "Angola · Portugal",
  "Antigua and Barbuda": "Antigua-et-Barbuda",
  Arabia: "Arabie",
  "Arabia (Nejd)": "Nedjd",
  Arabs: "Arabes",
  Aragón: "Aragon",
  "Arakan (Indian princely state)": "État princier d’Arakan",
  "Arara of Volta Grande": "Arara de Volta Grande",
  "Arctic marine mammal hunters":
    "Chasseurs de mammifères marins de l’Arctique",
  Argentina: "Argentine",
  Armenia: "Arménie",
  Asante: "Ashanti",
  "Aseniwuche Winewak (Rocky Mountain)": "Aseniwuche Winewak des Rocheuses",
  Assiniboin: "Assiniboines",
  "Astrakhan Khanate": "Khanat d’Astrakhan",
  Athabascan: "Athapascans",
  Athabaskan: "Athapascans",
  "Ato trading confederacy": "Confédération commerciale ato",
  Australia: "Australie",
  Austria: "Autriche",
  "Austria Hungary": "Autriche-Hongrie",
  "Austria-Hungary": "Autriche-Hongrie",
  "Austrian Netherlands": "Pays-Bas autrichiens",
  "Awaeté (Asurini of the Xingu)": "Awaeté (Asurini du Xingu)",
  "Aymara kingdoms": "Royaumes aymaras",
  Azerbaijan: "Azerbaïdjan",
  Baden: "Bade",
  "Bahamas (UK)": "Bahamas · Royaume-Uni",
  Bahrain: "Bahreïn",
  "Baltic tribes": "Peuples baltes",
  "Bantu peoples": "Peuples bantous",
  Barbados: "Barbade",
  "Barbados (UK)": "Barbade · Royaume-Uni",
  "Batavian Republic": "République batave",
  Bavaria: "Bavière",
  "Belarus (Byelorussia)": "Biélorussie",
  Belgium: "Belgique",
  Bengal: "Bengale",
  Benin: "Bénin",
  "Berber Tribes": "Peuples berbères",
  "Beylik of Aydin": "Beylicat d’Aydın",
  Bhutan: "Bhoutan",
  Blackfoot: "Pieds-Noirs",
  "Blue Horde": "Horde bleue",
  Bokhara: "Boukhara",
  "Bokhara Khanate": "Khanat de Boukhara",
  Bolivia: "Bolivie",
  "Borgu States": "États du Borgou",
  Bosnia: "Bosnie",
  "Bosnia and Herzegovina": "Bosnie-Herzégovine",
  "Bosnia-Herzegovina": "Bosnie-Herzégovine",
  Brandenburg: "Brandebourg",
  Brazil: "Brésil",
  Bremen: "Brême",
  Britany: "Bretagne",
  "British American colonies": "Colonies britanniques d’Amérique",
  "British Bechuanaland": "Bechuanaland britannique",
  "British Cameroons": "Cameroun britannique",
  "British East Africa": "Afrique orientale britannique",
  "British Protectorate": "Protectorat britannique",
  "British Somaliland": "Somalie britannique",
  "British Somaliland (Somaliland Republic)": "Somalie britannique",
  "British Togoland": "Togo britannique",
  "Buglé and Ngäbé": "Buglé et Ngäbé",
  "Bukara Khanate": "Khanat de Boukhara",
  "Bulgar Khanate": "Khanat bulgare",
  Bulgaria: "Bulgarie",
  Burgandy: "Bourgogne",
  "Burkina Faso (Upper Volta)": "Haute-Volta",
  "Burmese kingdoms": "Royaumes birmans",
  "Buwayhid Emirates": "Émirats bouyides",
  "Buyid Emirate": "Émirat bouyide",
  "Buyid dynasty": "Dynastie bouyide",
  Byelarus: "Biélorussie",
  "Byzantine Empire": "Empire byzantin",
  "Caliphate of Córdoba": "Califat de Cordoue",
  "Caloosahatchee culture": "Culture de Caloosahatchee",
  "Cambodia (Kampuchea)": "Cambodge",
  Cameroon: "Cameroun",
  "Cape Colony": "Colonie du Cap",
  "Cape Verde": "Cap-Vert",
  "Carcross/Tagish First Nation (BC)":
    "Première Nation de Carcross/Tagish (Colombie-Britannique)",
  "Carcross/Tagish First Nation (Yukon)":
    "Première Nation de Carcross/Tagish (Yukon)",
  "Caribbean hunter-gatherers": "Chasseurs-cueilleurs des Caraïbes",
  Castile: "Castille",
  Castilla: "Castille",
  "Cayuse, Umatilla and Walla Walla": "Cayuses, Umatillas et Walla Walla",
  "Celtic kingdoms": "Royaumes celtes",
  "Central African Republic": "République centrafricaine",
  "Central Pomo": "Pomo du Centre",
  "Ceylon (Dutch)": "Ceylan néerlandais",
  Chad: "Tchad",
  "Chagatai Khanate": "Khanat de Djaghataï",
  "Chalukya Empire": "Empire des Chalukya",
  "Champa City States": "Cités-États du Champa",
  Chechens: "Tchétchènes",
  Chile: "Chili",
  "Chimariko (territory)": "Territoire chimariko",
  "Chimú Empire": "Empire chimú",
  China: "Chine",
  "Chinese Warlords": "Seigneurs de la guerre chinois",
  "Chinese warlords": "Seigneurs de la guerre chinois",
  "Chiricahua Apache": "Apaches chiricahuas",
  "Chola Empire": "Empire chola",
  Chuds: "Tchoudes",
  Chukchi: "Tchouktches",
  Circassia: "Circassie",
  "Coast Salish": "Salish de la côte",
  "Coast Yuki": "Yuki de la côte",
  "Cochin China": "Cochinchine",
  Colombia: "Colombie",
  Comoros: "Comores",
  "Confederated Tribes of Grand Ronde": "Tribus confédérées de Grand Ronde",
  "Confederated Tribes of Siletz Indians": "Tribus confédérées de Siletz",
  "Confederated Tribes of Warm Springs": "Tribus confédérées de Warm Springs",
  "Confederated Villages of Lisjan": "Villages confédérés de Lisjan",
  "Congo (France)": "Congo français",
  "Congo, Democratic Republic of (Zaire)": "Congo-Kinshasa",
  "Coos, Lower Umpqua, Siuslaw": "Coos, Bas-Umpqua et Siuslaw",
  Corsica: "Corse",
  "Cote D'Ivoire": "Côte d’Ivoire",
  Cracow: "Cracovie",
  Cree: "Cris",
  "Crimean Khanate": "Khanat de Crimée",
  Croatia: "Croatie",
  "Cuba (Spain)": "Cuba · Espagne",
  "Cuman Khanates": "Khanats coumans",
  Cyprus: "Chypre",
  "Cyraneica (UK Lybia)": "Cyrénaïque britannique",
  Cyrenaica: "Cyrénaïque",
  "Czech Republic": "Tchéquie",
  Czechoslovakia: "Tchécoslovaquie",
  Darfur: "Darfour",
  "Delagoa Bay": "Baie de Delagoa",
  "Dendi Kingdom": "Royaume du Dendi",
  Denmark: "Danemark",
  "Desert hunter-gatherers": "Chasseurs-cueilleurs du désert",
  "Dodecanese Islands": "Dodécanèse",
  "Dominican Republic": "République dominicaine",
  "Dominion of Newfoundland": "Dominion de Terre-Neuve",
  "Duchy of Benevento": "Duché de Bénévent",
  "Duchy of Swabia": "Duché de Souabe",
  "Dutch Brazil": "Brésil néerlandais",
  "Dutch Formosa": "Formose néerlandaise",
  "Dutch Guiana": "Guyane néerlandaise",
  "Dutch Guinea": "Guinée néerlandaise",
  "Dutch Republic": "Provinces-Unies",
  "Dutch settlements": "Comptoirs néerlandais",
  "East Aden Protectorate": "Protectorat oriental d’Aden",
  "East Java": "Java oriental",
  "East Prussia": "Prusse-Orientale",
  "East Timor": "Timor oriental",
  "Eastern Mono/Monache": "Mono/Monache de l’Est",
  "Eastern Nehântick": "Nehântick de l’Est",
  "Eastern North American hunter-gatherers":
    "Chasseurs-cueilleurs de l’Est nord-américain",
  "Eastern Pomo": "Pomo de l’Est",
  "Eastern Shawnee (Oklahoma)": "Shawnee (Oklahoma) de l’Est",
  "Eastern Shoshone": "Shoshones de l’Est",
  Ecuador: "Équateur",
  Egypt: "Égypte",
  "El Salvador": "Salvador",
  "Electoral Hesse": "Électorat de Hesse",
  "Emirate of Bin Shal'an": "Émirat des Chaalan",
  "Emirate of Sicily": "Émirat de Sicile",
  "Emirate of the White Sheep Turks": "Émirat des Turcomans du Mouton blanc",
  England: "Angleterre",
  "England and Ireland": "Angleterre et Irlande",
  "English territory": "Territoire anglais",
  "Equatorial Guinea": "Guinée équatoriale",
  Eritrea: "Érythrée",
  "Eritrea (Italy)": "Érythrée · Italie",
  Estonia: "Estonie",
  Ethiopia: "Éthiopie",
  "Ethiopia (Italy)": "Éthiopie · Italie",
  "Far Eastern SSR": "République d’Extrême-Orient",
  "Fatimid Caliphate": "Califat fatimide",
  "Federated Malay States": "États malais fédérés",
  "Federation of Rhodesia and Nyasaland":
    "Fédération de Rhodésie et du Nyassaland",
  "Federation of South Arabia": "Fédération d’Arabie du Sud",
  "Fezzan (Frech Lybia)": "Fezzan français",
  Fiji: "Fidji",
  Finland: "Finlande",
  "Finno-Ugric taiga hunter-gatherers":
    "Chasseurs-cueilleurs finno-ougriens de la taïga",
  "First Samori Empire": "Premier empire de Samory Touré",
  Florida: "Floride",
  Frankfurt: "Francfort",
  "French Cameroons": "Cameroun français",
  "French Guyana": "Guyane française",
  "French Indo-China": "Indochine française",
  "French Polynesia": "Polynésie française",
  "French Somaliland": "Côte française des Somalis",
  "French West Africa": "Afrique-Occidentale française",
  "Fulani Empire": "Empire peul",
  "Futa Jalon": "Fouta-Djalon",
  "Futa Toro": "Fouta-Toro",
  Gambia: "Gambie",
  "Gambia, The": "Gambie",
  Geneva: "Genève",
  Genoa: "Gênes",
  Georgia: "Géorgie",
  "German Democratic Republic": "RDA",
  "German E. Africa (Tanganyika)": "Afrique orientale allemande",
  "German Federal Republic": "RFA",
  "German Solomon Islands": "Îles Salomon allemandes",
  "German Togoland": "Togo allemand",
  Germany: "Allemagne",
  "Germany (Prussia)": "Allemagne",
  "Ghaznavid Emirate": "Émirat ghaznévide",
  "Gilbert and Ellice Islands": "Îles Gilbert et Ellice",
  "Gold Coast": "Côte-de-l’Or",
  "Gold Coast (GB)": "Côte-de-l’Or britannique",
  "Golden Horde": "Horde d’or",
  Granada: "Grenade",
  "Grand Duchy of Finland": "Grand-duché de Finlande",
  "Grand Duchy of Hesse": "Grand-duché de Hesse",
  "Grand Duchy of Moscow": "Grande-principauté de Moscou",
  "Great Khanate": "Grand Khanat",
  "Great Zimbabwe": "Grand Zimbabwe",
  Greece: "Grèce",
  "Griqualand West": "Griqualand occidental",
  Guiana: "Guyane",
  Guinea: "Guinée",
  "Guinea-Bissau": "Guinée-Bissau",
  "Guinea-Bissau (Portugal)": "Guinée portugaise",
  "Guna of Madugandí": "Gunas de Madugandí",
  "Guna of Wargandí": "Gunas de Wargandí",
  "Guyana (Netherlands)": "Guyane néerlandaise",
  "Gwitch'in Settlement Region": "Territoire des Gwich’in",
  "Habsburg Netherlands": "Pays-Bas des Habsbourg",
  "Hafsid Caliphate": "Califat hafside",
  Haiti: "Haïti",
  Hamburg: "Hambourg",
  Hanover: "Hanovre",
  "Harer (Egypt)": "Harar · Égypte",
  "Hausa States": "États haoussa",
  Hawaii: "Hawaï",
  Hejaz: "Hedjaz",
  "Helvetic Republic": "République helvétique",
  Herzegovina: "Herzégovine",
  "Hesse-Darmstadt (Ducal": "Hesse-Darmstadt",
  "Hesse-Kassel (Electoral)": "Électorat de Hesse-Cassel",
  "Hindu kingdoms": "Royaumes hindous",
  "Hispaniola (Spain)": "Hispaniola · Espagne",
  "Holy Roman Empire": "Saint-Empire romain germanique",
  "Hoopa (Reservation)": "Réserve de Hoopa",
  "Huari Empire": "Empire wari",
  Hungary: "Hongrie",
  Iceland: "Islande",
  "Icelandic Commonwealth": "État libre islandais",
  "Imperial Hungary": "Royaume de Hongrie",
  "Imperial Japan": "Japon impérial",
  "Imperial Japan (Fujiwara)": "Japon des Fujiwara",
  "Inca Empire": "Empire inca",
  India: "Inde",
  Indonesia: "Indonésie",
  "Iran (Persia)": "Iran",
  Iraq: "Irak",
  Ireland: "Irlande",
  "Islamic and Hindu states": "États musulmans et hindous",
  "Islamic city-states": "Cités-États musulmanes",
  Israel: "Israël",
  "Italian Somaliland": "Somalie italienne",
  Italy: "Italie",
  "Ivory Coast": "Côte d’Ivoire",
  Jamaica: "Jamaïque",
  "Jamaica (UK)": "Jamaïque · Royaume-Uni",
  "Jammu and Kashmir": "Jammu-et-Cachemire",
  Japan: "Japon",
  "Japan (Warring States)": "Japon de l’époque Sengoku",
  "Jicarilla Apache": "Apaches jicarillas",
  Jordan: "Jordanie",
  "Kalinago (Island Carib)": "Kalinagos (Caraïbes insulaires)",
  "Kalmar Union": "Union de Kalmar",
  Kamerun: "Cameroun allemand",
  "Kara Khitai Khaganate": "Khanat des Kara-Khitans",
  Karelians: "Caréliens",
  "Kashmir (North, Azad)": "Cachemire de l’Azad",
  "Kashmir and Ladakh": "Cachemire et Ladakh",
  "Kazan Khanate": "Khanat de Kazan",
  "Khanate of Sibir": "Khanat de Sibir",
  "Khiva Khanate": "Khanat de Khiva",
  "Khmer Empire": "Empire khmer",
  "Khwarazmian dynasty": "Dynastie des Khwarezmchahs",
  "Kimek-Kipchak khaganate": "Khanat kimek-kiptchak",
  "Kingdom of Brazil": "Royaume du Brésil",
  "Kingdom of France": "Royaume de France",
  "Kingdom of Georgia": "Royaume de Géorgie",
  "Kingdom of Hawaii": "Royaume d’Hawaï",
  "Kingdom of Hungary": "Royaume de Hongrie",
  "Kingdom of Ireland": "Royaume d’Irlande",
  "Kingdom of Naples": "Royaume de Naples",
  "Kingdom of Pagan": "Royaume de Pagan",
  "Kingdom of Sardinia": "Royaume de Sardaigne",
  "Kingdom of the Two Sicilies": "Royaume des Deux-Siciles",
  "Kong Empire": "Empire de Kong",
  Korea: "Corée",
  "Korea, Democratic People's Republic of": "Corée du Nord",
  "Korea, People's Republic of": "Corée du Nord",
  "Korea, Republic of": "Corée du Sud",
  "Kuril Islands": "Îles Kouriles",
  Kuwait: "Koweït",
  "Kyivan Rus": "Rus’ de Kiev",
  "Kyrgyz Republic": "Kirghizistan",
  "Kō Hawaiʻi Paeʻāina (Hawaiian Kingdom)": "Archipel d’Hawaï",
  "Laotian states": "États laotiens",
  Latvia: "Lettonie",
  Lebanon: "Liban",
  Libya: "Libye",
  "Libya (IT)": "Libye italienne",
  Lithuania: "Lituanie",
  Lombardy: "Lombardie",
  Louisiana: "Louisiane",
  "Lower Chinook": "Chinooks du Bas-Columbia",
  "Lower Tohono O’odham (Lower Pima)": "Pimas du Bas-Pays",
  Lucca: "Lucques",
  Luisiana: "Louisiane",
  "M?ori": "Māori",
  Macedonia: "Macédoine",
  "Macedonia (FYROM/North Macedonia)": "Macédoine",
  "Madagascar (France)": "Madagascar · France",
  "Madagascar (Malagasy)": "Madagascar",
  "Mahratta states": "États marathes",
  Malays: "Malais",
  Malaysia: "Malaisie",
  "Malaysian Islamic states": "États malais musulmans",
  Malta: "Malte",
  "Mamluke Sultanate": "Sultanat mamelouk",
  Manchuria: "Mandchourie",
  "Mandan, Hidatsa, and Arikara": "Mandans, Hidatsas et Arikaras",
  "Mandatory Palestine (GB)": "Palestine mandataire",
  Maori: "Māori",
  Maoris: "Māori",
  "Martinique (France)": "Martinique · France",
  "Massachusetts Bay": "Baie du Massachusetts",
  Mauritania: "Mauritanie",
  Mauritius: "Maurice",
  "Maya city-states": "Cités-États mayas",
  "Me-Wuk (Central Sierra Miwok)": "Miwoks de la Sierra du Centre",
  "Me-Wuk (Coast Miwok)": "Miwoks de la côte",
  "Me-Wuk (Northern Sierra Miwok)": "Miwoks de la Sierra du Nord",
  "Me-Wuk (Southern Sierra Miwok)": "Miwoks de la Sierra du Sud",
  "Mecklenburg-Schwerin": "Mecklembourg-Schwerin",
  "Mecklenburg-Strelitz": "Mecklembourg-Strelitz",
  "Merina Kingdom": "Royaume mérina",
  "Mescalero Apache": "Apaches mescaleros",
  "Mesoamerican city-states and chiefdoms":
    "Cités-États et chefferies de Mésoamérique",
  "Mesopotamia (GB)": "Mésopotamie britannique",
  Mexico: "Mexique",
  "Middag Kingdom": "Royaume de Middag",
  "Milano (Austria)": "Milan autrichien",
  "Ming Chinese Empire": "Empire Ming",
  "Ming Empire": "Empire Ming",
  "Mississaugas of the Credit First Nation":
    "Première Nation des Mississaugas de Credit",
  "Mixtec Empire": "Empire mixtèque",
  Modena: "Modène",
  Moldova: "Moldavie",
  "Mon state": "État môn",
  "Mongol Empire": "Empire mongol",
  Mongolia: "Mongolie",
  "Montagnais Innu": "Innus",
  Montenegro: "Monténégro",
  Morocco: "Maroc",
  "Morocco (France)": "Maroc · France",
  "Mosquito Coast": "Côte des Mosquitos",
  "Mossi States": "Royaumes mossis",
  "Mount Tabor Indian Community": "Communauté autochtone de Mount Tabor",
  "Mountain Maidu": "Maidus des montagnes",
  "Mountain Métis": "Métis des montagnes",
  "Mozambique (Portugal)": "Mozambique · Portugal",
  "Mughal Empire": "Empire moghol",
  Muscat: "Mascate",
  "Muscat and Oman": "Mascate et Oman",
  "Myanmar (Burma)": "Myanmar (Birmanie)",
  "Mysore (Indian princely state)": "État princier de Mysore",
  "NWT Métis Nation": "Nation métisse des Territoires du Nord-Ouest",
  Namibia: "Namibie",
  "Nan Chao": "Nanzhao",
  "Ndee/Nnēē: (Western Apache)": "Apaches de l’Ouest",
  "Ndé Kónitsąąíí Gokíyaa (Lipan Apache)": "Apaches lipans",
  Nejd: "Nedjd",
  Nepal: "Népal",
  Netherlands: "Pays-Bas",
  "Netherlands Antilles": "Antilles néerlandaises",
  "New Amsterdam": "Nouvelle-Amsterdam",
  "New Caledonia and Dependencies": "Nouvelle-Calédonie et dépendances",
  "New France": "Nouvelle-France",
  "New Guinea (German New Guinea) (Kaiser Wilhelmsland)":
    "Nouvelle-Guinée allemande",
  "New Hebrides": "Nouvelles-Hébrides",
  "New South Wales": "Nouvelle-Galles du Sud",
  "New South Wales (UK)": "Nouvelle-Galles du Sud · Royaume-Uni",
  "New Zealand": "Nouvelle-Zélande",
  "Newe (Western Shoshone)": "Shoshones de l’Ouest",
  Newfoundland: "Terre-Neuve",
  "Nez Perce": "Nez-Percés",
  "Niitsítpiis-stahkoii ᖹᐟᒧᐧᐨᑯᐧ ᓴᐦᖾᐟ (Blackfoot / Niitsítapi ᖹᐟᒧᐧᒣᑯ)":
    "Pieds-Noirs (Niitsítapi)",
  "Nimiipuu (Nez Perce)": "Nimiipuu (Nez-Percés)",
  "Nizam's Dominions": "États du nizam d’Hyderabad",
  "Nogai Horde": "Horde nogaï",
  "North American Pacific foraging, hunting and fishing peoples":
    "Peuples de la côte pacifique nord-américaine",
  "Northeastern Pomo": "Pomo du Nord-Est",
  "Northeastern Rhodesia": "Rhodésie du Nord-Est",
  "Northern Nigeria": "Nigeria du Nord",
  "Northern Paiute": "Païutes du Nord",
  "Northern Pomo": "Pomo du Nord",
  "Northern Rhodesia": "Rhodésie du Nord",
  "Northern Territory (UK)": "Territoire du Nord · Royaume-Uni",
  "Northern Yuki": "Yuki du Nord",
  "Northwestern Rhodesia": "Rhodésie du Nord-Ouest",
  Norway: "Norvège",
  "Numu (Northern Paiute)": "Païutes du Nord",
  "Nuwuvi (Southern Paiute)": "Païutes du Sud",
  "Oil Rivers Protectorate": "Protectorat des Rivières de l’Huile",
  "Oirat Confederation": "Confédération oïrate",
  Oldenburg: "Oldenbourg",
  "Oman (British Raj)": "Oman · influence britannique",
  "Orange Free State": "État libre d’Orange",
  "Other Rus Principalities": "Autres principautés de la Rus’",
  "Ottoman Empire": "Empire ottoman",
  "Ottoman Sultanate": "Sultanat ottoman",
  Palatinate: "Palatinat",
  "Paleo-Siberian hunter-gatherers": "Chasseurs-cueilleurs paléosibériens",
  "Pampas cultures": "Cultures de la Pampa",
  "Pandya state": "Royaume pandya",
  "Papal States": "États pontificaux",
  Papua: "Papouasie",
  "Papua New Guinea": "Papouasie-Nouvelle-Guinée",
  Papuans: "Papous",
  Parma: "Parme",
  Peru: "Pérou",
  Peshemegs: "Petchénègues",
  Piedmont: "Piémont",
  "Plain bison hunters": "Chasseurs de bisons des Plaines",
  "Plains Miwok": "Miwoks des plaines",
  "Plateau fichers and hunter gatherers":
    "Pêcheurs et chasseurs-cueilleurs du Plateau",
  Poland: "Pologne",
  "Poland-Lithuania": "Pologne-Lituanie",
  "Polish–Lithuanian Commonwealth": "République des Deux Nations",
  Polynesians: "Polynésiens",
  Pomerania: "Poméranie",
  "Portuguese Brazil": "Brésil portugais",
  "Portuguese East Africa": "Afrique orientale portugaise",
  "Portuguese Guinea": "Guinée portugaise",
  "Post-Ming Warlords": "Seigneurs de la guerre après les Ming",
  "Principality of Galicia-Volhynia": "Principauté de Galicie-Volhynie",
  "Principality of Kyiv": "Principauté de Kiev",
  "Principality of Novgorod": "Principauté de Novgorod",
  "Principality of Vladimir-Suzdal": "Principauté de Vladimir-Souzdal",
  "Principality of Wallachia": "Principauté de Valachie",
  Prussians: "Prussiens",
  "Puerto Rico": "Porto Rico",
  "Pyu state": "État pyu",
  "Quazaq Khanate": "Khanat kazakh",
  "Queensland (UK)": "Queensland · Royaume-Uni",
  "Quuiich (Lower Umpqua)": "Quuiich (Bas-Umpqua)",
  Rajastan: "Rajasthan",
  "Rajput kingdoms": "Royaumes rajputs",
  "Rattanakosin Kingdom": "Royaume de Rattanakosin",
  "Republic of Kraków": "Ville libre de Cracovie",
  "Republic of Turkey": "République de Turquie",
  "Republic of the Seven Zenden": "République des Sept-Dizains",
  Reunion: "La Réunion",
  Rhodesia: "Rhodésie",
  "Rift Valley States": "États de la vallée du Rift",
  "Rio De Oro": "Río de Oro",
  Rumania: "Roumanie",
  Russia: "Russie",
  "Russia (Soviet Union)": "Russie",
  "Rwanda (Belgium)": "Rwanda · Belgique",
  "Rwanda-Urundi": "Ruanda-Urundi",
  "Saar Protectorate": "Protectorat de la Sarre",
  "Sabah (North Borneo)": "Bornéo du Nord",
  "Sac and Fox (Oklahoma)": "Sacs et Renards (Oklahoma)",
  "Safavid Empire": "Empire safavide",
  "Sahtu Dene and Metis": "Dénés et Métis du Sahtu",
  "Saint Barthelemy": "Saint-Barthélemy",
  "Saint Kitts and Nevis": "Saint-Christophe-et-Niévès",
  "Saint Kitts and Nevis (UK)": "Saint-Christophe-et-Niévès · Royaume-Uni",
  "Saint Lucia": "Sainte-Lucie",
  "Saint Martin": "Saint-Martin",
  "Saint Vincent and the Grenadines": "Saint-Vincent-et-les-Grenadines",
  "Sakhalin (RU)": "Sakhaline russe",
  "Salish & Kootenai Tribes": "Salish et Kootenai",
  "San Marino": "Saint-Marin",
  "Santo Domingo (Spain)": "Saint-Domingue · Espagne",
  Sardinia: "Sardaigne",
  "Sardinia-Piedmont": "Piémont",
  "Saudi Arabia": "Arabie saoudite",
  "Sauk and Meskwaki": "Sauks et Meskwakis",
  "Savanna hunter-gatherers": "Chasseurs-cueilleurs de la savane",
  Savoy: "Savoie",
  "Saxe-Altenburg": "Saxe-Altenbourg",
  "Saxe-Coburg-Gotha": "Saxe-Cobourg et Gotha",
  "Saxe-Coburg-Saalfeld": "Saxe-Cobourg-Saalfeld",
  "Saxe-Gotha-Altenberg": "Saxe-Gotha-Altenbourg",
  "Saxe-Hildburgchausen": "Saxe-Hildburghausen",
  Saxony: "Saxe",
  "Schaumburg Lippe": "Schaumbourg-Lippe",
  "Schaumburg-Lippe": "Schaumbourg-Lippe",
  Scotland: "Écosse",
  "Second Samori Empire": "Second empire de Samory Touré",
  Segu: "Ségou",
  "Seljuk Caliphate": "Empire seldjoukide",
  "Seminole Tribe of Florida (Big Cypress Reservation)":
    "Séminoles de Floride · Big Cypress",
  "Seminole Tribe of Florida (Brighton Reservation)":
    "Séminoles de Floride · Brighton",
  "Seminole Tribe of Florida (Hollywood Reservation)":
    "Séminoles de Floride · Hollywood",
  "Seminole Tribe of Florida (Immokalee Reservation)":
    "Séminoles de Floride · Immokalee",
  "Seminole Tribe of Florida (Tampa Reservation)":
    "Séminoles de Floride · Tampa",
  Senegal: "Sénégal",
  "Senegal (FR)": "Sénégal français",
  Serbia: "Serbie",
  "Shan states": "États shan",
  "Shogun Japan (Kamakura)": "Shogunat de Kamakura",
  Siberians: "Sibériens",
  Sicily: "Sicile",
  "Sikkim (Indian princely state)": "État princier du Sikkim",
  Singapore: "Singapour",
  "Sinhalese kingdom": "Royaume cinghalais",
  "Sinhalese kingdoms": "Royaumes cinghalais",
  "Sivuqaq (St. Lawrence Island) Yupik": "Yupiks de l’île Saint-Laurent",
  "Skaruhreh/Tuscarora (North Carolina)": "Tuscaroras de Caroline du Nord",
  Slovakia: "Slovaquie",
  Slovenia: "Slovénie",
  "Sokoto Caliphate": "Califat de Sokoto",
  "Solomon Islands": "Îles Salomon",
  Somalia: "Somalie",
  "Song Empire": "Empire Song",
  Songhai: "Songhaï",
  "South Africa": "Afrique du Sud",
  "South Australia": "Australie-Méridionale",
  "South Australia (UK)": "Australie-Méridionale · Royaume-Uni",
  "South Carolina": "Caroline du Sud",
  "South Russia": "Russie méridionale",
  "Southeastern Pomo": "Pomo du Sud-Est",
  "Southern Cameroon": "Cameroun méridional",
  "Southern Nigeria": "Nigeria du Sud",
  "Southern Paiute": "Païutes du Sud",
  "Southern Pomo": "Pomo du Sud",
  "Southern Rhodesia": "Rhodésie du Sud",
  "Southern Sakhalin Island": "Sakhaline du Sud",
  Spain: "Espagne",
  "Spanish Guinea": "Guinée espagnole",
  "Spanish Morocco": "Maroc espagnol",
  "Spanish Sahara": "Sahara espagnol",
  "Spanish West Africa": "Afrique occidentale espagnole",
  "Sri Lanka (Ceylon)": "Ceylan",
  "Srivijaya Empire": "Empire de Srivijaya",
  "Straits Settlements": "Établissements des Détroits",
  "Subarctic forest hunter-gatherers":
    "Chasseurs-cueilleurs des forêts subarctiques",
  Sudan: "Soudan",
  "Sultanate of Damagaram": "Sultanat du Damagaram",
  "Sultanate of Delhi": "Sultanat de Delhi",
  "Sultanate of Utetera": "Sultanat d’Utetera",
  "Sultanate of Zanzibar": "Sultanat de Zanzibar",
  "Sultinate of Zanzibar": "Sultanat de Zanzibar",
  Surinam: "Suriname",
  Swabia: "Souabe",
  "Swaziland (Eswatini)": "Swaziland",
  Sweden: "Suède",
  "Swiss Confederation": "Confédération suisse",
  Switzerland: "Suisse",
  Syria: "Syrie",
  "Syria (France)": "Syrie · France",
  Sámi: "Samis",
  Taino: "Taïnos",
  Taiwan: "Taïwan",
  "Taiwanese Tribes": "Peuples autochtones de Taïwan",
  Tajikistan: "Tadjikistan",
  "Tamaulipeco tribes": "Peuples du Tamaulipas",
  "Tamien Nation": "Nation tamienne",
  "Tanzania (Tanganyika)": "Tanganyika",
  "Tanzania, United Republic of": "Tanzanie",
  Tasmania: "Tasmanie",
  "Tasmanian hunter-gatherers": "Chasseurs-cueilleurs de Tasmanie",
  "Teslin Tlingit Council (BC)":
    "Conseil tlingit de Teslin (Colombie-Britannique)",
  "Teslin Tlingit Council (Yukon)": "Conseil tlingit de Teslin (Yukon)",
  "Teutonic Knights": "Ordre Teutonique",
  Thailand: "Thaïlande",
  Thuringia: "Thuringe",
  "Tiahuanaco Empire": "Empire de Tiwanaku",
  "Timurid Emirates": "Émirats timourides",
  "Timurid Empire": "Empire timouride",
  "Tokugawa shogunate": "Shogunat Tokugawa",
  "Toltec Empire": "Empire toltèque",
  Trebizond: "Trébizonde",
  "Trinidad and Tobago": "Trinité-et-Tobago",
  "Tripolitana (UK Lybia)": "Tripolitaine britannique",
  Tripolitania: "Tripolitaine",
  "Trucial Oman": "États de la Trêve",
  "Tsardom of Muscovy": "Tsarat de Russie",
  "Tuareg Nomadic Tribes": "Touaregs nomades",
  "Tukular Caliphate": "Empire toucouleur",
  "Tungusic Tribes": "Peuples toungouses",
  Tunisia: "Tunisie",
  Turan: "Touran",
  Turkey: "Turquie",
  "Turkey (Ottoman Empire)": "Empire ottoman",
  "Turkish Cypriot-administered area":
    "Zone sous administration chypriote turque",
  Turkmenistan: "Turkménistan",
  "Turks and Caicos Islands": "Îles Turques-et-Caïques",
  Tuscany: "Toscane",
  "Tuʻi Tonga Empire": "Empire des Tuʻi Tonga",
  Uganda: "Ouganda",
  "Unfederated Malay States": "États malais non fédérés",
  "Union of South Africa": "Union sud-africaine",
  "United Arab Emirates": "Émirats arabes unis",
  "United Kingdom": "Royaume-Uni",
  "United States Virgin Islands": "Îles Vierges américaines",
  "United States of America": "États-Unis",
  "Upper Kuskokwim": "Haut Kuskokwim",
  "Upper Tanana": "Haut Tanana",
  Uzbekistan: "Ouzbékistan",
  Venetia: "Vénétie",
  Venice: "Venise",
  "Victoria (UK)": "Victoria · Royaume-Uni",
  "Vietnam (Annam/Cochin China/Tonkin)": "Viêt Nam",
  "Vietnam, Democratic Republic of": "Nord-Viêt Nam",
  "Vietnam, Republic of": "Sud-Viêt Nam",
  "Virgin Islands (Danemark)": "Îles Vierges danoises",
  "Virgin Islands (UK)": "Îles Vierges britanniques",
  Virginia: "Virginie",
  "Volga Bulgars": "Bulgares de la Volga",
  "Wabanaki (Dawnland Confederacy)": "Confédération Wabanaki",
  Wadai: "Ouaddaï",
  "Wadai Empire": "Empire du Ouaddaï",
  "Walbis Bay": "Walvis Bay",
  "Wallis and Futuna Islands": "Wallis-et-Futuna",
  "Wasco and Wishram": "Wasco et Wishram",
  "Wassoulou Empire": "Empire du Wassoulou",
  "Watassid Morocco": "Maroc wattasside",
  "Wattasid Caliphate": "Maroc wattasside",
  "West African cereal farmers":
    "Cultivateurs de céréales d’Afrique de l’Ouest",
  "West Bank": "Cisjordanie",
  "West Irian (Dutch New Guinea)": "Nouvelle-Guinée néerlandaise",
  "Western Australia": "Australie-Occidentale",
  "Western Australia (UK)": "Australie-Occidentale · Royaume-Uni",
  "Western Mono/Monache": "Mono/Monache de l’Ouest",
  "Western Nehântick": "Nehântick de l’Ouest",
  "White Horde": "Horde blanche",
  "White Russia": "Biélorussie",
  "Wintʰu• Po•m (Northern Wintu)": "Wintu du Nord",
  Wolfenbuttel: "Wolfenbüttel",
  "Woodland Cree": "Cris des bois",
  "Yemen (Arab Republic of Yemen)": "Yémen du Nord",
  "Yemen (UK)": "Yémen · Royaume-Uni",
  "Yemen, People's Republic of": "Yémen du Sud",
  Yugoslavia: "Yougoslavie",
  Yukagir: "Youkaguirs",
  "Yup'ik & Cup'ik": "Yup’ik et Cup’ik",
  "Zaire (Belgium)": "Congo belge",
  Zambia: "Zambie",
  "Zapotec Empire": "Empire zapotèque",
  "Zayyanid Caliphate": "Royaume zianide de Tlemcen",
  "Zimbabwe (Rhodesia)": "Rhodésie",
  Zulu: "Zoulous",
  Zululand: "Pays zoulou",
  "[Gáuigú (Kiowa)": "Gáuigú (Kiowas)",
  "central Asian khanates": "Khanats d’Asie centrale",
  "minor Hindu and Buddhist kingdoms": "Petits royaumes hindous et bouddhistes",
  "minor Hindu and Buddhist states": "Petits États hindous et bouddhistes",
  "ᏣᎳᎫᏪᏘᏱ Tsalaguwetiyi (Cherokee, East)": "Cherokees de l’Est",
  "ᓀᐦᐃᔭᐤ ᐊᐢᑭᕀ Nêhiyaw-Askiy (Plains Cree)": "Cris des plaines",
  "𐓏𐒰𐓓𐒰𐓓𐒷  𐒼𐓂𐓊𐒻  𐓆𐒻𐒿𐒷  𐓀𐒰^𐓓𐒰^(Osage)": "Osages",
};

// Les séries emploient parfois un nom unique pour plusieurs régimes.
// Les dates CShapes mondiales décrivent la situation au 31 décembre.
function congo(year) {
  if (year < 1908) return "État indépendant du Congo";
  if (year < 1960) return "Congo belge";
  if (year < 1966) return "Congo-Léopoldville";
  return year >= 1971 && year < 1997 ? "Zaïre" : "Congo-Kinshasa";
}

export function nameFr(source, year, longitude) {
  const title = Object.hasOwn(names, source) ? names[source] : source.trim();
  switch (source) {
    case "Germany":
      if (year < 1867) return "Prusse";
      if (year < 1871) return "Confédération de l’Allemagne du Nord";
      break;
    case "Austria-Hungary":
      return year < 1867 ? "Empire d’Autriche" : "Autriche-Hongrie";
    case "Russia (Soviet Union)":
    case "Russia":
    case "URSS":
      if (year < 1917) return "Empire russe";
      if (year < 1922) return "Russie soviétique";
      return year < 1991 ? "URSS" : "Russie";
    // En 1930 le fond réutilise ces noms sur des polygones soviétiques.
    case "White Russia":
      return year === 1930 ? "URSS" : "Biélorussie";
    case "Far Eastern SSR":
      return year === 1930 ? "Extrême-Orient soviétique" : title;
    case "Turkey (Ottoman Empire)":
      return year < 1923 ? "Empire ottoman" : "Turquie";
    case "Iran (Persia)":
      return year < 1935 ? "Perse" : "Iran";
    case "Congo, Democratic Republic of (Zaire)":
      return congo(year);
    case "Congo":
      if (year <= 1880 || (year === 1900 && longitude < 15))
        return "Royaume du Kongo";
      if (longitude > 20) return congo(year);
      return year < 1960 ? "Congo français" : "Congo-Brazzaville";
    case "Zimbabwe (Rhodesia)":
      if (year >= 1980) return "Zimbabwe";
      return year >= 1965 ? "Rhodésie" : "Rhodésie du Sud";
    case "Burkina Faso (Upper Volta)":
      return year < 1984 ? "Haute-Volta" : "Burkina Faso";
    case "Tanzania (Tanganyika)":
      if (year <= 1918) return "Afrique orientale allemande";
      return year < 1964 ? "Tanganyika" : "Tanzanie";
    case "Yemen (Arab Republic of Yemen)":
      return year >= 1990 ? "Yémen" : "Yémen du Nord";
    case "Sri Lanka (Ceylon)":
      return year < 1972 ? "Ceylan" : "Sri Lanka";
    case "East Timor":
      return year < 1975 ? "Timor portugais" : "Timor oriental";
    case "Vietnam, Democratic Republic of":
      return year >= 1975 ? "Viêt Nam" : title;
    case "Vietnam (Annam/Cochin China/Tonkin)":
      return year < 1945 ? "Annam, Cochinchine et Tonkin" : title;
    case "West Irian (Dutch New Guinea)":
      return year >= 1962 ? "Nouvelle-Guinée occidentale" : title;
    case "Sabah (North Borneo)":
      return year >= 1963 ? "Sabah" : title;
  }
  switch (title) {
    case "Royaume de Naples":
      if (year >= 1816 && year < 1861) return "Royaume des Deux-Siciles";
      break;
    case "France":
      if (year < 1792 || (year >= 1815 && year < 1848))
        return "Royaume de France";
      if (year >= 1852 && year < 1870) return "Second Empire français";
      break;
    case "Allemagne":
      if (year >= 1871 && year < 1918) return "Empire allemand";
      if (year >= 1919 && year < 1933) return "République de Weimar";
      break;
    case "Royaume-Uni":
      if (longitude < -80 && longitude > -90)
        return "Établissements britanniques du Belize";
      if (year < 1801) return "Grande-Bretagne";
      break;
    case "Pays-Bas":
      if (year < 1795) return "Provinces-Unies";
      break;
    case "Pologne":
      if (year === 1783) return "République des Deux Nations";
      break;
    case "Italie":
      if (year >= 1861 && year < 1946) return "Royaume d’Italie";
      break;
    case "Iran":
      if (year < 1935) return "Perse";
      break;
    case "Chine":
      if (year >= 1644 && year < 1912) return "Empire Qing";
      break;
    case "Inde":
      if (year >= 1858 && year < 1947) return "Indes britanniques";
      break;
    case "Bangladesh":
      if (year === 1945) return "Bengale oriental";
      break;
    case "Indonésie":
      if (year < 1945) return "Indes néerlandaises";
      break;
    case "Thaïlande":
      if (year < 1939 || year === 1947) return "Siam";
      break;
    case "Corée du Nord":
      if (year === 1947) return "Corée · zone soviétique";
      break;
    case "Corée du Sud":
      if (year === 1947) return "Corée · zone américaine";
      break;
    case "Afrique du Sud":
      if (year >= 1910 && year < 1961) return "Union sud-africaine";
      break;
    case "Algérie":
      if (year >= 1886 && year < 1962) return "Algérie française";
      break;
    case "Mali":
      if (year >= 1920 && year < 1960) return "Soudan français";
      break;
    case "Bénin":
      if (year < 1870) return "Royaume du Bénin";
      if (year < 1975) return "Dahomey";
      break;
    case "Botswana":
      if (year < 1966) return "Bechuanaland";
      break;
    case "Lesotho":
      if (year < 1966) return "Basutoland";
      break;
    case "Malawi":
      if (year < 1964) return "Nyassaland";
      break;
    case "Nyasaland":
      return "Nyassaland";
    case "Ghana":
      if (year < 1300) return "Empire du Ghana";
      if (year < 1957) return "Côte-de-l’Or";
      break;
    case "Djibouti":
      if (year < 1967) return "Côte française des Somalis";
      if (year < 1977) return "Territoire français des Afars et des Issas";
      break;
    case "Soudan":
      if (year >= 1899 && year < 1956) return "Soudan anglo-égyptien";
      break;
    case "Zambie":
      if (year < 1964) return "Rhodésie du Nord";
      break;
    case "Namibie":
      if (year < 1915) return "Sud-Ouest africain allemand";
      if (year < 1968) return "Sud-Ouest africain";
      break;
    case "Belize":
      if (year < 1973) return "Honduras britannique";
      break;
    case "Guyana":
      if (year < 1966) return "Guyane britannique";
      break;
  }
  return title.normalize("NFC");
}
