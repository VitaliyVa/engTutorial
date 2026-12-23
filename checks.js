export const checks =
  `A1|Напиши знайомому про свою родину, кімнату й типовий ранок.|My name is Alex. I live with my mum. My room is small, but it has a big window. I get up at seven and have breakfast in the kitchen.
This ___ my brother.|is|are|am|This — однина. З ним уживаємо is.
She has ___ orange in her bag.|an|a|the two|Перед голосним звуком потрібне an.
Where are the keys? They're ___ the table, next to my cup.|on|between|from|On — на поверхні.
I have two ___.|children|childs|child|Children — особлива форма множини.
___ your sister work here?|Does|Do|Is|У Present Simple для she ставимо does.
My father ___ at six every morning.|gets up|get up|getting up|Після he додаємо -s.
Whose bag is this? It's ___.|mine|my|me|Mine замінює my bag.
There ___ some milk in the fridge.|is|are|be|Milk — незлічуване.
Can you ___ me, please?|help|to help|helping|Після can потрібна базова форма.
The shop closes at half past five. It's five twenty now. How long do we have?|Ten minutes|Half an hour|Five minutes|Від 17:20 до 17:30 десять хвилин.

A2|Напиши лист із відпустки. Розкажи про вчорашню подію, сьогоднішню погоду та завтрашній план.|Yesterday we took a train to York. We missed our stop, but a kind passenger helped us find the way back. It's raining today, so we're visiting a museum. Tomorrow we're going to walk around the old town. Would you like a postcard?
We ___ to the seaside last weekend.|went|go|gone|Last weekend вимагає минулого часу.
Did you ___ the tickets?|buy|bought|buying|Минуле вже виражене did.
Listen! Someone ___ at the door.|is knocking|knocks every day|knocked tomorrow|Listen вказує на дію зараз.
The flight is ___ than the train.|more expensive|expensiver|most expensive|Для довгого прикметника використовуємо more.
How ___ bread do we need?|much|many|few|Bread зазвичай незлічуване.
I was taking a photo when it ___ to rain.|started|start|starting|Коротка подія перервала тривалу.
You ___ bring a towel. The hotel provides one.|don't have to|mustn't ever|can't possibly|Немає потреби — don't have to.
I've lived here ___ March.|since|for|during two|Since вказує на початкову точку.
We've booked a table. We ___ eat out tonight.|are going to|went to|eating|Це запланована дія.
Return trains leave hourly from nine until noon. You arrive at ten fifteen. What's the next departure?|Eleven|Ten thirty|Noon|Hourly — щогодини.

B1|Напиши організатору майстер-класу про проблему. Поясни її наслідки, запропонуй два рішення та ввічливо попроси відповідь.|I'm writing about Saturday's workshop. Although I booked a place last month, my name is missing from the list. I've already arranged to travel, so cancelling at this stage would be expensive. Could you check whether my payment was received? If the group is full, I'd be happy to join the afternoon session instead. Alternatively, I could attend online if you send me the link. I'd appreciate a reply by Thursday so that I can change my plans if necessary.
I ___ for a reply all morning and I'm still waiting.|have been waiting|waited yesterday|am wait|Тривала дія пов’язана з теперішнім.
If the room is full, we ___ outside.|will meet|would have met|met|Реальний наслідок у майбутньому.
Could you tell me where ___?|the station is|is the station|does the station|Непряме питання має прямий порядок слів.
We had our camera ___ yesterday.|repaired|repairing|to repair|Послугу для нас виконав хтось інший.
I'd join you if I ___ more time.|had|will have|have had|Уявна умова — друга умовна конструкція.
The guide ___ showed us around grew up here.|who|whose|where|Who замінює підмет-людину.
The results ___ next Monday.|will be announced|will announce by|announcing|Майбутній пасив.
I look forward to ___ you.|meeting|meet|have met|To тут прийменник.
I'll call as soon as the meeting ___.|ends|will end|ending|Після as soon as для майбутнього ставимо Present Simple.
We can refund the fare but not the booking fee. The fare was £20 and the fee was £3. How much will you get back?|£20|£23|£17|Повернуть вартість поїздки без збору.

B2|Підготуй доповідь про безкоштовні міські події. Розглянь доступність, фінансування, заперечення до своєї позиції й критерії успіху.|Free events can bring people together who would otherwise be unlikely to meet. However, the cost of running an event does not disappear simply because visitors pay nothing. A programme that relies entirely on volunteers may exclude those who cannot afford to work without pay. I would therefore distinguish between access to the event and the way it is funded. The council could cover essential costs while local businesses support individual activities. Critics might argue that sponsors would influence the programme. This concern deserves attention, which is why funding agreements should be published and artistic decisions left to an independent team. A small pilot would allow organisers to test the idea before committing to a full season. Attendance alone would be a poor measure of success. I would also ask whether first-time visitors returned, whether different neighbourhoods were represented and whether staff were paid fairly. On balance, free admission is worth pursuing, provided that the people delivering the programme are not expected to bear its costs.
By the time the editor replied, we ___ the article.|had withdrawn|have withdrawn|withdraw tomorrow|Відкликання передувало іншій минулій дії.
If we had invested then, we ___ a studio now.|would own|would have owned yesterday|will owning|Минула умова має теперішній результат.
___ being warned, they went ahead.|Despite|Although|Even though|Після despite можлива форма -ing.
I wish I ___ the terms before signing.|had read|would read tomorrow|am reading|Жаль про минуле — Past Perfect.
The figures, ___ have not been independently checked, look promising.|which|that|what|У додатковому означальному реченні після коми не вживаємо that.
There was no deadline in the email. You ___ misunderstood the instructions.|might have|must surely|can't possibly have to|Might have виражає припущення про минуле.
I'd rather you ___ this confidential for now.|kept|will keep|to keep|Інший підмет після would rather потребує минулої форми.
By June, we ___ all the interviews.|will have completed|will completing|are complete|Future Perfect для результату до певного моменту.
Only volunteers answered the survey. Which claim goes beyond the evidence?|All residents support the plan|Some volunteers replied|The sample was self-selected|Вибірка добровольців не представляє всіх мешканців.
The scheme is affordable. ___, staffing remains a concern.|Nevertheless|As a result of|In spite|Потрібен прислівник протиставлення.`
    .split("\n\n")
    .map((s) => {
      let [head, ...rows] = s.split("\n"),
        [band, prompt, example] = head.split("|");
      return {
        band,
        prompt,
        example,
        questions: rows.map((x) => x.split("|")),
      };
    });
