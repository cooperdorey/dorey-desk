"""Which syllabus dot points each lesson addresses: lesson code -> dot point numbers, per focus area.
Numbers count the dot points of a focus area in NESA order (see points.json)."""

COURSES = {  # site folder -> key in points.json
    'year-07/maths': 's4',
    'year-11/maths-advanced': 'adv11',
    'year-11/maths-standard': 'std11',
    'year-12/maths-advanced': 'adv12',
    'year-12/maths-standard-1': 'std12',
}

def parse(text):
    """'Area name: 1.01 1,2,8; 1.02 1,8' -> {area: {code: [n]}}"""
    out = {}
    for line in text.strip().splitlines():
        area, rest = line.split(':', 1)
        for part in rest.split(';'):
            code, nums = part.split()
            out.setdefault(code, []).append((area.strip(), [int(n) for n in nums.split(',')]))
    return out

MAP = {
'year-07/maths': parse("""
Algebraic techniques: 1.01 1,2,3; 1.06 8,9
"""),
'year-11/maths-standard': parse("""
Formulas and equations: 1.01 1,2,8; 1.02 1,8; 1.03 3; 1.04 3,8; 1.05 4,5,6; 1.06 7,8; 1.07 9; 1.08 10; 1.09 11; 1.10 1,2,8,9,10; 1.11 1,2,7,8
Earning money: 2.01 1,3,4; 2.02 2; 2.03 3; 2.04 3; 2.05 5; 2.06 7,8; 2.07 10,11; 2.08 9,12; 2.09 6,13
Data analysis: 3.01 1,2,3; 3.02 4,5,6; 3.03 7,8,9,10; 3.04 17,19; 3.05 11,13; 3.06 13; 3.07 12,14,15,18,19,20; 3.08 21,23,24; 3.09 16,22
Data analysis: 5.01 23,24; 5.02 29,30; 5.03 32,34; 5.04 33,35; 5.05 36,37; 5.06 26,27,31,38; 5.07 25,28
Applications of measurement: 4.01 1,4,6; 4.02 2,3,5; 4.03 7; 4.04 9; 4.05 8; 4.06 8; 4.07 10; 4.08 11; 4.09 11; 4.10 12; 4.11 12; 4.12 13
Managing money: 6.01 1; 6.02 2,3; 6.03 5; 6.04 4,6; 6.05 7; 6.06 8; 6.07 10; 6.08 11,13; 6.09 9,12
Linear relationships: 7.01 1; 7.02 2; 7.03 3,4; 7.04 4,5; 7.05 6,7; 7.06 8; 7.07 11,12; 7.08 9,10,13
Time and location: 8.01 3,4,5; 8.02 1; 8.03 2; 8.04 6; 8.05 7,8; 8.06 5,8
Networks, paths and trees: 9.01 1,2,3; 9.02 3,4; 9.03 5,6,9; 9.04 6,7,8; 9.05 5,10
"""),
'year-11/maths-advanced': parse("""
Exponential and logarithmic functions: 8.01 1,2; 8.02 1,3; 8.03 5; 8.04 6,7,8,9,10; 8.05 11,12,13,14; 8.06 16,17; 8.07 10,14,15; 8.08 1,10,14,16; 8.09 1,10,14
"""),
'year-12/maths-advanced': parse("""
Differential calculus: 1.01 1,2,4; 1.02 3,12; 1.03 13; 1.04 5,7; 1.05 6,7,12,13; 1.06 8,9,11; 1.07 11,12,13; 1.08 10,12,13; 1.09 12,13; 1.10 3,12,13; 1.11 5,13
Integral calculus: 2.01 10,11,13,15,36,37,43; 2.02 1,3,5,6,7,8,9,18,19,20,21; 2.03 16,17,34,41,42; 2.04 22; 2.05 23,24,25,27; 2.06 28,29,30; 2.07 31,32,33; 2.08 1,34; 2.09 26,27,30
Integral calculus: 2.10 35,36,37,38; 2.11 39,40; 2.12 14,44; 2.13 7,34,38,43,44,46; 2.14 15,31,32,34,44,46
Applications of calculus: 3.01 1,2; 3.02 3; 3.03 4; 3.04 5,6,7; 3.05 8; 3.20 3,4,8,9,12,14,23,24; 3.21 4,8,13,14,15,23
Applications of calculus: 3.06 9; 3.07 10; 3.08 11,12; 3.09 13; 3.10 14,15; 3.11 16,17; 3.12 18,19,20,21,22,23; 3.13 24,25; 3.14 25
Further graph transformations and modelling: 4.20 2,4,5; 4.21 3,4,5
Further graph transformations and modelling: 4.01 1,2; 4.02 1,2; 4.03 1,2; 4.04 3; 4.05 4; 4.06 5; 4.07 6,7
Random variables: 5.20 9,16,17,31,37,38; 5.21 12,16,17,18,20,30,31,37,38,39
Random variables: 5.01 1,2,3,4,8,9; 5.02 5,6,7,9; 5.03 10,11,14,15,16,19; 5.04 12,13,14,18,21; 5.05 17,20; 5.06 19,22,23,24,25; 5.07 26,27,28,29,30,31,32,33; 5.08 34,35,36,37; 5.09 30,38,40; 5.10 39,40
Sequences and series: 6.20 8,10,11,12,14; 6.21 11,12,19
Sequences and series: 6.01 1,2,3,4,5,6; 6.02 7,8,9; 6.03 10,11,12; 6.04 13,14,15; 6.05 16,17; 6.06 18,19; 6.07 12,20
Financial mathematics: 7.20 4,5; 7.21 1,3,5,7
Financial mathematics: 7.01 1,3; 7.02 3; 7.03 2,3; 7.04 4,5,6,7; 7.05 4,6
"""),
'year-12/maths-standard-1': parse("""
Ratios and rates: 1.01 1,3; 1.02 2; 1.03 4,5; 1.04 6; 1.05 6,7; 1.06 7,8; 1.07 9,10; 1.08 11; 1.09 12,13; 1.10 14,15; 1.11 16; 1.12 5,7,8,13,14,15,16; 1.13 5,6,7,8,16
Relative frequency and probability: 2.01 1; 2.02 2,3; 2.03 3,4; 2.04 5; 2.05 6; 2.06 6; 2.07 7,8; 2.08 9,10; 2.09 1,3,4,5,6; 2.10 4,6,7
Right-angled triangles: 3.01 1; 3.02 1,5; 3.03 2; 3.04 2; 3.05 2; 3.06 2; 3.07 3; 3.08 5; 3.09 4; 3.10 4,5; 3.11 1,2,3,5; 3.12 2,3,4,5; 5.20 2,4,5; 5.21 2,5
Bivariate data analysis: 6.20 3,5,6,7,8,9; 6.21 3,5,6,7,8,9
Investment: 7.20 2,4,5,6; 7.21 1,4,6
Algebraic relationships: 8.20 2,3,4; 8.21 2,3; 11.20 6,7,8; 11.21 6,7,8
Depreciation and loans: 9.20 13,14; 9.21 12,14; 10.20 1,2,6; 10.21 1,2,4,7,8,9
Right-angled triangles: 5.01 1,5; 5.02 2,3,5; 5.03 2,5; 5.04 2,3,4,5
Bivariate data analysis: 6.01 1,3; 6.02 5; 6.03 7,8; 6.04 2,4; 6.05 6,9; 6.06 6,9
Investment: 7.01 1,2; 7.02 3; 7.03 4,5; 7.04 4,5; 7.05 4,5; 7.06 6; 7.07 7; 7.08 8
Algebraic relationships: 8.01 1,2; 8.02 2,3; 8.03 3; 8.04 4; 8.05 5; 11.01 6; 11.02 6; 11.03 8; 11.04 7; 11.05 7
Depreciation and loans: 9.01 12; 9.02 14; 9.03 13; 9.04 10,13; 9.05 11,15; 10.01 1; 10.02 2,3; 10.03 4,5; 10.04 6; 10.05 7,9; 10.06 8,9
"""),
}
