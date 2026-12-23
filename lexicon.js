export const lexicon = `bring|принести|find|знайти|red|червоний|blue|синій
pour|наливати|share|ділитися|half|половина|breakfast|сніданок
rain|дощ|tomorrow|завтра|together|разом|give back|повернути
how many|скільки предметів|read|читати|yellow|жовтий|here|тут
whose|чий|mine|мій, моя|yours|твій, твоя|by the window|біля вікна
take a picture|сфотографувати|first|перший|keep|зберігати|my turn|моя черга
a loaf|хлібина|wrap|загорнути|cash|готівка|change|решта
order|замовити|to go|із собою|the bill|рахунок|anything else|щось іще
prize|приз|choose|вибирати|results|результати|last year|торік
rent|орендна плата|agreement|угода|spare|запасний|move in|заселитися
enough|достатньо|left over|залишилося|basket|кошик|carry|нести
experience|досвід|abroad|за кордоном|available|вільний, доступний|not yet|ще ні
single ticket|квиток в один бік|return ticket|квиток туди й назад|leave|відправлятися|platform|платформа
missing|відсутній|suitcase|валіза|last time|востаннє|belong to|належати
reservation|бронювання|check in|заселитися в готель|wake-up call|дзвінок для пробудження|alarm|будильник
outdoors|надворі|contract|договір|sign|підписати|confirm|підтвердити
childhood|дитинство|prefer|віддавати перевагу|exhibition|виставка|opening|відкриття
recognise|впізнавати|next to|поруч із|used to|колись регулярно|teach|навчати
refund|повернення коштів|claim|вимагати, заявляти|voucher|ваучер|replacement|заміна
quiet hours|години тиші|avoid|уникати|noticeboard|дошка оголошень|headphones|навушники
faulty|несправний|receipt|чек|exchange|обміняти|bank statement|виписка з банку
appointment|запис на прийом|delay|затримка|attend|бути присутнім|running late|запізнюватися
separate|окремий|vegetarian|вегетаріанський|on request|на прохання|tap water|вода з крана
overlook|виходити вікнами на|adjust|скоригувати|rate|тариф|immediately|негайно
volunteer|волонтер|entrance|вхід|gate|ворота|close-up|крупний план
parcel|посилка|neighbour|сусід|delivery|доставка|reference number|номер звернення
draft|чернетка|extension|продовження строку|deadline|кінцевий термін|figures|числові дані
estimate|кошторис|labour|робота майстра|supply|постачати|consecutive|послідовні
flexible|гнучкий|training|навчання персоналу|pay cut|зниження зарплати|proportional|пропорційний
workshop|майстер-клас|venue|місце заходу|sign in|зареєструватися|reserve|забронювати
shipment|відправлення|supplier|постачальник|cut-off|граничний термін|at our expense|нашим коштом
quote|цитата|broadcast|транслювати|headline|заголовок|worthwhile|вартий зусиль
trial|пробний період|evidence|свідчення|reduce demand|зменшити попит|district|район
subject to availability|за наявності|waive a fee|скасувати збір|in advance|заздалегідь|gesture of goodwill|жест доброї волі
notification|сповіщення|follow up|повторно зв’язатися|upload|завантаження на сервер|deliberately|навмисно
feedback|зворотний зв’язок|revise|доопрацювати|consistent|послідовний|acknowledge|визнавати
licence|ліцензія|resale|перепродаж|scope|обсяг дії|renewal|поновлення
independent shop|незалежна крамниця|residents|мешканці|commute|дорога на роботу|convenience|зручність
connection|пересадка|departure|відправлення|out of order|не працює|accessible|доступний для всіх
ownership|право власності|credit|визнання авторства|caption|підпис до знімка|contributor|учасник проєкту
recruit|новий працівник|urgent|нагальний|isolated|ізольований|criteria|критерії
reserve|заповідник|disturb|турбувати|nesting|гніздування|restrict access|обмежити доступ
frustrating|прикрий|complaint|скарга|apology|вибачення|short of staff|бракує персоналу
tenant|орендар|fixed charge|фіксована плата|consumption|споживання|meter reading|показник лічильника
unaided|без допомоги|suggestion|пропозиція|draw a conclusion|робити висновок|reasoning|міркування
loan device|пристрій напрокат|publicise|поширити інформацію|large print|великий шрифт|left out|позбавлений участі
grant|грант|staffing|кадрове забезпечення|assume|припускати|backup plan|запасний план
admission|вхід на захід|loyalty|відданість|outweigh|переважати|trade-off|компроміс між перевагами`
  .split("\n")
  .map((line) => {
    let words = line.split("|");
    return [0, 2, 4, 6].map((i) => [words[i], words[i + 1]]);
  });
