-- Seed the existing AB Consulting research editions and indicators.

-- Safe to rerun: existing CMS records are left unchanged.

begin;

insert into public.cms_publications (publication, slug, title, dek, body_markdown, issue, published_on, reading_minutes, tags, metadata, status) values ('clear-signal', 'the-nairas-worst-day-in-eighteen-months', 'The naira''s worst day in eighteen months', 'The currency lost ?28 against the dollar in one session on Wednesday, its sharpest daily fall since April 2025. Oil moved the other way and crossed $114.', '## The signal

On Wednesday, October 22, the naira closed at ?1,365 to the dollar on the official Nigerian Foreign Exchange Market. That was ?28 weaker than the day before. No single session had moved the currency that far since April 2025.

Thursday brought little relief. The naira traded between ?1,340 and ?1,395 during the day and closed at ?1,370.

Keep the size of the move in proportion. The naira opened 2026 near ?1,446 and had firmed to ?1,329.50 by the end of September. Even after this week, it stands about 5% stronger than it did on January 1, so most of the year''s gains are still in place.

```chart
type: line
title: Naira per US dollar, official market, 2026
unit: ?
labels: Jan 1, Jul 31, Sep 30, Oct 21, Oct 22, Oct 23
series: Naira per dollar | 1446, 1369, 1329.5, 1337, 1365, 1370
note: Lower is a stronger naira. October 21 is implied by the ?28 fall to ?1,365 on October 22.
source: CBN NFEM closing rates as reported by Nairametrics and BusinessDay
```

## Oil climbed while the naira slipped

Brent crude rose above $114 a barrel on Thursday. Conflict involving Iran has pushed a risk premium back into Middle East supply. Early in October, Brent traded close to $98 to $100.

An oil spike works on Nigeria over two timelines. Export earnings and government revenue rise with the crude price, though that money takes weeks to reach the reserves and the FX market. Costlier refined fuel reaches importers and pump prices much faster.

Output also caps the gain. Nigeria pumped 1.678 million barrels a day in August, according to the upstream regulator NUPRC, while the 2026 budget assumes 1.84 million. Every barrel short of that target is windfall the country cannot collect.

## What it means for prices

September''s inflation figure came out on October 15 at 14.63%, the lowest reading since October 2020. Prices rose only 0.06% from August, and food prices fell 1.55% month on month.

A weaker naira and dearer fuel are the two forces most able to stall that progress. Both showed up this week. Food inflation, at 19.59%, already runs five points above the headline rate, and transport costs feed straight into food prices in Nigerian markets.

## What the Central Bank sees

The Monetary Policy Committee cut the policy rate by 350 basis points to 23% on September 22. With inflation at 14.63%, savers still earn a positive real rate of a little over 8 points on paper. The committee meets again on November 24. If the naira keeps sliding into that meeting, a second cut becomes harder to defend.

## Markets

The NGX All-Share Index closed Thursday at 244,956.94, down 0.07% on the day, with ?159.05 trillion in market value. Trading was thin and breadth was even, with ten gainers and ten losers.

## What we are watching

- Whether the naira holds below ?1,400 on the official market into month-end
- External reserves data for October
- Brent''s path as the Middle East situation develops
- The Federal Executive Council''s timetable for the 2027 budget

## Sources

- National Bureau of Statistics, Consumer Price Index, September 2026 (released October 15, 2026)
- Central Bank of Nigeria, Monetary Policy Committee communique No. 307, September 22, 2026
- CBN Nigerian Foreign Exchange Market closing rates, October 21 to 23, 2026, as reported by Nairametrics
- Nigerian Upstream Petroleum Regulatory Commission, crude oil production report, August 2026
- ICE Brent futures, October 23, 2026
- Nigerian Exchange Limited daily market data, October 23, 2026', '1', '2026-10-23', null, array['Naira', 'Oil', 'Inflation']::text[], '{"author": "Dr Lilian Onose Okpeku", "figures": [{"label": "Naira, official market", "value": "?1,370", "when": "Oct 23 close", "dir": "down"}, {"label": "Brent crude", "value": "$114+", "when": "Oct 23", "dir": "up"}, {"label": "Headline inflation", "value": "14.63%", "when": "September 2026", "dir": "down"}, {"label": "Monetary policy rate", "value": "23%", "when": "Since Sept 22", "dir": "flat"}]}'::jsonb, 'draft') on conflict (publication, slug) do nothing;

insert into public.cms_publications (publication, slug, title, dek, body_markdown, issue, published_on, reading_minutes, tags, metadata, status) values ('clear-signal', 'reserves-keep-rising-at-a-slower-pace', 'Reserves keep rising, at a slower pace', 'Nigeria''s external reserves ended October at $55.22 billion. The naira recovered most of last week''s loss and the stock market closed the month at a record.', '## The signal

Gross external reserves stood at $55.22 billion on October 30. They added $295.35 million during the month, the smallest monthly gain of 2026. Since January the buffer has grown by $9.66 billion, and it sits 27.84% higher than a year ago.

A slower build is still a build. The Central Bank goes into the final two months of the year with more than $55 billion behind the naira, a level that gives it room to step into the market when the currency comes under pressure.

```chart
type: bar
title: Gross external reserves, US$ billion
unit: $bn
labels: Start of 2026, End of September, October 30
series: Reserves | 45.56, 54.93, 55.22
note: The start-of-year figure is derived from the CBN''s reported year-to-date gain of $9.66 billion.
source: Central Bank of Nigeria
```

## The naira steadies

Last week''s sharp fall did not last. The naira closed at ?1,349 on October 28 and at ?1,346 on October 30. For the whole of October it weakened by 1.05%.

Activity picked up with the volatility. Turnover on the official market reached $5.25 billion in October, up 77.97% on September. More dollars changing hands at a narrow spread is a healthy sign for price discovery. On the parallel market the dollar sold for about ?1,385, so the gap with the official rate stays small.

## Stocks set a record

The NGX All-Share Index closed Friday at 254,299.49 points, its highest close ever. Total market value reached ?165.114 trillion.

Industrial stocks carried the week. The NGX Industrial Index rose from 11,218.05 on Monday to 12,199.20 on Friday. Banks went the other way: the Banking Index fell every day of the week, from 2,574.45 to 2,429.46. Investors who buy the index are leaning more and more on a handful of large industrial names.

## Policy calendar

On October 28 the Federal Executive Council approved the National Development Plan for 2026 to 2030 and said the 2027 budget will go to the National Assembly in December. The 2026 budget passed at ?68.3 trillion against the ?58.18 trillion first proposed, with a deficit of 4.28% of GDP.

The World Bank raised its 2026 growth forecast for Nigeria to 4.3% in its October Africa update and expects 4.4% a year in 2027 and 2028. It also warned that spending ahead of the January 2027 elections could undo reform gains. Second-quarter growth came in at 4.43%, the fastest since early 2022.

## What we are watching

- The October Purchasing Managers'' Index, due early next week
- Pump prices, now that crude has spent a month above $100
- Whether the banking stocks keep falling while the index holds up
- The size of the 2027 budget proposal and its oil price assumption

## Sources

- Central Bank of Nigeria, gross external reserves data, October 2026
- CBN Nigerian Foreign Exchange Market closing rates and monthly turnover, October 2026, as reported by Nairametrics
- Nigerian Exchange Limited market data, week ended October 30, 2026
- Federal Executive Council briefing, October 28, 2026
- World Bank, Africa Economic Update, October 2026
- National Bureau of Statistics, GDP report, second quarter 2026
- Appropriation Act 2026', '2', '2026-10-30', null, array['Reserves', 'Naira', 'Equities', 'Budget']::text[], '{"author": "Dr Lilian Onose Okpeku", "figures": [{"label": "External reserves", "value": "$55.22bn", "when": "Oct 30", "dir": "up"}, {"label": "Naira, official market", "value": "?1,346", "when": "Oct 30 close", "dir": "up"}, {"label": "NGX All-Share Index", "value": "254,299", "when": "Oct 30, record close", "dir": "up"}, {"label": "October FX turnover", "value": "$5.25bn", "when": "Up 77.97% on September", "dir": "up"}]}'::jsonb, 'draft') on conflict (publication, slug) do nothing;

insert into public.cms_publications (publication, slug, title, dek, body_markdown, issue, published_on, reading_minutes, tags, metadata, status) values ('clear-signal', 'fuel-costs-bite-as-markets-pull-back', 'Fuel costs bite as markets pull back', 'Dangote raised its petrol gantry price to ?1,300 a litre and factories felt it in October. Stocks gave back ?3.52 trillion in a week while the government asked the Senate to approve new foreign borrowing.', '## The signal

Dangote Petroleum Refinery raised its petrol gantry price to ?1,300 a litre on November 3, up from ?1,215. That is a 7% jump in the price marketers pay before transport and their own margin. Pump prices usually follow within days.

The timing is awkward. Brent fell 9.2% to $94.11 a barrel on November 4, a day after the increase, so the crude price that drove it has already eased. Watch whether the refinery passes any of that relief back.

## Business activity slows a step

The Stanbic IBTC Purchasing Managers'' Index for October came in at 55.7, down from 56.4 in September. Any reading above 50 means activity is growing, and this is the ninth straight month above that line. Firms surveyed named higher fuel costs as a drag.

The Nigerian Economic Summit Group reported a similar picture. Power shortages and tight credit slowed business activity in October. A 23% policy rate still makes working capital expensive, even after September''s cut.

```chart
type: bar
title: Stanbic IBTC Nigeria PMI
unit: index
labels: September 2026, October 2026
series: PMI | 56.4, 55.7
note: A reading above 50 signals expansion.
source: Stanbic IBTC Bank, S&P Global
```

## Stocks give back ground

The NGX All-Share Index fell 2.13% this week to 248,877.22, a week after its record close. Investors lost ?3.52 trillion in market value. Thursday alone took 1.98% off the index.

The index is still up about 60% for 2026. A pullback after a record run is ordinary, and this one comes as pump prices rise and the government steps up its borrowing.

## Borrowing and the naira

On November 4 President Tinubu asked the Senate to approve ?10.79 trillion in external borrowing. Nigeria''s foreign debt already stands near $145 billion.

A new study by Uguru, published in a Central Bank of Nigeria journal, finds that budget deficits in Nigeria weaken the naira and push interest rates up with a delay. The study did not find a direct link from deficits to inflation, though a weaker naira raises the price of imported goods.

There is some offset on the revenue side. Tax reform lead Taiwo Oyedele said e-invoicing helped lift revenue to ?33 trillion over ten months.

The naira closed the week at ?1,349 on the official market, down 0.22%, on turnover of about $1.45 billion. On the parallel market the dollar sold for about ?1,400.

## Help for households

Public servants will receive a ?70,000 transport allowance for six months from November, and the federal government announced ?50,000 relief support. Both payments arrive as pump prices climb.

## What we are watching

- October inflation, due from the NBS on November 16. The petrol increase lands in November''s figures.
- The Monetary Policy Committee decision on November 24
- The Senate''s response to the borrowing request
- Whether Dangote adjusts its price after the fall in crude

## Sources

- Dangote Petroleum Refinery price notice, November 3, 2026, as reported by Nairametrics
- Stanbic IBTC Bank Nigeria PMI, October 2026
- Nigerian Economic Summit Group, business activity commentary, October 2026
- Nigerian Exchange Limited weekly market report, week ended November 6, 2026
- Presidency letter to the Senate on external borrowing, November 4, 2026
- Uguru, study of budget deficits, the exchange rate and interest rates in Nigeria, Central Bank of Nigeria journal, 2026, as reported in the Nigerian press
- ICE Brent futures, November 4, 2026
- CBN Nigerian Foreign Exchange Market data, week ended November 6, 2026', '3', '2026-11-06', null, array['Fuel', 'Business activity', 'Equities', 'Debt']::text[], '{"author": "Dr Lilian Onose Okpeku", "figures": [{"label": "Dangote petrol gantry price", "value": "?1,300/L", "when": "From Nov 3", "dir": "up"}, {"label": "Stanbic IBTC PMI", "value": "55.7", "when": "October 2026", "dir": "down"}, {"label": "NGX All-Share Index", "value": "248,877", "when": "Week ended Nov 6", "dir": "down"}, {"label": "Naira, official market", "value": "?1,349", "when": "Nov 6 close", "dir": "down"}]}'::jsonb, 'draft') on conflict (publication, slug) do nothing;

insert into public.cms_publications (publication, slug, title, dek, body_markdown, issue, published_on, reading_minutes, tags, metadata, status) values ('beyond-the-model', 'the-price-level-problem', 'The price level problem', 'Headline inflation fell to 14.63% in September, the lowest since 2020. Most Nigerians say life costs more than ever. Both statements hold, and the gap between them shapes the next six months of policy.', '## Key findings

- Headline inflation has fallen from 18.02% in September 2025 to 14.63% in September 2026 on the rebased NBS series. The price level has kept rising all the while. A basket that cost ?100,000 a year ago costs about ?114,630 today.
- Food inflation sits at 19.59%, five points above the headline rate. Food is what households buy most often, so it carries the most weight in how people judge the economy.
- People compare today''s prices with the prices they remember. For many Nigerians that memory runs back to before the 2023 fuel subsidy removal and currency unification, a reference point the economy will not return to.
- The Central Bank has room to keep easing. Its 23% policy rate sits more than eight points above inflation. The naira, fuel prices and election-year spending are the risks to that room.
- Businesses that price with this psychology in mind will keep more customers through 2027.

## 1. What the numbers say

The National Bureau of Statistics rebased the Consumer Price Index to 2024 this year. On the new series, headline inflation peaked in this window at 18.02% in September 2025 and has fallen in most months since. September 2026 came in at 14.63%, the lowest reading since October 2020.

The month-on-month numbers tell a softer story still. Prices rose 0.06% between August and September. Food prices fell 1.55% over the same month, helped by harvests and a stronger naira over the summer.

```chart
type: line
title: Headline inflation, year on year, %
unit: %
labels: Sep 25, Oct, Nov, Dec, Jan 26, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep 26
series: Headline inflation | 18.02, 16.05, 14.45, 15.15, 15.10, 15.06, 15.38, 15.69, 15.93, 15.91, 15.43, 15.39, 14.63
note: Rebased CPI series (2024 = 100). The September 2025 figure on the old basis was 20.98%.
source: National Bureau of Statistics
```

The path was uneven. Inflation fell fast in late 2025, crept back up through the first half of 2026 as the Iran conflict lifted oil prices, then eased again from July.

An inflation rate measures speed. It tells you how fast prices are rising compared with twelve months earlier. A fall from 18% to 14.63% means prices are climbing more slowly, and they are still climbing. Nothing in the September data says any price came down from a year ago in aggregate.

```chart
type: bar
title: What ?100,000 of the average basket costs, in naira
unit: ?
labels: September 2025, September 2026
series: Average basket | 100000, 114630
note: Illustration using the headline CPI change between September 2025 and September 2026.
source: AB Consulting calculation from NBS CPI data
```

## 2. How households judge prices

Households live with the price level, and the official figures report its rate of change. Behavioural economics explains why that gap shapes public mood so strongly.

### People compare with a reference point

Daniel Kahneman and Amos Tversky showed in 1979 that people judge outcomes as gains or losses from a reference point, and that losses weigh about twice as heavily as gains of the same size. For prices, the reference point is the price a person remembers paying.

Ask a trader in Wuse market or a commuter in Ikeja what a bag of rice or a litre of petrol should cost, and many will name a figure from before mid-2023. That was before the end of the petrol subsidy and before the exchange rate windows were unified. Prices then were low because of controls the economy has since dropped. Measured against that memory, every receipt today registers as a loss, whatever the inflation rate did last month.

### Frequent purchases dominate the picture

People form their sense of inflation from the things they buy most often. Food, transport and phone data come round every week, sometimes every day. Rent and school fees come round once or twice a year.

Food carries the heaviest weight in the Nigerian CPI basket, and food inflation is the stubborn part of the story. It stood at 19.59% in September 2026, only a little below the 20.16% of September 2025. Headline inflation fell more than three points over the same year. The part of the basket people see most often improved the least.

```chart
type: bar
title: Headline and food inflation, year on year, %
unit: %
labels: September 2025, September 2026
series: Headline | 18.02, 14.63
series: Food | 20.16, 19.59
source: National Bureau of Statistics
```

### Money illusion works in reverse

Eldar Shafir, Peter Diamond and Amos Tversky described money illusion in 1997: people think about money in naira amounts more readily than in real terms. A pay rise of 10% feels good even when prices rose 15%. The same habit works against a falling inflation rate. Nobody sees "14.63%" at the till. They see a bigger naira figure than the last time.

## 3. Incomes adjust in steps

Most workers get a pay adjustment once a year at best, when an employer or the government decides on one, while shop prices change weekly. Between adjustments, the gap between income and prices widens even when inflation slows.

The federal government has acknowledged that gap. From November, public servants receive a ?70,000 monthly transport allowance for six months, and the government has announced ?50,000 relief support. Payments like these ease the pressure for a season. They do not reset the reference point, because they arrive as top-ups rather than as permanent pay.

Private employers face the same arithmetic without a budget to lean on. For staff, the question is how far their pay has fallen behind the price level since 2023. A slower inflation rate does nothing to close a gap that already exists.

## 4. The policy read

### The Central Bank has room

The Monetary Policy Committee cut its rate by half a point to 26.5% in February, held it in May and July, then cut 350 basis points to 23% on September 22. With inflation at 14.63%, the real policy rate sits a little above eight points.

```chart
type: step
title: Monetary policy rate, %
unit: %
labels: Jan 26, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov 26
series: Policy rate | 27, 26.5, 26.5, 26.5, 26.5, 26.5, 26.5, 26.5, 23, 23, 23
source: Central Bank of Nigeria, MPC communiques
```

That cushion is wide by Nigerian standards. It gives the committee room to cut again at its November 24 meeting if October''s inflation figure, due on November 16, holds near September''s level. Cheaper credit would help the firms in the October PMI survey that named tight credit as a drag.

### The risks to that room

Three pressures could close it.

The naira had its worst single day since April 2025 on October 22, losing ?28 to close at ?1,365. It recovered within a week, and reserves of $55.22 billion give the Central Bank tools to defend it. A second bout of weakness would feed straight into import prices.

Fuel is moving the wrong way. Dangote raised its gantry price to ?1,300 a litre on November 3. Transport costs pass into food prices quickly, and food is the part of the basket households watch.

Election spending is the third. Voting begins on January 16, 2027. The World Bank''s October update warned that pre-election spending could undo reform gains. The 2026 budget already carries a deficit of 4.28% of GDP, and the President asked the Senate on November 4 to approve ?10.79 trillion in new external borrowing. A study published in a CBN journal this year found that Nigerian budget deficits weaken the naira and push interest rates up with a lag.

### Communication matters as much as the rate

Because households judge the price level, a central bank that only reports the rate will sound out of touch. Two practical steps would help. The NBS could publish a simple index of the price level for common household items alongside the inflation rate, so people can see where prices are stabilising. The CBN could explain its decisions with reference to food and transport costs, the prices people check.

## 5. What this means for businesses

Customers who judge prices against an old reference point punish increases more than they reward stability. Firms selling to households can use that.

Hold prices steady for longer and adjust in fewer, planned steps. A customer who sees the same price three months running starts to treat it as the new reference. Frequent small increases keep resetting the sense of loss.

When a price must rise, say why. Customers accept increases linked to a visible cost, such as fuel, more readily than unexplained ones.

Watch pack sizes with care. Shrinking a pack to hold a price works for a while. Once customers notice, the damage to trust lasts longer than a straight increase would have.

Plan for cheaper credit in 2027 without counting on it. If the MPC keeps cutting, working capital gets cheaper. If election spending weakens the naira, that path could pause.

## 6. What would change how it feels

Relief will come when food prices hold still long enough to become the new normal, and when incomes catch up with the level prices have already reached. Three months of near-zero food inflation month on month would do more for public mood than any headline figure. Wage settlements in the 2027 budget and in private firms will decide the second part.

## 7. What we are watching

- Food inflation month on month in the October and November CPI releases
- The MPC decision on November 24 and the tone of its communique
- The petrol pump price after Dangote''s November 3 increase
- The size of the 2027 budget deficit when it reaches the National Assembly in December
- The naira on the official and parallel markets through the campaign season

## Method

This report uses the National Bureau of Statistics'' rebased Consumer Price Index (2024 = 100) for all inflation comparisons, so figures before and after rebasing are not mixed. The basket illustration applies the twelve-month headline change to a notional ?100,000. Real policy rate is the policy rate less headline inflation in the same month. Behavioural findings are drawn from the published research listed below.

## Sources

- National Bureau of Statistics, Consumer Price Index releases, September 2025 to September 2026
- Central Bank of Nigeria, Monetary Policy Committee communiques, February, May, July and September 2026
- Central Bank of Nigeria, external reserves and NFEM data, October 2026
- Stanbic IBTC Bank Nigeria PMI, October 2026
- World Bank, Africa Economic Update, October 2026
- Appropriation Act 2026
- Kahneman, D. and Tversky, A. (1979). Prospect Theory: An Analysis of Decision under Risk. Econometrica, 47(2), 263 to 291.
- Shafir, E., Diamond, P. and Tversky, A. (1997). Money Illusion. Quarterly Journal of Economics, 112(2), 341 to 374.', '1', '2026-11-07', 14, array['Inflation', 'Behaviour', 'Monetary policy', 'Elections']::text[], '{"subtitle": "Why Nigeria''s falling inflation rate has yet to feel like relief, and what that means for policy, business and households in an election year", "author": "Dr Lilian Onose Okpeku", "role": "Head of Research & Insight", "image": "strategy-session-table.jpg", "figures": [{"label": "Headline inflation", "value": "14.63%", "when": "September 2026", "dir": "down"}, {"label": "Food inflation", "value": "19.59%", "when": "September 2026", "dir": "down"}, {"label": "Policy rate", "value": "23%", "when": "After 350bp cut", "dir": "down"}, {"label": "Real policy rate", "value": "+8.4 pts", "when": "23% less 14.63%", "dir": "flat"}]}'::jsonb, 'draft') on conflict (publication, slug) do nothing;

insert into public.cms_indicators (key, label, value, as_of, direction, good_direction, labels, series, source, note) values ('inflation', 'Headline inflation', '14.63%', 'Sep 2026', 'down', 'down', '["Sep 25", "Oct", "Nov", "Dec", "Jan 26", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep 26"]'::jsonb, '[18.02, 16.05, 14.45, 15.15, 15.1, 15.06, 15.38, 15.69, 15.93, 15.91, 15.43, 15.39, 14.63]'::jsonb, 'NBS', '') on conflict (key) do nothing;

insert into public.cms_indicators (key, label, value, as_of, direction, good_direction, labels, series, source, note) values ('naira', 'Naira per US$', '?1,349', 'Nov 6, 2026', 'down', 'down', '["Jan 1", "Jul 31", "Sep 30", "Oct 21", "Oct 22", "Oct 23", "Oct 30", "Nov 6"]'::jsonb, '[1446, 1369, 1329.5, 1337, 1365, 1370, 1346, 1349]'::jsonb, 'CBN NFEM', 'Lower is a stronger naira') on conflict (key) do nothing;

insert into public.cms_indicators (key, label, value, as_of, direction, good_direction, labels, series, source, note) values ('mpr', 'Policy rate', '23%', 'Since Sep 22', 'flat', 'down', '["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]'::jsonb, '[27, 26.5, 26.5, 26.5, 26.5, 26.5, 26.5, 26.5, 23, 23, 23]'::jsonb, 'CBN MPC', '') on conflict (key) do nothing;

insert into public.cms_indicators (key, label, value, as_of, direction, good_direction, labels, series, source, note) values ('reserves', 'External reserves', '$55.22bn', 'Oct 30, 2026', 'up', 'up', '["Jan", "Sep", "Oct"]'::jsonb, '[45.56, 54.93, 55.22]'::jsonb, 'CBN', '') on conflict (key) do nothing;

insert into public.cms_indicators (key, label, value, as_of, direction, good_direction, labels, series, source, note) values ('food', 'Food inflation', '19.59%', 'Sep 2026', 'down', 'down', '["Sep 25", "Sep 26"]'::jsonb, '[20.16, 19.59]'::jsonb, 'NBS', '') on conflict (key) do nothing;

insert into public.cms_indicators (key, label, value, as_of, direction, good_direction, labels, series, source, note) values ('pmi', 'Stanbic IBTC PMI', '55.7', 'Oct 2026', 'down', 'up', '["Sep", "Oct"]'::jsonb, '[56.4, 55.7]'::jsonb, 'Stanbic IBTC', '') on conflict (key) do nothing;

insert into public.cms_indicators (key, label, value, as_of, direction, good_direction, labels, series, source, note) values ('asi', 'NGX All-Share', '248,877', 'Nov 6, 2026', 'down', 'up', '["Oct 23", "Oct 30", "Nov 6"]'::jsonb, '[244956.94, 254299.49, 248877.22]'::jsonb, 'NGX', '') on conflict (key) do nothing;

insert into public.cms_indicators (key, label, value, as_of, direction, good_direction, labels, series, source, note) values ('gdp', 'GDP growth', '4.43%', 'Q2 2026', 'up', 'up', '["Q1 26", "Q2 26"]'::jsonb, '[3.89, 4.43]'::jsonb, 'NBS', '') on conflict (key) do nothing;

commit;

