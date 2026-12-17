export const CALCULATOR_EDITORIAL = {
  'age-eligibility': {
    lastVerified: '2026-12-08',
    sections: [
      {
        heading: 'What an age eligibility check can tell you',
        paragraphs: [
          'An exam age check compares your date of birth with the exact cut-off date printed in a recruitment notification. Subtracting birth year from the current year is unreliable because a birthday may not have occurred yet, or the notice may reckon age on a past/future date. This calculator counts complete calendar years, months, and days against your selected minimum and maximum age window.',
          'The presets reflect standard baseline exam norms and are not official guarantees. Always edit the cut-off date, age limits, and relaxation fields to match the active official notification before relying on the result.',
        ],
      },
      {
        heading: 'Exact date arithmetic and formula',
        paragraphs: [
          'Age is computed by subtracting birth year, month, and day from the cut-off year, month, and day, borrowing calendar months or years when negative. For whole-year limits, the latest eligible birth date shifts the cut-off back by the minimum age; the earliest is one day after shifting back by one year above the maximum age.',
          'Example: for a 1 August 2026 cut-off and 32-year cap, someone born on 2 August 1994 is 31 on the cut-off, whereas someone born on 1 August 1994 has completed 32 years. Leap-day birthdays and special clauses follow the issuing authority’s interpretation.',
        ],
      },
      {
        heading: 'Worked example, relaxation, and practical checks',
        paragraphs: [
          'Born 15 March 1998 with a 1 August 2026 cut-off gives 28 years, 4 months, and 17 days—eligible under an 18–30 window. Adding a 3-year category relaxation raises the effective upper limit to 33. Confirm whether relaxations can be combined before entering extra years.',
          'Read the notice’s “age reckoning” clause rather than third-party summaries. Verify whether the upper limit is inclusive, compare “not born earlier/later than” boundary dates, and enter your birth date from your Class 10 / Matriculation certificate.',
        ],
      },
      {
        heading: 'Common mistakes and responsible use',
        paragraphs: [
          'Common mistakes include selecting an exam preset without checking its notification year, applying OBC-NCL or EWS relaxation without verifying central/state certificate rules, using a general post cap for a narrower technical post, or treating the illustrative “days until limit” readout as an official deadline extension.',
          'This tool is a transparent date calculator and educational guide, not legal or recruitment advice. Always verify boundary cases, leap-day conventions, and post-specific clauses directly against the issuing authority’s official notification.',
        ],
      },
      {
        heading: 'How to find the correct cut-off date and enter relaxations',
        paragraphs: [
          'Open the official notification PDF and search for “Age Limit” or “Crucial Date for Age Reckoning.” For example, UPSC Civil Services (CSE) notifications commonly reckon age as of 1 August of the examination year, whereas SSC CGL/CHSL notifications often specify 1 January or 1 August depending on the recruitment cycle. Enter your exact Date of Birth as printed on your Class 10 / Matriculation certificate in Input 1, and enter that notification’s cut-off date in Input 2.',
          'Next, select your category (General/EWS, OBC-NCL, SC/ST) or enter extra relaxation years in the custom field only if the active notice explicitly permits combining concessions (for example, PwBD + SC/ST or Ex-Servicemen service credit). Review the upper-age boundary and birth-date window carefully before submitting your application. The output card immediately displays your exact age in complete years, months, and days, your effective upper-age limit, and the earliest and latest eligible birth-date boundaries for quick verification against the notice.',
        ],
      },
    ],
    faqs: [
      { question: 'Which date should I enter as the cut-off?', answer: 'Use the exact age-reckoning date printed in the active official notification, not today’s date or the application closing date unless the notice says they are the same.' },
      { question: 'What if my birthday is on the exact cut-off date?', answer: 'Compare your birth date against the notification’s “not born earlier than” and “not born later than” clause. Most Indian notifications treat reaching the minimum age on the cut-off date as eligible, while upper-age boundaries depend on whether the wording says “must not have attained” or “must not exceed.”' },
      { question: 'How do I combine category relaxation with PwBD relaxation?', answer: 'Check the notification’s Age Relaxation table first. Many central exams (such as UPSC/SSC) allow adding PwBD relaxation on top of OBC/SC/ST limits (e.g., 10 + 3 = 13 yrs for PwBD OBC, or 10 + 5 = 15 yrs for PwBD SC/ST), whereas some state posts cap total relaxation. Enter the verified combined years in the custom relaxation field.' },
      { question: 'Are the exam presets official?', answer: 'No. The presets are not official determinations. They reflect standard baseline exam rules and central/state relaxation norms; edit any field to match a specific recruitment notice and confirm the active official notification before using the result.' },
      { question: 'How is the upper-age birth-date boundary calculated?', answer: 'The date interval includes candidates who have reached the maximum age but have not yet had the birthday that would take them beyond it. The displayed dates make that calculation visible.' },
      { question: 'Does the calculator decide whether my category certificate is valid?', answer: 'No. It only adds the years you enter. Certificate format, validity date, subcategory, and whether relaxations can be combined are determined by the notification.' },
      { question: 'What about a 29 February birthday?', answer: 'Leap-day age conventions can be interpreted differently by authorities. The calculator uses calendar-date arithmetic; follow the notice or obtain written guidance for boundary cases.' },
    ],
  },
  cgpa: {
    lastVerified: '2026-12-08',
    sections: [
      {
        heading: 'What CGPA conversion means',
        paragraphs: [
          'CGPA is a grade-point average on a scale chosen by an institution. A percentage is a different representation of academic performance. There is no single conversion rule that every university, employer, scholarship, or application portal must accept. This calculator exposes several commonly requested formulas and the inputs behind them so a student can reproduce the rule stated by their own institution. It also includes a credit-weighted method for combining semester grade-point averages rather than taking an unweighted mean.',
          'Choose the grading scale shown on your transcript, the direction of conversion, and the exact formula the receiving organization requires. The four formula options are not interchangeable. The CBSE rule uses CGPA multiplied by 9.5; a simple multiplier uses CGPA multiplied by 10; the VTU-style expression subtracts 0.75 before multiplying by 10; a custom multiplier lets you enter another institution’s stated factor. Confirm whether the formula applies to your programme and cohort before submitting a result.',
        ],
      },
      {
        heading: 'Formula and worked example',
        paragraphs: [
          'For CGPA to percentage, the selected equations are: CBSE percentage = CGPA × 9.5; simple percentage = CGPA × 10; VTU-style percentage = (CGPA − 0.75) × 10; custom percentage = CGPA × your multiplier. For the reverse direction, the calculator algebraically reverses the chosen equation. Example: a 7.8 CGPA on a 10-point scale becomes 74.10% using the CBSE multiplier, 78.00% using the simple multiplier, and 70.50% under the displayed VTU-style expression. The different outputs illustrate why the official formula matters.',
          'If you enter semester SGPAs and credits, weighted CGPA = sum(SGPA × credits) ÷ sum(credits). For example, semester SGPA values 8.0 and 7.0 with 20 and 24 credits produce (8 × 20 + 7 × 24) ÷ 44 = 7.4545. The calculator then applies the selected conversion formula to this result. A plain arithmetic average would be 7.5, which is not the same because the semesters carry different credit weights.',
        ],
      },
      {
        heading: 'Using the calculator and understanding its limits',
        paragraphs: [
          'Enter a value within the selected scale, such as 0 to 10 for a 10-point system or 0 to 4 for a 4-point system. When adding semesters, enter each SGPA and its positive credit count from the transcript. A missing credit value is not silently treated as one. The table shows each semester’s credit points and the overall weighted result. The chart is a compact visual comparison; the numeric result and statement PDF remain the authoritative display for this tool.',
          'Use the conversion statement PDF as a working aid, not as a replacement for a transcript, grade card, or official conversion certificate. Some institutions issue an official formula, while others require a certificate from the registrar or controller of examinations. Ask the destination employer or admissions office whether it wants a rounded percentage, the unrounded computed value, or the institution’s own certificate. If the instructions do not state a formula, contact the institution rather than choosing whichever equation produces a preferred result.',
        ],
      },
      {
        heading: 'Rounding, common mistakes, and tips',
        paragraphs: [
          'The calculator keeps extra precision during weighted calculations and rounds only the displayed percentage to two decimal places. Do not round every semester before computing the weighted CGPA; doing so can accumulate small errors. Do not mix a 4-point GPA with a multiplier intended for a 10-point system without written instructions, and do not assume that “CGPA” always means the same grading scale. Some transcripts report a percentage directly, while others list grade points, letter grades, credits, and cumulative averages separately.',
          'A useful checklist is to copy the scale exactly as printed, identify the requested conversion rule, preserve the unrounded number for your notes, and confirm the receiving form’s precision requirement. When you use a custom multiplier, enter the published factor—not a value reverse-engineered from a friend’s result. Your inputs stay in this browser unless you explicitly copy, download, or share them. No institution is contacted, and Formzilo does not certify academic records or determine admission eligibility.',
        ],
      },
    ],
    faqs: [
      { question: 'Which formula should I choose?', answer: 'Use only the formula stated by your university, employer, or application instructions. If none is provided, ask the issuing institution or destination organization rather than guessing.' },
      { question: 'Can I use the CBSE formula on every grading scale?', answer: 'The stated rule is CGPA × 9.5. Whether it applies outside the specific context named by the authority is not assumed here; verify its applicability.' },
      { question: 'Why is a credit-weighted CGPA different from a simple average?', answer: 'A weighted calculation gives each semester influence in proportion to its credits. The ordinary average gives every semester equal weight regardless of workload.' },
      { question: 'How many decimal places should I submit?', answer: 'Follow the form or notification. This page displays a rounded value for readability while keeping additional precision during the calculation.' },
      { question: 'Is the downloaded statement an official certificate?', answer: 'No. It is a locally generated calculation summary and is not issued, signed, or certified by a university.' },
      { question: 'Why does my university’s percentage differ from this calculator?', answer: 'Universities use different conversion rules such as CGPA × 9.5, (CGPA − 0.75) × 10, CGPA × 10, or custom linear offsets. If you pick a preset that does not match your transcript’s printed rule, the percentage will differ.' },
      { question: 'Can I convert a 4-point CGPA?', answer: 'Yes. Select the 4-point scale mode or enter your institution’s published custom formula instead of applying a 10-point multiplier like × 9.5 to a 4-point GPA.' },
      { question: 'Does a conversion statement PDF help with job applications?', answer: 'It helps you keep a neat local breakdown of semester SGPA, credits, and the exact formula you used while filling forms, though employers still require your official marksheet or university conversion letter for verification.' },
    ],
  },
  'education-loan': {
    lastVerified: '2026-12-08',
    sections: [
      {
        heading: 'What an EMI illustration includes',
        paragraphs: [
          'An equated monthly instalment (EMI) is a fixed scheduled payment for a repayment balance and term, when the lender uses a standard monthly reducing-balance method. Education loans often include a study period and a moratorium in which regular principal repayments are deferred. Interest may be serviced during that period or added to the balance under the lender’s terms. Because institutions calculate accrual, subsidies, fees, repayment starts, and rate changes differently, this page is an illustration of clearly stated assumptions—not a quote from a bank.',
          'Enter the amount borrowed, annual interest rate, course duration, post-course moratorium, repayment tenure, and processing-fee percentage. Select whether simple interest accrued during the course and moratorium is paid as it accrues or added to the opening repayment balance. The model calculates simple, non-compounded interest on the original principal during this deferred period. Actual lenders may use a different day-count convention, capitalize at different dates, or apply a floating rate; check the sanction letter and repayment schedule.',
        ],
      },
      {
        heading: 'Formula and worked example',
        paragraphs: [
          'For repayment, the monthly rate r = annual rate ÷ 12 ÷ 100 and n is the number of monthly instalments. EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1). When r is zero, the balance is divided evenly by n. Deferred simple interest in this model = original principal × annual rate ÷ 100 × deferred months ÷ 12. If capitalized, that interest is added once to the repayment opening balance; if serviced, the principal remains unchanged and those interest payments are included in total cash paid.',
          'Example with a ₹10,00,000 principal, 8% annual rate, 2 study years, a 6-month post-course moratorium, and a 10-year repayment: 30 deferred months accrue ₹10,00,000 × 0.08 × 30 ÷ 12 = ₹2,00,000 simple interest. If paid during the moratorium, repayment begins on ₹10,00,000 and the EMI is calculated over 120 months. If capitalized, repayment begins on ₹12,00,000 and the EMI rises. The example is arithmetic only; it is not a market-rate claim.',
        ],
      },
      {
        heading: 'Reading the schedule and optional prepayment',
        paragraphs: [
          'The schedule separates study and moratorium months from repayment months. During the deferred period, each row displays simple interest for that month and the modeled balance. Repayment rows divide each payment into interest and principal; the outstanding balance falls as principal is repaid. A processing fee is shown separately and included in the total-payable estimate. The fee may be charged upfront or financed by a lender, so this illustration does not presume it changes the loan principal.',
          'The optional extra monthly payment is applied on top of the standard calculated EMI in each repayment month. The comparison reports estimated interest and months saved against the same loan without extra payments. It assumes there is no prepayment penalty, payment holiday, rate reset, or change in fees. Ask the lender whether extra payments reduce principal immediately, whether they shorten the tenure or lower future instalments, and whether a charge applies. The tax note is informational only; eligibility and current Income Tax provisions must be checked independently.',
        ],
      },
      {
        heading: 'Common mistakes and responsible use',
        paragraphs: [
          'Do not compare loans using only the EMI. A longer tenure can lower a monthly instalment while increasing total interest. Include the complete course period and moratorium, distinguish interest paid monthly from interest capitalized, and compare the processing fee and lender-specific charges separately. Do not assume the annual rate remains fixed when the loan is floating-rate, and do not treat an education-loan subsidy as guaranteed without checking eligibility, application windows, and the bank’s written confirmation.',
          'Rates and fees are entered by you and are not fetched from a lender or sent to Formzilo. If you share a link, its query string contains the values you entered, so review that link before sending it. This page does not recommend borrowing, compare products, assess affordability, or provide tax, legal, or financial advice. Use the lender’s official amortization statement as the source of truth. If your offer uses daily accrual, quarterly capitalization, a changing rate, or a payment holiday, ask the lender for a statement that reflects those exact terms.',
        ],
      },
    ],
    faqs: [
      { question: 'Is the interest during the course compounded?', answer: 'This model uses simple interest on the original principal over the selected study and moratorium months. A lender may use a different accrual or capitalization method.' },
      { question: 'What does “capitalize interest” mean here?', answer: 'The model adds all deferred-period simple interest to the balance once when repayment begins, then calculates EMI on that larger balance.' },
      { question: 'Does total payable include the processing fee?', answer: 'Yes. The estimate adds the entered fee to payments and interest, but does not assume the fee is financed into principal.' },
      { question: 'Does the extra payment include a prepayment penalty?', answer: 'No. The illustration assumes no penalty and applies extra money directly to repayment. Confirm the lender’s rules before making a payment.' },
      { question: 'Can I claim a tax deduction for this interest?', answer: 'This calculator does not assess tax. Verify current Income Tax rules, eligibility, documentation, and applicable time limits with official guidance.' },
      { question: 'Does the moratorium interest capitalize?', answer: 'Only if you choose the capitalization option in the calculator or if your lender’s sanction terms add unpaid study-period interest to the opening repayment principal. Servicing simple interest monthly during the study period avoids capitalization.' },
      { question: 'Can I prepay during the moratorium?', answer: 'Many education loan schemes allow voluntary interest payments or partial prepayments during the study and moratorium window without penalty, which lowers the balance entering EMI repayment. Check your sanction letter for exact rules.' },
      { question: 'How is simple interest during the study period calculated?', answer: 'This illustration uses Original Principal × (Annual Rate ÷ 100) × (Study + Moratorium Months ÷ 12). Actual bank statements may accrue daily on disbursed tranches.' },
    ],
  },
  'government-salary': {
    lastVerified: '2026-12-08',
    sections: [
      {
        heading: 'What an in-hand salary estimate represents',
        paragraphs: [
          'A government pay estimate begins with basic pay and adds allowances before subtracting employee contributions and other deductions. Gross salary is not the same as the amount credited to a bank account. Posting location, pay level, government orders, leave, accommodation, pension choice, insurance, tax withholding, and personal deductions can all affect an actual payslip. This calculator presents those components separately so an aspirant can understand how assumptions change a rough monthly estimate.',
          'The pay-level menu uses standard 7th CPC entry cells, and the DA, HRA, transport allowance, and NPS fields are pre-filled with common baseline values. Every field remains editable, so you can match the active government order, city class, and payslip. A pay level by itself does not identify a particular post or the candidate’s actual basic pay; employees advance through cells and may receive other admissible elements. The calculator does not fetch current orders and does not infer a future pay commission or salary revision.',
        ],
      },
      {
        heading: 'Formula and worked example',
        paragraphs: [
          'The model uses: DA = basic pay × DA percentage ÷ 100; HRA = basic pay × HRA percentage ÷ 100; gross = basic pay + DA + HRA + transport allowance. Employee NPS contribution = (basic pay + DA) × contribution percentage ÷ 100. Total deductions = NPS + other deductions + manually entered professional tax + manually entered income-tax withholding. Net in-hand estimate = gross − total deductions. Annual figures multiply the corresponding monthly figure by 12 and assume the same amount every month.',
          'For an arithmetic example, suppose basic pay is ₹30,000, DA is 10%, HRA is 8%, transport allowance is ₹1,000, NPS is 10% of basic plus DA, and other deductions are ₹500. DA is ₹3,000, HRA is ₹2,400, gross is ₹36,400, and NPS is ₹3,300. With no other manual tax entries, total deductions are ₹3,800 and estimated in-hand pay is ₹32,600. These percentages are example inputs only; they are not a statement of current government rates.',
        ],
      },
      {
        heading: 'Using city classes and manual entries',
        paragraphs: [
          'Select the city class stated in the current rules for the employee’s posting, then verify the applicable HRA rate. The X, Y, and Z labels are included as a calculator input convention; an employee should not infer classification from city size or familiarity. Enter transport allowance as a monthly amount, and adjust it if the post, pay level, disability entitlement, or location changes eligibility. Manually entered professional tax and income-tax amounts are deductions only; the calculator does not compute either tax.',
          'The pay-level menu offers standard 7th CPC entry cells, with an option to type a different basic salary. Use the value shown on the relevant recruitment notice or payslip rather than assuming every recruit starts at the matrix minimum. If an exam post preset is added later, treat it as a starting point and confirm it against the recruiting organization’s current notice. The pay commission and allowance orders can change, so date and source matter as much as the numeric input.',
        ],
      },
      {
        heading: 'Common mistakes and responsible use',
        paragraphs: [
          'Common errors include treating gross pay as take-home pay, applying a percentage to the wrong base, forgetting that NPS in this model is based on basic plus DA, using a city HRA rate from an outdated order, and entering annual tax as a monthly deduction. Check whether a deduction is employee-paid or government-paid, whether an allowance is taxable, and whether the applicable policy uses a different calculation base. This tool makes its formula visible but does not claim that every department follows the same set of assumptions.',
          'No income tax is computed. Enter a tax-withholding amount only if you already have a monthly figure from a valid source, and do not use this illustration to file a return or make a financial decision. The official pay matrix, department circular, appointment terms, and actual payslip take precedence. Confirm current DA, HRA, and deduction values against the applicable government order before relying on the estimate. The calculator stores entries only in this browser and never sends them to a salary database or employer.',
        ],
      },
    ],
    faqs: [
      { question: 'Are these pay levels and allowance rates current?', answer: 'The pay levels use standard 7th CPC entry cells. DA, HRA, transport allowance, and deductions are editable baseline values, so adjust them to match your active government order or payslip. Check the Department of Expenditure and your recruiting department’s current documents.' },
      { question: 'Does the calculator compute income tax?', answer: 'No. It accepts a manually entered monthly tax-withholding amount and does not calculate tax liability or provide tax advice.' },
      { question: 'How is NPS calculated?', answer: 'For this estimate only, the entered employee percentage is applied to basic pay plus DA. Confirm the actual contribution basis and applicable scheme rules.' },
      { question: 'Does the city class decide my HRA automatically?', answer: 'No. You select a class and enter the rate. Confirm the employee’s posting classification and current rate in the relevant official order.' },
      { question: 'Why can my payslip differ from this result?', answer: 'Actual pay can include or omit allowances and deductions based on post, location, service, orders, tax, leave, housing, and personal elections.' },
      { question: 'Which pay level should I select for a Group C post?', answer: 'Many Central Government Group C posts (such as SSC MTS, LDC, or Constable roles) start around Pay Level 1 to Level 4 in the 7th CPC matrix, while Group C/B posts like CGL Tax Assistant or Inspector range from Level 4 to Level 7. Always match the exact Pay Level printed on your recruitment notification.' },
      { question: 'Does DA apply to NPS contribution?', answer: 'Yes. Under the standard NPS Tier-I contribution rule modeled here, the employee contribution percentage is calculated on (Basic Pay + Dearness Allowance), not Basic Pay alone.' },
      { question: 'Why is my in-hand salary lower than the pay matrix cell value?', answer: 'The pay matrix cell shows only Basic Pay before allowances and deductions, or people confuse Gross Pay (Basic + DA + HRA + TA) with Net In-Hand Pay after subtracting NPS, Professional Tax, CGHS/CGEGIS, and Income Tax TDS.' },
    ],
  },
  sip: {
    lastVerified: '2026-12-08',
    sections: [
      {
        heading: 'What a monthly contribution illustration shows',
        paragraphs: [
          'A systematic investment plan (SIP) is a way some investment products accept recurring contributions. This calculator is a general arithmetic illustration of regular monthly contributions under a constant assumed rate. It does not identify or recommend a fund, broker, account, product, or investment strategy. Actual market returns vary, can be negative, and do not arrive in a smooth monthly pattern. The return input is a scenario chosen by the user, not a forecast or promise.',
          'Enter the contribution, an annual return assumption, a duration, and optionally an annual contribution step-up. The model assumes each monthly contribution is made at the beginning of the month and then grows at a fixed monthly rate. This timing convention matches the annuity-due version of the formula shown below; a real provider may debit on a different day. The optional inflation adjustment converts the future amount into a present-value illustration using the inflation percentage you enter.',
        ],
      },
      {
        heading: 'Formula and worked example',
        paragraphs: [
          'For a fixed monthly contribution P, monthly rate i = annual return ÷ 12 ÷ 100, and n = number of months, future value FV = P × (((1 + i)^n − 1) ÷ i) × (1 + i). When i is zero, FV = P × n. The final (1 + i) factor assumes contributions happen at the beginning of each month. For a step-up, the calculator loops over each month, increases the contribution by the selected percentage at each new year, adds that month’s contribution at the start, then applies monthly growth.',
          'Example without a step-up: ₹5,000 each month for 12 months at a hypothetical 12% annual return uses i = 0.01 and n = 12. Applying the formula yields approximately ₹63,412, while the amount contributed is ₹60,000; the illustrative difference is approximately ₹3,412. The precise displayed amount follows the monthly iteration and rounding at output. At a 0% assumption, the result is exactly the total contribution. The example is not a historical or expected return.',
        ],
      },
      {
        heading: 'Step-up and inflation assumptions',
        paragraphs: [
          'With an annual step-up, the monthly contribution increases at the start of each new 12-month period. For example, a 10% step-up changes a ₹5,000 monthly contribution to ₹5,500 from year two, then ₹6,050 from year three. The year table lists total contributions, cumulative invested amount, estimated value, and the difference between value and contributions. This lets you inspect the inputs rather than relying only on a headline maturity figure.',
          'Inflation adjustment divides the modeled future value by (1 + inflation rate)^years. If the inflation assumption is 5%, a value at the end of ten years is divided by 1.05^10 to express one simplified present-value comparison. Inflation differs across household expenses and time periods; this single rate cannot represent an individual’s cost of living. The default 5.5% inflation rate is an illustrative baseline and can be changed or switched off.',
        ],
      },
      {
        heading: 'Common mistakes and responsible use',
        paragraphs: [
          'Do not treat a constant annual percentage as a guaranteed return, compare it directly with a bank deposit without considering product risks, or assume that a longer horizon removes the possibility of loss. Fees, taxes, missed instalments, changing contributions, market volatility, and the date of each debit are not modeled. A step-up percentage is an input about future contributions, not an instruction to invest more. Review the total invested amount separately from estimated returns.',
          'The result is sensitive to the assumed rate, so try several clearly labeled scenarios rather than selecting a number because it produces a desired outcome. The included inflation assumption is also only an illustration. This page does not provide personalized recommendations, select investments, or connect to financial services. It is not investment advice. Consult official product documents and an appropriately qualified professional if you need help evaluating risks or a regulated financial decision.',
        ],
      },
    ],
    faqs: [
      { question: 'Are the displayed returns guaranteed?', answer: 'No. Returns are not guaranteed. The result is a mathematical illustration under a constant user-entered rate, not a forecast.' },
      { question: 'When is each monthly contribution assumed to be made?', answer: 'At the beginning of each month, so each contribution receives one month of modeled growth. A provider’s actual debit timing may differ.' },
      { question: 'How does the annual step-up work?', answer: 'The monthly contribution increases by the selected percentage at the start of each new 12-month year, then stays at that level for that year.' },
      { question: 'What does the inflation-adjusted amount mean?', answer: 'It divides the estimated future value by the selected constant inflation factor for the chosen duration. It is a simplified present-value comparison, not a personal inflation forecast.' },
      { question: 'Is this investment advice or a product recommendation?', answer: 'No. The calculator does not recommend any investment, fund, broker, or product. Returns are not guaranteed, and this is not investment advice.' },
      { question: 'What is a realistic return assumption?', answer: 'Because market-linked returns fluctuate and can be negative in any year, many learners test a conservative range (such as 8% to 12% p.a.) side by side rather than relying on a single optimistic rate.' },
      { question: 'How does inflation adjustment work?', answer: 'It discounts the future maturity value by (1 + inflation rate)^years so you can see what that future corpus might represent in today’s purchasing power under a constant assumed inflation rate.' },
      { question: 'Can I use this for a goal-based plan?', answer: 'Yes. You can test different monthly contribution amounts, horizons, and annual step-up percentages to see how much regular saving contributes versus assumed compounding, while keeping in mind that real returns vary.' },
    ],
  },
};
