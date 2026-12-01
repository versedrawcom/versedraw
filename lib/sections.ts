// The parts of the Bible a verse can be drawn from, and the pages for them.
// Counts in the page text are worked out from the verse data, never typed in.

import {
  ALL_BOOKS,
  GOSPELS,
  KJV_BOOKS,
  NEW_TESTAMENT,
  OLD_TESTAMENT,
  PROVERBS,
  PSALMS,
  countChapters,
  countVerses,
} from '@/lib/kjv'

export type ScopeId =
  | 'well-known'
  | 'all'
  | 'old-testament'
  | 'new-testament'
  | 'psalms'
  | 'proverbs'
  | 'gospels'

export interface Scope {
  id: ScopeId
  label: string
  /** Books to draw from. Left out for the well-known list. */
  books?: number[]
}

export const SCOPES: Scope[] = [
  { id: 'well-known', label: 'Well-known verses' },
  { id: 'all', label: 'Whole Bible', books: ALL_BOOKS },
  { id: 'psalms', label: 'Psalms', books: [PSALMS] },
  { id: 'proverbs', label: 'Proverbs', books: [PROVERBS] },
  { id: 'gospels', label: 'Gospels', books: GOSPELS },
  { id: 'old-testament', label: 'Old Testament', books: OLD_TESTAMENT },
  { id: 'new-testament', label: 'New Testament', books: NEW_TESTAMENT },
]

export function scopeById(id: string | null | undefined): Scope {
  return SCOPES.find((s) => s.id === id) ?? SCOPES[0]
}

export interface SectionRow {
  name: string
  detail: string
  verses: number
}

export interface SectionPage {
  slug: string
  /** Short name for menus */
  navLabel: string
  scope: ScopeId
  books: number[]
  /** How other pages refer to it in a sentence */
  inSentence: string
  /** "draw from ..." */
  fromPhrase: string
  h1: string
  title: string
  description: string
  intro: string
  readingHeading: string
  reading: string[]
  tableHeading: string
  rows: SectionRow[]
}

const n = (value: number) => value.toLocaleString('en-US')
const span = (first: number, last: number) =>
  Array.from({ length: last - first + 1 }, (_, i) => first + i)
const chapterVerses = (book: number, first: number, last: number) =>
  KJV_BOOKS[book].chapters.slice(first - 1, last).reduce((sum, c) => sum + c, 0)

const bibleVerses = countVerses(ALL_BOOKS)
const percent = (books: number[]) => Math.round((countVerses(books) / bibleVerses) * 100)

