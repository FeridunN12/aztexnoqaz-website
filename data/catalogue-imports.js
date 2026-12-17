// Read-only layout for four pre-migration imports. The old comma parser
// split decimals and lists, then sent the fragments to machine translation.
// A newly published revision always takes priority. Remove each entry after
// the catalogue editor has published a corrected version of that record.
(() => {
  const versions = new Map([
    ["qaz-saygac", "2026-09-22T07:14:29.204Z"],
    ["plum-macbat5-converter", "2026-07-17T07:11:35.246Z"],
    ["inno-qaz-detektoru", "2026-07-16T12:09:36.374Z"],
    ["electromagnetic-flowmeter", "2026-11-20T09:23:46.751Z"],
  ]);
  const languages = ["en", "tr", "ru", "ka"];
  // Localise labels and descriptive text. Measurements, standards and model
  // numbers come from the original catalogue row in every language.
  const text = {
    "Sayğac tipi": ["Meter type", "Sayaç tipi", "Тип счётчика", "მრიცხველის ტიპი"],
    "Diafraqmalı qaz sayğacı": ["Diaphragm gas meter", "Diyaframlı gaz sayacı", "Мембранный счётчик газа", "დიაფრაგმული გაზის მრიცხველი"],
    "Ölçü": ["Size", "Boyut", "Типоразмер", "ზომა"],
    "Ölçmə dəqiqliyi": ["Accuracy", "Ölçüm hassasiyeti", "Точность измерения", "გაზომვის სიზუსტე"],
    "İşləmə temperaturu": ["Operating temperature", "Çalışma sıcaklığı", "Рабочая температура", "სამუშაო ტემპერატურა"],
    "Temperatur kompensasiyası": ["Temperature compensation", "Sıcaklık kompanzasyonu", "Температурная компенсация", "ტემპერატურის კომპენსაცია"],
    "Daxili bimetal mexanizm vasitəsilə": ["Internal bimetallic mechanism", "Dahili bimetal mekanizma", "Встроенный биметаллический механизм", "შიდა ბიმეტალური მექანიზმი"],
    "Pulse çıxışı": ["Pulse output", "Darbe çıkışı", "Импульсный выход", "იმპულსური გამოსასვლელი"],
    "Standart": ["Standard", "Standart", "Стандарт", "სტანდარტი"],
    "MID sertifikat nömrəsi": ["MID certificate number", "MID sertifika numarası", "Номер сертификата MID", "MID სერტიფიკატის ნომერი"],
    "Məhsul": ["Product", "Ürün", "Изделие", "პროდუქტი"],
    "Təyinatı": ["Function", "İşlev", "Назначение", "დანიშნულება"],
    "Elektron qaz həcmi korrektoru": ["Electronic gas volume corrector", "Elektronik gaz hacim düzelticisi", "Электронный корректор объёма газа", "გაზის მოცულობის ელექტრონული კორექტორი"],
    "Uyğun sayğaclar": ["Compatible meters", "Uyumlu sayaçlar", "Совместимые счётчики", "თავსებადი მრიცხველები"],
    "Turbin, rotorlu və ultrasəs qaz sayğacları": ["Turbine, rotary and ultrasonic gas meters", "Türbinli, rotary ve ultrasonik gaz sayaçları", "Турбинные, ротационные и ультразвуковые счётчики газа", "ტურბინული, როტორული და ულტრაბგერითი გაზის მრიცხველები"],
    "Ekran": ["Display", "Ekran", "Дисплей", "ეკრანი"],
    '4" işıqlandırmalı qrafik LCD': ['4" backlit graphic LCD', '4" aydınlatmalı grafik LCD', 'Графический ЖК-дисплей 4″ с подсветкой', '4″ გრაფიკული LCD განათებით'],
    "Klaviatura": ["Keypad", "Tuş takımı", "Клавиатура", "კლავიატურა"],
    "6 düymə (Polikarbonat)": ["6 keys (polycarbonate)", "6 tuş (polikarbonat)", "6 клавиш (поликарбонат)", "6 ღილაკი (პოლიკარბონატი)"],
    "Rabitə interfeysləri": ["Interfaces", "İletişim arayüzleri", "Интерфейсы связи", "კავშირის ინტერფეისები"],
    "RS485, RS232 (opsional), Optik IEC 62056-21, NFC": ["RS485, RS232 (optional), optical IEC 62056-21, NFC", "RS485, RS232 (isteğe bağlı), optik IEC 62056-21, NFC", "RS485, RS232 (опция), оптический IEC 62056-21, NFC", "RS485, RS232 (არჩევითი), ოპტიკური IEC 62056-21, NFC"],
    "Dəstəklənən modemlər": ["Supported modems", "Desteklenen modemler", "Поддерживаемые модемы", "თავსებადი მოდემები"],
    "Protokollar": ["Protocols", "Protokoller", "Протоколы", "პროტოკოლები"],
    "Mühafizə sinfi": ["Ingress protection", "Koruma sınıfı", "Степень защиты", "დაცვის კლასი"],
    "Enerji təchizatı": ["Power supply", "Güç kaynağı", "Питание", "კვება"],
    "Daxili litium batareyalar və ya 11–30 VDC xarici qidalanma": ["Internal lithium batteries or external 11–30 VDC supply", "Dahili lityum piller veya harici 11–30 VDC besleme", "Встроенные литиевые батареи или внешнее питание 11–30 В пост. тока", "შიდა ლითიუმის ელემენტები ან გარე კვება 11–30 VDC"],
    "Batareya ömrü": ["Battery life", "Pil ömrü", "Срок службы батарей", "ელემენტის მუშაობის ხანგრძლივობა"],
    "İstifadə rejimindən asılı olaraq 5 ilə qədər": ["Up to 5 years, depending on usage", "Kullanıma göre 5 yıla kadar", "До 5 лет в зависимости от режима работы", "5 წლამდე, გამოყენების რეჟიმის მიხედვით"],
    "Partlayış mühafizəsi": ["Explosion protection", "Patlama koruması", "Взрывозащита", "აფეთქებისგან დაცვა"],
    "Məlumat arxivi": ["Data archive", "Veri arşivi", "Архив данных", "მონაცემთა არქივი"],
    "Saatlıq, gündəlik, aylıq və hadisə qeydləri (10 ildən artıq saxlanma imkanı)": ["Hourly, daily, monthly and event logs with over 10 years of storage", "Saatlik, günlük, aylık ve olay kayıtları, 10 yıldan fazla saklama imkânı", "Часовые, суточные и месячные архивы и журнал событий с возможностью хранения более 10 лет", "საათობრივი, დღიური და თვიური ჩანაწერები და მოვლენების ჟურნალი, 10 წელზე მეტი ხნით შენახვის შესაძლებლობით"],
    "Model": ["Model", "Model", "Модель", "მოდელი"],
    "Məişət qaz sızması və karbonmonoksid (CO) aşkarlama detektoru": ["Domestic gas leak and carbon monoxide (CO) detector", "Ev tipi gaz kaçağı ve karbonmonoksit (CO) dedektörü", "Бытовой детектор утечки газа и угарного газа (CO)", "საყოფაცხოვრებო გაზის გაჟონვისა და ნახშირჟანგის (CO) დეტექტორი"],
    "Quraşdırılma növü": ["Mounting", "Montaj tipi", "Установка", "მონტაჟი"],
    "Divara montaj": ["Wall-mounted", "Duvara montaj", "На стену", "კედელზე"],
    "Aşkarlanan qazlar": ["Detected gases", "Algılanan gazlar", "Обнаруживаемые газы", "აღმოსაჩენი აირები"],
    "Təbii qaz və karbonmonoksid (CO)": ["Natural gas and carbon monoxide (CO)", "Doğal gaz ve karbonmonoksit (CO)", "Природный и угарный газ (CO)", "ბუნებრივი გაზი და ნახშირჟანგი (CO)"],
    "Qidalanma gərginliyi": ["Supply voltage", "Besleme gerilimi", "Напряжение питания", "კვების ძაბვა"],
    "Statik cərəyan": ["Standby current", "Bekleme akımı", "Ток покоя", "მოსვენების დენი"],
    "Aşağı enerji rejimində cərəyan": ["Low-power current", "Düşük güç modunda akım", "Ток в энергосберегающем режиме", "დენი ენერგოდაზოგვის რეჟიმში"],
    "Siqnal ötürmə cərəyanı": ["Signal transmission current", "Sinyal iletim akımı", "Ток передачи сигнала", "სიგნალის გადაცემის დენი"],
    "Aşağı enerji rejimində siqnal cərəyanı": ["Signal current in low-power mode", "Düşük güç modunda sinyal akımı", "Ток сигнала в энергосберегающем режиме", "სიგნალის დენი ენერგოდაზოგვის რეჟიმში"],
    "Nominal güc sərfi": ["Rated power consumption", "Nominal güç tüketimi", "Номинальная потребляемая мощность", "ნომინალური სიმძლავრე"],
    "İşə düşmə müddəti": ["Start-up time", "Başlatma süresi", "Время запуска", "ჩართვის დრო"],
    "Təxminən 180 saniyə": ["Approximately 180 seconds", "Yaklaşık 180 saniye", "Около 180 секунд", "დაახლოებით 180 წამი"],
    "Siqnalizasiya göstəricisi": ["Alarm indicator", "Alarm göstergesi", "Индикация тревоги", "განგაშის ინდიკატორი"],
    "Qırmızı LED və səsli xəbərdarlıq": ["Red LED and audible warning", "Kırmızı LED ve sesli uyarı", "Красный светодиод и звуковой сигнал", "წითელი LED და ხმოვანი სიგნალი"],
    "Nasazlıq göstəricisi": ["Fault indicator", "Arıza göstergesi", "Индикация неисправности", "გაუმართაობის ინდიკატორი"],
    "Sarı LED və fasiləsiz səs siqnalı": ["Yellow LED and continuous tone", "Sarı LED ve sürekli sesli sinyal", "Жёлтый светодиод и непрерывный звуковой сигнал", "ყვითელი LED და უწყვეტი ხმოვანი სიგნალი"],
    "Səs siqnalının gücü": ["Sound level", "Ses seviyesi", "Уровень звука", "ხმის დონე"],
    "Nisbi rütubət": ["Relative humidity", "Bağıl nem", "Относительная влажность", "ფარდობითი ტენიანობა"],
    "≤ 95% (kondensasiya olmadan)": ["≤ 95% (non-condensing)", "≤ 95% (yoğuşmasız)", "≤ 95% (без конденсации)", "≤ 95% (კონდენსაციის გარეშე)"],
    "Çıxış": ["Output", "Çıkış", "Выход", "გამოსასვლელი"],
    "Rele çıxışı və daxili səsli xəbərdarlıq": ["Relay output and built-in audible alarm", "Röle çıkışı ve dahili sesli uyarı", "Релейный выход и встроенная звуковая сигнализация", "რელეს გამოსასვლელი და ჩაშენებული ხმოვანი სიგნალი"],
    "İşıq indikatorları": ["Visual indicators", "Işıklı göstergeler", "Световая индикация", "სინათლის ინდიკატორები"],
    "LED vəziyyət göstəriciləri": ["LED status indicators", "LED durum göstergeleri", "Светодиоды состояния", "მდგომარეობის LED ინდიკატორები"],
    "Ölçüləri": ["Dimensions", "Ölçüler", "Габариты", "ზომები"],
    "Diametr: 130 mm, Hündürlük: 30 mm": ["130 mm diameter, 30 mm height", "Çap 130 mm, yükseklik 30 mm", "Диаметр 130 мм, высота 30 мм", "დიამეტრი 130 მმ, სიმაღლე 30 მმ"],
    "İstifadə sahəsi": ["Applications", "Kullanım alanı", "Применение", "გამოყენება"],
    "Mənzillər, fərdi yaşayış evləri, ofislər və digər qapalı məkanlar": ["Apartments, houses, offices and other indoor spaces", "Daireler, müstakil evler, ofisler ve diğer kapalı alanlar", "Квартиры, частные дома, офисы и другие помещения", "ბინები, კერძო სახლები, ოფისები და სხვა დახურული სივრცეები"],
  };

  // Line numbers refer only to the 76-line ENELSAN import specified above.
  // Leave undamaged translated paragraphs intact.
  const flow = {
    0: ["ENELSAN electromagnetic flowmeters", "ENELSAN elektromanyetik debimetreler", "Электромагнитные расходомеры ENELSAN", "ENELSAN-ის ელექტრომაგნიტური ხარჯმზომები"],
    8: ["Applications", "Uygulama alanları", "Области применения", "გამოყენების სფეროები"],
    10: ["ENELSAN flowmeters can be used in the following industrial processes.", "ENELSAN debimetreleri aşağıdaki endüstriyel süreçlerde kullanılabilir.", "Расходомеры ENELSAN можно применять в следующих технологических процессах.", "ENELSAN-ის ხარჯმზომები გამოიყენება შემდეგ საწარმოო პროცესებში."],
    17: ["• Filtration and water treatment systems", "• Filtrasyon ve su arıtma sistemleri", "• Системы фильтрации, подготовки и очистки воды", "• ფილტრაციის, წყლის მომზადებისა და გაწმენდის სისტემები"],
    23: ["Technical specifications", "Teknik özellikler", "Технические характеристики", "ტექნიკური მახასიათებლები"],
    25: ["Specifications from the ENELSAN electromagnetic flowmeter catalogue.", "ENELSAN elektromanyetik debimetre kataloğundaki teknik özellikler.", "Данные из каталога электромагнитных расходомеров ENELSAN.", "ENELSAN-ის ელექტრომაგნიტური ხარჯმზომების კატალოგის მონაცემები."],
    33: ["• Pressure classes by pipe diameter", "• Boru çapına göre basınç sınıfları", "• Классы давления в зависимости от диаметра трубы", "• წნევის კლასები მილის დიამეტრის მიხედვით"],
    36: ["• Three-line, 30-digit LCD and 4 control buttons", "• 3 satırlı, 30 haneli LCD ve 4 kontrol düğmesi", "• Трёхстрочный ЖК-дисплей на 30 цифр и 4 кнопки управления", "• 3-სტრიქონიანი, 30-ციფრიანი LCD ეკრანი და მართვის 4 ღილაკი"],
    38: ["Design and model options", "Tasarım ve model seçenekleri", "Конструкция и модели", "კონსტრუქცია და მოდელები"],
    44: ["The electronic control unit is mounted separately from the measuring tube and sensor. The protection rating is IP68.", "Elektronik kontrol ünitesi ölçüm borusundan ve sensörden ayrı monte edilir. Koruma sınıfı IP68’dir.", "Электронный блок устанавливается отдельно от измерительной трубы и датчика. Степень защиты IP68.", "ელექტრონული მართვის ბლოკი საზომი მილისა და სენსორისგან ცალკე მონტაჟდება. დაცვის კლასია IP68."],
    48: ["The electronics and sensor share a compact IP67 enclosure.", "Elektronik birim ve sensör kompakt bir IP67 gövdede birleştirilmiştir.", "Электроника и датчик объединены в компактном корпусе со степенью защиты IP67.", "ელექტრონული ბლოკი და სენსორი მოთავსებულია ერთ კომპაქტურ IP67 კორპუსში."],
    52: ["This compact model has a round housing with IP67 protection.", "Bu kompakt model yuvarlak bir gövdeye ve IP67 koruma sınıfına sahiptir.", "Компактная модель с круглым корпусом и степенью защиты IP67.", "კომპაქტური მოდელი მრგვალი კორპუსითა და IP67 დაცვით."],
    56: ["Protection, materials and options", "Koruma, malzemeler ve seçenekler", "Защита, материалы и варианты исполнения", "დაცვა, მასალები და ვარიანტები"],
    59: ["• Compact models with IP67 protection", "• IP67 korumalı kompakt modeller", "• Компактные модели со степенью защиты IP67", "• კომპაქტური მოდელები IP67 დაცვით"],
    60: ["• Teflon (PTFE) and ebonite linings", "• Teflon (PTFE) ve ebonit iç kaplama seçenekleri", "• Футеровка из тефлона (PTFE) или эбонита", "• ტეფლონის (PTFE) ან ებონიტის შიდა საფარი"],
    66: ["Data transmission and control", "Veri iletimi ve kontrol", "Передача данных и контроль", "მონაცემთა გადაცემა და კონტროლი"],
    71: ["• Pulse and frequency outputs", "• Darbe ve frekans çıkışları", "• Импульсный и частотный выходы", "• იმპულსური და სიხშირული გამოსასვლელები"],
  };
  function formatFlow(source, visible, column) {
    if (column < 0 || !/ZXQPH/i.test(visible.summary)) return;
    const original = source.summary.split(/\r?\n/);
    const lines = visible.summary.split(/\r?\n/);
    if (original.length !== 76 || lines.length !== original.length ||
      !original[33].includes("PN16") || !original[42].includes("M210R") ||
      ![48, 52, 59].every(i => original[i].includes("IP67"))) return;
    for (const [index, options] of Object.entries(flow)) {
      lines[index] = options[column];
    }
    for (const index of [0, 8, 23, 38, 56, 66]) {
      lines[index] = "**" + lines[index].replaceAll("**","") + "**";
    }
    lines[31] = lines[31].replace(/:\s*/, ": ");
    lines[35] = lines[35].replace(/,\s*RS485/, ", RS485");
    lines[33] += " — " + original[33].match(/PN\d+/g).join(", ");
    for (const index of [42, 46, 50]) {
      const type = index === 42 ? ["Remote", "Ayrık tip", "Раздельное исполнение", "განცალკევებული ტიპი"]
        : ["Compact", "Kompakt tip", "Компактное исполнение", "კომპაქტური ტიპი"];
      lines[index] = "**" + original[index].split(" – ")[0] + " – " + type[column] + "**";
    }
    visible.summary = lines.join("\n");
  }

  function groupRows(specs, isMeter) {
    if (isMeter) {
      // Only the AG4TC import has this exact layout of split decimal values.
      if (specs.length !== 16 || !specs[4].startsWith("040 ") || !specs[9].startsWith("5 ")) return [];
      return specs.join("\n").replace(/([01])\n(\d+)/g, "$1,$2").split("\n");
    }
    const rows = [];
    for (const item of specs) {
      const chunks = item.replace(/\s*:\s*/g, ": ").split(/\s{5,}/);
      for (const chunk of chunks) {
        if (rows.length && (!chunk.includes(": ") || chunk.startsWith("Hündürlük:"))) {
          rows[rows.length - 1] += ", " + chunk;
        } else {
          rows.push(chunk);
        }
      }
    }
    return rows;
  }

  globalThis.formatCatalogueImport = (product, source, visible, language) => {
    if (!versions.has(product.id) || versions.get(product.id) !== product.updatedAt ||
      product.sourceLanguage !== "az" || !Array.isArray(source.specs)) return;
    const column = languages.indexOf(language);
    if (language !== "az" && column < 0) return;
    if (product.id === "electromagnetic-flowmeter") {
      formatFlow(source, visible, column);
      return;
    }
    const meter = product.id === "qaz-saygac";
    const rows = groupRows(source.specs, meter);
    const count = meter ? 12 : product.id === "inno-qaz-detektoru" ? 20 : 13;
    if (rows.length !== count || rows.some(row => !row.includes(": "))) return;
    const translate = term => text[term]?.[column] ?? term;
    visible.specs = rows.map(row => {
      const separator = row.indexOf(": ");
      const label = row.slice(0, separator).trim();
      const value = row.slice(separator + 2);
      const formatted = column < 0 ? value : translate(value).replace("m³/saat", "m³/h");
      return translate(label) + ": " + formatted;
    });
    if (meter && column >= 0 && visible.tags?.some(tag => /ZXQPH/i.test(tag))) {
      visible.tags = source.tags.map(tag => tag === "SAYĞAC"
        ? ["Meter", "Sayaç", "Счётчик", "მრიცხველი"][column] : tag);
    }
  };
})();
