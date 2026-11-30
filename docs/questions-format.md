# Formato dei set di domande

I set vivono in `src/data/sets/*.json` (oppure come export dall'editor). Ogni file e validato a caricamento con Zod.

## Schema

```json
{
  "id": "set-classico",
  "name": "Classico",
  "version": 1,
  "categories": ["Informatica e tecnologia", "Storia"],
  "questions": [
    {
      "id": "sc-INF-100",
      "category": "Informatica e tecnologia",
      "value": 100,
      "difficulty": "easy",
      "type": "multiple",
      "text": "Che cosa indica la sigla www?",
      "options": [
        { "id": "a", "text": "World Wide Web" },
        { "id": "b", "text": "World Web Width" },
        { "id": "c", "text": "Web Wide World" },
        { "id": "d", "text": "Wide World Web" }
      ],
      "answer": "a",
      "explanation": "www sta per World Wide Web.",
      "source": "https://it.wikipedia.org/wiki/World_Wide_Web"
    }
  ]
}
```

## Campi domanda

| Campo | Tipo | Note |
| --- | --- | --- |
| `id` | string | Univoco nel set |
| `category` | string | Deve comparire in `categories` |
| `value` | 100 \| 200 \| 300 \| 400 \| 500 | Puntata |
| `difficulty` | `easy` \| `easy-medium` \| `medium` \| `hard` \| `very-hard` | Allineata al valore |
| `type` | `multiple` \| `open` \| `truefalse` | |
| `text` | string | Testo della domanda (italiano) |
| `options` | array | Obbligatorio per `multiple` (4 opzioni con `id` e `text`) |
| `answer` | string | Id opzione, `true`/`false`, oppure testo atteso |
| `explanation` | string | 1-2 frasi |
| `image` | string? | Percorso locale opzionale |
| `source` | string | URL o riferimento preciso |

Per un tabellone completo serve una domanda per ogni coppia (categoria, valore).
