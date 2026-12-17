(() => {
  const languages = [
    { id: "az", code: "AZ", flag: "assets/flags/az.svg", label: "Azərbaycan dili", direction: "ltr" },
    { id: "en", code: "EN", flag: "assets/flags/gb.svg", label: "EN", direction: "ltr" },
    { id: "tr", code: "TR", flag: "assets/flags/tr.svg", label: "Türkçe", direction: "ltr" },
    { id: "ru", code: "RU", flag: "assets/flags/ru.svg", label: "Русский", direction: "ltr" },
    { id: "ka", code: "KA", flag: "assets/flags/ge.svg", label: "ქართული", direction: "ltr" },
  ];

  const aboutImages = {
    az: "assets/about-aztexnogaz.jpeg",
    en: "assets/about/about-en.webp",
    tr: "assets/about/about-tr.webp",
    ru: "assets/about/about-ru.webp",
    ka: "assets/about/about-ka.webp",
  };

  // Active values are ordered as Azerbaijani, English, Turkish, Russian, Georgian.
  const rows = {
    "Draft saved.": ["Qaralama saxlanıldı.","Draft saved.","Taslak kaydedildi.","Черновик сохранён.","მონახაზი შენახულია."],
    "Light background": ["Açıq fon","Light background","Açık arka plan","Светлый фон","ღია ფონი"],
    "Azerbaijan · Since 2016": ["Azərbaycan · 2016-cı ildən","Azerbaijan · Since 2016","Azerbaycan · 2016’dan beri","Азербайджан · С 2016 года","აზერბაიჯანი · 2016 წლიდან"],
    "Industrial gas": ["Sənaye qaz","Industrial gas","Endüstriyel gaz","Промышленное газовое","სამრეწველო გაზის"],
    "equipment": ["avadanlıqları","equipment","ekipmanları","оборудование","მოწყობილობები"],
    "We supply gas meters, pressure regulators and valves for industrial and utility projects across Azerbaijan.": ["Azərbaycanda sənaye və kommunal layihələr üçün qaz sayğacları, təzyiq tənzimləyiciləri və klapanlar təchiz edirik.","We supply gas meters, pressure regulators and valves for industrial and utility projects across Azerbaijan.","Azerbaycan genelinde sanayi ve altyapı projelerine gaz sayaçları, basınç regülatörleri ve vanalar sağlıyoruz.","Поставляем газовые счётчики, регуляторы давления и клапаны для промышленных и коммунальных проектов по всему Азербайджану.","აზერბაიჯანის სამრეწველო და კომუნალური პროექტებს ვამარაგებთ გაზის მრიცხველებით, წნევის რეგულატორებითა და სარქველებით."],
    "Measurement and control": ["Ölçmə və idarəetmə","Measurement and control","Ölçüm ve kontrol","Измерение и управление","გაზომვა და მართვა"],
    "Equipment selection and supply": ["Avadanlıq seçimi və təchizatı","Equipment selection and supply","Ekipman seçimi ve tedariği","Подбор и поставка оборудования","აღჭურვილობის შერჩევა და მიწოდება"],
    "From matching the right model to coordinating delivery, our team helps you plan each step of your order.": ["Komandamız uyğun modelin seçimindən çatdırılmanın təşkilinə qədər sifarişin hər mərhələsində sizə kömək edir.","From matching the right model to coordinating delivery, our team helps you plan each step of your order.","Doğru modelin seçiminden teslimata kadar siparişinizin her aşamasını birlikte planlıyoruz.","Поможем спланировать каждый этап заказа от подбора модели до организации доставки.","ჩვენი გუნდი დაგეხმარებათ შეკვეთის ყველა ეტაპზე, მოდელის შერჩევიდან მიწოდების ორგანიზებამდე."],
    "Technical support": ["Texniki dəstək","Technical support","Teknik destek","Техническая поддержка","ტექნიკური მხარდაჭერა"],
    "3D gallery": ["3D qalereya","3D gallery","3D galeri","3D-галерея","3D გალერეა"],
    "View in 3D": ["3D-də bax","View in 3D","3D görüntüle","Смотреть в 3D","ნახვა 3D-ში"],
    "Pause film": ["Videonu dayandır","Pause film","Videoyu duraklat","Приостановить видео","ვიდეოს შეჩერება"],
    "Play film": ["Videonu başlat","Play film","Videoyu oynat","Включить видео","ვიდეოს გაშვება"],
    "Enlarge photo": ["Şəkli böyüt","Enlarge photo","Fotoğrafı büyüt","Увеличить фото","ფოტოს გადიდება"],
    "Product photo": ["Məhsul şəkli","Product photo","Ürün fotoğrafı","Фото товара","პროდუქტის ფოტო"],
    "Photo unavailable": ["Şəkil yoxdur","Photo unavailable","Fotoğraf yok","Фото недоступно","ფოტო მიუწვდომელია"],
    "Related products": ["Oxşar məhsullar","Related products","İlgili ürünler","Похожие товары","მსგავსი პროდუქტები"],
    "Applications": ["Tətbiq sahələri","Applications","Uygulamalar","Применение","გამოყენება"],
    "Remove empty borders": ["Boş kənarları sil","Remove empty borders","Boş kenarları kaldır","Убрать пустые поля","ცარიელი კიდეების მოცილება"],
    "Photo position": ["Şəklin mövqeyi","Photo position","Fotoğraf konumu","Положение фото","ფოტოს მდებარეობა"],
    "Center": ["Mərkəz","Center","Orta","По центру","ცენტრში"],
    "Top or left": ["Yuxarı və ya sola","Top or left","Üst veya sol","Вверху или слева","ზემოთ ან მარცხნივ"],
    "Bottom or right": ["Aşağı və ya sağa","Bottom or right","Alt veya sağ","Внизу или справа","ქვემოთ ან მარჯვნივ"],
    "Use a larger photo for sharper detail.": ["Daha aydın görüntü üçün böyük şəkil seçin.","Use a larger photo for sharper detail.","Ayrıntılar için daha büyük bir fotoğraf seçin.","Для чёткости выберите фото большего размера.","უკეთესი ხარისხისთვის აირჩიეთ უფრო დიდი ფოტო."],
    "Try again": ["Yenidən cəhd et","Try again","Tekrar dene","Попробовать ещё раз","სცადეთ ხელახლა"],
    "Search the catalog": ["Kataloqda axtar","Search the catalog","Katalogda ara","Поиск по каталогу","კატალოგში ძებნა"],
    "Industrial equipment": ["Sənaye avadanlıqları", "Industrial equipment", "Endüstriyel ekipman", "Промышленное оборудование", "სამრეწველო აღჭურვილობა"],
    "Open model": ["Modeli aç", "Open model", "Modeli aç", "Открыть", "გახსნა"],
    "Close model": ["Bağla", "Close model", "Kapat", "Закрыть", "დახურვა"],
    "Cutaway": ["Kəsik", "Cutaway", "Kesit", "Разрез", "ჭრილი"],
    "Interior": ["Daxili görünüş", "Interior", "İç görünüm", "Внутренний вид", "შიდა ხედი"],
    "Our Tools": ["Avadanlıqlarımız", "Our Tools", "Ekipmanlarımız", "Наши инструменты", "ჩვენი ხელსაწყოები"],
    "Rotate left": ["Sola çevir", "Rotate left", "Sola döndür", "Повернуть влево", "მარცხნივ მობრუნება"],
    "Rotate right": ["Sağa çevir", "Rotate right", "Sağa döndür", "Повернуть вправо", "მარჯვნივ მობრუნება"],
    "Zoom in": ["Yaxınlaşdır", "Zoom in", "Yakınlaştır", "Приблизить", "გადიდება"],
    "Zoom out": ["Uzaqlaşdır", "Zoom out", "Uzaklaştır", "Отдалить", "დაპატარავება"],
    "Reset view": ["İlkin görünüş", "Reset view", "Görünümü sıfırla", "Сбросить вид", "ხედის აღდგენა"],
    "Close-up": ["Yaxından bax", "Close-up", "Yakın plan", "Крупный план", "ახლო ხედი"],
    "Enlarge view": ["Görünüşü böyüt", "Enlarge view", "Görünümü genişlet", "Развернуть", "ხედის გაფართოება"],
    "Drag to rotate": ["Çevirmək üçün dartın", "Drag to rotate", "Döndürmek için sürükleyin", "Потяните для вращения", "გადაათრიეთ მოსაბრუნებლად"],
    "Drag to move": ["Sürüşdürmək üçün dartın", "Drag to move", "Taşımak için sürükleyin", "Потяните для перемещения", "გადაათრიეთ გადასაადგილებლად"],
    "Close": ["Bağla", "Close", "Kapat", "Закрыть", "დახურვა"],
    "3D showcase": ["3D təqdimat", "3D showcase", "3D sunum", "3D-обзор", "3D დათვალიერება"],
    "Unmute film": ["Filmin səsini aç", "Unmute film", "Filmin sesini aç", "Включить звук фильма", "ფილმის ხმის ჩართვა"],
    "Mute film": ["Filmin səsini söndür", "Mute film", "Filmin sesini kapat", "Выключить звук фильма", "ფილმის ხმის გამორთვა"],
    "Previous slide": ["Əvvəlki slayd", "Previous slide", "Önceki slayt", "Предыдущий слайд", "წინა სლაიდი"],
    "Next slide": ["Növbəti slayd", "Next slide", "Sonraki slayt", "Следующий слайд", "შემდეგი სლაიდი"],
    "Clear filters": ["Filtrləri sıfırla", "Clear filters", "Filtreleri temizle", "Сбросить фильтры", "ფილტრების გასუფთავება"],
    "Loading products": ["Məhsullar yüklənir", "Loading products", "Ürünler yükleniyor", "Загрузка продукции", "პროდუქცია იტვირთება"],
    "Loading 3D models": ["3D modellər yüklənir", "Loading 3D models", "3D modeller yükleniyor", "Загрузка 3D-моделей", "3D მოდელები იტვირთება"],
    "Exit scroll mode": ["Sürüşdürmə rejimindən çıx", "Exit scroll mode", "Kaydırma modundan çık", "Выйти из прокрутки", "გადახვევის რეჟიმიდან გამოსვლა"],
    "No matching products": ["Uyğun məhsul tapılmadı", "No matching products", "Eşleşen ürün bulunamadı", "Ничего не найдено", "პროდუქცია ვერ მოიძებნა"],
    "Choose a 3D product": ["3D məhsul seçin", "Choose a 3D product", "3D ürün seçin", "Выберите 3D-модель", "აირჩიეთ 3D მოდელი"],
    "AzTexnoQaz product showcase": ["AzTexnoQaz məhsullarının təqdimatı", "AzTexnoQaz product showcase", "AzTexnoQaz ürün tanıtımı", "Витрина AzTexnoQaz", "AzTexnoQaz-ის პროდუქცია"],
    "Equipment by application": ["Tətbiq sahəsinə görə avadanlıqlar", "Equipment by application", "Uygulamaya göre ekipmanlar", "Оборудование по применению", "აღჭურვილობა დანიშნულების მიხედვით"],
    "Select a category to see the products in it.": ["Məhsullara baxmaq üçün kateqoriya seçin.", "Select a category to see the products in it.", "Ürünleri görmek için bir kategori seçin.", "Выберите категорию для просмотра продукции.", "პროდუქციის სანახავად აირჩიეთ კატეგორია."],
    "Browse our range": ["Avadanlıq çeşidi", "Browse our range", "Ürün yelpazemiz", "Ассортимент оборудования", "აღჭურვილობის ასორტიმენტი"],
    "Featured equipment": ["Seçilmiş avadanlıqlar", "Featured equipment", "Öne çıkan ekipmanlar", "Избранные модели", "შერჩეული მოდელები"],
    "View product catalog": ["Kataloqa baxın", "View product catalog", "Ürün kataloğuna göz atın", "Перейти в каталог", "პროდუქციის კატალოგი"],
    "Compare models and specifications, then add the equipment you need to a quotation request.": ["Modelləri və texniki göstəriciləri müqayisə edin, seçdiyiniz avadanlıqları qiymət sorğusuna əlavə edin.", "Compare models and specifications, then add the equipment you need to a quotation request.", "Modelleri ve teknik özellikleri karşılaştırın, seçtiğiniz ekipmanı teklif talebinize ekleyin.", "Сравните модели и характеристики и добавьте нужное оборудование в запрос цены.", "შეადარეთ მოდელები და მახასიათებლები და დაამატეთ სასურველი აღჭურვილობა მოთხოვნაში."],
    "Gas metering, pressure regulation and control equipment for industrial projects across Azerbaijan.": ["Azərbaycanda sənaye layihələri üçün qazın ölçülməsi, təzyiqin tənzimlənməsi və nəzarət avadanlıqları.", "Gas metering, pressure regulation and control equipment for industrial projects across Azerbaijan.", "Azerbaycan genelindeki endüstriyel projeler için gaz ölçüm, basınç düzenleme ve kontrol ekipmanları.", "Оборудование для учёта газа, регулирования давления и контроля на промышленных объектах Азербайджана.", "გაზის აღრიცხვის, წნევის რეგულირებისა და კონტროლის აღჭურვილობა სამრეწველო პროექტებისთვის აზერბაიჯანში."],
    "Enelsan official website": ["Enelsan rəsmi veb-saytı", "Enelsan official website", "Enelsan resmi web sitesi", "Официальный сайт Enelsan", "Enelsan-ის ოფიციალური ვებსაიტი"],
    "See our latest products on Instagram": ["Ən son məhsullarımızı Instagram-da kəşf edin", "See our latest products on Instagram", "En yeni ürünlerimizi Instagram'da keşfedin", "Наши новинки в Instagram", "ნახეთ ჩვენი უახლესი პროდუქტები Instagram-ზე"],
    "Explore product photos, equipment highlights and company updates.": ["Məhsul şəkilləri, avadanlıqlar və şirkət yenilikləri ilə tanış olun.", "Explore product photos, equipment highlights and company updates.", "Ürün fotoğraflarını, ekipmanları ve şirket haberlerini inceleyin.", "Фотографии продукции, обзоры оборудования и новости компании.", "დაათვალიერეთ პროდუქციის ფოტოები, გაეცანით მოწყობილობებსა და კომპანიის სიახლეებს."],
    "Follow on Instagram": ["Instagram-da izləyin", "Follow on Instagram", "Instagram'da takip edin", "Подписаться в Instagram", "გამოგვყევით Instagram-ზე"],
    "AzTexnoQaz on Instagram (opens in a new tab)": ["AzTexnoQaz Instagram-da (yeni vərəqdə açılır)", "AzTexnoQaz on Instagram (opens in a new tab)", "AzTexnoQaz Instagram'da (yeni sekmede açılır)", "AzTexnoQaz в Instagram (откроется в новой вкладке)", "AzTexnoQaz Instagram-ზე (იხსნება ახალ ჩანართში)"],
    "Home": ["Ana səhifə", "Home", "Ana sayfa", "Главная", "მთავარი"],
    "Categories": ["Kateqoriyalar", "Categories", "Kategoriler", "Категории", "კატეგორიები"],
    "Brands": ["Brendlər", "Brands", "Markalar", "Бренды", "ბრენდები"],
    "Technical resources": ["Texniki resurslar", "Technical resources", "Teknik kaynaklar", "Технические материалы", "ტექნიკური რესურსები"],
    "AzTexnoQaz LLC | Industrial equipment catalogue": ["AzTexnoQaz MMC | Sənaye avadanlıqları kataloqu", "AzTexnoQaz LLC | Industrial equipment catalogue", "AzTexnoQaz LLC | Endüstriyel ekipman kataloğu", "AzTexnoQaz LLC | Каталог промышленного оборудования", "AzTexnoQaz LLC | სამრეწველო მოწყობილობების კატალოგი"],
    "Industrial Gas Measurement and Control Solutions": ["Sənaye qaz ölçmə və idarəetmə həlləri", "Industrial Gas Measurement and Control Solutions", "Endüstriyel Gaz Ölçüm ve Kontrol Çözümleri", "Решения для промышленного учета и управления газом", "სამრეწველო გაზის აღრიცხვისა და მართვის გადაწყვეტილებები"],
    "Equipment for gas measurement, pressure regulation, volume conversion, monitoring, filtration, valves, telemetry and industrial control, supported through technical selection and confirmed quotations.": ["Qaz ölçülməsi, təzyiq tənzimlənməsi, həcm korreksiyası, monitorinq, filtrasiya, klapanlar, telemetriya və sənaye idarəetməsi üçün avadanlıqlar; texniki seçim və təsdiqlənmiş qiymət təklifləri ilə dəstəklənir.", "Equipment for gas measurement, pressure regulation, volume conversion, monitoring, filtration, valves, telemetry and industrial control, supported through technical selection and confirmed quotations.", "Gaz ölçümü, basınç regülasyonu, hacim düzeltme, izleme, filtrasyon, vanalar, telemetri ve endüstriyel kontrol ekipmanları; teknik seçim ve onaylı teklifler ile desteklenir.", "Оборудование для учета газа, регулирования давления, коррекции объема, мониторинга, фильтрации, клапанов, телеметрии и промышленного управления с техническим подбором и подтвержденными предложениями.", "მოწყობილობები გაზის აღრიცხვის, წნევის რეგულირების, მოცულობის კორექციის, მონიტორინგის, ფილტრაციის, სარქველების, ტელემეტრიისა და სამრეწველო მართვისთვის, ტექნიკური შერჩევითა და დადასტურებული შეთავაზებებით."],
    "Request a quotation": ["Qiymət təklifi al", "Request a quotation", "Fiyat teklifi iste", "Запросить предложение", "ფასის შეთავაზების მოთხოვნა"],
    "Contact technical sales": ["Texniki satışla əlaqə", "Technical sales", "Teknik satışla iletişim", "Отдел продаж", "ტექნიკურ გაყიდვებთან დაკავშირება"],
    "Latest stock report": ["Son anbar hesabatı", "Latest stock report", "Son stok raporu", "Последний складской отчет", "მარაგების ბოლო ანგარიში"],
    "Equipment categories": ["Avadanlıq kateqoriyaları", "Equipment categories", "Ekipman kategorileri", "Категории оборудования", "მოწყობილობების კატეგორიები"],
    "Search name, model, SKU, code or brand": ["Ad, model, SKU, kod və ya brend axtarın", "Search name, model, SKU, code or brand", "Ad, model, SKU, kod veya marka ara", "Поиск по названию, модели, SKU, коду или бренду", "მოძებნეთ სახელი, მოდელი, SKU, კოდი ან ბრენდი"],
    "Availability": ["Mövcudluq", "Availability", "Stok durumu", "Наличие", "ხელმისაწვდომობა"],
    "All availability": ["Bütün mövcudluq halları", "All availability", "Tüm stok durumları", "Все статусы наличия", "ყველა სტატუსი"],
    "In stock": ["Stokda var", "In stock", "Stokta var", "В наличии", "მარაგშია"],
    "Low stock": ["Az qalıb", "Low stock", "Stok az", "Мало на складе", "მცირე მარაგი"],
    "Out of stock": ["Stokda yoxdur", "Out of stock", "Stokta yok", "Нет в наличии", "მარაგში არ არის"],
    "Contact for availability": ["Mövcudluq üçün əlaqə saxlayın", "Contact for availability", "Stok bilgisi için iletişime geçin", "Уточнить наличие", "ხელმისაწვდომობისთვის დაგვიკავშირდით"],
    "Inventory information unavailable": ["Anbar məlumatı mövcud deyil", "Inventory information unavailable", "Stok bilgisi kullanılamıyor", "Данные о запасах недоступны", "მარაგების ინფორმაცია მიუწვდომელია"],
    "Inventory unavailable": ["Anbar məlumatı yoxdur", "Inventory unavailable", "Stok bilgisi yok", "Данные о запасах недоступны", "მარაგები მიუწვდომელია"],
    "Not available": ["Mövcud deyil", "Not available", "Mevcut değil", "Недоступно", "მიუწვდომელია"],
    "Not specified": ["Göstərilməyib", "Not specified", "Belirtilmemiş", "Не указано", "არ არის მითითებული"],
    "Model": ["Model", "Model", "Model", "Модель", "მოდელი"],
    "Latest inventory report": ["Son anbar hesabatı", "Latest inventory report", "Son envanter raporu", "Последний инвентаризационный отчет", "ინვენტარის ბოლო ანგარიში"],
    "Stock synchronized from the latest official monthly inventory report. Report: {date}.": ["Stok son rəsmi aylıq anbar hesabatından sinxronlaşdırılıb. Hesabat: {date}.", "Stock synchronized from the latest official monthly inventory report. Report: {date}.", "Stok son resmi aylık envanter raporundan eşitlendi. Rapor: {date}.", "Запасы синхронизированы с последним официальным ежемесячным отчетом. Отчет: {date}.", "მარაგები სინქრონიზებულია ბოლო ოფიციალურ ყოველთვიურ ანგარიშთან. ანგარიში: {date}."],
    "Inventory information is not available yet. Availability is confirmed during quotation.": ["Anbar məlumatı hələ mövcud deyil. Mövcudluq qiymət təklifi zamanı təsdiqlənir.", "Inventory information is not available yet. Availability is confirmed during quotation.", "Stok bilgisi henüz mevcut değil. Stok durumu teklif sırasında doğrulanır.", "Данные о запасах пока недоступны. Наличие подтверждается при подготовке предложения.", "მარაგების ინფორმაცია ჯერ მიუწვდომელია. ხელმისაწვდომობა დასტურდება შეთავაზების დროს."],
    "All brands": ["Bütün brendlər", "All brands", "Tüm markalar", "Все бренды", "ყველა ბრენდი"],
    "Sort": ["Sırala", "Sort", "Sırala", "Сортировка", "დალაგება"],
    "Catalogue order": ["Kataloq sırası", "Catalogue order", "Katalog sırası", "Порядок каталога", "კატალოგის რიგი"],
    "Recently updated": ["Son yenilənənlər", "Recently updated", "Son güncellenen", "Недавно обновленные", "ბოლოს განახლებული"],
    "Grid view": ["Şəbəkə görünüşü", "Grid view", "Izgara görünümü", "Сетка", "ბადის ხედი"],
    "List view": ["Siyahı görünüşü", "List view", "Liste görünümü", "Список", "სიის ხედი"],
    "Gas and water measurement equipment": ["Qaz və su ölçmə avadanlıqları", "Gas and water measurement equipment", "Gaz ve su ölçüm ekipmanları", "Оборудование для учета газа и воды", "გაზისა და წყლის აღრიცხვის მოწყობილობები"],
    "Pressure control and regulation": ["Təzyiqin idarə edilməsi və tənzimlənməsi", "Pressure control and regulation", "Basınç kontrolü ve regülasyonu", "Контроль и регулирование давления", "წნევის კონტროლი და რეგულირება"],
    "Volume correction and data conversion": ["Həcm korreksiyası və məlumat çevrilməsi", "Volume correction and data conversion", "Hacim düzeltme ve veri dönüştürme", "Коррекция объема и преобразование данных", "მოცულობის კორექცია და მონაცემთა გარდაქმნა"],
    "Isolation and gas control valves": ["Ayırıcı və qaz idarəetmə klapanları", "Isolation and gas control valves", "İzolasyon ve gaz kontrol vanaları", "Запорные и регулирующие газовые клапаны", "ჩამკეტი და გაზის მართვის სარქველები"],
    "Heating and climate equipment": ["İsitmə və iqlim avadanlıqları", "Heating and climate equipment", "Isıtma ve iklim ekipmanları", "Отопительное и климатическое оборудование", "გათბობისა და კლიმატის მოწყობილობები"],
    "Remote monitoring and telemetry": ["Uzaqdan monitorinq və telemetriya", "Remote monitoring and telemetry", "Uzaktan izleme ve telemetri", "Удаленный мониторинг и телеметрия", "დისტანციური მონიტორინგი და ტელემეტრია"],
    "Components, filters and spare parts": ["Komponentlər, filtrlər və ehtiyat hissələri", "Components, filters and spare parts", "Bileşenler, filtreler ve yedek parçalar", "Компоненты, фильтры и запасные части", "კომპონენტები, ფილტრები და სათადარიგო ნაწილები"],
    "Integrated gas cabinet solutions": ["İnteqrasiya olunmuş qaz şkafı həlləri", "Integrated gas cabinet solutions", "Entegre gaz kabini çözümleri", "Комплексные решения для газовых шкафов", "ინტეგრირებული გაზის კარადის გადაწყვეტილებები"],
    "Industrial product solutions": ["Sənaye məhsulu həlləri", "Industrial product solutions", "Endüstriyel ürün çözümleri", "Промышленные продуктовые решения", "სამრეწველო პროდუქტის გადაწყვეტილებები"],
    "Share": ["Paylaş", "Share", "Paylaş", "Поделиться", "გაზიარება"],
    "Product link copied.": ["Məhsul keçidi kopyalandı.", "Product link copied.", "Ürün bağlantısı kopyalandı.", "Ссылка на товар скопирована.", "პროდუქტის ბმული დაკოპირდა."],
    "The product link could not be copied.": ["Məhsul keçidi kopyalanmadı.", "The product link could not be copied.", "Ürün bağlantısı kopyalanamadı.", "Не удалось скопировать ссылку на товар.", "პროდუქტის ბმულის დაკოპირება ვერ მოხერხდა."],
    "Saving your quotation request...": ["Qiymət sorğunuz yadda saxlanılır...", "Saving your quotation request...", "Teklif talebiniz kaydediliyor...", "Сохранение запроса предложения...", "ფასის მოთხოვნა ინახება..."],
    "Request saved. Your reference is {reference}.": ["Sorğu yadda saxlanıldı. İstinad nömrəniz: {reference}.", "Request saved. Your reference is {reference}.", "Talep kaydedildi. Referans numaranız: {reference}.", "Запрос сохранен. Ваш номер: {reference}.", "მოთხოვნა შენახულია. თქვენი ნომერია: {reference}."],
    "Selection starts with the operating requirement": ["Seçim iş tələbindən başlayır", "Selection starts with the operating requirement", "Seçim çalışma gereksinimiyle başlar", "Подбор начинается с рабочих требований", "შერჩევა სამუშაო მოთხოვნით იწყება"],
    "Send the model, flow range, pressure, connection, communication requirement or an existing equipment photo. Technical details are reviewed before a quotation is confirmed.": ["Modeli, axın diapazonunu, təzyiqi, birləşməni, rabitə tələbini və ya mövcud avadanlığın şəklini göndərin. Qiymət təklifi təsdiqlənməzdən əvvəl texniki detallar yoxlanılır.", "Send the model, flow range, pressure, connection, communication requirement or an existing equipment photo. Technical details are reviewed before a quotation is confirmed.", "Model, debi aralığı, basınç, bağlantı, iletişim gereksinimi veya mevcut ekipman fotoğrafını gönderin. Teklif onaylanmadan önce teknik ayrıntılar incelenir.", "Отправьте модель, диапазон расхода, давление, подключение, требования к связи или фото имеющегося оборудования. Технические данные проверяются до подтверждения предложения.", "გამოგვიგზავნეთ მოდელი, ნაკადის დიაპაზონი, წნევა, შეერთება, კომუნიკაციის მოთხოვნა ან არსებული მოწყობილობის ფოტო. ტექნიკური დეტალები მოწმდება შეთავაზების დადასტურებამდე."],
    "Submit a requirement": ["Tələbi göndərin", "Submit a requirement", "Gereksinim gönderin", "Отправить требования", "მოთხოვნის გაგზავნა"],
    "Save a quotation request with a reference number.": ["Qiymət sorğusunu istinad nömrəsi ilə yadda saxlayın.", "Save a quotation request with a reference number.", "Teklif talebini referans numarasıyla kaydedin.", "Сохраните запрос с уникальным номером.", "შეინახეთ ფასის მოთხოვნა ნომრით."],
    "Request technical documents": ["Texniki sənədləri soruşun", "Request technical documents", "Teknik belgeleri isteyin", "Запросить технические документы", "ტექნიკური დოკუმენტების მოთხოვნა"],
    "Ask for available datasheets and product documentation.": ["Mövcud texniki pasportları və məhsul sənədlərini soruşun.", "Ask for available datasheets and product documentation.", "Mevcut veri sayfalarını ve ürün belgelerini isteyin.", "Запросите доступные технические паспорта и документацию.", "მოითხოვეთ ხელმისაწვდომი მონაცემთა ფურცლები და პროდუქტის დოკუმენტები."],
    "Discuss product selection": ["Məhsul seçimini müzakirə edin", "Discuss product selection", "Ürün seçimini görüşün", "Обсудить подбор продукта", "პროდუქტის შერჩევის განხილვა"],
    "Continue with the technical sales team on WhatsApp.": ["WhatsApp-da texniki satış komandası ilə davam edin.", "Continue with the technical sales team on WhatsApp.", "WhatsApp üzerinden teknik satış ekibiyle devam edin.", "Продолжите общение с техническим отделом продаж в WhatsApp.", "გააგრძელეთ ტექნიკურ გაყიდვებთან WhatsApp-ში."],
    "Website availability does not reserve stock. Availability and technical suitability are confirmed by staff during quotation.": ["Saytdakı mövcudluq stoku rezerv etmir. Mövcudluq və texniki uyğunluq qiymət təklifi zamanı əməkdaşlar tərəfindən təsdiqlənir.", "Website availability does not reserve stock. Availability and technical suitability are confirmed by staff during quotation.", "Web sitesindeki stok durumu ürünü ayırmaz. Stok ve teknik uygunluk teklif sırasında ekip tarafından doğrulanır.", "Наличие на сайте не резервирует товар. Наличие и техническая совместимость подтверждаются сотрудниками при подготовке предложения.", "საიტზე ხელმისაწვდომობა მარაგს არ ჯავშნის. ხელმისაწვდომობასა და ტექნიკურ შესაბამისობას თანამშრომლები შეთავაზებისას ადასტურებენ."],
    "Reset translations": ["Tərcümələri sıfırla", "Reset translations", "Çevirileri sıfırla", "Сбросить переводы", "თარგმანების განულება"],
    "Enter a product name and description before resetting translations.": ["Tərcümələri sıfırlamazdan əvvəl məhsulun adını və təsvirini daxil edin.", "Enter a product name and description before resetting translations.", "Çevirileri sıfırlamadan önce ürün adı ve açıklaması girin.", "Перед сбросом переводов введите название и описание товара.", "თარგმანების განულებამდე შეიყვანეთ პროდუქტის სახელი და აღწერა."],
    "Other languages were translated again from this language.": ["Digər dillər bu dildən yenidən tərcümə edildi.", "Other languages were translated again from this language.", "Diğer diller bu dilden yeniden çevrildi.", "Остальные языки были заново переведены с этого языка.", "სხვა ენები ამ ენიდან ხელახლა ითარგმნა."],
    "_pageTitle": ["AzTexnoQaz MMC | Qaz avadanlığı, sayğaclar və sənaye həlləri", "AzTexnoQaz LLC | Gas Equipment, Meters and Industrial Solutions", "AzTexnoQaz LLC | Gaz Ekipmanları, Sayaçlar ve Endüstriyel Çözümler", "AzTexnoQaz LLC | Газовое оборудование, счетчики и промышленные решения", "AzTexnoQaz LLC | გაზის მოწყობილობები, მრიცხველები და სამრეწველო გადაწყვეტილებები", "AzTexnoQaz LLC | تجهیزات گاز، کنتورها و راهکارهای صنعتی"],
    "_pageDescription": ["AzTexnoQaz MMC Azərbaycanda qaz sayğacları, tənzimləyicilər, klapanlar, həcm korrektorları, təzyiq şlanqları, HVAC avadanlığı və sənaye qaz şkafları təchiz edir.", "AzTexnoQaz LLC supplies gas meters, regulators, valves, volume converters, pressure hoses, HVAC equipment and industrial gas cabinets in Azerbaijan.", "AzTexnoQaz LLC, Azerbaycan'da gaz sayaçları, regülatörler, vanalar, hacim dönüştürücüler, basınç hortumları, HVAC ekipmanları ve endüstriyel gaz kabinleri tedarik eder.", "AzTexnoQaz LLC поставляет в Азербайджане газовые счетчики, регуляторы, клапаны, корректоры объема, напорные шланги, HVAC-оборудование и промышленные газовые шкафы.", "AzTexnoQaz LLC აზერბაიჯანში აწვდის გაზის მრიცხველებს, რეგულატორებს, სარქველებს, მოცულობის კონვერტორებს, წნევის შლანგებს, HVAC მოწყობილობებსა და სამრეწველო გაზის კარადებს.", "AzTexnoQaz LLC در آذربایجان کنتور گاز، رگلاتور، شیر، مبدل حجم، شیلنگ فشار، تجهیزات HVAC و کابینت‌های صنعتی گاز عرضه می‌کند."],
    "Language": ["Dil", "Language", "Dil", "Язык", "ენა", "زبان"],
    "Skip to products": ["Məhsullara keç", "Skip to products", "Ürünlere geç", "Перейти к продукции", "პროდუქციაზე გადასვლა", "رفتن به محصولات"],
    "Quick contact": ["Sürətli əlaqə", "Quick contact", "Hızlı iletişim", "Быстрая связь", "სწრაფი კავშირი", "تماس سریع"],
    "Main navigation": ["Əsas naviqasiya", "Main navigation", "Ana menü", "Основная навигация", "მთავარი ნავიგაცია", "منوی اصلی"],
    "AzTexnoQaz home": ["AzTexnoQaz ana səhifə", "AzTexnoQaz home", "AzTexnoQaz ana sayfa", "Главная AzTexnoQaz", "AzTexnoQaz მთავარი გვერდი", "صفحه اصلی AzTexnoQaz"],
    "Menu": ["Menyu", "Menu", "Menü", "Меню", "მენიუ", "منو"],
    "Products": ["Məhsullar", "Products", "Ürünler", "Продукция", "პროდუქცია", "محصولات"],
    "Services": ["Xidmətlər", "Services", "Hizmetler", "Услуги", "სერვისები", "خدمات"],
    "About": ["Haqqımızda", "About", "Hakkımızda", "О компании", "ჩვენ შესახებ", "درباره ما"],
    "How to buy": ["Necə almaq olar", "How to buy", "Nasıl satın alınır", "Как купить", "როგორ შევიძინოთ", "نحوه خرید"],
    "Contact": ["Əlaqə", "Contact", "İletişim", "Контакты", "კონტაქტი", "تماس"],
    "Editor login": ["Redaktor girişi", "Editor login", "Editör girişi", "Вход для редактора", "რედაქტორის შესვლა", "ورود ویرایشگر"],
    "References": ["Referanslar", "References", "Referanslar", "Партнёры", "პარტნიორები"],
    "Companies and organizations we work with.": ["Əməkdaşlıq etdiyimiz şirkət və qurumlar.", "Companies and organizations we work with.", "Birlikte çalıştığımız şirket ve kuruluşlar.", "Компании и организации, с которыми мы работаем.", "კომპანიები და ორგანიზაციები, რომლებთანაც ვთანამშრომლობთ."],
    "View all": ["Hamısına bax", "View all", "Tümünü gör", "Показать все", "ყველას ნახვა"],
    "Scrolling view": ["Sürüşən görünüş", "Scrolling view", "Kayan görünüm", "Бегущая лента", "მოძრავი ხედი"],
    "Pause": ["Dayandır", "Pause", "Duraklat", "Пауза", "შეჩერება"],
    "Resume": ["Davam et", "Resume", "Devam et", "Продолжить", "გაგრძელება"],
    "Editor menu": ["Redaktor menyusu", "Editor menu", "Editör menüsü", "Меню редактора", "რედაქტორის მენიუ"],
    "Open staff workspace": ["İdarəetmə panelini aç", "Open staff workspace", "Yönetim panelini aç", "Открыть панель управления", "მართვის პანელის გახსნა"],
    "Request quote": ["Qiymət təklifi al", "Request quote", "Teklif iste", "Запросить предложение", "ფასის მოთხოვნა", "درخواست قیمت"],
    "Editing as": ["Redaktə edən", "Editing as", "Düzenleyen", "Редактор", "რედაქტორი", "ویرایش به‌عنوان"],
    "Add product": ["Məhsul əlavə et", "Add product", "Ürün ekle", "Добавить товар", "პროდუქტის დამატება", "افزودن محصول"],
    "Manage users": ["İstifadəçiləri idarə et", "Manage users", "Kullanıcıları yönet", "Управление пользователями", "მომხმარებლების მართვა", "مدیریت کاربران"],
    "Sign out": ["Çıxış", "Sign out", "Çıkış yap", "Выйти", "გასვლა", "خروج"],
    "Official gas equipment supply and support": ["Rəsmi qaz avadanlığı təchizatı və dəstəyi", "Official gas equipment supply and support", "Resmi gaz ekipmanı tedariği ve desteği", "Официальные поставки и поддержка газового оборудования", "გაზის მოწყობილობების ოფიციალური მიწოდება და მხარდაჭერა", "تأمین و پشتیبانی رسمی تجهیزات گاز"],
    "Professional gas, water and industrial equipment solutions from trusted brands including Honeywell, Elster, Plum GAS, FANGAZ, FMG, ESKA, MADAS, QW/CSSC, Daikin, Airfel, CEM, BAYLAN and BROEN.": ["Honeywell, Elster, Plum GAS, FANGAZ, FMG, ESKA, MADAS, QW/CSSC, Daikin, Airfel, CEM, BAYLAN və BROEN daxil olmaqla etibarlı brendlərdən peşəkar qaz, su və sənaye avadanlığı həlləri.", "Professional gas, water and industrial equipment solutions from trusted brands including Honeywell, Elster, Plum GAS, FANGAZ, FMG, ESKA, MADAS, QW/CSSC, Daikin, Airfel, CEM, BAYLAN and BROEN.", "Honeywell, Elster, Plum GAS, FANGAZ, FMG, ESKA, MADAS, QW/CSSC, Daikin, Airfel, CEM, BAYLAN ve BROEN dahil güvenilir markalardan profesyonel gaz, su ve endüstriyel ekipman çözümleri.", "Профессиональные решения для газа, воды и промышленности от надежных брендов, включая Honeywell, Elster, Plum GAS, FANGAZ, FMG, ESKA, MADAS, QW/CSSC, Daikin, Airfel, CEM, BAYLAN и BROEN.", "გაზის, წყლისა და სამრეწველო მოწყობილობების პროფესიონალური გადაწყვეტილებები სანდო ბრენდებისგან, მათ შორის Honeywell, Elster, Plum GAS, FANGAZ, FMG, ESKA, MADAS, QW/CSSC, Daikin, Airfel, CEM, BAYLAN და BROEN.", "راهکارهای حرفه‌ای تجهیزات گاز، آب و صنعت از برندهای معتبر از جمله Honeywell، Elster، Plum GAS، FANGAZ، FMG، ESKA، MADAS، QW/CSSC، Daikin، Airfel، CEM، BAYLAN و BROEN."],
    "View products": ["Məhsullara bax", "View products", "Ürünleri görüntüle", "Смотреть продукцию", "პროდუქციის ნახვა", "مشاهده محصولات"],
    "WhatsApp sales": ["WhatsApp satış", "WhatsApp sales", "WhatsApp satış", "Продажи в WhatsApp", "WhatsApp გაყიდვები", "فروش در واتساپ"],
    "Company highlights": ["Şirkət göstəriciləri", "Company highlights", "Şirket bilgileri", "Ключевые показатели", "კომპანიის მაჩვენებლები", "نکات برجسته شرکت"],
    "Operating since": ["Fəaliyyətə başlayıb", "Operating since", "Faaliyet başlangıcı", "Работаем с", "საქმიანობს", "آغاز فعالیت"],
    "Product lines": ["Məhsul xətti", "Product lines", "Ürün grubu", "Линеек продукции", "პროდუქტის ხაზი", "گروه محصول"],
    "Sales lines": ["Satış xətti", "Sales lines", "Satış hattı", "Линии продаж", "გაყიდვების ხაზი", "خط فروش"],
    "Company advantages": ["Şirkətin üstünlükləri", "Company advantages", "Şirket avantajları", "Преимущества компании", "კომპანიის უპირატესობები", "مزایای شرکت"],
    "High quality": ["Yüksək keyfiyyət", "High quality", "Yüksek kalite", "Высокое качество", "მაღალი ხარისხი", "کیفیت بالا"],
    "Selected equipment for gas and industrial projects.": ["Qaz və sənaye layihələri üçün seçilmiş avadanlıq.", "Selected equipment for gas and industrial projects.", "Gaz ve endüstriyel projeler için seçilmiş ekipmanlar.", "Отобранное оборудование для газовых и промышленных проектов.", "შერჩეული მოწყობილობები გაზისა და სამრეწველო პროექტებისთვის.", "تجهیزات منتخب برای پروژه‌های گاز و صنعت."],
    "Reliable technology": ["Etibarlı texnologiya", "Reliable technology", "Güvenilir teknoloji", "Надежные технологии", "სანდო ტექნოლოგია", "فناوری قابل اعتماد"],
    "Metering, regulating and control products from known brands.": ["Tanınmış brendlərdən ölçmə, tənzimləmə və idarəetmə məhsulları.", "Metering, regulating and control products from known brands.", "Tanınmış markalardan ölçüm, regülasyon ve kontrol ürünleri.", "Продукция известных брендов для учета, регулирования и управления.", "ცნობილი ბრენდების აღრიცხვის, რეგულირებისა და მართვის პროდუქტები.", "محصولات اندازه‌گیری، تنظیم و کنترل از برندهای شناخته‌شده."],
    "Professional support": ["Peşəkar dəstək", "Professional support", "Profesyonel destek", "Профессиональная поддержка", "პროფესიონალური მხარდაჭერა", "پشتیبانی حرفه‌ای"],
    "Product selection, quotation and technical guidance.": ["Məhsul seçimi, qiymət təklifi və texniki məsləhət.", "Product selection, quotation and technical guidance.", "Ürün seçimi, fiyat teklifi ve teknik danışmanlık.", "Подбор продукции, расчет предложения и техническая консультация.", "პროდუქტის შერჩევა, ფასის შეთავაზება და ტექნიკური კონსულტაცია.", "انتخاب محصول، ارائه قیمت و راهنمایی فنی."],
    "Long-term partner": ["Uzunmüddətli tərəfdaş", "Long-term partner", "Uzun vadeli iş ortağı", "Долгосрочный партнер", "გრძელვადიანი პარტნიორი", "شریک بلندمدت"],
    "Supply support for companies, facilities and contractors.": ["Şirkətlər, obyektlər və podratçılar üçün təchizat dəstəyi.", "Supply support for companies, facilities and contractors.", "Şirketler, tesisler ve yükleniciler için tedarik desteği.", "Поддержка поставок для компаний, объектов и подрядчиков.", "მომარაგების მხარდაჭერა კომპანიების, ობიექტებისა და კონტრაქტორებისთვის.", "پشتیبانی تأمین برای شرکت‌ها، تأسیسات و پیمانکاران."],
    "Partner brands": ["Tərəfdaş brendlər", "Partner brands", "İş ortağı markalar", "Бренды-партнеры", "პარტნიორი ბრენდები", "برندهای همکار"],
    "Brands represented in the catalog": ["Kataloqda təqdim olunan brendlər", "Brands represented in the catalog", "Katalogdaki markalar", "Бренды в каталоге", "კატალოგში წარმოდგენილი ბრენდები", "برندهای موجود در کاتالوگ"],
    "Product catalog": ["Məhsul kataloqu", "Product catalog", "Ürün kataloğu", "Каталог продукции", "პროდუქციის კატალოგი", "کاتالوگ محصولات"],
    "Product filters": ["Məhsul filtrləri", "Product filters", "Ürün filtreleri", "Фильтры продукции", "პროდუქციის ფილტრები", "فیلترهای محصول"],
    "Search products or brands": ["Məhsul və ya brend axtarın", "Search products or brands", "Ürün veya marka ara", "Поиск продукции или бренда", "მოძებნეთ პროდუქტი ან ბრენდი", "جستجوی محصول یا برند"],
    "Filter products by category": ["Məhsulları kateqoriyaya görə filtrlə", "Filter products by category", "Ürünleri kategoriye göre filtrele", "Фильтр по категории", "პროდუქციის გაფილტვრა კატეგორიით", "فیلتر محصولات بر اساس دسته"],
    "All": ["Hamısı", "All", "Tümü", "Все", "ყველა", "همه"],
    "Metering": ["Ölçmə", "Metering", "Ölçüm", "Учет", "აღრიცხვა", "اندازه‌گیری"],
    "Regulators": ["Tənzimləyicilər", "Regulators", "Regülatörler", "Регуляторы", "რეგულატორები", "رگلاتورها"],
    "Conversion": ["Korreksiya", "Conversion", "Dönüştürme", "Корректоры", "კონვერტაცია", "تبدیل حجم"],
    "Valves": ["Klapanlar", "Valves", "Vanalar", "Клапаны", "სარქველები", "شیرآلات"],
    "HVAC": ["Kombi", "HVAC", "HVAC", "HVAC", "HVAC"],
    "Modems": ["Modem", "Modems", "Modem", "Модемы", "მოდემები"],
    "Accessories": ["Aksesuarlar", "Accessories", "Aksesuarlar", "Комплектующие", "აქსესუარები", "لوازم جانبی"],
    "Cabinets": ["Şkaflar", "Cabinets", "Kabinler", "Шкафы", "კარადები", "کابینت‌ها"],
    "Prices are confirmed by quote after model and specification check.": ["Qiymətlər model və texniki göstəricilər yoxlanıldıqdan sonra təkliflə təsdiqlənir.", "Prices are confirmed by quote after model and specification check.", "Fiyatlar model ve teknik özellik kontrolünden sonra teklifle kesinleşir.", "Цены подтверждаются предложением после проверки модели и характеристик.", "ფასი დასტურდება მოდელისა და მახასიათებლების შემოწმების შემდეგ.", "قیمت پس از بررسی مدل و مشخصات در پیش‌فاکتور تأیید می‌شود."],
    "Equipment supply with project-level support": ["Layihə səviyyəli dəstəklə avadanlıq təchizatı", "Equipment supply with project-level support", "Proje düzeyinde destekle ekipman tedariği", "Поставка оборудования с проектной поддержкой", "მოწყობილობების მიწოდება საპროექტო მხარდაჭერით", "تأمین تجهیزات همراه با پشتیبانی پروژه"],
    "AzTexnoQaz supports contractors, facilities and industrial buyers with product matching, technical selection, quotation, delivery coordination and after-sale communication.": ["AzTexnoQaz podratçılara, obyektlərə və sənaye alıcılarına məhsul uyğunlaşdırılması, texniki seçim, qiymət təklifi, çatdırılmanın koordinasiyası və satış sonrası əlaqə üzrə dəstək verir.", "AzTexnoQaz supports contractors, facilities and industrial buyers with product matching, technical selection, quotation, delivery coordination and after-sale communication.", "AzTexnoQaz; yüklenicilere, tesislere ve endüstriyel alıcılara ürün eşleştirme, teknik seçim, teklif, teslimat koordinasyonu ve satış sonrası iletişim desteği verir.", "AzTexnoQaz помогает подрядчикам, объектам и промышленным покупателям с подбором продукции, техническим выбором, расчетом предложения, координацией доставки и послепродажной связью.", "AzTexnoQaz კონტრაქტორებს, ობიექტებსა და სამრეწველო მყიდველებს ეხმარება პროდუქტის შერჩევაში, ტექნიკურ კონსულტაციაში, ფასის შეთავაზებაში, მიწოდებასა და გაყიდვის შემდგომ კომუნიკაციაში.", "AzTexnoQaz به پیمانکاران، تأسیسات و خریداران صنعتی در تطبیق محصول، انتخاب فنی، ارائه قیمت، هماهنگی تحویل و ارتباط پس از فروش کمک می‌کند."],
    "Product selection and quotation": ["Məhsul seçimi və qiymət təklifi", "Product selection and quotation", "Ürün seçimi ve fiyat teklifi", "Подбор продукции и расчет предложения", "პროდუქტის შერჩევა და ფასის შეთავაზება", "انتخاب محصول و ارائه قیمت"],
    "Gas metering and regulating equipment": ["Qaz ölçmə və tənzimləmə avadanlığı", "Gas metering and regulating equipment", "Gaz ölçüm ve regülasyon ekipmanları", "Оборудование для учета и регулирования газа", "გაზის აღრიცხვისა და რეგულირების მოწყობილობები", "تجهیزات اندازه‌گیری و تنظیم گاز"],
    "Spare parts and replacement accessories": ["Ehtiyat hissələri və əvəzedici aksesuarlar", "Spare parts and replacement accessories", "Yedek parçalar ve değişim aksesuarları", "Запасные части и комплектующие", "სათადარიგო ნაწილები და აქსესუარები", "قطعات یدکی و لوازم جایگزین"],
    "Delivery coordination after confirmation": ["Təsdiqdən sonra çatdırılmanın koordinasiyası", "Delivery coordination after confirmation", "Onay sonrası teslimat koordinasyonu", "Координация доставки после подтверждения", "დადასტურების შემდეგ მიწოდების კოორდინაცია", "هماهنگی تحویل پس از تأیید"],
    "Gas cabinet and station assembly options": ["Qaz şkafı və stansiya yığımı seçimləri", "Gas cabinet and station assembly options", "Gaz kabini ve istasyon montaj seçenekleri", "Варианты сборки газовых шкафов и станций", "გაზის კარადისა და სადგურის აწყობის ვარიანტები", "گزینه‌های مونتاژ کابینت و ایستگاه گاز"],
    "About AzTexnoQaz": ["AzTexnoQaz haqqında", "About AzTexnoQaz", "AzTexnoQaz hakkında", "Об AzTexnoQaz", "AzTexnoQaz-ის შესახებ", "درباره AzTexnoQaz"],
    "Reliable gas equipment partner since 2016": ["2016-cı ildən etibarlı qaz avadanlığı tərəfdaşı", "Reliable gas equipment partner since 2016", "2016'dan beri güvenilir gaz ekipmanı ortağı", "Надежный партнер по газовому оборудованию с 2016 года", "გაზის მოწყობილობების სანდო პარტნიორი 2016 წლიდან", "شریک قابل اعتماد تجهیزات گاز از سال ۲۰۱۶"],
    "AzTexnoQaz LLC works in the gas equipment field with a product portfolio covering measurement, pressure regulation, valves, heaters, water meters, automation devices, spare parts and complete cabinet solutions.": ["AzTexnoQaz MMC qaz avadanlığı sahəsində fəaliyyət göstərir və ölçmə, təzyiq tənzimləmə, klapanlar, qızdırıcılar, su sayğacları, avtomatlaşdırma cihazları, ehtiyat hissələri və tam şkaf həllərini əhatə edən məhsul portfelinə malikdir.", "AzTexnoQaz LLC works in the gas equipment field with a product portfolio covering measurement, pressure regulation, valves, heaters, water meters, automation devices, spare parts and complete cabinet solutions.", "AzTexnoQaz LLC; ölçüm, basınç regülasyonu, vanalar, ısıtıcılar, su sayaçları, otomasyon cihazları, yedek parçalar ve komple kabin çözümlerini kapsayan ürün portföyüyle gaz ekipmanları alanında faaliyet gösterir.", "AzTexnoQaz LLC работает в сфере газового оборудования и предлагает решения для учета, регулирования давления, клапанов, нагревателей, водомеров, автоматики, запасных частей и комплектных шкафов.", "AzTexnoQaz LLC მუშაობს გაზის მოწყობილობების სფეროში და გთავაზობთ აღრიცხვის, წნევის რეგულირების, სარქველების, გამათბობლების, წყლის მრიცხველების, ავტომატიკის, სათადარიგო ნაწილებისა და სრული კარადების გადაწყვეტილებებს.", "AzTexnoQaz LLC در حوزه تجهیزات گاز فعالیت دارد و مجموعه محصولات آن شامل اندازه‌گیری، تنظیم فشار، شیرآلات، گرم‌کن‌ها، کنتور آب، تجهیزات اتوماسیون، قطعات یدکی و راهکارهای کامل کابینت است."],
    "Recognized product brands and practical technical guidance.": ["Tanınmış məhsul brendləri və praktik texniki məsləhət.", "Recognized product brands and practical technical guidance.", "Tanınmış ürün markaları ve pratik teknik danışmanlık.", "Известные бренды и практические технические консультации.", "ცნობილი ბრენდები და პრაქტიკული ტექნიკური კონსულტაცია.", "برندهای معتبر و راهنمایی فنی کاربردی."],
    "Fast response through phone, email and WhatsApp.": ["Telefon, e-poçt və WhatsApp vasitəsilə sürətli cavab.", "Fast response through phone, email and WhatsApp.", "Telefon, e-posta ve WhatsApp üzerinden hızlı yanıt.", "Быстрый ответ по телефону, электронной почте и WhatsApp.", "სწრაფი პასუხი ტელეფონით, ელფოსტითა და WhatsApp-ით.", "پاسخ سریع از طریق تلفن، ایمیل و واتساپ."],
    "Suitable for commercial, utility and industrial buyers.": ["Kommersiya, kommunal və sənaye alıcıları üçün uyğundur.", "Suitable for commercial, utility and industrial buyers.", "Ticari, altyapı ve endüstriyel alıcılar için uygundur.", "Подходит для коммерческих, коммунальных и промышленных покупателей.", "შესაფერისია კომერციული, კომუნალური და სამრეწველო მყიდველებისთვის.", "مناسب برای خریداران تجاری، خدمات شهری و صنعتی."],
    "Send the product name and get a confirmed quote": ["Məhsulun adını göndərin və təsdiqlənmiş qiymət təklifi alın", "Send the product name and get a confirmed quote", "Ürün adını gönderin ve kesin teklif alın", "Отправьте название товара и получите подтвержденное предложение", "გამოგზავნეთ პროდუქტის სახელი და მიიღეთ დადასტურებული ფასი", "نام محصول را ارسال کنید و قیمت تأییدشده بگیرید"],
    "Select a product, share your required quantity or project details, and the AzTexnoQaz team will confirm availability, compatible specifications and pricing.": ["Məhsulu seçin, lazım olan miqdarı və ya layihə detallarını paylaşın; AzTexnoQaz komandası mövcudluğu, uyğun texniki göstəriciləri və qiyməti təsdiqləyəcək.", "Select a product, share your required quantity or project details, and the AzTexnoQaz team will confirm availability, compatible specifications and pricing.", "Bir ürün seçin, gerekli miktarı veya proje ayrıntılarını paylaşın; AzTexnoQaz ekibi stok, uyumlu teknik özellikler ve fiyatı teyit etsin.", "Выберите товар, сообщите количество или детали проекта, и команда AzTexnoQaz подтвердит наличие, подходящие характеристики и цену.", "აირჩიეთ პროდუქტი, მოგვაწოდეთ რაოდენობა ან პროექტის დეტალები და AzTexnoQaz-ის გუნდი დაადასტურებს ხელმისაწვდომობას, შესაბამის მახასიათებლებსა და ფასს.", "محصول را انتخاب کنید، تعداد یا جزئیات پروژه را بفرستید تا تیم AzTexnoQaz موجودی، مشخصات سازگار و قیمت را تأیید کند."],
    "Choose product": ["Məhsulu seçin", "Choose product", "Ürün seçin", "Выберите товар", "აირჩიეთ პროდუქტი", "انتخاب محصول"],
    "Pick the product line from the catalog or send your own technical requirement.": ["Kataloqdan məhsul xəttini seçin və ya texniki tələbinizi göndərin.", "Pick the product line from the catalog or send your own technical requirement.", "Katalogdan ürün grubunu seçin veya teknik gereksiniminizi gönderin.", "Выберите линейку в каталоге или отправьте свои технические требования.", "აირჩიეთ პროდუქტის ხაზი კატალოგიდან ან გამოგზავნეთ ტექნიკური მოთხოვნა.", "گروه محصول را از کاتالوگ انتخاب کنید یا نیاز فنی خود را بفرستید."],
    "Contact by form, WhatsApp, phone or email with quantity and project details.": ["Miqdar və layihə detalları ilə forma, WhatsApp, telefon və ya e-poçt vasitəsilə əlaqə saxlayın.", "Contact by form, WhatsApp, phone or email with quantity and project details.", "Miktar ve proje ayrıntılarıyla form, WhatsApp, telefon veya e-posta üzerinden iletişime geçin.", "Свяжитесь через форму, WhatsApp, телефон или почту, указав количество и детали проекта.", "დაგვიკავშირდით ფორმით, WhatsApp-ით, ტელეფონით ან ელფოსტით და მიუთითეთ რაოდენობა და პროექტის დეტალები.", "با ذکر تعداد و جزئیات پروژه از طریق فرم، واتساپ، تلفن یا ایمیل تماس بگیرید."],
    "Confirm delivery": ["Çatdırılmanı təsdiqləyin", "Confirm delivery", "Teslimatı onaylayın", "Подтвердите поставку", "დაადასტურეთ მიწოდება", "تأیید تحویل"],
    "The team confirms model, price, timeline and support details before supply.": ["Komanda təchizatdan əvvəl modeli, qiyməti, müddəti və dəstək detallarını təsdiqləyir.", "The team confirms model, price, timeline and support details before supply.", "Ekip, tedarik öncesinde model, fiyat, süre ve destek ayrıntılarını teyit eder.", "Перед поставкой команда подтверждает модель, цену, сроки и условия поддержки.", "მიწოდებამდე გუნდი ადასტურებს მოდელს, ფასს, ვადასა და მხარდაჭერის დეტალებს.", "تیم پیش از تأمین، مدل، قیمت، زمان‌بندی و جزئیات پشتیبانی را تأیید می‌کند."],
    "Quick quote request": ["Sürətli qiymət sorğusu", "Quick quote request", "Hızlı teklif talebi", "Быстрый запрос предложения", "ფასის სწრაფი მოთხოვნა", "درخواست سریع قیمت"],
    "Product": ["Məhsul", "Product", "Ürün", "Товар", "პროდუქტი", "محصول"],
    "Your name": ["Adınız", "Your name", "Adınız", "Ваше имя", "თქვენი სახელი", "نام شما"],
    "Name or company": ["Ad və ya şirkət", "Name or company", "Ad veya şirket", "Имя или компания", "სახელი ან კომპანია", "نام یا شرکت"],
    "Phone or email": ["Telefon və ya e-poçt", "Phone or email", "Telefon veya e-posta", "Телефон или почта", "ტელეფონი ან ელფოსტა", "تلفن یا ایمیل"],
    "Details": ["Ətraflı məlumat", "Details", "Ayrıntılar", "Подробности", "დეტალები", "جزئیات"],
    "Quantity, size, model, pressure, delivery city or project notes": ["Miqdar, ölçü, model, təzyiq, çatdırılma şəhəri və ya layihə qeydləri", "Quantity, size, model, pressure, delivery city or project notes", "Miktar, ölçü, model, basınç, teslimat şehri veya proje notları", "Количество, размер, модель, давление, город доставки или примечания по проекту", "რაოდენობა, ზომა, მოდელი, წნევა, მიწოდების ქალაქი ან პროექტის შენიშვნები", "تعداد، اندازه، مدل، فشار، شهر تحویل یا توضیحات پروژه"],
    "Prepare email quote": ["E-poçt sorğusu hazırla", "Prepare email quote", "E-posta teklifini hazırla", "Подготовить запрос по почте", "ელფოსტის მოთხოვნის მომზადება", "آماده‌سازی درخواست ایمیلی"],
    "Message on WhatsApp": ["WhatsApp-da yazın", "Message on WhatsApp", "WhatsApp'tan yazın", "Написать в WhatsApp", "მოგვწერეთ WhatsApp-ზე", "پیام در واتساپ"],
    "Talk to AzTexnoQaz sales": ["AzTexnoQaz satış komandası ilə danışın", "Talk to AzTexnoQaz sales", "AzTexnoQaz satış ekibiyle görüşün", "Свяжитесь с отделом продаж AzTexnoQaz", "დაუკავშირდით AzTexnoQaz-ის გაყიდვებს", "با فروش AzTexnoQaz صحبت کنید"],
    "Send the product name, photo, quantity and specifications. The team will respond with the next step for purchase.": ["Məhsulun adını, şəklini, miqdarını və texniki göstəricilərini göndərin. Komanda alışın növbəti addımı ilə bağlı cavab verəcək.", "Send the product name, photo, quantity and specifications. The team will respond with the next step for purchase.", "Ürün adı, fotoğraf, miktar ve teknik özellikleri gönderin. Ekip satın alma sürecinin sonraki adımıyla yanıt verecektir.", "Отправьте название, фото, количество и характеристики товара. Команда сообщит следующий шаг для покупки.", "გამოგზავნეთ პროდუქტის სახელი, ფოტო, რაოდენობა და მახასიათებლები. გუნდი შეგატყობინებთ შეძენის შემდეგ ნაბიჯს.", "نام محصول، عکس، تعداد و مشخصات را ارسال کنید. تیم مرحله بعدی خرید را اعلام می‌کند."],
    "Contact methods": ["Əlaqə vasitələri", "Contact methods", "İletişim yöntemleri", "Способы связи", "საკონტაქტო გზები", "راه‌های تماس"],
    "Email": ["E-poçt", "Email", "E-posta", "Электронная почта", "ელფოსტა", "ایمیل"],
    "Sales line": ["Satış xətti", "Sales line", "Satış hattı", "Отдел продаж", "გაყიდვების ხაზი", "خط فروش"],
    "Support line": ["Dəstək xətti", "Support line", "Destek hattı", "Линия поддержки", "მხარდაჭერის ხაზი", "خط پشتیبانی"],
    "Gas equipment, meters, regulators, valves, HVAC and industrial supply solutions.": ["Qaz avadanlığı, sayğaclar, tənzimləyicilər, klapanlar, HVAC və sənaye təchizatı həlləri.", "Gas equipment, meters, regulators, valves, HVAC and industrial supply solutions.", "Gaz ekipmanları, sayaçlar, regülatörler, vanalar, HVAC ve endüstriyel tedarik çözümleri.", "Газовое оборудование, счетчики, регуляторы, клапаны, HVAC и промышленные решения.", "გაზის მოწყობილობები, მრიცხველები, რეგულატორები, სარქველები, HVAC და სამრეწველო მომარაგება.", "تجهیزات گاز، کنتورها، رگلاتورها، شیرآلات، HVAC و راهکارهای تأمین صنعتی."],
    "Sticky contact actions": ["Sabit əlaqə düymələri", "Sticky contact actions", "Sabit iletişim düğmeleri", "Панель быстрых действий", "სწრაფი კავშირის ღილაკები", "دکمه‌های تماس ثابت"],
    "Call": ["Zəng et", "Call", "Ara", "Позвонить", "დარეკვა", "تماس"],
    "Quote": ["Qiymət", "Quote", "Teklif", "Предложение", "ფასი", "قیمت"],
    "Close product details": ["Məhsul detallarını bağla", "Close product details", "Ürün ayrıntılarını kapat", "Закрыть подробности", "პროდუქტის დეტალების დახურვა", "بستن جزئیات محصول"],
    "Request this product": ["Bu məhsul üçün təklif al", "Request this product", "Bu ürün için teklif iste", "Запросить этот товар", "ამ პროდუქტის ფასის მოთხოვნა", "درخواست قیمت این محصول"],
    "Private access": ["Şəxsi giriş", "Private access", "Özel erişim", "Закрытый доступ", "პირადი წვდომა", "دسترسی خصوصی"],
    "Close editor login": ["Redaktor girişini bağla", "Close editor login", "Editör girişini kapat", "Закрыть окно входа", "რედაქტორის შესვლის დახურვა", "بستن ورود ویرایشگر"],
    "Password": ["Şifrə", "Password", "Şifre", "Пароль", "პაროლი", "رمز عبور"],
    "Enter your password": ["Şifrənizi daxil edin", "Enter your password", "Şifrenizi girin", "Введите пароль", "შეიყვანეთ პაროლი", "رمز عبور را وارد کنید"],
    "Your name on this device": ["Bu cihazdakı adınız", "Your name on this device", "Bu cihazdaki adınız", "Ваше имя на этом устройстве", "თქვენი სახელი ამ მოწყობილობაზე", "نام شما در این دستگاه"],
    "User": ["İstifadəçi", "User", "Kullanıcı", "Пользователь", "მომხმარებელი", "کاربر"],
    "Cancel": ["Ləğv et", "Cancel", "İptal", "Отмена", "გაუქმება", "لغو"],
    "Sign in": ["Daxil ol", "Sign in", "Giriş yap", "Войти", "შესვლა", "ورود"],
    "Catalog editor": ["Kataloq redaktoru", "Catalog editor", "Katalog editörü", "Редактор каталога", "კატალოგის რედაქტორი", "ویرایشگر کاتالوگ"],
    "Add new product": ["Yeni məhsul əlavə et", "Add new product", "Yeni ürün ekle", "Добавить новый товар", "ახალი პროდუქტის დამატება", "افزودن محصول جدید"],
    "Close product editor": ["Məhsul redaktorunu bağla", "Close product editor", "Ürün editörünü kapat", "Закрыть редактор товара", "პროდუქტის რედაქტორის დახურვა", "بستن ویرایشگر محصول"],
    "Add product photo": ["Məhsul şəkli əlavə et", "Add product photo", "Ürün fotoğrafı ekle", "Добавить фото товара", "პროდუქტის ფოტოს დამატება", "افزودن عکس محصول"],
    "JPG, PNG or WebP, optimized automatically": ["JPG, PNG və ya WebP, avtomatik optimallaşdırılır", "JPG, PNG or WebP, optimized automatically", "JPG, PNG veya WebP, otomatik optimize edilir", "JPG, PNG или WebP, автоматическая оптимизация", "JPG, PNG ან WebP, ავტომატური ოპტიმიზაცია", "JPG، PNG یا WebP، بهینه‌سازی خودکار"],
    "Product name": ["Məhsulun adı", "Product name", "Ürün adı", "Название товара", "პროდუქტის სახელი", "نام محصول"],
    "Brand": ["Brend", "Brand", "Marka", "Бренд", "ბრენდი", "برند"],
    "Category": ["Kateqoriya", "Category", "Kategori", "Категория", "კატეგორია", "دسته‌بندی"],
    "Description": ["Təsvir", "Description", "Açıklama", "Описание", "აღწერა", "توضیحات"],
    "Specifications": ["Texniki göstəricilər", "Specifications", "Teknik özellikler", "Характеристики", "მახასიათებლები", "مشخصات"],
    "One specification per line": ["Hər sətirdə bir göstərici", "One specification per line", "Her satıra bir özellik", "Одна характеристика в строке", "თითო მახასიათებელი თითო ხაზზე", "هر مشخصه در یک خط"],
    "Tags": ["Etiketlər", "Tags", "Etiketler", "Метки", "ტეგები", "برچسب‌ها"],
    "Gas, Meter, Industrial": ["Qaz, Sayğac, Sənaye", "Gas, Meter, Industrial", "Gaz, Sayaç, Endüstriyel", "Газ, Счетчик, Промышленность", "გაზი, მრიცხველი, სამრეწველო", "گاز، کنتور، صنعتی"],
    "Publish product": ["Məhsulu yayımla", "Publish product", "Ürünü yayınla", "Опубликовать товар", "პროდუქტის გამოქვეყნება", "انتشار محصول"],
    "Administrator accounts": ["Administrator hesabları", "Administrator accounts", "Yönetici hesapları", "Учетные записи администраторов", "ადმინისტრატორის ანგარიშები", "حساب‌های مدیر"],
    "Close editor access": ["Giriş idarəetməsini bağla", "Close editor access", "Editör erişimini kapat", "Закрыть управление доступом", "წვდომის მართვის დახურვა", "بستن مدیریت دسترسی"],
    "Name": ["Ad", "Name", "Ad", "Имя", "სახელი", "نام"],
    "Editor name": ["Redaktorun adı", "Editor name", "Editör adı", "Имя редактора", "რედაქტორის სახელი", "نام ویرایشگر"],
    "Minimum 8 characters": ["Minimum 8 simvol", "Minimum 8 characters", "En az 8 karakter", "Минимум 8 символов", "მინიმუმ 8 სიმბოლო", "حداقل ۸ نویسه"],
    "Add user": ["İstifadəçi əlavə et", "Add user", "Kullanıcı ekle", "Добавить пользователя", "მომხმარებლის დამატება", "افزودن کاربر"],
    "Delete product?": ["Məhsul silinsin?", "Delete product?", "Ürün silinsin mi?", "Удалить товар?", "წავშალოთ პროდუქტი?", "محصول حذف شود؟"],
    "Delete": ["Sil", "Delete", "Sil", "Удалить", "წაშლა", "حذف"],
    "Select a product": ["Məhsul seçin", "Select a product", "Bir ürün seçin", "Выберите товар", "აირჩიეთ პროდუქტი", "یک محصول انتخاب کنید"],
    "{count} product": ["{count} məhsul", "{count} product", "{count} ürün", "{count} товар", "{count} პროდუქტი", "{count} محصول"],
    "{count} products": ["{count} məhsul", "{count} products", "{count} ürün", "{count} товаров", "{count} პროდუქტი", "{count} محصول"],
    "Edit product": ["Məhsulu redaktə et", "Edit product", "Ürünü düzenle", "Редактировать товар", "პროდუქტის რედაქტირება", "ویرایش محصول"],
    "Delete product": ["Məhsulu sil", "Delete product", "Ürünü sil", "Удалить товар", "პროდუქტის წაშლა", "حذف محصول"],
    "Edit {name}": ["{name} məhsulunu redaktə et", "Edit {name}", "{name} ürününü düzenle", "Редактировать {name}", "{name}-ის რედაქტირება", "ویرایش {name}"],
    "Delete {name}": ["{name} məhsulunu sil", "Delete {name}", "{name} ürününü sil", "Удалить {name}", "{name}-ის წაშლა", "حذف {name}"],
    "View details": ["Detallara bax", "View details", "Ayrıntıları görüntüle", "Смотреть подробности", "დეტალების ნახვა", "مشاهده جزئیات"],
    "View details for {name}": ["{name} detallarına bax", "View details for {name}", "{name} ayrıntılarını görüntüle", "Подробнее о {name}", "{name}-ის დეტალების ნახვა", "مشاهده جزئیات {name}"],
    "I am interested in {name}. Please send price, availability and technical options.": ["{name} məhsulu ilə maraqlanıram. Zəhmət olmasa qiyməti, mövcudluğu və texniki seçimləri göndərin.", "I am interested in {name}. Please send price, availability and technical options.", "{name} ürünüyle ilgileniyorum. Lütfen fiyat, stok ve teknik seçenekleri gönderin.", "Меня интересует {name}. Пожалуйста, сообщите цену, наличие и технические варианты.", "მაინტერესებს {name}. გთხოვთ გამომიგზავნოთ ფასი, ხელმისაწვდომობა და ტექნიკური ვარიანტები.", "به {name} علاقه‌مندم. لطفاً قیمت، موجودی و گزینه‌های فنی را ارسال کنید."],
    "Hello AzTexnoQaz, I want to request a quote for {name}.": ["Salam AzTexnoQaz, {name} üçün qiymət təklifi almaq istəyirəm.", "Hello AzTexnoQaz, I want to request a quote for {name}.", "Merhaba AzTexnoQaz, {name} için fiyat teklifi almak istiyorum.", "Здравствуйте, AzTexnoQaz! Я хочу запросить предложение на {name}.", "გამარჯობა AzTexnoQaz, მსურს {name}-ის ფასის მოთხოვნა.", "سلام AzTexnoQaz، برای {name} درخواست قیمت دارم."],
    "General product request": ["Ümumi məhsul sorğusu", "General product request", "Genel ürün talebi", "Общий запрос продукции", "ზოგადი მოთხოვნა", "درخواست عمومی محصول"],
    "Quote request: {product}": ["Qiymət sorğusu: {product}", "Quote request: {product}", "Teklif talebi: {product}", "Запрос предложения: {product}", "ფასის მოთხოვნა: {product}", "درخواست قیمت: {product}"],
    "Hello AzTexnoQaz,": ["Salam AzTexnoQaz,", "Hello AzTexnoQaz,", "Merhaba AzTexnoQaz,", "Здравствуйте, AzTexnoQaz!", "გამარჯობა AzTexnoQaz,", "سلام AzTexnoQaz،"],
    "I would like to request a quote.": ["Qiymət təklifi almaq istəyirəm.", "I would like to request a quote.", "Fiyat teklifi almak istiyorum.", "Я хотел(а) бы запросить предложение.", "მსურს ფასის მოთხოვნა.", "مایلم درخواست قیمت بدهم."],
    "Product: {product}": ["Məhsul: {product}", "Product: {product}", "Ürün: {product}", "Товар: {product}", "პროდუქტი: {product}", "محصول: {product}"],
    "Name/company: {name}": ["Ad/şirkət: {name}", "Name/company: {name}", "Ad/şirket: {name}", "Имя/компания: {name}", "სახელი/კომპანია: {name}", "نام/شرکت: {name}"],
    "Phone/email: {contact}": ["Telefon/e-poçt: {contact}", "Phone/email: {contact}", "Telefon/e-posta: {contact}", "Телефон/почта: {contact}", "ტელეფონი/ელფოსტა: {contact}", "تلفن/ایمیل: {contact}"],
    "Please send price, availability and suitable technical options.": ["Zəhmət olmasa qiyməti, mövcudluğu və uyğun texniki seçimləri göndərin.", "Please send price, availability and suitable technical options.", "Lütfen fiyat, stok ve uygun teknik seçenekleri gönderin.", "Пожалуйста, сообщите цену, наличие и подходящие технические варианты.", "გთხოვთ გამომიგზავნოთ ფასი, ხელმისაწვდომობა და შესაბამისი ტექნიკური ვარიანტები.", "لطفاً قیمت، موجودی و گزینه‌های فنی مناسب را ارسال کنید."],
    "The request could not be completed.": ["Sorğu tamamlanmadı.", "The request could not be completed.", "İstek tamamlanamadı.", "Не удалось выполнить запрос.", "მოთხოვნა ვერ შესრულდა.", "درخواست انجام نشد."],
    "The product catalog could not be loaded.": ["Məhsul kataloqu yüklənmədi.", "The product catalog could not be loaded.", "Ürün kataloğu yüklenemedi.", "Не удалось загрузить каталог.", "პროდუქციის კატალოგი ვერ ჩაიტვირთა.", "کاتالوگ محصولات بارگیری نشد."],
    "Catalog unavailable": ["Kataloq əlçatan deyil", "Catalog unavailable", "Katalog kullanılamıyor", "Каталог недоступен", "კატალოგი მიუწვდომელია", "کاتالوگ در دسترس نیست"],
    "Editor mode is active on this device.": ["Bu cihazda redaktor rejimi aktivdir.", "Editor mode is active on this device.", "Bu cihazda editör modu etkin.", "Режим редактора активен на этом устройстве.", "ამ მოწყობილობაზე რედაქტორის რეჟიმი აქტიურია.", "حالت ویرایشگر در این دستگاه فعال است."],
    "Signed out from this device.": ["Bu cihazdan çıxış edildi.", "Signed out from this device.", "Bu cihazdan çıkış yapıldı.", "Выполнен выход на этом устройстве.", "ამ მოწყობილობიდან გასვლა შესრულდა.", "از این دستگاه خارج شدید."],
    "Choose a product photo smaller than 25 MB.": ["25 MB-dan kiçik məhsul şəkli seçin.", "Choose a product photo smaller than 25 MB.", "25 MB'den küçük bir ürün fotoğrafı seçin.", "Выберите фото товара размером менее 25 МБ.", "აირჩიეთ 25 მბ-ზე მცირე პროდუქტის ფოტო.", "عکس محصولی کوچک‌تر از ۲۵ مگابایت انتخاب کنید."],
    "This photo could not be optimized. Choose a smaller image.": ["Bu şəkil optimallaşdırılmadı. Daha kiçik şəkil seçin.", "This photo could not be optimized. Choose a smaller image.", "Bu fotoğraf optimize edilemedi. Daha küçük bir görsel seçin.", "Не удалось оптимизировать фото. Выберите изображение меньшего размера.", "ფოტოს ოპტიმიზაცია ვერ მოხერხდა. აირჩიეთ უფრო მცირე სურათი.", "این عکس بهینه نشد. تصویر کوچک‌تری انتخاب کنید."],
    "Publish changes": ["Dəyişiklikləri yayımla", "Publish changes", "Değişiklikleri yayınla", "Опубликовать изменения", "ცვლილებების გამოქვეყნება", "انتشار تغییرات"],
    "Optimizing product photo...": ["Məhsul şəkli optimallaşdırılır...", "Optimizing product photo...", "Ürün fotoğrafı optimize ediliyor...", "Оптимизация фото товара...", "პროდუქტის ფოტოს ოპტიმიზაცია...", "در حال بهینه‌سازی عکس محصول..."],
    "Saving product...": ["Məhsul yadda saxlanılır...", "Saving product...", "Ürün kaydediliyor...", "Сохранение товара...", "პროდუქტი ინახება...", "در حال ذخیره محصول..."],
    "Detecting language and translating product text...": ["Dil müəyyən edilir və məhsul mətni tərcümə olunur...", "Detecting language and translating product text...", "Dil algılanıyor ve ürün metni çevriliyor...", "Определение языка и перевод текста товара...", "მიმდინარეობს ენის ამოცნობა და პროდუქტის ტექსტის თარგმნა...", "در حال تشخیص زبان و ترجمه متن محصول..."],
    "Automatic translation is temporarily unavailable. Try publishing again.": ["Avtomatik tərcümə müvəqqəti əlçatan deyil. Yenidən yayımlamağa çalışın.", "Automatic translation is temporarily unavailable. Try publishing again.", "Otomatik çeviri geçici olarak kullanılamıyor. Yeniden yayınlamayı deneyin.", "Автоматический перевод временно недоступен. Попробуйте опубликовать снова.", "ავტომატური თარგმანი დროებით მიუწვდომელია. სცადეთ ხელახლა გამოქვეყნება.", "ترجمه خودکار موقتاً در دسترس نیست. دوباره انتشار را امتحان کنید."],
    "The product upload was interrupted. Check your connection and try again.": ["Məhsulun yüklənməsi kəsildi. İnternet bağlantısını yoxlayın və yenidən cəhd edin.", "The product upload was interrupted. Check your connection and try again.", "Ürün yüklemesi kesildi. Bağlantınızı kontrol edip tekrar deneyin.", "Загрузка товара была прервана. Проверьте подключение и повторите попытку.", "პროდუქტის ატვირთვა შეწყდა. შეამოწმეთ კავშირი და სცადეთ ხელახლა.", "بارگذاری محصول قطع شد. اتصال خود را بررسی کرده و دوباره تلاش کنید."],
    "Product changes are live.": ["Məhsul dəyişiklikləri yayımlandı.", "Product changes are live.", "Ürün değişiklikleri yayınlandı.", "Изменения товара опубликованы.", "პროდუქტის ცვლილებები გამოქვეყნდა.", "تغییرات محصول منتشر شد."],
    "New product is live.": ["Yeni məhsul yayımlandı.", "New product is live.", "Yeni ürün yayınlandı.", "Новый товар опубликован.", "ახალი პროდუქტი გამოქვეყნდა.", "محصول جدید منتشر شد."],
    "“{name}” will be removed from the public catalog.": ["“{name}” açıq kataloqdan silinəcək.", "“{name}” will be removed from the public catalog.", "“{name}” herkese açık katalogdan kaldırılacak.", "«{name}» будет удален из публичного каталога.", "„{name}“ წაიშლება საჯარო კატალოგიდან.", "«{name}» از کاتالوگ عمومی حذف می‌شود."],
    "Product deleted.": ["Məhsul silindi.", "Product deleted.", "Ürün silindi.", "Товар удален.", "პროდუქტი წაიშალა.", "محصول حذف شد."],
    "Active {date}": ["Aktivlik: {date}", "Active {date}", "Etkin: {date}", "Активность: {date}", "აქტიური: {date}", "فعال: {date}"],
    "No approved device sessions": ["Təsdiqlənmiş cihaz sessiyası yoxdur", "No approved device sessions", "Onaylı cihaz oturumu yok", "Нет одобренных сеансов устройств", "დადასტურებული მოწყობილობის სესია არ არის", "نشست تأییدشده‌ای وجود ندارد"],
    "Current": ["Cari hesab", "Current", "Mevcut", "Текущая", "მიმდინარე", "فعلی"],
    "Remove {email}": ["{email} hesabını sil", "Remove {email}", "{email} hesabını kaldır", "Удалить {email}", "{email}-ის წაშლა", "حذف {email}"],
    "Remove user": ["İstifadəçini sil", "Remove user", "Kullanıcıyı kaldır", "Удалить пользователя", "მომხმარებლის წაშლა", "حذف کاربر"],
    "Full administrator access": ["Tam administrator girişi", "Full administrator access", "Tam yönetici erişimi", "Полный доступ администратора", "ადმინისტრატორის სრული წვდომა", "دسترسی کامل مدیر"],
    "Administrator account added.": ["Administrator hesabı əlavə edildi.", "Administrator account added.", "Yönetici hesabı eklendi.", "Учетная запись администратора добавлена.", "ადმინისტრატორის ანგარიში დაემატა.", "حساب مدیر افزوده شد."],
    "Administrator account removed.": ["Administrator hesabı silindi.", "Administrator account removed.", "Yönetici hesabı kaldırıldı.", "Учетная запись администратора удалена.", "ადმინისტრატორის ანგარიში წაიშალა.", "حساب مدیر حذف شد."],
  };

  Object.assign(rows, {
    "Stock synchronized from the connected official inventory workbook. Report: {date}.": ["Stok qoşulmuş rəsmi anbar faylından sinxronlaşdırılıb. Hesabat: {date}.", "Stock synchronized from the connected official inventory workbook. Report: {date}.", "Stok bağlı resmi envanter dosyasından eşitlendi. Rapor: {date}.", "Запасы синхронизированы с подключенной официальной книгой учета. Отчет: {date}.", "მარაგი სინქრონიზებულია დაკავშირებულ ოფიციალურ ინვენტარის ფაილთან. ანგარიში: {date}."],
    "Add product to request": ["Sorğuya məhsul əlavə et", "Add product to request", "Talebe ürün ekle", "Добавить товар в запрос", "პროდუქტის დამატება მოთხოვნაში"],
    "Quantity": ["Miqdar", "Quantity", "Miktar", "Количество", "რაოდენობა"],
    "Quantity: {quantity}": ["Miqdar: {quantity}", "Quantity: {quantity}", "Miktar: {quantity}", "Количество: {quantity}", "რაოდენობა: {quantity}"],
    "Quantity not specified": ["Miqdar göstərilməyib", "Quantity not specified", "Miktar belirtilmedi", "Количество не указано", "რაოდენობა მითითებული არ არის"],
    "Submit quote request": ["Sorğunu göndər", "Submit quote request", "Teklif talebini gönder", "Отправить запрос", "მოთხოვნის გაგზავნა"],
    "Stock report": ["Anbar hesabatı", "Stock report", "Stok raporu", "Отчет по складу", "მარაგის ანგარიში"],
    "Remove {name}": ["{name} məhsulunu sil", "Remove {name}", "{name} ürününü kaldır", "Удалить {name}", "{name}-ის წაშლა"],
    "Remove product": ["Məhsulu sil", "Remove product", "Ürünü kaldır", "Удалить товар", "პროდუქტის წაშლა"],
    "Choose a product before adding it.": ["Əlavə etməzdən əvvəl məhsul seçin.", "Choose a product before adding it.", "Eklemeden önce bir ürün seçin.", "Перед добавлением выберите товар.", "დამატებამდე აირჩიეთ პროდუქტი."],
  });

  const languageIndex = new Map(languages.map((language, index) => [language.id, index]));
  const validLanguages = new Set(languageIndex.keys());
  const storageKey = "aztexnogaz_language";
  const textRecords = [];
  const attributeRecords = [];
  let currentLanguage = "az";

  try {
    const savedLanguage = window.localStorage.getItem(storageKey);
    if (validLanguages.has(savedLanguage)) currentLanguage = savedLanguage;
  } catch {
    currentLanguage = "az";
  }
  const requestedLanguage = new URL(window.location.href).searchParams.get("lang");
  if (validLanguages.has(requestedLanguage)) currentLanguage = requestedLanguage;

  function normalize(value) {
    return String(value).replace(/\s+/g, " ").trim();
  }

  function translate(key, variables = {}) {
    const values = rows[key];
    const index = languageIndex.get(currentLanguage) ?? 1;
    const template = values?.[index] || values?.[1] || key;
    return template.replace(/\{(\w+)\}/g, (match, name) => String(variables[name] ?? match));
  }

  function collectStaticContent() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const parentTag = node.parentElement?.tagName;
      const key = normalize(node.data);
      if (parentTag !== "SCRIPT" && parentTag !== "STYLE" && rows[key]) {
        const leading = node.data.match(/^\s*/)?.[0] || "";
        const trailing = node.data.match(/\s*$/)?.[0] || "";
        textRecords.push({ node, key, leading, trailing });
      }
      node = walker.nextNode();
    }

    document.querySelectorAll("[placeholder], [aria-label], [title]").forEach((element) => {
      ["placeholder", "aria-label", "title"].forEach((attribute) => {
        const key = normalize(element.getAttribute(attribute) || "");
        if (rows[key]) attributeRecords.push({ element, attribute, key });
      });
    });
  }

  function setMenuOpen(open) {
    const button = document.querySelector("#language-button");
    const menu = document.querySelector("#language-menu");
    if (!button || !menu) return;
    button.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    document.querySelector("#language-picker")?.classList.toggle("open", open);
  }

  function applyLanguage(languageId, { persist = true, announce = true, syncUrl = true } = {}) {
    if (!validLanguages.has(languageId)) languageId = "az";
    currentLanguage = languageId;
    const language = languages.find((item) => item.id === languageId);

    document.documentElement.lang = language.id;
    document.documentElement.dir = language.direction;
    document.documentElement.dataset.language = language.id;
    document.title = translate("_pageTitle");
    document.querySelector('meta[name="description"]')?.setAttribute("content", translate("_pageDescription"));

    const aboutImage = document.querySelector("#about-language-image");
    if (aboutImage) {
      aboutImage.src = aboutImages[language.id] || aboutImages.az;
      const link = aboutImage.closest("a");
      if (link) link.href = aboutImage.src;
    }

    textRecords.forEach(({ node, key, leading, trailing }) => {
      node.data = `${leading}${translate(key)}${trailing}`;
    });
    attributeRecords.forEach(({ element, attribute, key }) => {
      element.setAttribute(attribute, translate(key));
    });

    const flag = document.querySelector("#language-current-flag");
    const code = document.querySelector("#language-current-code");
    if (flag) {
      flag.src = language.flag;
      flag.hidden = false;
    }
    if (code) code.textContent = language.code;
    document.querySelectorAll("#language-menu [data-language]").forEach((option) => {
      const selected = option.dataset.language === language.id;
      option.classList.toggle("selected", selected);
      option.setAttribute("aria-checked", String(selected));
    });

    if (persist) {
      try {
        window.localStorage.setItem(storageKey, language.id);
      } catch {
        // The language still applies when storage is unavailable.
      }
    }
    if (syncUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", language.id);
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }
    setMenuOpen(false);
    if (announce) window.dispatchEvent(new CustomEvent("aztexnogaz:languagechange", { detail: { language: language.id } }));
  }

  function bindLanguageMenu() {
    const picker = document.querySelector("#language-picker");
    const button = document.querySelector("#language-button");
    if (!picker || !button) return;

    button.addEventListener("click", () => {
      setMenuOpen(button.getAttribute("aria-expanded") !== "true");
    });
    const options = [...picker.querySelectorAll("[data-language]")];
    options.forEach((option) => {
      option.addEventListener("click", () => {
        applyLanguage(option.dataset.language);
        button.focus({ preventScroll: true });
      });
    });
    picker.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      setMenuOpen(true);
      const current = options.indexOf(event.target);
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1
        : current < 0 ? options.findIndex(item => item.classList.contains("selected"))
        : (current + step + options.length) % options.length;
      options[next]?.focus();
    });
    picker.addEventListener("focusout", (event) => {
      if (!picker.contains(event.relatedTarget)) setMenuOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (!picker.contains(event.target)) setMenuOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        button.focus();
      }
    });
  }

  collectStaticContent();
  bindLanguageMenu();

  window.AzTexnoI18n = {
    applyLanguage,
    get language() {
      return currentLanguage;
    },
    languages,
    t: translate,
  };

  applyLanguage(currentLanguage, { persist: false, announce: false, syncUrl: false });
})();
