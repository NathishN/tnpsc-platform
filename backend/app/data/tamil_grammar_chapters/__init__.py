"""
Tamil Grammar Chapters (TNPSC பொதுத்தமிழ் இலக்கணம்).
Each module exposes `CHAPTER_DATA` matching the `grammar_chapters` DB schema.
"""
from .ch01_tamil_ezhuthukkal import CHAPTER_DATA as CH01
from .ch02_uyir_mei_virivana_payirchi import CHAPTER_DATA as CH02
from .ch03_vallinam_mellinam_idaiyinam import CHAPTER_DATA as CH03
from .ch04_ina_ezhuthukkal import CHAPTER_DATA as CH04
from .ch05_mayangoli import CHAPTER_DATA as CH05
from .ch06_kuril_nedil_maathirai import CHAPTER_DATA as CH06
from .ch07_uyirmei import CHAPTER_DATA as CH07
from .ch08_aytham_vagaippadu import CHAPTER_DATA as CH08
from .ch09_kutriyalugaram_kutriyalikaram import CHAPTER_DATA as CH09
from .ch10_naalvagai_kurukkangal import CHAPTER_DATA as CH10
from .ch11_alabedai import CHAPTER_DATA as CH11
from .ch12_vinaimutru import CHAPTER_DATA as CH12
from .ch13_peyarecham_vinaiyecham import CHAPTER_DATA as CH13
from .ch14_idaichol_urichol import CHAPTER_DATA as CH14
from .ch15_thogainilai_thodargal import CHAPTER_DATA as CH15
from .ch16_thogaanilai_thodargal import CHAPTER_DATA as CH16
from .ch17_irattaikkilavi_adukkuthodar import CHAPTER_DATA as CH17
from .ch18_punarchi_iyalbu_vikaram import CHAPTER_DATA as CH18
from .ch19_uyireetru_meiyeetru_punarchi import CHAPTER_DATA as CH19

ALL_TAMIL_GRAMMAR_CHAPTERS = [
    CH01, CH02, CH03, CH04, CH05, CH06, CH07, CH08, CH09, CH10,
    CH11, CH12, CH13, CH14, CH15, CH16, CH17, CH18, CH19,
]
