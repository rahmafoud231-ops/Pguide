import { recognizedName } from '../data/plantNames.js'
import { gbifTarget } from './gbif.js'
import { plants } from '../data/plants.js'
import { questions, groups } from '../data/questions.js'

// Only canonical names leave the browser. Extend this vocabulary independently of the care catalog.
const names = `Monstera|Monstera deliciosa|Swiss cheese plant|Fiddle leaf fig|Ficus lyrata|Rubber plant|Ficus elastica|ZZ plant|Zamioculcas zamiifolia|Philodendron|Calathea|Orchid|Phalaenopsis|Moth orchid|Boston fern|Bird of paradise|Anthurium|African violet|Areca palm|Bamboo|Lucky bamboo|English ivy|Cactus|Christmas cactus|Haworthia|String of pearls|Money tree|Chinese money plant|Hoya|Begonia|Geranium|Rose|Roses|Jasmine|Hibiscus|Bougainvillea|Sunflower|Tulip|Daisy|Lily|Petunia|Hydrangea|Gardenia|Daffodil|Zinnia|Dahlia|Chrysanthemum|Peony|Iris|Dandelion|Lotus|Parsley|Cilantro|Coriander|Chives|Oregano|Thyme|Dill|Sage|Lemongrass|Thai basil|Peppermint|Spearmint|Catnip|Chamomile|Ginger|Turmeric|Tomato|Cucumber|Carrot|Spinach|Kale|Arugula|Broccoli|Cabbage|Potato|Sweet potato|Onion|Garlic|Eggplant|Zucchini|Bell pepper|Jalapeño|Peas|Beans|Radish|Beetroot|Pumpkin|Okra|Corn|Strawberry|Blueberry|Raspberry|Watermelon|Pineapple|Mango|Mango tree|Avocado|Avocado tree|Lemon|Lemon tree|Citrus limon|Orange tree|Lime tree|Apple tree|Olive tree|Fig tree|Date palm|Pomegranate|Banana|Grapes|Dragon fruit|Coffee plant|Venus flytrap`.split('|')

const conditions = [
  ['air conditioning', /تكييف|مكيف|\b(air[ -]?condition(?:ed|ing)?|a\/?c)\b/i],
  ['frost', /صقيع|تجمد|\b(frost|freez(?:e|ing))\b/i],
  ['summer heat', /حر الصيف|موجات حر|\b(heatwaves?|summer heat|hot summers?)\b/i],
  ['cold winters', /شتاء بارد|\bcold winters?\b/i],
]

export function assessmentInput(profile) {
  const answers = {}
  for (const { key } of questions.flatMap(groups)) answers[key] = profile.answers[key]
  const text = profile.answers.seasonalConditions ?? ''
  answers.seasonalConditions = conditions.filter(([, pattern]) => pattern.test(text) &&
    !/بدون|لا يوجد|دون |\b(no|never|without|not|free)\b/i.test(text)).map(([label]) => label).join(', ') || null

  const { schemaVersion, mode, plantSlug } = profile
  let customPlantName = null
  if (mode === 'custom' && gbifTarget(profile.customPlantName)) {
    customPlantName = profile.customPlantName
  } else if (mode === 'custom') {
    const name = recognizedName(profile.customPlantName).trim().toLowerCase()
    const plant = plants.find(p => [p.name, p.scientific, p.slug].some(v => v.toLowerCase() === name))
    customPlantName = plant?.name ?? names.find(v => v.toLowerCase() === name)
    if (!customPlantName) return null
  }
  return { schemaVersion, mode, plantSlug, customPlantName, answers }
}
