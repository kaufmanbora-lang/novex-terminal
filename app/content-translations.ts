export type ContentLanguage = "uk" | "en";

const translations: Array<readonly [ukrainian: string, english: string]> = [
  // Main page content managed through the content store.
  ["Перевалка зерна через порт Чорноморськ", "Grain Transshipment via the Port of Chornomorsk"],
  ["Надійна логістика • Сучасний термінал • Міжнародні постачання", "Reliable Logistics • Modern Terminal • International Shipments"],
  ["Про компанію", "About Us"],
  ["Послуги", "Services"],
  ["Матеріали", "Articles"],
  [
    "Novex Terminal — сучасний оператор зернової логістики, що забезпечує повний комплекс послуг із приймання, зберігання та перевалки зернових вантажів через морський торговельний порт «Чорноморськ».",
    "Novex Terminal is a modern grain logistics operator providing a complete range of services for receiving, storing and transshipping grain cargo through the Chornomorsk Commercial Sea Port.",
  ],
  [
    "Novex Terminal — сучасний оператор зернової логістики, що забезпечує повний комплекс послуг із приймання, зберігання та перевалки зернових вантажів через Морський торговельний порт Чорноморськ.",
    "Novex Terminal is a modern grain logistics operator providing a complete range of services for receiving, storing and transshipping grain cargo through the Chornomorsk Commercial Sea Port.",
  ],
  [
    "Основою компанії є команда професіоналів із багаторічним досвідом роботи у портовій галузі. Наші спеціалісти забезпечили перевалку мільйонів тонн зернових вантажів, співпрацюючи з провідними українськими та міжнародними компаніями.",
    "The company is built around a team of professionals with many years of experience in the port industry. Our specialists have handled millions of tonnes of grain cargo while working with leading Ukrainian and international companies.",
  ],
  [
    "Ми поєднали сучасну інфраструктуру, професійну команду та ефективні логістичні рішення для забезпечення безперервного експортного ланцюга.",
    "We combine modern infrastructure, an experienced team and efficient logistics solutions to maintain an uninterrupted export supply chain.",
  ],
  ["вул. Праці, 6, Чорноморськ, Одеська область, Україна", "6 Pratsi Street, Chornomorsk, Odesa Region, Ukraine"],
  ["Порт Чорноморськ, Україна", "Port of Chornomorsk, Ukraine"],

  // Homepage editable facts, advantages, process and principles.
  ["150 000 тонн", "150,000 tonnes"],
  ["одночасного зберігання", "simultaneous storage capacity"],
  ["до 200", "up to 200"],
  ["автомобілів на добу", "trucks per day"],
  ["до 100", "up to 100"],
  ["вагонів на добу", "railcars per day"],
  ["8–12 тис. тонн", "8,000–12,000 tonnes"],
  ["навантаження судна за добу", "vessel loading per day"],
  ["Наші послуги", "Our Services"],
  ["Чому обирають Novex Terminal", "Why Choose Novex Terminal"],
  ["Досвідчена команда", "Experienced Team"],
  ["Багаторічний досвід у портовій галузі", "Many years of experience in the port industry"],
  ["Повний комплекс", "Complete Service Package"],
  ["Послуги в межах єдиного логістичного циклу", "Services within one integrated logistics cycle"],
  ["Сучасна інфраструктура", "Modern Infrastructure"],
  ["Власні складські, авто- та залізничні потужності", "In-house storage, road and rail facilities"],
  ["Оперативне оброблення", "Efficient Handling"],
  ["Ефективна координація вантажопотоків", "Efficient coordination of cargo flows"],
  ["Контроль якості", "Quality Control"],
  ["Перевірка кожної партії на всіх етапах", "Inspection of every lot at every stage"],
  ["Індивідуальний підхід", "Individual Approach"],
  ["Конкурентні умови співпраці", "Competitive terms of cooperation"],
  [
    "Ми будуємо співпрацю на принципах професіоналізму, прозорості та відповідальності.",
    "We build cooperation on the principles of professionalism, transparency and responsibility.",
  ],
  ["Повний логістичний цикл", "Complete Logistics Cycle"],
  ["Приймання авто або залізницею", "Receiving by Road or Rail"],
  ["Зважування", "Weighing"],
  ["Лабораторний контроль", "Laboratory Quality Control"],
  ["Зберігання", "Storage"],
  ["Довезення до борту", "Delivery Alongside the Vessel"],
  ["Навантаження на судно", "Vessel Loading"],
  ["Наші принципи", "Our Principles"],
  ["Надійність", "Reliability"],
  ["Виконуємо взяті на себе зобов’язання", "We honour every commitment we make"],
  ["Безпека", "Safety"],
  ["Контролюємо кожен етап логістичного процесу", "We control every stage of the logistics process"],
  ["Якість", "Quality"],
  ["Дотримуємося високих стандартів обслуговування", "We maintain high service standards"],
  ["Ефективність", "Efficiency"],
  ["Оптимізуємо логістику для економії часу й коштів", "We optimise logistics to save time and costs"],
  ["Партнерство", "Partnership"],
  ["Будуємо довгострокові взаємовигідні відносини", "We build long-term, mutually beneficial relationships"],
  ["Логістика та портові операції", "Logistics and Port Operations"],
  ["Інфраструктура та сервіс", "Infrastructure and Services"],
  ["Складський комплекс місткістю 150 000 тонн", "150,000-Tonne Storage Complex"],
  ["Приймання до 200 автомобілів на добу", "Capacity for up to 200 trucks per day"],
  ["Розвантаження до 100 вагонів на добу", "Unloading up to 100 railcars per day"],
  ["Цілодобовий контроль кожної партії", "Round-the-clock control of every lot"],
  ["Понад 10 одиниць власної техніки", "More than 10 units of in-house equipment"],
  ["Зберігання до 30 діб і повний супровід", "Storage for up to 30 days with full support"],
  ["Зворотний зв’язок", "Contact Us"],

  // Service cards shared by the homepage and service detail pages.
  ["Комплексна перевалка зерна", "Integrated Grain Transshipment"],
  [
    "Повний комплекс послуг — від моменту прибуття вантажу до його навантаження на морське судно.",
    "A complete range of services, from cargo arrival to loading aboard a seagoing vessel.",
  ],
  ["Навантаження суден", "Vessel Loading"],
  [
    "8–12 тис. тонн на добу. Робота із суднами класу Coaster–Panamax; осадка біля причалів — від 9 до 15 метрів.",
    "8,000–12,000 tonnes per day. Operations with Coaster-to-Panamax vessels; permitted draft at the berths ranges from 9 to 15 metres.",
  ],
  ["Автомобільна логістика", "Road Logistics"],
  [
    "До 200 автомобілів на добу, дві сучасні вагові, великий накопичувальний майданчик і оперативне оформлення документів.",
    "Up to 200 trucks per day, two modern weighbridges, a large truck holding area and efficient document processing.",
  ],
  ["Залізнична логістика", "Rail Logistics"],
  [
    "До 100 вагонів на добу, власні колії, накопичувальний парк, маневровий локомотив і швидке розвантаження.",
    "Up to 100 railcars per day, private tracks, a rail holding yard, a shunting locomotive and rapid unloading.",
  ],
  ["Безпечне зберігання", "Secure Storage"],
  [
    "Складський комплекс на 150 000 тонн розташований за межами території морського порту.",
    "The 150,000-tonne storage complex is located outside the seaport area.",
  ],
  [
    "Цілодобові аналізи зернових культур і продуктів їх переробки відповідно до чинних стандартів.",
    "Round-the-clock analysis of grain crops and processed grain products in accordance with applicable standards.",
  ],

  // About and service detail definitions.
  ["Novex Terminal — оператор зернової логістики", "Novex Terminal — Grain Logistics Operator"],
  [
    "Основою компанії є команда професіоналів із багаторічним досвідом роботи у портовій галузі. За роки роботи наші спеціалісти забезпечили перевалку мільйонів тонн зернових вантажів, співпрацюючи з провідними українськими та міжнародними компаніями.",
    "The company is built around a team of professionals with many years of experience in the port industry. Over the years, our specialists have handled millions of tonnes of grain cargo in cooperation with leading Ukrainian and international companies.",
  ],
  [
    "Ми поєднали сучасну інфраструктуру, професійну команду та ефективні логістичні рішення для забезпечення безперервного експортного ланцюга. Співпрацю будуємо на принципах професіоналізму, прозорості та відповідальності.",
    "We combine modern infrastructure, an experienced team and efficient logistics solutions to maintain an uninterrupted export supply chain. Our cooperation is founded on professionalism, transparency and responsibility.",
  ],
  [
    "Операційний цикл охоплює приймання вантажу автомобільним або залізничним транспортом, зважування, лабораторний контроль, зберігання, формування суднової партії, довезення до борту та навантаження на судно.",
    "The operating cycle covers receiving cargo by road or rail, weighing, laboratory quality control, storage, forming the vessel lot, delivery alongside the vessel and vessel loading.",
  ],
  [
    "Інфраструктура комплексу розрахована на одночасне зберігання 150 000 тонн, приймання до 200 автомобілів і розвантаження до 100 вагонів на добу. Лабораторія працює цілодобово та контролює кожну партію.",
    "The complex is designed for simultaneous storage of 150,000 tonnes, receipt of up to 200 trucks and unloading of up to 100 railcars per day. The laboratory operates around the clock and checks every lot.",
  ],
  ["Одночасне зберігання", "Simultaneous Storage"],
  ["Загальна місткість складського комплексу.", "Total capacity of the storage complex."],
  ["Автоприймання", "Road Intake"],
  ["до 200 авто/добу", "up to 200 trucks/day"],
  ["Фактичний графік узгоджується з клієнтом.", "The actual schedule is agreed with the client."],
  ["Залізничне приймання", "Rail Intake"],
  ["до 100 вагонів/добу", "up to 100 railcars/day"],
  ["Власні колії, парк і маневровий локомотив.", "Private tracks, a rail yard and a shunting locomotive."],
  ["Обсяг окремої партії", "Individual Lot Size"],
  ["за погодженням", "by agreement"],
  ["Параметри визначаються для конкретної логістичної програми.", "Parameters are determined for each specific logistics programme."],

  [
    "Логістичний цикл охоплює приймання вантажу автомобільним або залізничним транспортом, зважування, лабораторний контроль, зберігання, довезення до борту судна та навантаження на судно.",
    "The logistics cycle covers receiving cargo by road or rail, weighing, laboratory quality control, storage, delivery alongside the vessel and vessel loading.",
  ],
  [
    "Автомобільна ділянка приймає до 200 машин на добу, а залізнична інфраструктура забезпечує розвантаження до 100 вагонів на добу. Потоки синхронізуються зі складською та судновою програмами.",
    "The road intake area handles up to 200 trucks per day, while the rail infrastructure unloads up to 100 railcars per day. Cargo flows are synchronised with storage and vessel programmes.",
  ],
  [
    "Складський комплекс місткістю 150 000 тонн включає бетонні підлогові та металеві склади. Цілодобова лабораторія проводить контроль кожної партії відповідно до чинних стандартів.",
    "The 150,000-tonne storage complex includes concrete floor warehouses and metal storage facilities. The round-the-clock laboratory checks every lot in accordance with applicable standards.",
  ],
  [
    "До комплексної ставки входять приймання вантажу, перевезення на склад, перевантаження, зберігання до 30 діб, лабораторний контроль, формування суднової партії, доставка до порту, експедирування, навантаження на борт судна й оформлення супровідних документів.",
    "The all-inclusive rate covers cargo receipt, transport to storage, transloading, storage for up to 30 days, laboratory quality control, formation of the vessel lot, delivery to the port, forwarding, loading aboard the vessel and preparation of accompanying documents.",
  ],
  [
    "Суднонавантаження виконується з продуктивністю 8–12 тисяч тонн на добу. Термінал працює із суднами класу Coaster–Panamax, а осадка біля причалів становить від 9 до 15 метрів.",
    "Vessel loading is performed at a rate of 8,000–12,000 tonnes per day. The terminal handles Coaster-to-Panamax vessels, with permitted draft at the berths ranging from 9 to 15 metres.",
  ],
  ["Потужність складського комплексу.", "Capacity of the storage complex."],
  ["Зберігання у ставці", "Storage Included in the Rate"],
  ["до 30 діб", "up to 30 days"],
  ["Входить до повного комплексу послуг.", "Included in the complete service package."],
  ["Навантаження судна", "Vessel Loading"],
  ["8–12 тис. тонн/добу", "8,000–12,000 tonnes/day"],
  ["Добова продуктивність суднонавантажувальних операцій.", "Daily vessel-loading capacity."],
  ["Обсяг партії", "Lot Size"],
  ["Визначається відповідно до завдання клієнта й суднової програми.", "Determined according to the client’s requirements and vessel programme."],

  [
    "Навантаження судна становить 8–12 тисяч тонн на добу. Термінал працює із суднами класу Coaster–Panamax.",
    "Vessel-loading capacity is 8,000–12,000 tonnes per day. The terminal handles Coaster-to-Panamax vessels.",
  ],
  [
    "Осадка біля причалів становить від 9 до 15 метрів. Параметри конкретної суднової програми погоджуються з урахуванням характеристик партії, судна та доступного графіка.",
    "Permitted draft at the berths ranges from 9 to 15 metres. The parameters of each vessel programme are agreed with regard to the cargo lot, vessel characteristics and available schedule.",
  ],
  [
    "Для суднонавантажувальних операцій компанія використовує понад 10 одиниць власної техніки. Команда координує формування партії, доставку до порту й навантаження на борт судна.",
    "The company uses more than 10 units of in-house equipment for vessel-loading operations. The team coordinates formation of the lot, delivery to the port and loading aboard the vessel.",
  ],
  [
    "Перед початком операції вантаж проходить приймання, зважування, лабораторний контроль і зберігання. Після формування суднової партії організовуються доставка до порту та довезення до борту.",
    "Before loading begins, the cargo passes through intake, weighing, laboratory quality control and storage. Once the vessel lot has been formed, delivery to the port and alongside the vessel is arranged.",
  ],
  [
    "До комплексного супроводу входять експедирування та оформлення супровідних документів. Це об’єднує підготовку вантажу й суднонавантаження в один погоджений цикл.",
    "Comprehensive support includes freight forwarding and preparation of accompanying documents, combining cargo preparation and vessel loading into one coordinated cycle.",
  ],
  [
    "Орієнтовний строк операції визначається індивідуально з урахуванням обсягу партії, характеристик судна, причалу та погодженого графіка.",
    "The estimated duration of the operation is determined individually according to lot size, vessel and berth characteristics, and the agreed schedule.",
  ],
  ["Швидкість навантаження", "Loading Rate"],
  ["Тривалість залежить від тоннажу суднової партії та умов операції.", "Duration depends on the tonnage of the vessel lot and operating conditions."],
  ["Клас суден", "Vessel Class"],
  ["Coaster–Panamax", "Coaster–Panamax"],
  ["Діапазон суден, із якими працює термінал.", "Range of vessels handled by the terminal."],
  ["Осадка причалів", "Berth Draft"],
  ["9–15 метрів", "9–15 metres"],
  ["Конкретний причал узгоджується для суднової програми.", "The specific berth is agreed for each vessel programme."],
  ["Власна техніка", "In-House Equipment"],
  ["понад 10 одиниць", "more than 10 units"],
  ["Суднонавантажувальна техніка комплексу.", "Vessel-loading equipment operated by the complex."],

  [
    "Novex Terminal приймає до 200 автомобілів на добу та забезпечує організований рух вантажу через комплекс.",
    "Novex Terminal receives up to 200 trucks per day and ensures an organised cargo flow through the complex.",
  ],
  [
    "Автомобільна інфраструктура включає дві сучасні вагові та великий накопичувальний майданчик. Це допомагає скорочувати час очікування й підтримувати стабільний ритм приймання.",
    "The road infrastructure includes two modern weighbridges and a large truck holding area. This reduces waiting times and maintains a steady intake rate.",
  ],
  [
    "Команда забезпечує оперативне оформлення документів і погоджує графік надходження автомобілів з урахуванням формування суднової партії та подальших етапів перевалки.",
    "The team provides efficient document processing and coordinates truck arrivals with formation of the vessel lot and subsequent transshipment stages.",
  ],
  [
    "Після заїзду автомобіль проходить організований цикл приймання: зважування, оформлення даних вантажу, розвантаження та передавання партії на лабораторний контроль і зберігання.",
    "On arrival, each truck follows an organised intake cycle: weighing, cargo data processing, unloading, and transfer of the lot for laboratory quality control and storage.",
  ],
  [
    "Накопичувальний майданчик дає змогу керувати чергою та узгоджувати автомобільний потік із доступністю вагових, складів і подальшою логістичною програмою.",
    "The truck holding area helps manage the queue and coordinate road traffic with weighbridge and storage availability and the subsequent logistics programme.",
  ],
  [
    "Автомобільне приймання є частиною комплексної перевалки. Після накопичення необхідного обсягу вантаж формують у суднову партію та готують до доставки в порт.",
    "Road intake forms part of the integrated transshipment service. Once the required volume has been accumulated, the cargo is formed into a vessel lot and prepared for delivery to the port.",
  ],
  ["Приймання", "Intake"],
  ["Добова пропускна здатність автомобільної ділянки.", "Daily capacity of the road intake area."],
  ["Автомобільні вагові", "Truck Weighbridges"],
  ["2 одиниці", "2 units"],
  ["Сучасні вагові на території комплексу.", "Modern weighbridges within the complex."],
  ["Час очікування", "Waiting Time"],
  ["мінімальний", "minimised"],
  ["Потік організовано через накопичувальний майданчик і дві вагові.", "Traffic is organised through the truck holding area and two weighbridges."],
  ["Параметри приймання визначаються в межах заявки клієнта.", "Intake parameters are determined for each client request."],

  [
    "Novex Terminal розвантажує до 100 вагонів на добу та має власну залізничну інфраструктуру.",
    "Novex Terminal unloads up to 100 railcars per day and operates its own rail infrastructure.",
  ],
  [
    "До інфраструктури входять власні колії, накопичувальний парк і маневровий локомотив. Вони дають змогу організовувати подавання вагонів і швидке розвантаження зернових вантажів.",
    "The infrastructure includes private tracks, a rail holding yard and a shunting locomotive, enabling organised railcar movements and rapid unloading of grain cargo.",
  ],
  [
    "Залізничне приймання узгоджується зі складською програмою, лабораторним контролем, формуванням суднової партії та графіком навантаження на судно.",
    "Rail intake is coordinated with the storage programme, laboratory quality control, formation of the vessel lot and the vessel-loading schedule.",
  ],
  [
    "Накопичувальний парк допомагає формувати черговість подавання вагонів, а власний маневровий локомотив забезпечує організоване переміщення вагонів у межах комплексу.",
    "The rail holding yard helps sequence railcar movements, while the in-house shunting locomotive ensures organised movement within the complex.",
  ],
  [
    "Після розвантаження зерновий вантаж проходить лабораторний контроль і передається на зберігання. Далі партія комплектується відповідно до погодженої суднової програми.",
    "After unloading, the grain cargo undergoes laboratory quality control and is transferred to storage. The lot is then assembled according to the agreed vessel programme.",
  ],
  [
    "Залізнична ділянка орієнтована на роботу з великими партіями. Точний графік подавання й оброблення вагонів узгоджується для кожної заявки.",
    "The rail area is designed to handle large lots. The exact railcar delivery and handling schedule is agreed for each request.",
  ],
  ["Розвантаження", "Unloading"],
  ["Добова продуктивність залізничної ділянки.", "Daily capacity of the rail area."],
  ["Інфраструктура", "Infrastructure"],
  ["власні колії", "private tracks"],
  ["Також є накопичувальний парк і маневровий локомотив.", "A rail holding yard and shunting locomotive are also available."],
  ["Час оброблення", "Handling Time"],
  ["за графіком", "according to schedule"],
  ["Подача вагонів узгоджується зі складською та судновою програмами.", "Railcar delivery is coordinated with storage and vessel programmes."],
  ["Умови визначаються для конкретної великої партії вантажу.", "Terms are determined for each specific large cargo lot."],

  [
    "Складський комплекс місткістю 150 000 тонн розташований за межами території морського порту.",
    "The 150,000-tonne storage complex is located outside the seaport area.",
  ],
  [
    "Розташування комплексу забезпечує додатковий рівень безпеки вантажів, мінімізує операційні ризики та підтримує стабільну роботу навіть в умовах воєнного стану. Пріоритетом залишається збереження якості продукції на всіх етапах логістики.",
    "The location of the complex provides an additional level of cargo security, minimises operational risks and supports stable operations even under martial law. Preserving product quality throughout the logistics process remains the priority.",
  ],
  [
    "Інфраструктура включає бетонні підлогові та металеві склади. У межах комплексної ставки передбачено зберігання вантажу до 30 діб із лабораторним контролем і подальшим формуванням суднової партії.",
    "The infrastructure includes concrete floor warehouses and metal storage facilities. The all-inclusive rate provides for cargo storage for up to 30 days with laboratory quality control and subsequent formation of the vessel lot.",
  ],
  [
    "Складський комплекс розташований за межами території морського порту. Таке розміщення відокремлює етап накопичення вантажу від портових операцій і підтримує безперервність логістичного процесу.",
    "The storage complex is located outside the seaport area. This separates cargo accumulation from port operations and supports continuity of the logistics process.",
  ],
  [
    "Цілодобова лабораторія проводить необхідні аналізи зернових культур і продуктів їх переробки. Контроль здійснюється під час приймання, зберігання та формування партії.",
    "The round-the-clock laboratory performs the necessary analyses of grain crops and processed grain products. Control takes place during intake, storage and lot formation.",
  ],
  [
    "Після накопичення погодженого обсягу команда формує суднову партію, організовує доставку до порту, експедирування та подальше навантаження на борт судна.",
    "Once the agreed volume has been accumulated, the team forms the vessel lot and arranges delivery to the port, forwarding and subsequent loading aboard the vessel.",
  ],
  ["Місткість комплексу", "Complex Capacity"],
  ["Одночасне зберігання зернових вантажів.", "Simultaneous storage of grain cargo."],
  ["Строк у комплексній ставці", "Period Included in the Rate"],
  ["Період зберігання, включений до комплексної ставки.", "Storage period included in the all-inclusive rate."],
  ["Типи складів", "Storage Types"],
  ["бетонні та металеві", "concrete and metal"],
  ["Підлогові бетонні й металеві складські потужності.", "Concrete floor warehouses and metal storage facilities."],
  ["Розміщення планується відповідно до характеристик вантажу й заявки.", "Storage is planned according to cargo characteristics and the client request."],

  [
    "Лабораторія Novex Terminal працює цілодобово та контролює кожну партію вантажу.",
    "The Novex Terminal laboratory operates around the clock and checks every cargo lot.",
  ],
  [
    "Лабораторія проводить необхідні аналізи зернових культур і продуктів їх переробки відповідно до чинних стандартів. У роботі використовуються сертифіковані методики та сучасне обладнання.",
    "The laboratory performs the required analyses of grain crops and processed grain products in accordance with applicable standards, using certified methods and modern equipment.",
  ],
  [
    "Оперативне отримання результатів допомагає контролювати якість вантажу на етапах приймання, зберігання, формування суднової партії та навантаження на судно.",
    "Prompt results help control cargo quality during intake, storage, formation of the vessel lot and vessel loading.",
  ],
  [
    "Контроль проводиться для кожної партії. Результати аналізів супроводжують вантаж у межах операційного циклу та використовуються під час подальшого формування суднової партії.",
    "Every lot is checked. Analysis results accompany the cargo throughout the operating cycle and are used in subsequent formation of the vessel lot.",
  ],
  [
    "Цілодобовий режим роботи дає змогу синхронізувати лабораторні операції з автомобільним і залізничним прийманням, складською програмою та підготовкою вантажу до порту.",
    "Round-the-clock operations allow laboratory work to be synchronised with road and rail intake, the storage programme and cargo preparation for the port.",
  ],
  [
    "Лабораторний комплекс є частиною загальної інфраструктури Novex Terminal і працює разом із ваговими, складами та ділянками приймання вантажу.",
    "The laboratory forms part of the overall Novex Terminal infrastructure and works in coordination with the weighbridges, storage facilities and cargo intake areas.",
  ],
  ["Режим роботи", "Operating Hours"],
  ["24/7", "24/7"],
  ["Лабораторія працює цілодобово.", "The laboratory operates around the clock."],
  ["Контроль", "Control"],
  ["кожна партія", "every lot"],
  ["Аналізи зернових культур і продуктів їх переробки.", "Analysis of grain crops and processed grain products."],
  ["Результати", "Results"],
  ["оперативно", "promptly"],
  ["Строк залежить від виду вантажу та необхідного переліку аналізів.", "Timing depends on the cargo type and the required set of analyses."],
  ["Методики", "Methods"],
  ["сертифіковані", "certified"],
  ["Робота відповідно до чинних стандартів.", "Operations comply with applicable standards."],

  // Default news content. Bodies intentionally retain their exact paragraph breaks.
  ["Як організована комплексна перевалка зерна", "How Integrated Grain Transshipment Works"],
  [
    "Від прибуття вантажу до навантаження на морське судно — один узгоджений логістичний цикл.",
    "From cargo arrival to loading aboard a seagoing vessel — one coordinated logistics cycle.",
  ],
  [
    "Комплексна перевалка охоплює приймання вантажу автомобільним або залізничним транспортом, зважування, лабораторний контроль, зберігання та формування суднової партії.\n\nПісля підготовки партії команда координує доставку до порту, експедирування, навантаження на борт судна й оформлення супровідних документів.",
    "Integrated transshipment covers receiving cargo by road or rail, weighing, laboratory quality control, storage and formation of the vessel lot.\n\nOnce the lot is ready, the team coordinates delivery to the port, forwarding, loading aboard the vessel and preparation of accompanying documents.",
  ],
  ["Можливості навантаження суден", "Vessel Loading Capabilities"],
  [
    "Термінал працює із суднами класу Coaster–Panamax та узгоджує програму з параметрами кожної партії.",
    "The terminal handles Coaster-to-Panamax vessels and adapts the programme to the parameters of each cargo lot.",
  ],
  [
    "Орієнтовна продуктивність навантаження судна становить 8–12 тисяч тонн на добу. Параметри операції залежать від характеристик вантажу, судна, причалу та погодженого графіка.\n\nДля суднонавантажувальних операцій використовується понад десять одиниць спеціалізованої техніки.",
    "Estimated vessel-loading capacity is 8,000–12,000 tonnes per day. Operating parameters depend on cargo, vessel and berth characteristics and the agreed schedule.\n\nMore than ten units of specialised equipment are used for vessel-loading operations.",
  ],
  ["Автомобільне приймання вантажів", "Road Cargo Intake"],
  [
    "Організований рух до 200 автомобілів на добу, дві вагові та накопичувальний майданчик.",
    "Organised handling of up to 200 trucks per day, with two weighbridges and a truck holding area.",
  ],
  [
    "Автомобільна інфраструктура допомагає підтримувати стабільний ритм приймання зернових вантажів і скорочувати час очікування.\n\nГрафік надходження транспорту погоджується з формуванням суднової партії та подальшими етапами перевалки.",
    "The road infrastructure maintains a steady intake rate for grain cargo and reduces waiting times.\n\nTruck arrivals are coordinated with formation of the vessel lot and the subsequent transshipment stages.",
  ],
  ["Залізнична інфраструктура комплексу", "Terminal Rail Infrastructure"],
  [
    "Власні колії, накопичувальний парк і маневровий локомотив для роботи з вагонопотоком.",
    "Private tracks, a rail holding yard and a shunting locomotive for efficient railcar handling.",
  ],
  [
    "Novex Terminal може розвантажувати до 100 вагонів на добу. Власна інфраструктура дає змогу організовувати подавання вагонів і координувати їх із роботою складу.\n\nЗалізничне приймання синхронізується з лабораторним контролем, зберіганням і графіком навантаження судна.",
    "Novex Terminal can unload up to 100 railcars per day. Its in-house infrastructure enables organised railcar delivery coordinated with storage operations.\n\nRail intake is synchronised with laboratory quality control, storage and the vessel-loading schedule.",
  ],
  [
    "Бетонні підлогові та металеві склади підтримують безперервний експортний ланцюг.",
    "Concrete floor warehouses and metal storage facilities support an uninterrupted export supply chain.",
  ],
  [
    "Складський комплекс розташований за межами території морського порту. Таке розміщення допомагає мінімізувати операційні ризики й підтримувати стабільну роботу.\n\nУ межах комплексної ставки передбачене зберігання вантажу до 30 діб із подальшим формуванням суднової партії.",
    "The storage complex is located outside the seaport area. This helps minimise operational risks and maintain stable operations.\n\nThe all-inclusive rate provides for cargo storage for up to 30 days, followed by formation of the vessel lot.",
  ],
  ["Цілодобовий лабораторний контроль", "24/7 Laboratory Quality Control"],
  [
    "Контроль кожної партії зернових культур і продуктів їх переробки на ключових етапах логістики.",
    "Inspection of every lot of grain crops and processed grain products at key logistics stages.",
  ],
  [
    "Лабораторія працює цілодобово та проводить необхідні аналізи відповідно до чинних стандартів.\n\nРезультати використовуються під час приймання, зберігання, формування суднової партії та навантаження на судно.",
    "The laboratory operates around the clock and performs the required analyses in accordance with applicable standards.\n\nResults are used during intake, storage, formation of the vessel lot and vessel loading.",
  ],
  ["Що входить до комплексної ставки", "What the All-Inclusive Rate Covers"],
  [
    "Єдиний набір послуг від приймання вантажу до оформлення супровідних документів.",
    "One complete set of services, from cargo receipt to preparation of accompanying documents.",
  ],
  [
    "Комплексна ставка об’єднує приймання, перевезення на склад, перевантаження, зберігання до 30 діб, лабораторний контроль і формування суднової партії.\n\nДо неї також входять доставка до порту, експедирування, навантаження на борт судна та оформлення супровідних документів.",
    "The all-inclusive rate combines intake, transport to storage, transloading, storage for up to 30 days, laboratory quality control and formation of the vessel lot.\n\nIt also includes delivery to the port, forwarding, loading aboard the vessel and preparation of accompanying documents.",
  ],
  ["Принципи роботи Novex Terminal", "How Novex Terminal Works"],
  [
    "Надійність, безпека, якість, ефективність і довгострокове партнерство.",
    "Reliability, safety, quality, efficiency and long-term partnership.",
  ],
  [
    "Команда будує співпрацю на професіоналізмі, прозорості та відповідальності. Контроль кожного етапу допомагає виконувати взяті зобов’язання й підтримувати якість обслуговування.\n\nЛогістичні рішення адаптуються до завдання клієнта, характеристик вантажу та погодженого графіка.",
    "The team builds cooperation on professionalism, transparency and responsibility. Control at every stage helps us honour our commitments and maintain service quality.\n\nLogistics solutions are adapted to the client’s requirements, cargo characteristics and the agreed schedule.",
  ],

  // Current destination labels and cargo types.
  ["Канада", "Canada"],
  ["Сполучені Штати Америки", "United States of America"],
  ["Південна Америка", "South America"],
  ["Україна", "Ukraine"],
  ["Румунія", "Romania"],
  ["Велика Британія", "United Kingdom"],
  ["Франція", "France"],
  ["Нідерланди", "Netherlands"],
  ["Іспанія", "Spain"],
  ["Італія", "Italy"],
  ["Туреччина", "Türkiye"],
  ["Єгипет", "Egypt"],
  ["Індія", "India"],
  ["Африка", "Africa"],
  ["Китай", "China"],
  ["Японія", "Japan"],
  ["Зернові вантажі", "Grain Cargo"],

  // Public image descriptions used by assistive technology.
  ["Зерновий термінал і вантажне судно в порту", "Grain terminal and cargo vessel in port"],
  ["Портові крани біля води", "Port cranes by the water"],
  ["Зернова логістика та портові операції", "Grain logistics and port operations"],
  ["Логотип Novex Terminal", "Novex Terminal logo"],
];

export const UKRAINIAN_TO_ENGLISH: ReadonlyMap<string, string> = new Map(translations);

export function translateContent(value: string, language: ContentLanguage): string {
  if (language === "uk" || !value) return value;
  const exact = UKRAINIAN_TO_ENGLISH.get(value);
  if (exact) return exact;

  const servicePhoto = /^(.*?) — реальна фотографія зернової логістики$/u.exec(value);
  if (servicePhoto) return `${UKRAINIAN_TO_ENGLISH.get(servicePhoto[1]) ?? servicePhoto[1]} — real grain logistics photo`;

  const galleryPhoto = /^Зернова логістика та портові операції — фото (\d+)$/u.exec(value);
  if (galleryPhoto) return `Grain logistics and port operations — photo ${galleryPhoto[1]}`;

  return value;
}
