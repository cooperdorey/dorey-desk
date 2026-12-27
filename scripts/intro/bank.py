"""Do-now question bank.

EXISTING: cards already on the site (in the HSC question lessons), with the last lesson a student needs first.
NEW: extra Standard 1 paper questions, copied from the NESA papers, answers checked against the marking guidelines.
A prerequisite is (course, lesson code); A11 = 11 Advanced, A12 = 12 Advanced, S11 = 11 Standard, S12 = 12 Standard 1."""

import re

A11, A12, S11, S12 = ('year-11/maths-advanced', 'year-12/maths-advanced',
                      'year-11/maths-standard', 'year-12/maths-standard-1')

def p(course, text):
    return {int(n): (course, code) for n, code in (x.split('=') for x in text.split())}

def mix(text):
    """'1=S11:1.02 2=S12:3.03' for a source file whose cards need different courses"""
    c = {'A11': A11, 'A12': A12, 'S11': S11, 'S12': S12}
    return {int(n): (c[v.split(':')[0]], v.split(':')[1]) for n, v in (x.split('=') for x in text.split())}

# (course folder, lesson code of the source HSC lesson) -> {HSC card number: prerequisite}
EXISTING = {
    (A11, '8.08'): p(A11, '1=8.01 2=8.01 3=8.06 4=8.04 5=8.01 6=8.03'),
    (A11, '8.09'): p(A11, '1=8.07 2=8.07 3=8.07'),
    (A12, '1.10'): p(A12, '1=1.02 2=1.02 3=1.03 4=1.07'),
    (A12, '1.11'): p(A12, '1=1.05 2=1.05 3=1.03 4=1.03'),
    (A12, '2.13'): p(A12, '1=2.02 2=2.02 3=2.03 4=2.12 5=2.10 6=2.01 7=2.03 8=2.02'),
    (A12, '2.14'): {},
    (A12, '3.20'): p(A12, '1=3.03 2=3.02 3=3.03 4=3.05 5=3.03 6=1.01'),
    (A12, '3.21'): p(A12, '1=3.03 2=1.02 3=3.03 4=3.05 5=3.05'),
    (S11, '1.10'): p(S11, '1=1.01 2=1.08 3=1.08 4=1.01 5=1.01 6=1.07 7=1.02'),
    (S11, '1.11'): p(S11, '1=1.06 2=1.02 3=1.02'),
    (S12, '1.12'): p(S12, '1=1.09 2=1.09 3=1.03 4=1.08 5=1.11 6=1.08 7=1.10 8=1.06'),
    (S12, '1.13'): p(S12, '1=1.11 2=1.04 3=1.05 4=1.04 5=1.05 6=1.06 7=1.05'),
    (S12, '2.09'): p(S12, '1=2.01 3=2.03 4=2.03 5=2.06 6=2.04 7=2.04 8=2.03'),
    (S12, '2.10'): p(S12, '1=2.07 2=2.08 3=2.05'),
    (S12, '3.11'): p(S12, '1=3.08 2=3.08 3=3.07 4=3.07 5=3.10 6=3.05'),
    (S12, '3.12'): p(S12, '1=3.07 2=3.04 3=3.07 4=3.10 5=3.10'),
    (S12, '4.20'): mix('1=S11:1.02 2=S11:7.04 3=S11:7.03 4=S11:7.02 5=S11:7.07 6=S11:7.07'),
    (S12, '5.20'): p(S12, '1=3.09 2=3.09 3=3.03 4=3.09 5=3.04'),
    (S12, '5.21'): p(S12, '1=3.07'),
}

def money(text):
    r"""the site only unescapes \$ inside maths, so wrap dollar amounts that are outside it"""
    parts = re.split(r'(?<!\\)(\$(?:\\.|[^$\\])*\$)', text)
    for i in range(0, len(parts), 2):
        parts[i] = parts[i].replace('\\$', '$\\$$')
    return ''.join(parts)

