export function gbifTarget(value) {
  const match = /^GBIF:([1-9]\d{0,9}):([A-Za-z×][A-Za-z× .'-]{1,79})$/.exec(value)
  return match && { key: Number(match[1]), name: match[2] }
}
