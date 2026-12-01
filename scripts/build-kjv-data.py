#!/usr/bin/env python3
"""Build the King James Version data used by /random-bible-verse-generator.

Source text: https://github.com/aruljohn/Bible-kjv (one JSON file per book).
The King James Version is in the public domain.

Usage:
    python3 scripts/build-kjv-data.py <folder-with-source-json>

Writes:
    public/kjv/01.json ... public/kjv/66.json   one file per book: chapters -> verses
    data/kjv-index.json                         book names and verse counts per chapter
    data/kjv-loved-verses.json                  well-known verses and short passages (checked against the text)
    public/kjv/passages.json                    the same list with its text, for the embeddable widget
                                                and the verse of the day

The only changes made to the source text are whitespace repairs
(double spaces, stray spaces before punctuation, a missing space after a colon).
"""
import json
import os
import re
import sys

EXPECTED_VERSES = 31102
EXPECTED_CHAPTERS = 1189

# Well-known verses and short passages, written as "Book chapter:verse" or
# "Book chapter:first-last". Every entry is checked against the text below,
# so a typo here stops the build.
LOVED = """
Genesis 1:1; Genesis 1:27; Genesis 28:15; Exodus 14:14; Exodus 15:2; Numbers 6:24-26;
Deuteronomy 6:5; Deuteronomy 31:6; Deuteronomy 31:8; Joshua 1:9; Joshua 24:15; Ruth 1:16; 1 Samuel 16:7;
2 Chronicles 7:14; Nehemiah 8:10; Job 19:25; Psalms 1:1-2; Psalms 16:11; Psalms 18:2; Psalms 19:1; Psalms 19:14;
Psalms 23:1-3; Psalms 23:4; Psalms 23:6; Psalms 27:1; Psalms 27:14; Psalms 28:7; Psalms 30:5; Psalms 34:8;
Psalms 34:18; Psalms 37:4-5; Psalms 46:1; Psalms 46:10; Psalms 51:10; Psalms 55:22; Psalms 56:3;
Psalms 62:1-2; Psalms 73:26; Psalms 84:11; Psalms 90:12; Psalms 91:1-2; Psalms 100:4-5; Psalms 103:2-3;
Psalms 103:12; Psalms 107:1; Psalms 118:24; Psalms 119:11; Psalms 119:105; Psalms 121:1-2;
Psalms 127:1; Psalms 133:1; Psalms 139:14; Psalms 145:18; Psalms 147:3; Proverbs 3:5-6;
Proverbs 4:23; Proverbs 15:1; Proverbs 16:3; Proverbs 16:9; Proverbs 17:17; Proverbs 17:22; Proverbs 18:10;
Proverbs 22:6; Proverbs 27:17; Ecclesiastes 3:1; Ecclesiastes 3:11; Ecclesiastes 12:13; Isaiah 6:8; Isaiah 9:6;
Isaiah 26:3; Isaiah 40:8; Isaiah 40:31; Isaiah 41:10; Isaiah 43:2; Isaiah 53:5-6; Isaiah 55:8-9;
Isaiah 55:11; Jeremiah 17:7-8; Jeremiah 29:11; Jeremiah 29:13; Jeremiah 33:3; Lamentations 3:22-23;
Micah 6:8; Nahum 1:7; Habakkuk 3:17-18; Zephaniah 3:17; Zechariah 4:6; Malachi 3:10;
Matthew 5:9; Matthew 5:14-16; Matthew 6:21; Matthew 6:33-34; Matthew 7:7-8; Matthew 7:12;
Matthew 11:28-30; Matthew 19:26; Matthew 22:37-39; Matthew 28:19-20; Mark 9:23; Mark 10:27; Mark 11:24;
Mark 12:30-31; Luke 1:37; Luke 6:31; Luke 6:38; Luke 11:9-10; John 1:1; John 1:14; John 3:16-17; John 8:12;
John 8:31-32; John 10:10; John 11:25-26; John 13:34-35; John 14:1; John 14:6; John 14:27; John 15:5; John 15:13;
John 16:33; Acts 1:8; Acts 4:12; Acts 16:31; Romans 1:16; Romans 3:23-24; Romans 5:1; Romans 5:8; Romans 6:23;
Romans 8:1; Romans 8:28; Romans 8:31; Romans 8:38-39; Romans 10:9-10; Romans 10:17; Romans 12:1-2;
Romans 12:12; Romans 15:13; 1 Corinthians 10:13; 1 Corinthians 13:4-7; 1 Corinthians 13:13;
1 Corinthians 15:57; 1 Corinthians 16:13; 2 Corinthians 4:17-18; 2 Corinthians 5:7; 2 Corinthians 5:17;
2 Corinthians 9:7; 2 Corinthians 12:9; Galatians 2:20; Galatians 5:22-23; Galatians 6:9;
Ephesians 2:8-9; Ephesians 2:10; Ephesians 3:20-21; Ephesians 4:32; Ephesians 6:10-11;
Philippians 1:6; Philippians 2:3-4; Philippians 4:4; Philippians 4:6-7; Philippians 4:8;
Philippians 4:13; Philippians 4:19; Colossians 3:2; Colossians 3:17; Colossians 3:23-24;
1 Thessalonians 5:16-18; 2 Timothy 1:7; 2 Timothy 3:16-17; Hebrews 4:12; Hebrews 4:16;
Hebrews 11:1; Hebrews 11:6; Hebrews 12:1-2; Hebrews 13:5; Hebrews 13:8; James 1:2-4; James 1:5;
James 1:17; James 1:22; James 4:7-8; 1 Peter 2:9; 1 Peter 3:15; 1 Peter 5:6-7; 2 Peter 3:9;
1 John 1:9; 1 John 4:4; 1 John 4:7-8; 1 John 4:18-19; Jude 1:24-25; Revelation 3:20; Revelation 21:4;
Revelation 22:13
"""


