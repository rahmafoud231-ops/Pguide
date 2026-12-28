// Keep warnings independent of generated text, including for previously saved results.
export function customSafety(name) {
  if (name === 'Monstera deliciosa') {
    return {
      advice: 'Monstera deliciosa is harmful to cats and dogs if chewed. Keep it in a space they cannot access. An elevated pot alone may not prevent contact.',
      source: 'https://plants.ces.ncsu.edu/plants/monstera-deliciosa/',
    }
  }
  return { advice: 'Pet safety is unverified. Keep this plant out of reach until you confirm its identity and safety.' }
}
