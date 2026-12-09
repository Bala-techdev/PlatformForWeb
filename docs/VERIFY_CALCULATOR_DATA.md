# Calculator data requiring official verification

The calculator data is intentionally editable in `src/data/calculators/`. Values marked as placeholders are not confirmed current rules. `lastVerified: null` means Formzilo has not recorded an official verification date. Input bounds in these modules are interface guardrails, not official eligibility or lender/payroll limits. Confirm each relevant value against the current source, record the date, and update the data and this checklist together before describing a value as verified.

## Exam age eligibility

Verify every minimum/maximum age and every category relaxation in `src/data/calculators/age.js`. Limits can vary by recruitment cycle, post, cut-off date, age-reckoning convention, and eligibility documents; these examples are not universally applicable.

| Preset | Values requiring confirmation | Official starting point |
|---|---|---|
| UPSC CSE | Lower 21, upper 32; General 0, OBC-NCL 3, SC/ST 5, EWS 0, PwBD 10, Ex-Servicemen 5 years | [UPSC](https://upsc.gov.in/) |
| SSC CGL | Lower 18, upper 32; General 0, OBC-NCL 3, SC/ST 5, EWS 0, PwBD 10, Ex-Servicemen 3 years | [SSC](https://ssc.gov.in/) |
| SSC CHSL | Lower 18, upper 27; General 0, OBC-NCL 3, SC/ST 5, EWS 0, PwBD 10, Ex-Servicemen 3 years | [SSC](https://ssc.gov.in/) |
| IBPS PO | Lower 20, upper 30; General 0, OBC-NCL 3, SC/ST 5, EWS 0, PwBD 10, Ex-Servicemen 5 years | [IBPS](https://www.ibps.in/) |
| IBPS Clerk | Lower 20, upper 28; General 0, OBC-NCL 3, SC/ST 5, EWS 0, PwBD 10, Ex-Servicemen 5 years | [IBPS](https://www.ibps.in/) |
| RRB NTPC | Lower 18, upper 33; General 0, OBC-NCL 3, SC/ST 5, EWS 0, PwBD 10, Ex-Servicemen 3 years | [RRB Chandigarh](https://www.rrbcdg.gov.in/) |
| TNPSC Group 4 | Lower 18, upper 32; all listed category relaxations currently 0 | [TNPSC](https://www.tnpsc.gov.in/) |
| TNPSC Group 1 | Lower 21, upper 34; all listed category relaxations currently 0 | [TNPSC](https://www.tnpsc.gov.in/) |
| NEET UG | Lower 17, upper 25; all listed category relaxations currently 0 | [NEET/NTA](https://neet.nta.nic.in/) |

Also verify the generic default cut-off date (`2026-01-01`) in `AGE_DEFAULTS`. It is only an editable sample date and must not be presented as an exam deadline.

## CGPA conversion

Check applicability, scale, and rounding requirements for each selected formula in `src/data/calculators/cgpa.js`. The CBSE `CGPA × 9.5` and VTU-style `((CGPA − 0.75) × 10)` equations are shown as selectable examples; confirm the current institution circular and whether it applies to the student’s programme and cohort. The simple multiplier and custom multiplier are user-selected, not official defaults. `CGPA_LIMITS` contains interface bounds for multiplier and credits, not university rules. Do not treat any formula as universal.

## Education loan

The starting loan amount (`₹15,00,000`), annual rate (`10%`), course duration (4 years), moratorium (12 months), and repayment tenure (10 years) in `educationLoan.js` are Formzilo scenario placeholders, not lender rates or terms. The interest rate, course length, moratorium, repayment tenure, processing fee, and optional additional payment are editable user inputs. Verify the lender’s accrual method, day-count convention, capitalization timing, repayment schedule, fee handling, floating-rate resets, and prepayment rules against the sanction letter. The tax-benefit note in the UI is informational only; verify current Income Tax rules and eligibility from [Income Tax Department guidance](https://www.incometax.gov.in/). The formula’s simple-interest moratorium model is an explicit illustration and may not match a lender’s calculation.

## Government salary

Verify all starting cells, allowance rates, and example posts in `src/data/calculators/salary.js` before use as official pay data:

- The Level 1–18 starting basic-pay figures are illustrative pay-matrix values. Confirm the current applicable pay matrix and cell for the specific department/post.
- The default DA rate is `0%` as an unverified placeholder, not a current government DA order.
- HRA defaults for X/Y/Z (`24% / 16% / 8%`) and transport allowance defaults (`₹3,600 / ₹1,800 / ₹1,800`) are placeholders. Confirm current orders, city classification, pay-level eligibility, and any DA linkage.
- The default NPS employee percentage (`10%`) and calculation base (basic plus DA) must be checked for the employee’s scheme and service category.
- SSC CGL Levels 4 and 6 and TNPSC Group 4 Level 8 are illustrative post examples only. Confirm the actual post, pay level, recruitment notice, and current pay rules.
- Check applicable CGHS, CGEGIS, licence fee, professional-tax, and other deductions separately. Income tax is not calculated by this tool.
- `SALARY_LIMITS` contains editable input guardrails only; it is not an authoritative maximum salary, allowance, or deduction table.

The source field links to the [Department of Expenditure](https://doe.gov.in/), but a landing-page URL does not verify each listed figure. Also review any future pay-commission or government-order changes before updating defaults.

## SIP illustration

The default annual return (`10%`) and inflation (`5.5%`) in `src/data/calculators/sip.js` are scenario placeholders, not forecasts or recommendations. The user-editable return range (`1–30%`) and duration (`1–40 years`) are calculator input ranges only. The monthly contribution timing, annual step-up range (`0–50%`), inflation input range (`0–30%`), and formula examples are editable in `sip.js`; these bounds are application guardrails, not investment rules. Confirm the monthly contribution timing, annual step-up convention, inflation assumption, and any calculation example before reuse. No return is guaranteed, and this tool does not recommend an investment product.
