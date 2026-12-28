import { useLanguage } from '../hooks/useLanguage'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowDown, Sun, House, Thermometer, Sprout, Clock3, Heart, Search, Leaf, Droplets } from 'lucide-react'
import { Button } from '../components/ui/Controls'
import { Container, PageTransition } from '../components/ui/Content'
import './home.css'

const steps = [
  [Search, 'Discover', 'Find a plant that suits the light and space you have.'],
  [Sprout, 'Grow', 'Get planting instructions tailored to your plant and growing conditions.'],
  [Droplets, 'Nurture', 'Follow daily care tasks and track changes as your plant grows.'],
]

const factors = [
  [Sun, 'Hours of sunlight'], [House, 'Indoor or outdoor space'],
  [Thermometer, 'Local climate and temperature'], [Sprout, 'Gardening experience'],
  [Clock3, 'Time for daily care'], [Heart, 'What you want to grow'],
]

const stages = [
  ['Prepare', 'Choose a spot and gather your supplies.'],
  ['Plant', 'Sow your seeds or settle in a young plant.'],
  ['Care', 'Check the soil before you water.'],
  ['Observe', 'Record new leaves and other changes.'],
  ['Grow', 'Adjust care as your plant matures.'],
]

function Reveal({ children, ...props }) {
  const reduced = useReducedMotion()
  return <motion.section {...props} initial={reduced ? false : { opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
    transition={{ duration: 0.45, ease: 'easeOut' }}>{children}</motion.section>
}

function Photo({ name, hero = false }) {
  const { t } = useLanguage()
  const [file, alt] = photos[name]
  return <div className="photo">
    <img src={'/images/' + file + '.webp'} alt={t(alt)}
      loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'} />
  </div>
}

function JourneyLink({ children }) {
  return <a className="button button-primary" href="#journey">
    {children} <ArrowDown size={17} aria-hidden="true" />
  </a>
}

function Hero() {
  const { t } = useLanguage()
  return <section className="hero">
    <div className="intro">
      <PageTransition>
        <p className="kicker">{t("A little guidance. A lot of growth.")}</p>
        <h1>{t("Your first plant.")}<br />{t("Your own")}<br /><em>{t("little garden.")}</em></h1>
        <p className="summary">{t("Pguide uses AI to help you choose a plant for your space, get it growing and care for it day by day.")}</p>
        <div className="actions">
          <JourneyLink>{t("Begin your journey")}</JourneyLink>
          <Button variant="secondary" to="/discover">{t("Explore plants")}</Button>
        </div>
        <p className="note"><Leaf size={16} aria-hidden="true" /> {t("No gardening experience needed.")}</p>
      </PageTransition>
    </div>
    <Photo name="hero" hero />
  </section>
}

function Journey() {
  const { t } = useLanguage()
  return <Reveal id="journey" tabIndex={-1} className="band">
    <Container>
      <h2>{t("Choose your")} <em>{t("journey")}</em></h2>
      <div className="choices">
        <article>
          <Photo name="plant" />
          <h3>{t("I have a plant in mind.")}</h3>
          <p>{t("Search for a specific plant and assess your space to see how to grow it at home.")}</p>
          <Button to="/discover?mode=search">{t("Find my plant")} <ArrowRight size={17} /></Button>
        </article>
        <article>
          <Photo name="match" />
          <h3>{t("Help me choose.")}</h3>
          <p>{t("Share your growing conditions, preferences and experience so Pguide can suggest a good fit.")}</p>
          <Button to="/assessment?mode=recommend">{t("Find my match")} <ArrowRight size={17} /></Button>
        </article>
      </div>
    </Container>
  </Reveal>
}

function Personalization() {
  const { t } = useLanguage()
  return <Reveal className="personal">
    <Photo name="care" />
    <div>
      <p className="kicker">{t("Personalized guidance")}</p>
      <h2>{t("It starts with")} <em>{t("your space.")}</em></h2>
      <p>{t("A sunny balcony and a shaded windowsill call for different plants. Pguide’s AI recommendations weigh six details to suggest what to grow and how to care for it.")}</p>
      <ul>{factors.map(([Icon, label]) => <li key={label}><Icon aria-hidden="true" size={21} />{t(label)}</li>)}</ul>
    </div>
  </Reveal>
}

export default function Home() {
  const { t } = useLanguage()
  useEffect(() => {
    document.title = t('Pguide | Gardening for beginners')
    if (window.location.hash === '#journey') document.getElementById('journey').scrollIntoView()
    else document.getElementById('main').focus({ preventScroll: true })
  }, [t])
  return <div className="home">
    <Hero />
    <Reveal className="band bg-pale">
      <Container>
        <h2>{t("How Pguide")} <em>{t("works")}</em></h2>
        <ol className="steps">{steps.map(([Icon, title, copy]) =>
          <li key={title}><Icon aria-hidden="true" size={32} strokeWidth={1.5} /><h3>{t(title)}</h3><p>{t(copy)}</p></li>
        )}</ol>
      </Container>
    </Reveal>
    <Journey />
    <Personalization />
    <Reveal className="band">
      <Container>
        <h2>{t("From seed to")} <em>{t("growth")}</em></h2>
        <p className="caption">{t("Every plant grows at its own pace. Daily check-ins offer watering guidance and help you track progress on your plant’s own timeline.")}</p>
        <ol className="timeline">{stages.map(([title, copy], i) =>
          <li key={title}><span>0{i + 1}</span><h3>{t(title)}</h3><p>{t(copy)}</p></li>
        )}</ol>
      </Container>
    </Reveal>
    <Reveal className="band closing">
      <Leaf aria-hidden="true" className="mx-auto mb-5" />
      <h2>{t("Good things grow")} <em>{t("with care.")}</em></h2>
      <p>{t("Start with one plant and learn as you grow.")}</p>
      <JourneyLink>{t("Let's get growing")}</JourneyLink>
    </Reveal>
  </div>
}

const photos = {
  hero: ['sunlit-houseplants', 'Sunlight falling on leafy houseplants arranged on a wooden stool'],
  plant: ['potted-basil', 'Bright green basil growing in a terracotta pot'],
  match: ['herb-collection', 'A selection of potted herbs seen from above'],
  care: ['hands-in-soil', 'Hands pressing soil around a young garden plant'],
}
