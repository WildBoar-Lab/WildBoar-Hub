export const dialogues = {
  idle: [
    ["Born to explore.", "Stay curious."],
    ["Рождён исследовать.", "Сохраняй любопытство."],
  ],
  curious: [
    ["Hey, explorer!", "What are we building today?"],
    ["О, исследователь пришёл!", "Что сегодня соберём?"],
  ],
  happy: [
    ["More tools. Less nonsense."],
    ["Больше инструментов, меньше ерунды."],
  ],
  coding: [
    ["Git commit. Git push. Git sleep."],
    ["Сначала тесты, потом релиз."],
  ],
  radio: [
    ["Have you checked your antenna?", "The spectrum is alive!"],
    ["А антенну проверил?", "Эфир сегодня интересный."],
  ],
  thinking: [["Ohm's law never lies."], ["Закон Ома не обманет."]],
  reading: [["There is a guide for that."], ["Об этом есть в документации."]],
  sleeping: [["Even a boar needs sleep."], ["Кабану тоже нужно спать."]],
  wake: [["Back already?"], ["Уже вернулся?"]],
  download: [
    ["Match the build to your firmware."],
    ["Сверь сборку с прошивкой."],
  ],
  error: [
    ["Could not refresh GitHub data."],
    ["Не удалось обновить данные GitHub."],
  ],
  offline: [
    ["Offline. Using saved data."],
    ["Нет сети. Показываю сохранённые данные."],
  ],
  root: [["Born to root."], ["Рождён получить root."]],
  update: [["I smell a new release."], ["Чую новый релиз."]],
  catalog: [
    ["We made it!", "I'm officially in the store!"],
    ["У нас получилось!", "Я теперь в каталоге Flipper!"],
  ],
  searching: [["We took a wrong turn."], ["Кажется, мы свернули не туда."]],
};
export type State = keyof typeof dialogues;
