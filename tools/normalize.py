"""Company-name normalization. Mirror of this logic must pass tests/normalize_cases.json."""
import re
import unicodedata

SUFFIXES = {"inc", "llc", "ltd", "limited", "plc", "corp", "corporation", "co",
            "company", "gmbh", "ag", "sa", "bv", "pty", "lp", "llp",
            "incorporated", "pvt", "private", "pte", "srl", "spa", "nv", "sas", "sarl",
            "oy", "kk", "kg", "ohg", "ulc", "se", "ab",
            "oyj", "abp", "as", "aps", "asa", "dac"}  # Nordic and Irish company endings (added for 1.1)


def normalize_company(name):
    if not name:
        return ""
    s = unicodedata.normalize("NFKD", str(name))
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r"\ba/s\b", "as", s)  # Danish A/S
    s = re.sub(r"[.'\u2019&]", "", s)  # dots, apostrophes, ampersand vanish (S.A. -> sa, AT&T -> att)
    s = re.sub(r"[^a-z0-9]+", " ", s)  # punctuation -> space
    words = [w for w in s.split() if w != "and"]  # "Marks and Spencer" == "Marks & Spencer"
    while words and words[-1] in SUFFIXES:
        words.pop()
    if words and words[0] == "the":
        words.pop(0)
    return " ".join(words)
