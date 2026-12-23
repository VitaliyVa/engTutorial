// Two physical actions in each advanced episode, in spoken order.
export const missions =
  `1 2|Grab the red suitcase first. Then get your passport ready for the flight.|Спершу червона валіза, потім паспорт.
3 1|Take the written notice, then pick up your spare key.|Візьми лист, потім запасний ключ.
1 2|I'll need the receipt followed by the card you paid with.|Спершу чек, потім банківська картка.
1 0|Bring your phone and then the card with your details.|Телефон, а потім картка.
3 2|Serve the pizza before you bring out the birthday cake.|Подай піцу перед тортом.
1 2|Pack your blue suitcase before you collect your passport.|Збери синю валізу, потім забери паспорт.
2 3|Bring something to drink before you collect the camera.|Візьми воду, потім камеру.
3 2|Check the paper map before you call the driver.|Спершу мапа, тоді телефон.
2 3|Pick up the camera, then the pass that lets you into the building.|Спершу камера, тоді перепустка.
1 2|Gather photographic evidence before you get the paperwork.|Спочатку фотографія, потім папка.
3 1|Take your camera before you collect your staff pass.|Камера перед перепусткою.
3 2|Put up the poster first. Hand out the pencils afterwards.|Спочатку афіша, потім олівці.
3 1|Check the contract in the folder before reaching for your phone.|Знайди папку з договором перед телефоном.
2 3|You'll need your pass eventually, but collect the poster first.|Попри першу згадку перепустки, візьми спершу афішу.
1 2|Get the file containing the figures, followed by the campaign poster.|Спершу папка, потім афіша.
2 1|Have your payment card ready before handing back your key.|Спочатку картка, потім ключ.
1 3|Get the folder with our notes, then take a look at the menu.|Папка перед меню.
3 1|Select the photo for the exercise before picking up the pencils.|Фотографія перед олівцями.
1 3|Retrieve the client's letter and only then collect the payment card.|Забери лист, тільки потім картку.
1 2|Plan the route on paper before taking the camera outside.|Спочатку мапа, потім камера.
3 1|Have your phone ready, then find the map of the alternative route.|Телефон перед мапою.
1 3|Choose the photograph before you collect the printed poster.|Фотографія перед афішею.
2 1|Take the written invitation with you before picking up your phone.|Спершу лист, потім телефон.
2 1|Don't forget the camera, but make sure you collect the water first.|Вода перед камерою.
3 2|Look at the bill before checking the prices on the menu.|Порівняй рахунок із меню, спершу візьми рахунок.
3 0|Pick up the letter from the landlord, followed by the spare key.|Лист власника перед ключем.
2 1|Start with the pencils. Leave the phone until the second round.|Олівці, потім телефон.
3 2|Check the route on the map, then get your phone to record the guide.|Спершу мапа, потім телефон.
1 3|Bring the poster to the meeting, then collect your entrance pass.|Афіша перед перепусткою.
3 0|Pick up the poster before getting the camera for the opening ceremony.|Спочатку афіша, потім камера.`
    .split("\n")
    .map((s) => s.split("|"));
