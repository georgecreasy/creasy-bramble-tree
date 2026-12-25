"""Plants one mistake at a time and makes sure check.py notices:  python3 test_check.py"""
import copy, json

from check import check

good = json.load(open('data.json', encoding='utf-8'))
assert check(good) == [], check(good)


def birthday(d): d['P']['2']['vitals']['Born'] = '1 May 1961'
def month(d): d['P']['7']['dates'] = 'b. May 1934'
def birthday_in_story(d): d['P']['3']['story'][0] = 'Karen was born on 1 May 1955. [59]'
def birthday_in_life(d): d['P']['5']['life'][0]['what'] = 'Born on 1 May.'
def birthday_in_lead(d): d['P']['1T']['leads'] = ['One source gives his birthday as 1 May 1991.']
def cousin_details(d): next(iter(d['W'].values()))['born'] = 'x'
def cousin_year(d): next(iter(d['W'].values()))['rel'] += ', b. 1970'
def living_sibling(d): d['kids'][0]['list'].append(['Someone', 'born 1950', [1]])
def living_sibling_by_age(d): d['kids'][0]['list'].append(['Someone', 'aged 2 in 1921', [1]])
def living_lead(d): d['leads'][0]['people'][0]['dates'] = 'b. 1950'
def child_too_early(d): d['P']['120']['vitals']['Born'] = d['P']['60']['vitals']['Born'] = '1806'
def after_mother_died(d): d['P']['15']['vitals'].update(Born='1840', Died='1880')
def buried_first(d): d['P']['465']['vitals'].update(Died='1700', Buried='1700')
def own_ancestor(d): d['P']['240']['parents'] = ['60']
def missing_person(d): d['P']['60']['parents'] = ['999999']
def missing_reference(d): d['P']['60']['story'][0] += ' A claim. [99999]'
def uncited(d): d['P']['60']['story'][0] += ' He was probably happy.'
def no_proof(d): d['P']['60']['proof'] = []
def missing_kind(d): d['kinds'].pop()


for plant in [v for v in list(globals().values()) if callable(v) and getattr(v, '__module__', '') == '__main__']:
    d = copy.deepcopy(good)
    plant(d)
    assert check(d), f'check.py missed: {plant.__name__}'
    print('caught', plant.__name__)