def mc(ref, after, body, ans, why):
    # long options go one per line
    style = 'display:block' if max(map(len, body[1])) > 28 else 'display:inline-block;min-width:150px'
    opts = ''.join(f'<span style="{style}">{l}. {t}</span>' for l, t in zip('ABCD', body[1]))
    return {'ref': ref, 'marks': 1, 'after': (S11, after),
            'body': f'\n{body[0]}<br>{opts}\n<div class="ws">{why}<br>{ans}: {body[1]["ABCD".index(ans)]}</div>\n'}

def long(ref, marks, after, body, ws):
    return {'ref': ref, 'marks': marks, 'after': (S11, after), 'body': f'\n{body}\n<div class="ws">{ws}</div>\n'}

def table(rows):
    cell = 'style="border:1px solid currentColor;padding:2px 10px;text-align:left"'
    return ('<table style="border-collapse:collapse;margin:8px 0">' +
            ''.join('<tr>' + ''.join(f'<td {cell}>{c}</td>' for c in r) + '</tr>' for r in rows) + '</table>')

def tax(rows):
    return table([['Taxable income', 'Tax on this income']] + rows)

NEW = [
    mc('2022 Q7', '2.02', ('Tian is paid \\$20.45 per hour, as well as a meal allowance of \\$16.20 per day.<br>What are Tian’s total earnings if she works 9 hours per day for 5 days?',
       ['\\$329.85', '\\$936.45', '\\$1001.25', '\\$1649.25']), 'C', '$5\\times(9\\times20.45+16.20)=\\$1001.25$'),
    mc('2026 Q7', '2.02', ('Chris works a 36-hour week and is paid at an hourly rate of \\$27. Any overtime hours worked are paid at time-and-a-half.<br>In a particular week, Chris works 36 regular hours and 4 hours overtime.<br>Which expression will calculate Chris’s total pay for this week?',
       ['$(36+4)\\times\\$27$', '$(36+4)\\times1.5\\times\\$27$', '$(36\\times\\$27)+(1.5\\times\\$27)$', '$(36\\times\\$27)+(4\\times1.5\\times\\$27)$']), 'D',
       'Regular pay is $36\\times27$ and each of the 4 overtime hours is paid $1.5\\times27$'),
    mc('2021 Q2', '3.03', ('A survey of which of the following would provide data that are both categorical and nominal?',
       ['Hair colour', 'Height in centimetres', 'Number of people present at a concert', 'Size of coffee cup classified as small, medium or large']), 'A',
       'Hair colour is a category with no natural order'),
    mc('2025 Q1', '3.03', ('Which of the following could be classified as discrete data?',
       ['Colour of a car', 'Time taken to swim 200 m', 'Temperature of an ice block', 'Number of students in a class']), 'D',
       'Discrete data are numbers that are counted'),
    mc('2026 Q2', '3.03', ('Pizzas are available in four different sizes: small, medium, large and jumbo.<br>How would this data be classified?',
       ['Numerical discrete', 'Categorical ordinal', 'Categorical nominal', 'Numerical continuous']), 'B',
       'The sizes are categories with a natural order'),
    mc('2026 Q1', '3.08', ('Consider the following set of scores.<div class="m">$1.68\\quad1.68\\quad2.42\\quad2.86$</div>What is the range of these scores?',
       ['1.18', '1.68', '2.05', '2.16']), 'A', 'Range $=2.86-1.68=1.18$'),
    mc('2022 Q1', '4.03', ('What is $650\\,000\\,000$ expressed in standard form?',
       ['$6.5\\times10^{7}$', '$6.5\\times10^{8}$', '$65\\times10^{6}$', '$65\\times10^{7}$']), 'B',
       'Move the decimal point 8 places to get a number between 1 and 10'),
    mc('2025 Q4', '4.03', ('What is $6\\,280\\,000$ in standard form?',
       ['$628\\times10^{4}$', '$62.8\\times10^{5}$', '$6.28\\times10^{6}$', '$0.628\\times10^{7}$']), 'C',
       'The first number must be between 1 and 10'),
    mc('2020 Q3', '4.03', ('What is 0.002073 expressed in standard form with two significant figures?',
       ['$2.07\\times10^{-2}$', '$2.1\\times10^{-2}$', '$2.07\\times10^{-3}$', '$2.1\\times10^{-3}$']), 'D',
       '$0.002073=2.073\\times10^{-3}$, which is $2.1\\times10^{-3}$ to two significant figures'),
    mc('2026 Q8', '4.03', ('A piece of paper has a mass of 0.0007462 grams.<br>What is this number expressed in standard form, correct to 2 significant figures?',
       ['$7.5\\times10^{4}$', '$7.4\\times10^{4}$', '$7.5\\times10^{-4}$', '$7.4\\times10^{-4}$']), 'C',
       '$0.0007462=7.462\\times10^{-4}$, which is $7.5\\times10^{-4}$ to 2 significant figures'),
    mc('2024 Q5', '6.01', ('A car is valued at \\$25 000 when new. Its value depreciates by 25% per annum.<br>Which of the following best describes the change in value of the car after one year?',
       ['Decrease of \\$1000', 'Increase of \\$1000', 'Decrease of \\$6250', 'Increase of \\$6250']), 'C',
       'Depreciation is a decrease: $0.25\\times25\\,000=\\$6250$'),
    mc('2023 Q7', '6.02', ('An item was purchased for a price of \\$880, including 10% GST.<br>What is the amount of GST included in the price?',
       ['\\$8.00', '\\$8.80', '\\$80.00', '\\$88.00']), 'C', '$880\\div11=\\$80$'),
    mc('2024 Q4', '6.02', ('The cost of a plumbing job is \\$500 plus 10% GST.<br>What is the total cost of the job, including GST?',
       ['\\$45', '\\$50', '\\$545', '\\$550']), 'D', '$500\\times1.1=\\$550$'),
    mc('2026 Q9', '6.02', ('Part of an invoice is shown.' + table([['Description', 'Total'], ['4 curtains', ''], ['Installation fee', '\\$460'], ['Labour', '\\$520'],
       ['Total price [excluding GST]', ''], ['Total price [including GST (10%)]', '\\$1750']]) +
       'What is the price of ONE curtain, excluding GST, correct to the nearest dollar?', ['\\$149', '\\$153', '\\$175', '\\$193']), 'B',
       'Excluding GST: $1750\\div1.1=1590.91$<br>Curtains: $1590.91-460-520=610.91$<br>One curtain: $610.91\\div4\\approx\\$153$'),
    mc('2019 Q2', '8.01', ('What is the time difference between 8:35 am and 2:10 pm?',
       ['5 hours and 25 minutes', '5 hours and 35 minutes', '6 hours and 25 minutes', '6 hours and 35 minutes']), 'B',
       '8:35 am to 1:35 pm is 5 hours, then 35 minutes to 2:10 pm'),

    mc('2022 Q4', '1.01', ('The area $(A)$ of a circle is given by the formula $A=\\pi r^2$, where $r$ is the radius.<br>What is the value of $A$, correct to three significant figures, if $r=3.55$?',
       ['39.5', '39.6', '39.591', '39.592']), 'B', '$A=\\pi\\times3.55^2=39.592\\ldots$, which is 39.6 to three significant figures'),
    mc('2023 Q1', '1.01', ('What is 4.26819 when rounded to 3 decimal places?', ['4.26', '4.27', '4.268', '4.269']), 'C',
       'The fourth decimal place is 1, so the third stays as 8'),
    mc('2021 Q6', '1.01', ('Blood pressure is recorded as systolic pressure/diastolic pressure and measured in mmHg.<br>When standing upright, Mary’s blood pressure was 139/85. Three minutes after sitting down, her blood pressure was 118/74.<br>What was the change in Mary’s diastolic blood pressure?',
       ['There was an increase of 11 mmHg.', 'There was an increase of 21 mmHg.', 'There was a decrease of 11 mmHg.', 'There was a decrease of 21 mmHg.']), 'C',
       'Diastolic is the second number: $85-74=11$, a decrease'),
    mc('2019 Q5', '1.03', ('Which expression can be used to convert a speed of 3 metres per minute to a speed in centimetres per second?',
       ['$3\\times100\\div60$', '$3\\times100\\times60$', '$3\\div100\\div60$', '$3\\div100\\times60$']), 'A',
       'Metres to centimetres: $\\times100$. Per minute to per second: $\\div60$'),
    mc('2026 Q10', '1.03', ('The fastest land mammal, the cheetah, can travel at 104 km/h. The slowest land mammal, the three-toed sloth, travels at 2.4 m/min.<br>Approximately how many times faster is the cheetah than the sloth?',
       ['43', '722', '1385', '2600']), 'B', '$104$ km/h $=\\dfrac{104\\,000}{60}=1733.3$ m/min<br>$1733.3\\div2.4\\approx722$'),
    mc('2023 Q10', '4.01', ('A tap is dripping at the rate of 4 mL per minute.<br>Which expression shows how many litres this would amount to in one year?',
       ['$\\dfrac{4\\times1000}{60\\times24\\times365}$', '$\\dfrac{4\\times60\\times24\\times365}{1000}$', '$\\dfrac{60\\times24\\times365}{4\\times1000}$', '$4\\times60\\times24\\times365\\times1000$']), 'B',
       'Millilitres in a year: $4\\times60\\times24\\times365$. Divide by 1000 for litres'),
    mc('2023 Q2', '6.03', ('An amount of \\$2500 is invested at a simple interest rate of 3% per annum.<br>How much interest is earned in the first two years?',
       ['\\$75', '\\$150', '\\$2575', '\\$2652']), 'B', '$2500\\times0.03\\times2=\\$150$'),

    long('2019 Q26', 4, '2.02', 'Scott decided to have a shed built at his home. He agreed to the following costs:<br>• Materials: Timber \\$5400, Roof \\$1800, Nails \\$160, Paint \\$375<br>• \\$70 per hour for the builder when working Monday to Friday<br>• \\$30 per hour for the labourer when working Monday to Friday<br>• Builder and labourer paid time-and-a-half when working on Saturday.<br>It took six days to build the shed. The builder and labourer both worked from 8 am until 4 pm each day from Monday to Friday. On each of these days, they both took a 1 hour unpaid lunch break at 12 noon.<br>The builder and labourer also both worked 4 hours on Saturday, without a break, to finish the job.<br>What was the total cost to build the shed?',
         'Materials: $5400+1800+160+375=\\$7735$<br>Monday to Friday: $7\\times5=35$ hours<br>Builder: $35\\times70+4\\times1.5\\times70=\\$2870$<br>Labourer: $35\\times30+4\\times1.5\\times30=\\$1230$<br>Total: $7735+2870+1230=\\$11\\,835$'),
    long('2023 Q22', 4, '2.02', 'The hours worked last week by Rose are shown. Her normal rate of pay per hour is \\$24.05.' +
         table([['Monday to Friday (normal rate)', '8:30 am – 12:30 pm'], ['Saturday (time-and-a-half)', '9:00 am – 11:30 am'], ['Sunday (double time)', '9:00 am – noon']]) +
         'How much did Rose earn last week?',
         'Monday to Friday: $24.05\\times4\\times5=\\$481$<br>Saturday: $24.05\\times1.5\\times2.5=\\$90.19$<br>Sunday: $24.05\\times2\\times3=\\$144.30$<br>Total: $481+90.19+144.30=\\$715.49$'),
    long('2024 Q27', 3, '2.02', 'Zazu works a 38-hour week and is paid at an hourly rate of \\$45. Any overtime hours worked are paid at time-and-a-half.<br>In a particular week, Zazu worked the regular 38 hours and some overtime hours. In that week Zazu earned \\$2790.<br>How many hours of overtime did Zazu work in that week?',
         'Normal pay: $38\\times45=\\$1710$<br>Overtime pay: $2790-1710=\\$1080$<br>Overtime hours: $\\dfrac{1080}{45\\times1.5}=16$ hours'),
    long('2022 Q21', 2, '2.03', 'A real estate agent’s commission for selling houses is 2% for the first \\$800 000 of the sale price and 1.5% for any amount over \\$800 000.<br>Calculate the commission earned in selling a house for \\$1 500 000.',
         '$0.02\\times800\\,000+0.015\\times700\\,000$<br>$=\\$26\\,500$'),
    long('2022 Q28', 3, '2.06', 'Julie has a gross annual salary of \\$67 000. During the year she also received an income of \\$780 from investments and had tax deductions totalling \\$1000.<br>The table below shows the income tax rates for the 2021−2022 financial year.' +
         tax([['\\$0 − \\$18 200', 'Nil'], ['\\$18 201 − \\$45 000', '19c for each \\$1 over \\$18 200'], ['\\$45 001 − \\$120 000', '\\$5092 plus 32.5c for each \\$1 over \\$45 000'],
              ['\\$120 001 − \\$180 000', '\\$29 467 plus 37c for each \\$1 over \\$120 000'], ['\\$180 001 and over', '\\$51 667 plus 45c for each \\$1 over \\$180 000']]) +
         'Calculate the tax payable on Julie’s taxable income, ignoring the Medicare levy.',
         'Taxable income: $67\\,000+780-1000=\\$66\\,780$<br>Tax: $5092+(66\\,780-45\\,000)\\times0.325$<br>$=\\$12\\,170.50$'),
    long('2026 Q23', 3, '2.06', 'The tax rates for the 2025−2026 financial year are provided.' +
         tax([['0 – \\$18 200', 'Nil'], ['\\$18 201 – \\$45 000', '16 cents for each \\$1 over \\$18 200'], ['\\$45 001 – \\$135 000', '\\$4288 plus 30 cents for each \\$1 over \\$45 000'],
              ['\\$135 001 – \\$190 000', '\\$31 288 plus 37 cents for each \\$1 over \\$135 000'], ['\\$190 001 and over', '\\$51 638 plus 45 cents for each \\$1 over \\$190 000']]) +
         'At the end of the 2025−2026 financial year, Rafael’s gross income was \\$230 000. Rafael had allowable tax deductions totalling \\$24 000.<br>What was Rafael’s tax payable for the 2025−2026 financial year, ignoring the Medicare levy?',
         'Taxable income: $230\\,000-24\\,000=\\$206\\,000$<br>Tax: $51\\,638+0.45\\times(206\\,000-190\\,000)$<br>$=\\$58\\,838$'),
    long('2020 Q27', 3, '2.08', 'The table shows the income tax rates for the 2019–2020 financial year.' +
         tax([['0 – \\$18 200', 'Nil'], ['\\$18 201 – \\$37 000', '19c for each \\$1 over \\$18 200'], ['\\$37 001 – \\$90 000', '\\$3572 plus 32.5c for each \\$1 over \\$37 000'],
              ['\\$90 001 – \\$180 000', '\\$20 797 plus 37c for each \\$1 over \\$90 000'], ['\\$180 001 and over', '\\$54 097 plus 45c for each \\$1 over \\$180 000']]) +
         'For the 2019–2020 financial year, Wally had a taxable income of \\$122 680. During the year, he paid \\$3000 per month in Pay As You Go (PAYG) tax.<br>Calculate Wally’s tax refund, ignoring the Medicare levy.',
         'Tax: $20\\,797+0.37\\times(122\\,680-90\\,000)=\\$32\\,888.60$<br>PAYG paid: $3000\\times12=\\$36\\,000$<br>Refund: $36\\,000-32\\,888.60=\\$3111.40$'),
    long('2023 Q11', 3, '3.08', 'A company employs 50 people. The annual income of the employees is shown in the grouped frequency distribution table.' +
         table([['Annual income (\\$)', 'Class centre ($x$)', 'Number of employees ($f$)', '$fx$'], ['40 000 – 49 999', '45 000', '12', '540 000'], ['50 000 – 59 999', '55 000', '13', '715 000'],
                ['60 000 – 69 999', '65 000', '15', '$A$'], ['70 000 – 79 999', '75 000', '7', '525 000'], ['80 000 – 89 999', '85 000', '3', '255 000'], ['', '', 'Total = 50', 'Total = $B$']]) +
         '(a) What are the values of $A$ and $B$? (2 marks)<br>(b) Calculate the mean annual income of the employees. (1 mark)',
         '(a) $A=65\\,000\\times15=975\\,000$<br>$B=540\\,000+715\\,000+975\\,000+525\\,000+255\\,000=3\\,010\\,000$<br>(b) Mean $=\\dfrac{3\\,010\\,000}{50}=\\$60\\,200$'),
    long('2023 Q20', 3, '5.05', 'Consider the following dataset.<div class="m">$22,\\ 27,\\ 29,\\ 32,\\ 36,\\ 37,\\ 39,\\ 45,\\ 47,\\ 58$</div>Is 58 an outlier in this dataset? Justify your answer with working.',
         '$Q_1=29$, $Q_3=45$, IQR $=16$<br>Upper limit: $45+1.5\\times16=69$<br>$58\\lt69$, so 58 is not an outlier'),
    long('2019 Q19', 3, '5.05', 'The heights, in centimetres, of 10 players on a basketball team are shown.<div class="m">$170,\\ 180,\\ 185,\\ 188,\\ 192,\\ 193,\\ 193,\\ 194,\\ 196,\\ 202$</div>Is the height of the shortest player on the team considered an outlier? Justify your answer with calculations.',
         '$Q_1=185$, $Q_3=194$, IQR $=9$<br>Lower limit: $185-1.5\\times9=171.5$<br>$170\\lt171.5$, so the shortest height is an outlier'),
    long('2022 Q29', 3, '5.05', 'The ages of the 10 members in a tennis club are<div class="m">$24,\\ 25,\\ 27,\\ 33,\\ 34,\\ 34,\\ 35,\\ 39,\\ 47,\\ 59$</div>Could the age 59 be considered an outlier? Justify your answer with calculations.',
         '$Q_1=27$, $Q_3=39$, IQR $=12$<br>Upper limit: $39+1.5\\times12=57$<br>$59>57$, so 59 is an outlier'),
    long('2019 Q14', 2, '6.02', 'Part of a supermarket receipt is shown.' +
         table([['Description', '\\$'], ['* Chocolates 300 g', '$A$'], ['Tomatoes 1 kg', '5.00'], ['Natural almonds 400 g', '9.00'], ['Cheese slices 500 g', '8.50'], ['Milk 2 L', '3.20'],
                ['Bananas 570 g', '2.85'], ['Total for 6 items', '$B$'], ['GST included in total', '0.70']]) +
         '* GST of 10% is included in the price of item.<br>What are the values of $A$ and $B$?',
         'GST of 0.70 is 10% of the price before GST, which is \\$7.00<br>$A=7.00\\times1.10=\\$7.70$<br>$B=7.70+5+9+8.50+3.20+2.85=\\$36.25$'),
    long('2021 Q12', 3, '6.02', 'A dance school runs a holiday program and charges \\$150 per student.<br>The costs of running the program are:<br>Dance teacher: \\$110 per hour<br>Room hire: \\$52 per hour plus 10% GST.<br>The program goes for two hours a day for five days.<br>What profit does the dance school make if 20 students pay for the program?',
         'Teacher: $110\\times2\\times5=\\$1100$<br>Room: $52\\times2\\times5\\times1.1=\\$572$<br>Profit: $20\\times150-1100-572=\\$1328$'),
    long('2019 Q13', 2, '6.03', 'Elyse borrowed \\$6000 from a bank. She repaid the loan in full with payments of \\$200 every month for 3 years.<br>How much interest did Elyse pay to the bank?',
         'Total repaid: $200\\times12\\times3=\\$7200$<br>Interest: $7200-6000=\\$1200$'),
    long('2021 Q13', 2, '6.06', 'The fuel consumption for a car is 6.7 litres/100 km. On a road trip, the car travels a distance of 1560 km and the fuel cost is \\$1.45 per litre.<br>What is the total fuel cost for this trip?',
         'Fuel used: $\\dfrac{1560}{100}\\times6.7=104.52$ L<br>Cost: $104.52\\times1.45=\\$151.55$'),
    long('2020 Q17', 3, '6.08', 'Matilda has a weekly net income of \\$510. She has created a budget where she allocates this income to rent, car expenses, personal expenses, phone, and the rest to savings.<br>Her budget is shown below, with some details missing.' +
         table([['Matilda’s weekly budget', ''], ['Rent', '\\$115'], ['Car expenses', '\\$210'], ['Personal expenses', ''], ['Phone', '\\$25'], ['Savings', ''], ['Total', '\\$510']]) +
         'Matilda allocates 20% of her weekly net income to personal expenses.<br>How many weeks will it take Matilda to save \\$4930?',
         'Personal expenses: $510\\times0.2=\\$102$<br>Savings: $510-(115+210+102+25)=\\$58$<br>Weeks: $4930\\div58=85$'),
    long('2025 Q16', 3, '7.07', 'The mass $(M)$ of a box with a square base, in grams, is directly proportional to the area of its base, in cm².<br>A box with a square base of side length 5 cm has a mass of 500 g.<br>What is the mass of a similar box with a square base of side length 3 cm?',
         '$M=kA$<br>$500=k\\times25$, so $k=20$<br>$M=20\\times9=180$ g'),
    long('2025 Q18', 3, '8.01', 'Ramon took 1.25 hours to travel the length of a freeway. The length of the freeway is 100 km.<br>(a) Ramon’s total travel time was made up of:<br>• 20 minutes to travel to the start of the freeway<br>• the time taken to travel the length of the freeway<br>• 35 minutes after exiting the freeway to get to his destination.<br>What was the total time Ramon spent travelling? Give your answer in hours and minutes. (2 marks)<br>(b) What was Ramon’s average speed on the freeway? (1 mark)',
         '(a) 1.25 hours is 1 hour 15 minutes<br>Total: 20 min + 1 h 15 min + 35 min = 2 hours 10 minutes<br>(b) $\\dfrac{100}{1.25}=80$ km/h'),
    long('2021 Q15', 3, '8.03', 'City A is in Sweden and is located at (58°N, 16°E). Sydney, in Australia, is located at (33°S, 151°E).<br>Robert lives in Sydney and needs to give an online presentation to his colleagues in City A starting at 5:00 pm Thursday, local time in Sweden.<br>What time and day, in Sydney, should Robert start his presentation?<br>It is given that 15° = 1 hour time difference. Ignore daylight saving.',
         'Both longitudes are east: $151-16=135^\\circ$<br>$135\\div15=9$ hours, and Sydney is ahead<br>5:00 pm Thursday + 9 hours = 2:00 am Friday'),
    long('2023 Q27', 2, '8.06', 'When it is 10 am in Town A, the time in Town B is 2 pm on the same day.<br>Joe lives in Town A and wishes to watch a live soccer game played in Town B. The game commences at 11:30 am, Town B local time, and lasts for 2 hours.<br>What time will it be in Town A when the game finishes?',
         'Town B is 4 hours ahead of Town A<br>The game finishes at 1:30 pm in Town B<br>In Town A this is 9:30 am'),
    long('2020 Q15', 2, '8.06', 'The time in Melbourne is 11 hours ahead of Coordinated Universal Time (UTC). The time in Honolulu is 10 hours behind UTC. A plane departs from Melbourne at 7 pm on Tuesday and lands in Honolulu 9 hours later.<br>What is the time and day in Honolulu when the plane lands?',
         'Melbourne is $11+10=21$ hours ahead of Honolulu<br>Lands at 4 am Wednesday, Melbourne time<br>Honolulu: 4 am Wednesday − 21 hours = 7 am Tuesday'),
]
NEW.append(dict(mc('2019 Q3', '1.01', ('Sugar is sold in four different sized packets.<br>Which is the best buy?',
    ['100 g for \\$0.40', '500 g for \\$1.65', '1 kg for \\$3.50', '2 kg for \\$6.90']), 'B',
    'Cost per 100 g: A \\$0.40, B \\$0.33, C \\$0.35, D \\$0.345'), after=(S12, '1.09')))
for q in NEW:
    q['body'] = money(q['body'])
