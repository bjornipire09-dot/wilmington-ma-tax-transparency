"""Build src/data/homes.json from MassGIS's public assessor extract for Wilmington.

    python3 scripts/build_homes.py path/to/L3_SHP_M342_Wilmington 2026

Download and unzip L3_SHP_M342_WILMINGTON.zip from MassGIS (Property Tax Parcels) first.
The second argument is the fiscal year the values really belong to. Check it: the average
single-family value printed below should match the state's figure for that year.

Owner names, mailing addresses and sale records are in the source and are deliberately not copied.
"""
import glob, json, re, struct, sys

folder, value_year = sys.argv[1], int(sys.argv[2])


def read_dbf(path):
    data = open(path, 'rb').read()
    count, header, size = struct.unpack('<IHH', data[4:12])
    fields, at = [], 32
    while data[at] != 13:
        fields.append((data[at:at + 11].split(b'\0')[0].decode(), data[at + 16]))
        at += 32
    for i in range(count):
        at = header + i * size
        if data[at:at + 1] == b'*':
            continue
        at += 1
        row = {}
        for name, length in fields:
            row[name] = data[at:at + length].decode('utf8', 'replace').strip('\0 ')
            at += length
        yield row


TYPES = ['Single-family home', 'Condominium', 'Two-family home', 'Three-family home', 'Multiple homes on one lot', 'Apartments', 'Commercial property', 'Industrial property']
HOMES = {'101': 0, '102': 1, '104': 2, '105': 3, '109': 4, '111': 5, '112': 5}
NOT_BUILDINGS = {'390', '391', '392', '440', '441', '442', '423', '428', '430', '431', '403'}
SUFFIX = {'STREET': 'ST', 'ROAD': 'RD', 'AV': 'AVE', 'CR': 'CIR', 'EX': 'EXT'}


def kind(code):
    if code[:3] in HOMES:
        return HOMES[code[:3]]
    if code[:3] in NOT_BUILDINGS or code[:1] not in '34':
        return None
    return 6 if code[0] == '3' else 7


def address(row):
    number = re.sub(r'\s+', '', row['ADDR_NUM'])
    rest = re.sub(r'\([^)]*\)?|E/S|\.', ' ', row['FULL_STR'].upper())
    unit = ''
    found = re.search(r'\s*-?\s*(?:#|\bUNIT|\bUN|\bU)\s*(\d+[A-Z]?|[A-Z])\b', rest)
    if found:
        unit, rest = found[1], rest[:found.start()] + ' ' + rest[found.end():]
    if re.search(r'\b(REAR|OFF)\b', rest):
        unit, rest = 'Rear', re.sub(r'\b(REAR|OFF)\b', ' ', rest)
    words = rest.replace('-', ' ').split()
    words[-1] = SUFFIX.get(words[-1], words[-1])
    return number, ' '.join(w.capitalize() for w in words), unit


best = {}
for row in read_dbf(glob.glob(folder + '/M342Assess_*.dbf')[0]):
    k = kind(row['USE_CODE'])
    value = round(float(row['TOTAL_VAL'] or 0))
    if k is None or row['ADDR_NUM'] in ('', '0') or value < 1000 or not row['LOC_ID'].startswith('M_'):
        continue
    number, street, unit = address(row)
    x, y = map(int, row['LOC_ID'][2:].split('_')[:2])
    home = dict(n=number, street=street, u=unit, t=k, v=value, l=round(float(row['LAND_VAL'] or 0)),
                y=int(row['YEAR_BUILT'] or 0), a=int(float(row['BLD_AREA'] or 0)), px=x, py=y, account=row['CAMA_ID'])
    # A condo listed twice is one unit: the low value is the record from before it was finished.
    # Repeated rows for one lot at one value are repeats. Anything else is a separate property.
    key = (number, street, unit) if unit else (number, street, x, y, k, value)
    if key not in best or value > best[key]['v']:
        best[key] = home

homes = list(best.values())
streets = sorted({h['street'] for h in homes})
index = {s: i for i, s in enumerate(streets)}
homes.sort(key=lambda h: (index[h['street']], int(re.match(r'\d+', h['n'])[0]), h['n'], int(re.sub(r'\D', '', h['u']) or 0), h['u'], h['account']))
x0, y0 = min(h['px'] for h in homes), min(h['py'] for h in homes)
singles = [h['v'] for h in homes if h['t'] == 0]
average = round(sum(singles) / len(singles))
json.dump({
    'valueYear': value_year, 'averageSingleFamily': average, 'types': TYPES, 'streets': streets,
    'width': max(h['px'] for h in homes) - x0, 'height': max(h['py'] for h in homes) - y0,
    # street, number, unit, type, total value, land value, year built, building area, metres east, metres north
    'rows': [[index[h['street']], h['n'], h['u'], h['t'], h['v'], h['l'], h['y'], h['a'], h['px'] - x0, h['py'] - y0] for h in homes],
}, open('src/data/homes.json', 'w'), separators=(',', ':'))
print(len(homes), 'properties,', len(streets), 'streets, average single-family value', average)
