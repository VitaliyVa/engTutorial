export const words = {
  ball_red: "red ball|червоний м’яч",
  ball_blue: "blue ball|синій м’яч",
  bear: "teddy bear|плюшевий ведмедик",
  block_yellow: "yellow block|жовтий кубик",
  apple_red: "red apple|червоне яблуко",
  apple_green: "green apple|зелене яблуко",
  milk_blue: "milk|молоко",
  water_blue: "water|вода",
  bread: "bread|хліб",
  cup_red: "red cup|червона чашка",
  cup_blue: "blue cup|синя чашка",
  orange_orange: "orange|апельсин",
  flower: "flowers|квіти",
  bag_blue: "blue backpack|синій рюкзак",
  bag_red: "red backpack|червоний рюкзак",
  book_blue: "blue book|синя книжка",
  book_red: "red book|червона книжка",
  pencil_yellow: "yellow pencils|жовті олівці",
  camera: "camera|фотоапарат",
  photo_pink: "photo|фотографія",
  umbrella_yellow: "yellow umbrella|жовта парасоля",
  phone_black: "phone|телефон",
  sandwich: "sandwich|сендвіч",
  cake: "cake|торт",
  pizza: "pizza|піца",
  menu_green: "menu|меню",
  card_blue: "bank card|банківська картка",
  bill_white: "bill|рахунок",
  key: "key|ключ",
  letter_white: "letter|лист",
  map_green: "map|мапа",
  case_red: "red suitcase|червона валіза",
  case_blue: "blue suitcase|синя валіза",
  ticket_yellow: "ticket|квиток",
  passport_blue: "passport|паспорт",
  file_red: "red folder|червона папка",
  poster_purple: "poster|афіша",
  pass_green: "pass|перепустка",
};
export const chapters = [
  "Перші слова",
  "Шкільні друзі",
  "Після уроків",
  "Власний дім",
  "Подорож",
  "Власна студія",
];
const script = `3|room|Ранок удома|Мама|1|ball_blue bear ball_red block_yellow
Колір ставимо перед предметом. Red ball — червоний м’яч. Bring означає «принеси».
ball_red|Can you find the red ball?|Знайдеш червоний м’яч?
>|Bring it to me, please.|Принеси його мені, будь ласка.
?|What colour is it?|Якого він кольору?|It's red.|It's blue.|It's yellow.
bear|Where's your teddy bear?|Де твій плюшевий ведмедик?
>|Let me give him a hug!|Дай мені його обійняти!
?|Ready to play again?|Готовий ще погратися?|Yes, please!|It's blue.|A ball.
Мама обіймає ведмедика. Тепер ви разом збиратиметеся на сніданок.

4|kitchen|Сніданок|Мама|1|apple_red cup_blue milk_blue apple_green
I like — мені подобається. I'd like — я хотів би. Одне яблуко — an apple, трохи молока — some milk.
cup_blue|Let's pour some milk. Find your blue cup.|Налиймо молока. Знайди свою синю чашку.
>|I'll fill it for you.|Я наповню її для тебе.
?|Would you like some milk?|Погодься на молоко.|Yes, please.|I'm four.|It's green.
apple_green|Let's share the green apple.|Візьми зелене яблуко, розділимо його.
>|Can I have half?|Даси мені половинку?
*|What would you like for breakfast?|Обери, що хочеш на сніданок.|I'd like an apple.|I'd like some milk.
Час іти в парк. Надворі збираються хмари.

5|park|Під дощем|Сем|2|umbrella_yellow ball_blue flower bear
Can I…? — чи можу я…? Let's + дія — зробімо щось разом. Після let's не додаємо to.
?|Hi, I'm Sam. What's your name?|Представся. Тебе звуть Алекс.|I'm Alex.|I'm five.|I'm fine.
ball_blue|My blue ball is over there. Can you see it?|Там мій синій м’яч. Знайдеш його?
>|Can I have it back, please?|Можеш його повернути?
umbrella_yellow|It's raining! Do you have an umbrella?|Дощ! У тебе є парасоля?
>|Can we share it?|Сховаємось під нею разом?
?|Can I play with you tomorrow?|Запроси Сема погратися.|Sure! Let's play together.|It's my umbrella.|I'm at home.
Ви із Семом дісталися додому сухими. У вересні ви знову зустрінетеся за однією партою.

6|school|Перший урок|Міс Холл|3|book_blue pencil_yellow book_red bag_red
У множині додаємо s. One pencil — один олівець, three pencils — три олівці. How many — скільки?
pencil_yellow|Pick up the yellow pencils.|Підніми жовті олівці.
?|How many pencils do you have?|Полічи олівці в наборі.|I have three.|I have two.|I have one.
>|Please bring them here.|Принеси їх сюди, будь ласка.
book_red|Now find the red book.|Тепер знайди червону книжку.
>|Let's read it together.|Принеси її, почитаємо разом.
=|What colour is the book?|Напиши колір книжки англійською.|red
Перше слово написано. На перерві Сем уже чекає біля дверей.

8|school|Чужий рюкзак|Сем|2|bag_blue book_blue bag_red pencil_yellow
Your — твій перед предметом. Yours — твій без іменника. My bag = mine. Whose — чий?
?|Is the red bag yours?|Твій рюкзак синій. Запереч.|No, mine is blue.|Yes, it's mine.|It's a book.
bag_red|That's my red backpack over there.|Знайди червоний рюкзак Сема.
>|Could you pass it to me?|Передаси його мені?
book_blue|Is that your blue book?|Забери свою синю книжку.
=|Whose book is it?|Напиши «Вона моя».|It's mine.|It is mine.
*|Do you want to sit together?|Обери місце для вас двох.|Let's sit by the window.|Let's sit at the front.
У книжці ти знайшов старе фото вашої школи. Сем хоче зробити таке саме зараз.

10|park|Наше перше фото|Сем|2|camera photo_pink ball_red flower
Для дій зараз використовуй am, is або are і дієслово з -ing. I'm taking a photo — я фотографую.
camera|Let's take a picture. Get the camera!|Сфотографуймося. Візьми фотоапарат!
@|Get me in the middle of the picture!|Перетягни кадр, щоб обличчя Сема було по центру. Натисни кнопку зйомки.
?|What are you doing?|Скажи, що фотографуєш зараз.|I'm taking a photo.|I take photos every day.|I took a photo yesterday.
>|My turn! Can I try?|Моя черга! Даси спробувати?
photo_pink|Look! Our first photo together.|Підбери вашу першу спільну фотографію.
=|What is this?|Підпиши фото одним словом.|photo|picture
?|Where should we keep it?|Запропонуй покласти фото в альбом.|In our album.|On Monday.|With a camera.
Ви домовилися щороку поповнювати альбом. Можливо, з цього виросте спільна справа.

13|street|Булочна|Продавчиня|1|bread cake sandwich card_blue
Some bread — трохи хліба. A loaf of bread — одна хлібина. How much does it cost? — скільки це коштує?
?|Good morning! What can I get you?|Попроси хлібину.|A loaf of bread, please.|A glass of water, please.|A slice of cake, please.
bread|Which loaf would you like?|Покажи продавчині хліб.
>|I'll wrap that for you.|Дай хліб продавчині загорнути.
card_blue|That'll be two pounds. Cash or card?|Знайди банківську картку.
>|Tap your card here, please.|Піднеси картку до продавчині.
$|Two pounds, please.|Набери £2 на терміналі.|2
=|How much was the bread?|Напиши ціну словами англійською.|two pounds
Ти вперше сам купив хліб. Сем кличе тебе в кафе після уроків.

15|cafe|Після уроків|Офіціант|3|menu_green sandwich pizza bill_white
Could I have…? — ввічливе прохання. For here означає «тут», to go — «з собою». У Британії також кажуть takeaway.
menu_green|Here's the menu. Take a look.|Візьми меню й подивися.
?|Are you ready to order?|Замов сендвіч.|Could I have a sandwich, please?|Could I have the bill?|No, just the menu.
>|I'll take the menu back.|Поверни меню офіціанту.
sandwich|Here's your sandwich.|Забери сендвіч.
*|For here or to go?|Вибери, де поїси.|For here, please.|To go, please.
=|Anything else?|Ввічливо відмовся. Напиши «Ні, дякую».|No, thank you.|No thanks.
Це оголошення про шкільний фотоконкурс. Ти пишеш Сему.

17|school|Фотоконкурс|Сем|2|poster_purple camera photo_pink phone_black
Past Simple розповідає про завершену подію. Take → took, win → won. Після did використовуй take, не took.
poster_purple|The poster says we won first prize!|На афіші написано, що ви перемогли. Знайди її.
>|Show me the results again.|Покажи мені результати ще раз.
photo_pink|Which photo did they choose?|Візьми надруковану фотографію.
?|When did we take it?|Скажи, що ви зробили її торік.|We took it last year.|We take it tomorrow.|We're taking it now.
>|Let's put it on the wall.|Передай фото Сему для виставки.
=|Text Mum the good news.|Напиши мамі «Ми перемогли!»|We won!
Ви отримали перше замовлення на фотозйомку. Попереду переїзд до міста.

19|flat|Перші ключі|Власниця|1|key letter_white bag_blue phone_black
There is — є один предмет. There are — є кілька. Rent — орендна плата, per month — на місяць.
letter_white|Your rent is £600 per month. Here's the agreement.|Знайди договір у листі. Оренда коштує 600 фунтів на місяць.
?|How often will you pay rent?|Як часто платитимеш?|Every month.|Every week.|Once a year.
>|Please sign it and give it back.|Поверни підписаний договір.
key|Here's your spare key.|Візьми запасний ключ.
=|How many bedrooms are there?|Напиши «Є одна спальня».|There is one bedroom.|There's one bedroom.
*|When would you like to move in?|Вибери день заселення.|I'd like to move in today.|Can I move in on Friday?
Кімната твоя. У холодильнику порожньо, а ввечері в гості прийде Сем.

20|shop|Вечеря на двох|Сем|2|bread apple_red pizza cake
We need — нам потрібно. Enough — достатньо. Too much — забагато для незлічуваного, too many — для злічуваного.
?|We have £10. The pizza is £7 and the cake is £5.|Чи вистачить на обидва товари?|No, we need two more pounds.|Yes, we have enough.|Yes, we'll have £2 left.
pizza|Let's get the pizza first.|Візьми спочатку піцу.
>|Put it in my basket.|Передай піцу Сему в кошик.
apple_red|An apple is only £1. Let's get one.|Візьми яблуко за фунт.
>|I'll carry that too.|Віддай і яблуко Сему.
$|Seven for the pizza and one for the apple.|Вибери монети, щоб заплатити за піцу й яблуко без решти.|8
=|How much do we have left?|З десяти витратили вісім. Напиши залишок словами.|two pounds
Поки ви готували вечерю, на телефон надійшло запрошення на співбесіду.

22|office|Співбесіда|Пані Лі|3|file_red camera phone_black photo_pink
Present Perfect пов’язує досвід із теперішнім. Have + третя форма. Since — від певного моменту, for — протягом періоду.
file_red|Can I see your portfolio?|Знайди червону папку зі своїми роботами.
>|Tell me about these pictures.|Передай портфоліо роботодавиці.
?|How long have you worked with Sam?|Ви працюєте разом уже п’ять років.|We've worked together for five years.|We worked together tomorrow.|We've worked together since five years.
camera|Which camera do you use for portraits?|Покажи свій фотоапарат.
@|Could you take my portrait?|Помісти обличчя пані Лі в центр кадру та зроби портрет.
=|Have you ever worked abroad?|Напиши коротко «Ні, ще ні».|No, not yet.|Not yet.|No, I haven't.
*|When can you start?|Домовся про початок роботи.|I can start on Monday.|I'm available tomorrow.
Перше відрядження — зняти серію портретів у Лондоні.

23|station|Потяг до Лондона|Касирка|1|ticket_yellow map_green card_blue case_red
A single — квиток в один бік. A return — туди й назад. What time does it leave? — о котрій відправляється?
?|Single or return?|Ти ще не знаєш дати повернення. Купи квиток в один бік.|A single to London, please.|A return, please.|Two returns, please.
card_blue|That's £28. You can pay by card.|Дістань картку для оплати.
>|Hold it here for a second.|Піднеси її до каси на секунду.
$|Twenty-eight pounds, please.|Оплати квиток, склавши точну суму.|28
ticket_yellow|Here's your ticket. Platform four, at half past twelve.|Забери квиток. Четверта платформа, пів на першу.
?|What time does the train leave?|О котрій відправлення?|At twelve thirty.|At half past one.|At twelve fifteen.
=|Tell Sam where to meet you.|Напиши «Платформа чотири».|Platform four.|Platform 4.
%|Find the train to London that leaves at half past twelve.|Обери потрібний потяг на табло.|12:30 · London · 4|12:15 · London · 1|12:30 · York · 3
Потяг вирушає вчасно, але після приїзду твоя валіза зникає.

23|station|Загублена валіза|Працівник вокзалу|2|case_blue phone_black photo_pink case_red
Mine замінює my suitcase. The one with… — та, що має… Якщо описуєш минулу подію, використовуй saw замість see.
?|When did you last see your suitcase?|Скажи, що востаннє бачив її в потязі.|I last saw it on the train.|I see it every day.|I'll see it tomorrow.
photo_pink|Do you have a picture of it?|Знайди фотографію валізи.
>|May I see it?|Покажи фото працівнику.
case_red|Here are two suitcases. You said yours was red, right?|Серед двох валіз забери свою червону.
=|Is this yours?|Напиши «Так, це моя».|Yes, it's mine.|Yes, it is mine.
?|Is anything missing?|Підтвердь, що все на місці.|No, everything is here.|My camera is missing.|I can't find my bag.
Камера на місці. Коли ти дістався готелю, за вікном уже стемніло.

24|hotel|Пізнє заселення|Адміністраторка|3|passport_blue key letter_white case_blue
I have a reservation under… — у мене бронювання на ім’я… Could you tell me what time breakfast starts? — у непрямому питанні підмет стоїть перед дієсловом.
?|Welcome! How can I help?|У тебе вже є бронювання на ім’я Алекс.|I have a reservation under Alex.|I'd like to cancel my booking.|I'm checking out.
passport_blue|May I see your passport, please?|Знайди паспорт.
>|Just a moment while I check your booking.|Передай паспорт для перевірки бронювання.
key|You're in room 204. Here's your key.|Візьми ключ від кімнати 204.
=|What would you like to know?|Запитай «О котрій сніданок?»|What time is breakfast?|When is breakfast?
*|Would you like a wake-up call?|Обери, чи потрібен дзвінок вранці.|Yes, at seven, please.|No, thank you. I've set an alarm.
Після вдалого відрядження у вас із Семом з’явилася ідея відкрити власну фотостудію.

26|studio|Перше замовлення|Клієнтка|1|camera file_red phone_black poster_purple
If + Present Simple, далі will + дія для реальної майбутньої умови. Якщо буде дощ — if it rains.
phone_black|Here's the message. We need outdoor portraits on Friday.|Візьми телефон із повідомленням про зйомку в п’ятницю.
?|What will we do if it rains?|Запропонуй запасний план у студії.|If it rains, we'll use the studio.|If it rains, we used the studio.|We photographed the rain yesterday.
>|Can I check the date on your phone?|Покажи клієнтці дату в телефоні.
file_red|Could you find the contract?|Знайди папку з договором.
>|I'll sign it now.|Передай договір на підпис.
=|Confirm the day by text.|Напиши «Побачимося в п’ятницю».|See you on Friday.|See you Friday.
Перший договір підписано. Тепер треба вибрати роботи для виставки.

28|office|Важливе рішення|Сем|2|photo_pink poster_purple camera file_red
I'd rather + дія — я б краще… Для ввічливої незгоди визнай думку іншого, а потім поясни власну за допомогою because.
photo_pink|We could use our childhood photo for the exhibition.|Знайди ваше дитяче фото.
>|Let's compare it with the poster.|Покажи старе фото Сему.
poster_purple|Now look at the new design.|Візьми нову афішу.
*|Which one would you rather use?|Обери обкладинку виставки.|I'd rather use our old photo.|I prefer the new poster.
?|Can you explain why?|Дай відповідь, у якій є аргумент.|Because it tells our story.|At half past six.|Yes, I can.
=|Invite Mum to the opening.|Напиши «Чи зможеш прийти завтра?»|Can you come tomorrow?|Could you come tomorrow?
Афіша готова. Настав час відчинити двері вашої першої виставки.

30|studio|Повне коло|Сем|2|bear camera photo_pink ball_red
Used to описує минулу звичку. Would have + третя форма — уявний результат у минулому. What would we have done? — що б ми зробили?
bear|Look what your mum brought! Do you recognise your old teddy?|Знайди ведмедика, якого принесла мама.
>|Let's put him next to our first picture.|Передай ведмедика Сему для виставки.
?|What did we use to do after school?|Згадай давню звичку.|We used to take photos.|We're taking a photo now.|We'll take photos later.
camera|One more picture, just like old times?|Візьми фотоапарат для нового спільного фото.
@|Make sure I'm in the centre!|Зроби нове фото Сема, як у дитинстві.
=|Thank Sam for everything.|Напиши «Дякую, що допомагав мені».|Thank you for helping me.|Thanks for helping me.
*|What should we do next?|Обери наступну мрію.|Let's teach children photography.|Let's travel around the world.
Від першого м’яча до власної фотовиставки. Згадай три найважливіші події життя Алекса й розкажи їх англійською.`;
export const levels = script.split("\n\n").map((block, i) => {
  let [head, rule, ...lines] = block.split("\n"),
    [age, kind, title, name, style, list] = head.split("|"),
    ending = lines.pop();
  return {
    age: +age,
    kind,
    title,
    name,
    style: +style,
    peer: name === "Сем",
    items: list.split(" "),
    rule,
    ending,
    chapter: Math.floor(i / 3),
    tasks: lines.map((row) => {
      let [id, en, ua, ...answers] = row.split("|");
      return { id, en, ua, answers };
    }),
  };
});
import { units } from "./journey.js";
chapters.push(
  "B1 · Зміна планів",
  "B1 · Побут",
  "B1 · Спільні справи",
  "B1 · Нові ролі",
  "B2 · Публічний голос",
  "B2 · Перевірка фактів",
  "B2 · Домовленості",
  "B2 · Наслідки",
  "B2 · Різні погляди",
  "B2 · Захист рішення",
);
levels.push(...units);