export const SECTION_PAGES: SectionPage[] = [
  {
    slug: 'psalms',
    fromPhrase: 'the Psalms',
    navLabel: 'Psalms',
    scope: 'psalms',
    books: [PSALMS],
    inSentence: 'a psalm',
    h1: 'Draw a random psalm',
    title: 'Random Psalm Generator: Draw a Verse From the Psalms (KJV)',
    description: `Draw a random verse from the ${countChapters([PSALMS])} Psalms in the King James Version, then open the whole psalm in one tap. Free, no sign-up.`,
    intro: 'One verse from the Psalms, with the whole psalm a tap away.',
    readingHeading: 'Reading a psalm you drew',
    reading: [
      `The Psalms are the prayer book of the Bible: ${countChapters([PSALMS])} psalms and ${n(countVerses([PSALMS]))} verses, close to ${percent([PSALMS])} percent of all Scripture. They were written to be sung, and they say what people actually feel before God, from thanks and praise to fear, guilt and complaint.`,
      'A psalm moves as a whole. Many start in trouble and finish in trust, so a single verse can sound darker or brighter than the psalm it belongs to. When you draw one, open the verses around it, then read the full psalm before you settle on what it says.',
      'Some psalms are short enough to pray in a minute. Psalm 117 has two verses. Psalm 119, the longest chapter in the Bible, has 176, arranged in 22 sections of eight verses, one for each letter of the Hebrew alphabet.',
    ],
    tableHeading: 'The five books inside the Psalms',
    rows: [
      { name: 'Book 1', detail: 'Psalms 1 to 41', verses: chapterVerses(PSALMS, 1, 41) },
      { name: 'Book 2', detail: 'Psalms 42 to 72', verses: chapterVerses(PSALMS, 42, 72) },
      { name: 'Book 3', detail: 'Psalms 73 to 89', verses: chapterVerses(PSALMS, 73, 89) },
      { name: 'Book 4', detail: 'Psalms 90 to 106', verses: chapterVerses(PSALMS, 90, 106) },
      { name: 'Book 5', detail: 'Psalms 107 to 150', verses: chapterVerses(PSALMS, 107, 150) },
    ],
  },
  {
    slug: 'proverbs',
    fromPhrase: 'Proverbs',
    navLabel: 'Proverbs',
    scope: 'proverbs',
    books: [PROVERBS],
    inSentence: 'a proverb',
    h1: 'Draw a random proverb',
    title: 'Random Proverb Generator: A Verse From Proverbs (KJV)',
    description: `Draw a random verse from the Book of Proverbs in the King James Version: ${countChapters([PROVERBS])} chapters of short sayings on wisdom, work, words and money.`,
    intro: 'One saying from Proverbs. Most stand on their own in two lines.',
    readingHeading: 'Reading a proverb you drew',
    reading: [
      'Proverbs is the easiest book of the Bible to read one verse at a time. From chapter 10 on, nearly every verse is a complete saying, often built as a pair of lines where the second sharpens or reverses the first.',
      `With ${countChapters([PROVERBS])} chapters, Proverbs fits a month, and plenty of people read the chapter that matches the date. Drawing one proverb at random is a lighter version of that habit: one line to think about while you work.`,
      'A proverb tells you how things usually go, not what is guaranteed. "Train up a child in the way he should go" is wisdom about raising children, not a promise about every child. Weigh each saying, and set it beside the others on the same subject.',
    ],
    tableHeading: 'How Proverbs is put together',
    rows: [
      { name: 'Chapters 1 to 9', detail: 'Longer talks on wisdom, from a father to his son', verses: chapterVerses(PROVERBS, 1, 9) },
      { name: 'Chapters 10 to 22', detail: 'The proverbs of Solomon, to 22:16, mostly two-line sayings', verses: chapterVerses(PROVERBS, 10, 21) + 16 },
      { name: 'Chapters 22 to 24', detail: 'Sayings of the wise, from 22:17', verses: chapterVerses(PROVERBS, 23, 24) + KJV_BOOKS[PROVERBS].chapters[21] - 16 },
      { name: 'Chapters 25 to 29', detail: 'More of Solomon, copied by the men of Hezekiah', verses: chapterVerses(PROVERBS, 25, 29) },
      { name: 'Chapters 30 and 31', detail: 'The words of Agur and of King Lemuel', verses: chapterVerses(PROVERBS, 30, 31) },
    ],
  },
  {
    slug: 'gospels',
    fromPhrase: 'the Gospels',
    navLabel: 'The Gospels',
    scope: 'gospels',
    books: GOSPELS,
    inSentence: 'a Gospel verse',
    h1: 'Draw a random verse from the Gospels',
    title: 'Random Gospel Verse Generator: Matthew, Mark, Luke and John (KJV)',
    description: `Draw a random verse from Matthew, Mark, Luke or John in the King James Version. ${n(countVerses(GOSPELS))} verses on the life and words of Jesus.`,
    intro: 'One verse from Matthew, Mark, Luke or John.',
    readingHeading: 'Reading a Gospel verse you drew',
    reading: [
      `The four Gospels hold ${n(countVerses(GOSPELS))} verses between them, and a large share of them are the words of Jesus himself: parables, sermons, arguments with his critics and conversations with his friends.`,
      'Most events in Matthew, Mark and Luke appear in more than one of them, often in the same order. John tells many things the other three leave out. When you draw a scene, it is worth looking for the same moment in another Gospel and noticing what each writer chose to include.',
      'Gospel verses usually sit inside a scene: someone asks a question, Jesus answers, the crowd reacts. Open the surrounding verses to see who is speaking and to whom.',
    ],
    tableHeading: 'The four Gospels',
    rows: GOSPELS.map((book) => ({
      name: KJV_BOOKS[book].name,
      detail: `${KJV_BOOKS[book].chapters.length} chapters`,
      verses: countVerses([book]),
    })),
  },
  {
    slug: 'old-testament',
    fromPhrase: 'the Old Testament',
    navLabel: 'Old Testament',
    scope: 'old-testament',
    books: OLD_TESTAMENT,
    inSentence: 'an Old Testament verse',
    h1: 'Draw a random Old Testament verse',
    title: 'Random Old Testament Verse Generator: Genesis to Malachi (KJV)',
    description: `Draw a random verse from all ${OLD_TESTAMENT.length} books of the Old Testament in the King James Version, Genesis to Malachi. ${n(countVerses(OLD_TESTAMENT))} verses.`,
    intro: 'One verse from anywhere between Genesis and Malachi.',
    readingHeading: 'Reading an Old Testament verse you drew',
    reading: [
      `The Old Testament is most of the Bible: ${OLD_TESTAMENT.length} books and ${n(countVerses(OLD_TESTAMENT))} verses, about ${percent(OLD_TESTAMENT)} percent of the whole. Draw here and you will meet everything from creation to the prophets, including parts few people read on purpose.`,
      'Some draws will land on a promise or a prayer. Others will land on a genealogy, a law about offerings or the borders of a tribe. Those are worth a minute too. The surrounding verses usually show why the detail is there and what story it belongs to.',
      'Before you decide what a verse means, notice what kind of writing it is. Law, history, poetry, wisdom and prophecy each speak in their own way, and a line of Hebrew poetry is not read like a census.',
    ],
    tableHeading: 'What is in the Old Testament',
    rows: [
      { name: 'Law', detail: 'Genesis to Deuteronomy', verses: countVerses(span(0, 4)) },
      { name: 'History', detail: 'Joshua to Esther', verses: countVerses(span(5, 16)) },
      { name: 'Poetry and wisdom', detail: 'Job to Song of Solomon', verses: countVerses(span(17, 21)) },
      { name: 'Prophets', detail: 'Isaiah to Malachi', verses: countVerses(span(22, 38)) },
    ],
  },
  {
    slug: 'new-testament',
    fromPhrase: 'the New Testament',
    navLabel: 'New Testament',
    scope: 'new-testament',
    books: NEW_TESTAMENT,
    inSentence: 'a New Testament verse',
    h1: 'Draw a random New Testament verse',
    title: 'Random New Testament Verse Generator: Matthew to Revelation (KJV)',
    description: `Draw a random verse from all ${NEW_TESTAMENT.length} books of the New Testament in the King James Version, Matthew to Revelation. ${n(countVerses(NEW_TESTAMENT))} verses.`,
    intro: 'One verse from anywhere between Matthew and Revelation.',
    readingHeading: 'Reading a New Testament verse you drew',
    reading: [
      `The New Testament has ${NEW_TESTAMENT.length} books and ${n(countVerses(NEW_TESTAMENT))} verses. The Gospels and Acts are long, so more than half of your draws will come from the life of Jesus or the first years of the church.`,
      'The rest are mostly letters, written to real churches and people about real problems. A letter builds its case step by step, so a verse that opens with "For", "Therefore" or "Wherefore" is finishing a thought that started earlier. Open the surrounding verses and read back to where the thought begins.',
      'Revelation is a vision full of symbols drawn from the Old Testament. A verse drawn from it reads best alongside its chapter, and often alongside the prophets it echoes.',
    ],
    tableHeading: 'What is in the New Testament',
    rows: [
      { name: 'Gospels', detail: 'Matthew to John', verses: countVerses(span(39, 42)) },
      { name: 'Acts', detail: 'The first churches', verses: countVerses([43]) },
      { name: "Paul's letters", detail: 'Romans to Philemon', verses: countVerses(span(44, 56)) },
      { name: 'Other letters', detail: 'Hebrews to Jude', verses: countVerses(span(57, 64)) },
      { name: 'Revelation', detail: "John's vision", verses: countVerses([65]) },
    ],
  },
]

export function sectionBySlug(slug: string): SectionPage | undefined {
  return SECTION_PAGES.find((p) => p.slug === slug)
}

export function sectionForScope(scope: ScopeId): SectionPage | undefined {
  return SECTION_PAGES.find((p) => p.scope === scope)
}