def clean(text: str) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r" ([,.;:!?])", r"\1", text)
    text = re.sub(r"([,;:])([A-Za-z])", r"\1 \2", text)
    return text


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(root, "public", "kjv")
    os.makedirs(out_dir, exist_ok=True)

    names = json.load(open(os.path.join(src, "Books.json"), encoding="utf-8-sig"))
    assert len(names) == 66, len(names)

    index = []
    books = []
    for number, name in enumerate(names, start=1):
        raw = json.load(open(os.path.join(src, name.replace(" ", "") + ".json"), encoding="utf-8-sig"))
        assert raw["book"] == name, (raw["book"], name)
        chapters = []
        for ci, chapter in enumerate(raw["chapters"], start=1):
            assert int(chapter["chapter"]) == ci, (name, ci)
            verses = []
            for vi, verse in enumerate(chapter["verses"], start=1):
                assert int(verse["verse"]) == vi, (name, ci, vi)
                text = clean(verse["text"])
                assert text, (name, ci, vi)
                verses.append(text)
            chapters.append(verses)
        books.append(chapters)
        index.append({"name": name, "chapters": [len(c) for c in chapters]})
        with open(os.path.join(out_dir, f"{number:02d}.json"), "w", encoding="utf-8") as fh:
            json.dump(chapters, fh, ensure_ascii=False, separators=(",", ":"))

    total_verses = sum(sum(b["chapters"]) for b in index)
    total_chapters = sum(len(b["chapters"]) for b in index)
    assert total_verses == EXPECTED_VERSES, total_verses
    assert total_chapters == EXPECTED_CHAPTERS, total_chapters

    with open(os.path.join(root, "data", "kjv-index.json"), "w", encoding="utf-8") as fh:
        json.dump(index, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write("\n")

    loved = []
    passages = []
    for ref in re.split(r"[;\n]+", LOVED):
        ref = ref.strip()
        if not ref:
            continue
        match = re.fullmatch(r"(.+) (\d+):(\d+)(?:-(\d+))?", ref)
        assert match, ref
        book, chapter, first = match.group(1), int(match.group(2)), int(match.group(3))
        last = int(match.group(4)) if match.group(4) else first
        assert book in names, ref
        bi = names.index(book)
        assert 1 <= chapter <= len(books[bi]), ref
        assert 1 <= first <= last <= len(books[bi][chapter - 1]), ref
        for other in loved:
            overlaps = other[0] == bi and other[1] == chapter and first <= other[3] and other[2] <= last
            assert not overlaps, f"{ref} overlaps another entry"
        loved.append([bi, chapter, first, last])
        passages.append(" ".join(books[bi][chapter - 1][first - 1:last]))
    with open(os.path.join(root, "data", "kjv-loved-verses.json"), "w", encoding="utf-8") as fh:
        json.dump(loved, fh, separators=(",", ":"))
        fh.write("\n")
    with open(os.path.join(out_dir, "passages.json"), "w", encoding="utf-8") as fh:
        json.dump(
            {"books": names, "passages": [entry + [text] for entry, text in zip(loved, passages)]},
            fh,
            ensure_ascii=False,
            separators=(",", ":"),
        )

    print(f"books {len(index)}  chapters {total_chapters}  verses {total_verses}  loved {len(loved)}")


if __name__ == "__main__":
    main()
