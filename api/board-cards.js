export default async function handler(req, res) {
  const { boardId } = req.query;

  if (!boardId) {
    return res.status(400).json({ error: "Missing boardId parameter" });
  }

  const API_KEY = process.env.TRELLO_KEY;
  const TOKEN = process.env.TRELLO_TOKEN;

  try {
    // Fetch lists and cards in parallel
    const [listsRes, cardsRes] = await Promise.all([
      fetch(`https://api.trello.com/1/boards/${boardId}/lists?key=${API_KEY}&token=${TOKEN}`),
      fetch(`https://api.trello.com/1/boards/${boardId}/cards?key=${API_KEY}&token=${TOKEN}&fields=name,desc,idList,due,url`)
    ]);

    const lists = await listsRes.json();
    const cards = await cardsRes.json();

    // Group cards by list
    const result = lists.map(list => ({
      listName: list.name,
      cards: cards
        .filter(card => card.idList === list.id)
        .map(card => ({
          name: card.name,
          desc: card.desc,
          due: card.due,
          url: card.url
        }))
    }));

    res.status(200).json(result);

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch Trello data" });
  }
}