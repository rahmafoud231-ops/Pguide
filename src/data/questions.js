import {
  House, Building2, Trees, PanelsTopLeft, CircleHelp, Sun, CloudSun, CloudRain,
  Snowflake, Sunrise, Eclipse, Thermometer, Flame, Sprout, Flower as Pot,
  Shovel, Leaf, CalendarDays, CalendarRange, Clock, Carrot, Flower2, Heart,
  PawPrint, ShieldCheck, Wind, Mountain, Fence, BookOpen, Sofa,
} from 'lucide-react'

const unsure = ['unsure', 'Unsure', CircleHelp]

export const questions = [
  {
    key: 'location', label: 'Growing location', title: 'Where will you grow?',
    hint: 'Think of the spot where your plant will spend most of its time.',
    choices: [
      ['indoors', 'Indoors', House], ['balcony', 'Balcony or terrace', Building2],
      ['garden', 'Outdoor garden', Trees], ['windowsill', 'Windowsill', PanelsTopLeft],
      ['other', 'Other or unsure', CircleHelp],
    ],
  },
  {
    key: 'climate', label: 'Climate', title: 'What’s your local climate like?',
    hint: 'Choose the closest description. City and country are optional. Leave out street addresses.',
    choices: [
      ['hot_dry', 'Hot and dry', Sun], ['warm_humid', 'Warm and humid', CloudRain],
      ['temperate', 'Mild or temperate', CloudSun], ['seasonal', 'Cold or seasonal', Snowflake], unsure,
    ],
    fields: [['city', 'City', 80], ['country', 'Country', 80]],
  },
  {
    key: 'sunlight', label: 'Sunlight', title: 'How much light reaches the spot?',
    hint: 'Direct sun casts a clear shadow. Check the spot at different times of day if you can.',
    choices: [
      ['full', 'Full sun', Sun, 'About 6 or more hours of direct sunlight'],
      ['partial', 'Partial sun', CloudSun, 'About 3–6 hours of direct sunlight'],
      ['indirect', 'Bright indirect light', Sunrise, 'Plenty of daylight without direct rays'],
      ['low', 'Low light', Eclipse, 'Dim most of the day, away from windows'], unsure,
    ],
  },
  {
    key: 'temperature', label: 'Temperature', title: 'How warm is the growing spot?',
    hint: 'Estimate the usual temperature right beside the plant. It may differ from the weather outside.',
    choices: [
      ['below_15', 'Below 15°C', Snowflake], ['15_25', '15–25°C', Wind],
      ['26_35', '26–35°C', Thermometer], ['above_35', 'Above 35°C', Flame], unsure,
    ],
    fields: [['seasonalConditions', 'Seasonal extremes or air conditioning', 240]],
  },
  {
    key: 'space', label: 'Growing space', title: 'How much room do you have?',
    hint: 'Choose the container or planting area you expect to use.',
    choices: [
      ['small', 'Small pot or windowsill', Sprout], ['medium', 'Medium container', Pot],
      ['large', 'Large container', Mountain], ['bed', 'Garden bed', Fence], unsure,
    ],
    fields: [['spaceDescription', 'Space description', 240]],
  },
  {
    key: 'experience', label: 'Experience', title: 'How familiar are you with gardening?',
    hint: 'This helps set the level of detail in future guidance.',
    choices: [
      ['beginner', 'Complete beginner', Sprout], ['some', 'Some experience', BookOpen],
      ['experienced', 'Experienced', Shovel],
    ],
  },
  {
    key: 'care', label: 'Care availability', title: 'How often can you check in?',
    hint: 'A check-in can be as simple as feeling the soil. It doesn’t mean watering every time.',
    choices: [
      ['daily', 'Daily', Sun], ['several', 'A few times per week', CalendarDays],
      ['weekly', 'Approximately once per week', CalendarRange], ['irregular', 'Irregular schedule', Clock],
    ],
  },
  {
    key: 'goal', label: 'Main goal', title: 'What would you like to grow?',
    hint: 'Pick your main goal, then tell us whether pets can reach the plant.',
    choices: [
      ['edible', 'Grow edible plants', Carrot], ['decor', 'Decorate my space', Sofa],
      ['flowers', 'Grow flowers', Flower2], ['easy', 'Start with something low-maintenance', Leaf],
      ['open', 'Explore any suitable plant', Heart],
    ],
    extra: {
      key: 'petSafety', label: 'Pet access', title: 'Can pets reach your plants?',
      choices: [
        ['access', 'Pets may access the plants', PawPrint], ['none', 'No pets have access', ShieldCheck],
        ['unsure', 'Unsure or prefer not to say', CircleHelp],
      ],
    },
    fields: [['notes', 'Additional preferences', 400]],
  },
]

export const groups = question => question.extra ? [question, question.extra] : [question]
