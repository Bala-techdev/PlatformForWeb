// F4 safe-mode editorial guides for the six international passport/visa photo routes.
// Intentionally omits unverified numeric dimensions, KB/MB caps, DPI mandates, and
// guarantees; directs users to the active primary authority page and manual entry.

export const INTERNATIONAL_KIT_CONTENT = [
  {
    path: '/australia-photo-resizer',
    intro:
      'Prepare an image file locally for Australian passport (DFAT) or Department of Home Affairs ImmiAccount submissions without uploading sensitive portraits. Check the active Australian authority guidance for your exact passport or visa subclass first, then enter those target values manually.',
    steps: [
      'Confirm whether you are lodging an Australian passport request through DFAT (passports.gov.au) or a visa subclass upload inside ImmiAccount (online.immi.gov.au).',
      'Open the latest photo guideline or document checklist shown for your exact subclass and note any pixel, file-size, expression, or lighting instructions.',
      'Select your portrait inside the manual workspace, enter the verified settings from the official page, and crop carefully without stretching.',
      'Inspect the exported copy at full zoom for natural tones, unobstructed eyes, and zero harsh shadow casts before uploading to ImmiAccount or printing.',
    ],
    whyRejected: [
      {
        reason: 'Using generic visa templates instead of your specific ImmiAccount subclass checklist',
        detail:
          'Student, visitor, skilled, and citizenship workflows can show different attachment instructions inside ImmiAccount. Always follow the prompt attached to your own application.',
      },
      {
        reason: 'Over-edited portraits or aggressive background replacement',
        detail:
          'Heavy smoothing filters, artificial skin retouching, or jagged hair-edge cutouts can trigger automated likeness checks during Australian identity review.',
      },
      {
        reason: 'Reflections, glare, or deep shadows from overhead indoor bulbs',
        detail:
          'Standing directly beneath a ceiling tube light casts shadows beneath the brow and chin. Indirect front-facing daylight yields a far cleaner starting capture.',
      },
    ],
    beforeUpload: [
      'Cross-check active DFAT rules on https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines before finalizing any file.',
      'Confirm whether you need a digital attachment for ImmiAccount or physical prints for an in-person lodgement office.',
      'Keep an untouched original capture so you can re-crop cleanly if a consular officer requests an adjusted framing.',
    ],
    mistakes: [
      {
        mistake: 'Uploading screenshots of an old printed passport photograph.',
        fix: 'Start from a fresh, direct camera capture rather than photographing glossy paper prints, which add glare and moiré patterns.',
      },
      {
        mistake: 'Mixing up DFAT passport guidelines with ImmiAccount visa attachment fields.',
        fix: 'Read the specific ImmiAccount upload slot description when lodging a visa; use passports.gov.au rules strictly for Australian passport renewals or applications.',
      },
      {
        mistake: 'Applying social-media beauty filters before resizing.',
        fix: 'Disable portrait blur and retouch modes so natural facial features remain unaltered.',
      },
    ],
    deviceTips: {
      phone: [
        'Use the rear camera rather than the wide-angle selfie lens to avoid subtle facial perspective distortion.',
        'Stand facing a shaded window with a plain light surface behind you and turn off camera flash.',
      ],
      laptop: [
        'Open your ImmiAccount document checklist in one browser tab and Formzilo in another to copy exact limits accurately.',
        'Review hair edges and eye clarity at 100% zoom before confirming your upload.',
      ],
    },
    featuredGuides: [
      {
        to: '/blog/how-to-take-passport-photo-at-home',
        label: 'Taking a Clean Portrait Photo at Home',
        description: 'Even window lighting, neutral stance, and avoiding lens distortion.',
      },
      {
        to: '/blog/difference-between-dpi-and-pixels',
        label: 'Understanding Pixels vs. DPI Metadata',
        description: 'Check how print density differs from digital upload resolution.',
      },
    ],
    faqs: [
      {
        question: 'Where do I confirm the current Australian passport photo rules?',
        answer:
          'Check the official Australian Passport Office guideline page at passports.gov.au before preparing your file, as DFAT updates guidance independently of third-party tools.',
      },
      {
        question: 'Is DFAT passport lodgement the same as ImmiAccount visa upload?',
        answer:
          'No. DFAT handles Australian passports, while the Department of Home Affairs manages visas and citizenship documents via ImmiAccount (online.immi.gov.au). Follow the instructions shown for your exact application.',
      },
      {
        question: 'Why does Formzilo ask me to enter Australian values manually?',
        answer:
          'Because unverified values are withheld until formally checked against archived authority notices. Manual entry keeps your file tied strictly to the current official rule you read.',
      },
      {
        question: 'Should I use a beauty filter or background AI tool on my Australia visa photo?',
        answer:
          'Avoid retouching filters that alter facial geometry, skin texture, or natural hairlines. A cleanly lit unedited capture is safer for identity checks.',
      },
      {
        question: 'Does this Australia photo workspace upload my portrait anywhere?',
        answer:
          'No. Cropping, resizing, and file export run strictly inside your browser memory with zero server uploads.',
      },
    ],
  },
  {
    path: '/uae-photo-resizer',
    intro:
      'Prepare digital images locally for UAE residency, Emirates ID, tourist visa, or federal ICP / GDRFA Dubai smart-service portals. Because Dubai and other Emirates route applications through separate government portals, check your exact portal prompt first and enter target settings manually.',
    steps: [
      'Confirm whether your application is handled by ICP Smart Services (icp.gov.ae) for federal emirates or GDRFA Dubai (gdrfad.gov.ae) for Dubai residency and entry permits.',
      'Open the active smart-service upload screen or typing-centre instruction sheet to note the required format, proportion, and file-size cap.',
      'Select your recent portrait in Formzilo, type in the exact target settings manually, and crop evenly around the head and shoulders.',
      'Verify the exported file opens cleanly without blurry edges or rotation quirks before handing it to your sponsor, employer PRO, or uploading yourself.',
    ],
    whyRejected: [
      {
        reason: 'Using the wrong government portal checklist between Dubai and other Emirates',
        detail:
          'GDRFA Dubai operates separate smart services from ICP federal emirates (Abu Dhabi, Sharjah, Ajman, Fujairah, Ras Al Khaimah, Umm Al Quwain). Upload prompts can differ by service.',
      },
      {
        reason: 'Low-resolution messaging-app forwards sent by employers or PROs',
        detail:
          'Forwarding a portrait through chat apps strips clarity and introduces blocky artifacts. Ask for or use the original camera image before resizing.',
      },
      {
        reason: 'Inconsistent portrait framing across Emirates ID renewal and visa stamping',
        detail:
          'When renewing residency or updating Emirates ID records, verify that the face stays centered and unobstructed with balanced headroom rather than tightly cropped from an old group photo.',
      },
    ],
    beforeUpload: [
      'Verify active service requirements directly on https://icp.gov.ae/ or https://www.gdrfad.gov.ae/en depending on your emirate.',
      'Check if a sponsor, university, or HR typing centre expects an uncompressed original or a resized file.',
      'Review orientation after export so the portrait displays upright on both desktop and mobile browsers.',
    ],
    mistakes: [
      {
        mistake: 'Cropping a portrait directly from a WhatsApp thumbnail.',
        fix: 'Transfer the original capture via file/document mode or cable so facial clarity survives resizing.',
      },
      {
        mistake: 'Assuming tourist visa uploads via airlines or travel agents share identical caps with Emirates ID portals.',
        fix: 'Check the exact upload widget message for your airline, agent, ICP, or GDRFA service before finalizing the file.',
      },
      {
        mistake: 'Sending a rotated EXIF mobile image that flips sideways on older typing-centre software.',
        fix: 'Export a freshly normalized file through Formzilo so pixel orientation is baked upright.',
      },
    ],
    deviceTips: {
      phone: [
        'Capture against an evenly lit neutral wall facing natural light, avoiding strong side glare from windows.',
        'Save the exported file with a clear name (without spaces or special characters) before sharing with your sponsor.',
      ],
      laptop: [
        'Keep the ICP or GDRFA portal tab alongside Formzilo to double-check every upload requirement before submitting.',
        'Open the finished file outside the browser to confirm upright orientation and clean contrast.',
      ],
    },
    featuredGuides: [
      {
        to: '/blog/how-to-take-passport-photo-at-home',
        label: 'Taking a Clean Portrait Photo at Home',
        description: 'Practical lighting and framing tips before manual resizing.',
      },
      {
        to: '/blog/why-exam-photos-get-rejected',
        label: 'Common Digital Portrait Framing Errors',
        description: 'Avoid shadow casts, lens distortion, and low-detail crops.',
      },
    ],
    faqs: [
      {
        question: 'Is ICP different from GDRFA Dubai for UAE applications?',
        answer:
          'Yes. GDRFA Dubai (gdrfad.gov.ae) serves Dubai entry permits and residency workflows, whereas ICP (icp.gov.ae) serves federal smart services and Emirates ID workflows across the other Emirates. Always follow your specific portal.',
      },
      {
        question: 'Should I ask my typing centre or HR team to send me the original file?',
        answer:
          'Yes. Chat-compressed copies degrade quickly when resized again. Working from the original capture yields sharper results.',
      },
      {
        question: 'Why does Formzilo not prefill UAE dimensions automatically?',
        answer:
          'Formzilo withholds unverified numeric rules until formally verified against official notices. Enter the exact values shown by your active ICP, GDRFA, or airline portal.',
      },
      {
        question: 'Can I prepare files here for an Emirates ID renewal without uploading my photo?',
        answer:
          'Yes. Every crop and resize runs strictly in your local browser tab, keeping personal ID images off external servers.',
      },
      {
        question: 'Why did my UAE portrait appear sideways after sending to a sponsor?',
        answer:
          'Some older portals ignore mobile camera rotation flags. Re-exporting through Formzilo bakes upright pixel orientation directly into the file.',
      },
    ],
  },
  {
    path: '/exam-kits/uk-passport',
    intro:
      'Prepare a clean digital portrait locally before submitting a UK passport application through GOV.UK. HM Passport Office distinguishes between a commercial photo-booth digital code and a self-taken digital file, so review the latest GOV.UK checklist before entering target settings manually.',
    steps: [
      'Open the official GOV.UK digital photo rules (gov.uk/photos-for-passports) and check whether you plan to upload a file directly or obtain a photo code from a booth.',
      'Check lighting, background evenness, neutral expression, and exact file guidance listed by HM Passport Office for online renewal or first-time applications.',
      'Load your unedited portrait into Formzilo’s manual workspace, apply the current GOV.UK target values, and keep balanced spacing above your head.',
      'Inspect the final file and run GOV.UK’s built-in online quality check during your application (note that Formzilo cannot predict HMPO’s final decision).',
    ],
    whyRejected: [
      {
        reason: 'Heavy background shadows or uneven wall texture on self-taken photos',
        detail:
          'GOV.UK places strong emphasis on even, shadow-free lighting behind the head and shoulders. Textured wallpaper, lamps, or door frames behind the subject often fail HMPO’s automated preview.',
      },
      {
        reason: 'Cropping too tightly right above the hair or across the chin',
        detail:
          'Self-taken uploads need clean visual breathing room around the head and shoulders so GOV.UK’s own alignment check can frame the portrait properly.',
      },
      {
        reason: 'Using red-eye removal, beauty smoothing, or edited backgrounds',
        detail:
          'HM Passport Office explicitly advises against digitally altering appearance or pasting cutouts onto artificial backdrops.',
      },
    ],
    beforeUpload: [
      'Review the latest guidance at https://www.gov.uk/photos-for-passports before capturing or editing a photo.',
      'Decide between a booth/shop digital photo code (fast option with pre-checked framing) and your own unedited digital file.',
      'Compare the original image against natural eye level—avoid looking slightly upward or downward at a phone.',
    ],
    mistakes: [
      {
        mistake: 'Trying to edit a busy living-room wall into a plain backdrop using harsh cutout tools.',
        fix: 'Stand against a plain, softly lit wall in daylight instead—cutout artifacts around hair often fail automated scrutiny.',
      },
      {
        mistake: 'Using the built-in mobile selfie camera at arm’s length.',
        fix: 'Have another person stand back using the rear camera at eye level so proportions stay natural.',
      },
      {
        mistake: 'Treating a local Formzilo file check as HMPO pre-approval.',
        fix: 'Only the official GOV.UK application checker and HM Passport Office examiners decide final acceptability.',
      },
    ],
    deviceTips: {
      phone: [
        'Take several unedited frames near a bright window without direct sunlight hitting one side of your face.',
        'Avoid portrait/bokeh depth mode, which blurs ears and shoulder edges.',
      ],
      laptop: [
        'Keep https://www.gov.uk/apply-renew-passport ready to run HMPO’s real-time framing feedback immediately after preparing your file.',
        'Save a clean original copy locally in case the online tool asks for more space around the shoulders.',
      ],
    },
    featuredGuides: [
      {
        to: '/blog/how-to-take-passport-photo-at-home',
        label: 'Taking a Clean Portrait Photo at Home',
        description: 'Daylight positioning, eye-level camera placement, and plain backdrops.',
      },
      {
        to: '/blog/difference-between-dpi-and-pixels',
        label: 'Pixels vs. DPI Explained',
        description: 'Why pixel clarity matters more than changing print headers alone.',
      },
    ],
    faqs: [
      {
        question: 'Should I use a UK digital photo code or upload my own file?',
        answer:
          'Either option works on GOV.UK. A photo-booth or shop digital code comes pre-checked, while a self-taken photo works smoothly if captured evenly with proper headroom and tested on GOV.UK during application.',
      },
      {
        question: 'Does GOV.UK allow digitally blurred portrait backgrounds?',
        answer:
          'Avoid portrait/bokeh modes and cutout editing. Stand in front of an evenly lit plain wall so hair edges and facial outlines remain completely natural.',
      },
      {
        question: 'Can Formzilo guarantee my photo passes the GOV.UK online checker?',
        answer:
          'No. Technical resizing only adjusts dimensions and file weight locally; HM Passport Office’s official checker and examiners determine acceptance.',
      },
      {
        question: 'Why does Formzilo require manual limits on this UK passport page?',
        answer:
          'Formzilo withholds unverified numeric rules until verified against archived authority notices. Check gov.uk/photos-for-passports and enter the active limits directly.',
      },
      {
        question: 'Are my UK passport photos sent to any server by Formzilo?',
        answer:
          'Never. Every framing and export step happens locally inside your browser tab.',
      },
    ],
  },
  {
    path: '/visa-photo-resizer',
    intro:
      'Prepare a digital portrait locally before submitting a U.S. nonimmigrant visa DS-160 form on the Consular Electronic Application Center (CEAC). Because U.S. State Department guidance includes strict digital-upload and VAC interview rules, check travel.state.gov first and enter target values manually.',
    steps: [
      'Read the active U.S. Department of State photo requirements at travel.state.gov before capturing or selecting a file.',
      'Capture a recent, unedited color portrait facing straight toward the lens against an even plain wall in diffused daylight.',
      'Open the manual workspace below, enter the current CEAC upload limits from travel.state.gov, and frame evenly without stretching.',
      'Upload the prepared file into CEAC’s built-in photo tool at ceac.state.gov/genniv/ and verify whether your VAC/embassy also requests a printed copy at interview.',
    ],
    whyRejected: [
      {
        reason: 'Using outdated photographs reused from a previous visa or passport',
        detail:
          'Consular posts specifically ask for a recent capture reflecting current appearance. Reusing an old archived file is a common cause of interview-day rescheduling.',
      },
      {
        reason: 'Head tilted slightly or off-center inside the square/cropped frame',
        detail:
          'CEAC’s automated oval overlay expects centered eyes and a level head line. Casual selfies frequently fail alignment checks.',
      },
      {
        reason: 'Applying heavy digital background whitening that clips ear contours or hair',
        detail:
          'The State Department strictly cautions against digitally altering photos. Shoot in clean balanced lighting instead of masking out shadows afterward.',
      },
    ],
    beforeUpload: [
      'Verify every rule directly at https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html before preparing your image.',
      'Confirm whether your Indian VAC appointment letter asks for a physical print in addition to the CEAC DS-160 upload.',
      'Keep an uncompressed original copy in case CEAC suggests re-cropping during submission.',
    ],
    mistakes: [
      {
        mistake: 'Relying on a screenshot of the CEAC preview instead of keeping the source upload file.',
        fix: 'Save the original exported file cleanly and store a copy for interview day if requested by the VAC.',
      },
      {
        mistake: 'Confusing U.S. DS-160 framing with rectangular passport templates used for other visas.',
        fix: 'Always enter the exact current width and height from travel.state.gov rather than reusing a different country’s export.',
      },
      {
        mistake: 'Uploading files captured under warm yellow indoor lighting with heavy color cast.',
        fix: 'Shoot facing soft neutral daylight so natural skin tone appears accurate without white-balance distortion.',
      },
    ],
    deviceTips: {
      phone: [
        'Disable HDR beauty enhancements and camera flash; natural indirect window lighting keeps shadows off the wall behind you.',
        'Ask someone else to shoot straight on at eye level from a comfortable distance rather than holding the phone close.',
      ],
      laptop: [
        'Test your final file inside CEAC’s official upload validator immediately after exporting from Formzilo.',
        'Check your VAC appointment confirmation PDF separately for any physical print checklist items.',
      ],
    },
    featuredGuides: [
      {
        to: '/blog/how-to-take-passport-photo-at-home',
        label: 'Taking a Clean Portrait Photo at Home',
        description: 'Daylight capture, neutral pose, and avoiding harsh wall shadows.',
      },
      {
        to: '/blog/passport-photo-size-pixels-and-cm',
        label: 'Converting cm, Inches, Pixels & DPI (Math Reference)',
        description: 'Pure arithmetic guide for checking proportions without stretching.',
      },
    ],
    faqs: [
      {
        question: 'Where can I find the authoritative U.S. DS-160 photo rules?',
        answer:
          'Check the U.S. Department of State page at travel.state.gov before preparing your file, then test the final export directly inside CEAC (ceac.state.gov/genniv/).',
      },
      {
        question: 'Is a Formzilo export automatically accepted by CEAC?',
        answer:
          'No. Formzilo only handles local cropping and resizing based on the values you enter. Only CEAC’s official validator and consular staff confirm acceptability.',
      },
      {
        question: 'Can I edit out shadows or alter the background for DS-160?',
        answer:
          'Avoid digital retouching or heavy cutout edits. Take a fresh portrait with balanced natural lighting against a plain wall instead.',
      },
      {
        question: 'Do I also need a printed copy for a U.S. visa VAC/embassy visit?',
        answer:
          'Instructions vary by consular post and appointment notice. Always check your official appointment confirmation PDF before attending.',
      },
      {
        question: 'Does Formzilo store my DS-160 portrait on any server?',
        answer:
          'No. Cropping, sizing, and file export stay strictly in your browser memory.',
      },
    ],
  },
  {
    path: '/exam-kits/schengen-visa',
    intro:
      'Prepare digital files or printable sheet layouts locally for Schengen Area short-stay (Type C) or national visa appointments lodged through Member State consulates, VFS Global, TLScontact, or BLS International. Verify your destination embassy’s current checklist first and enter settings manually.',
    steps: [
      'Confirm which Schengen Member State is your main destination and open its embassy or authorized Visa Application Centre (VFS, TLScontact, or BLS) document checklist.',
      'Check whether your appointment requires physical prints, a digital pre-application upload, or both.',
      'Use Formzilo’s manual workspace to crop and size your portrait using the exact values listed in that embassy’s current checklist.',
      'If physical copies are requested, arrange them on a sheet in Passport Photo Sheet Maker and print at 100% Actual Size without fit-to-page shrinking.',
    ],
    whyRejected: [
      {
        reason: 'Assuming every Schengen embassy and VAC enforces identical local paper or background preferences',
        detail:
          'While Schengen states share common policy principles, individual consulates and VAC counters (France, Germany, Italy, Spain, Netherlands, Switzerland) sometimes publish distinct notes on print finish, recentness, or digital attachments.',
      },
      {
        reason: 'Printer Fit-to-Page scaling shrinking physical sheet cutouts',
        detail:
          'Sending a printable sheet PDF with automatic scaling turned on shrinks head proportions by several millimetres, triggering rejection at biometric desk scanners.',
      },
      {
        reason: 'Glossy glare, ink banding, or creased prints carried in a tight folder',
        detail:
          'Carry spare uncut or cleanly trimmed prints flat inside a rigid envelope so biometric scanners read crisp, uncreased surfaces.',
      },
    ],
    beforeUpload: [
      'Review EU guidance at https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en and your specific destination embassy checklist.',
      'Check whether your VAC prefers matte finish or offers on-site photo kiosks as a backup.',
      'Verify print scale with a ruler after printing any sheet at home or at a local print shop.',
    ],
    mistakes: [
      {
        mistake: 'Reusing a photo template prepared for a different country without checking your target embassy.',
        fix: 'Verify the exact framing, age, and finish rules published by the embassy handling your trip.',
      },
      {
        mistake: 'Cutting prints unevenly by hand without corner guide marks.',
        fix: 'Enable cut guides in Passport Photo Sheet Maker and trim cleanly with a straightedge.',
      },
      {
        mistake: 'Bringing only a single copy when your VAC checklist asks for extra prints.',
        fix: 'Check the required print count on your appointment checklist and carry a spare copy flat.',
      },
    ],
    deviceTips: {
      phone: [
        'Capture your starting photo straight on in even daylight so both ears and eyebrows stay balanced.',
        'Save a clean digital copy on your phone if your destination country uses an online visa-form portal.',
      ],
      laptop: [
        'Download the official destination-state checklist PDF alongside Formzilo to enter exact verified settings manually.',
        'When printing from a desktop viewer, double-check that Scaling is set to 100% / Actual Size before sending to the printer.',
      ],
    },
    featuredGuides: [
      {
        to: '/blog/passport-photo-size-pixels-and-cm',
        label: 'Converting cm, Inches, Pixels & DPI (Math Reference)',
        description: 'Pure conversion arithmetic and printer Actual Size tips.',
      },
      {
        to: '/passport-photo-sheet',
        label: 'Passport Photo Sheet Maker',
        description: 'Arrange multiple exact-ratio copies with corner cut guides locally.',
      },
    ],
    faqs: [
      {
        question: 'Do all Schengen countries publish identical appointment photo instructions?',
        answer:
          'Schengen states share overarching policy standards, yet individual consulates and VACs (VFS, TLScontact, BLS) can specify distinct preferences on print finish, recentness, or digital files. Always confirm with your main-destination embassy.',
      },
      {
        question: 'Why did my home-printed Schengen sheet come out slightly smaller than expected?',
        answer:
          'PDF viewers often default to Fit-to-Page or Shrink Oversized Pages. Always select 100% Actual Size and measure one copy with a ruler before cutting.',
      },
      {
        question: 'Can I prepare both a digital file and a printable sheet locally here?',
        answer:
          'Yes. Size your portrait using manual settings from your embassy checklist, then open Passport Photo Sheet Maker if you need physical prints.',
      },
      {
        question: 'Where do I confirm the official Schengen policy and destination links?',
        answer:
          'Start at home-affairs.ec.europa.eu/policies/schengen/visa-policy_en and follow the link to your specific Member State consulate or authorized VAC.',
      },
      {
        question: 'Are my Schengen visa photos uploaded anywhere by Formzilo?',
        answer:
          'No. All cropping, sizing, and sheet layout generation happen exclusively in your browser memory.',
      },
    ],
  },
  {
    path: '/exam-kits/canada-ircc',
    intro:
      'Prepare a clean digital image locally for Immigration, Refugees and Citizenship Canada (IRCC) online accounts, PR card renewals, or visa document checklists. IRCC distinguishes between digital uploads and stamped physical prints, so confirm your exact application stream on canada.ca first.',
    steps: [
      'Sign in to your IRCC instruction guide on canada.ca and confirm whether your stream (Visitor, Study, Work, Express Entry, or PR Card) requests a digital upload or commercial studio prints.',
      'Note the exact current file format, framing, and studio-back-stamp requirements shown for your specific IRCC checklist.',
      'For digital uploads, select your unedited capture in Formzilo, enter the verified limits manually, and crop with balanced headroom.',
      'If IRCC requests physical prints signed/stamped on the back by a commercial photographer, note that digital self-prints cannot replace a studio date stamp.',
    ],
    whyRejected: [
      {
        reason: 'Using self-printed home sheets where IRCC mandates a commercial studio back stamp',
        detail:
          'Certain paper and PR card streams instruct applicants to submit two commercial prints with the studio name, address, and capture date on the reverse. Confirm your exact checklist before printing at home.',
      },
      {
        reason: 'Mixing up digital PR-portal uploads with temporary-resident document slots',
        detail:
          'Each IRCC portal (GCKey, IRCC Portal, PR Portal) validates uploads differently. Always read the instructions directly inside your active upload field.',
      },
      {
        reason: 'Altered skin tone, glare, or cropped shoulders',
        detail:
          'IRCC photo review checks natural lighting, neutral expression, and clear separation between hair/shoulders and the plain wall behind.',
      },
    ],
    beforeUpload: [
      'Verify active IRCC rules directly at https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html or your specific visa stream checklist.',
      'Confirm whether commercial studio stamping on the back of physical prints applies to your application.',
      'Keep an unaltered original capture for future biometric or resubmission requests.',
    ],
    mistakes: [
      {
        mistake: 'Assuming a PR Card photo checklist matches every visitor or study permit stream.',
        fix: 'Follow the exact document checklist generated inside your own IRCC account.',
      },
      {
        mistake: 'Submitting a heavily brightened selfie with faded eyebrows or hair edges.',
        fix: 'Use balanced daylight against a plain neutral wall without retouch filters.',
      },
      {
        mistake: 'Ignoring IRCC portal error feedback during digital upload.',
        fix: 'Read the portal’s specific error message, adjust your manual values in Formzilo, and re-export from the original capture rather than re-compressing an already compressed copy.',
      },
    ],
    deviceTips: {
      phone: [
        'Use the rear camera at eye level with no flash and stand slightly forward from the wall to minimize background shadow.',
        'Save the untouched original separately so you can retry framing if the IRCC portal requests adjustments.',
      ],
      laptop: [
        'Open your IRCC portal instructions beside Formzilo to double-check every requirement before exporting.',
        'Inspect the final file at full zoom to confirm clear eyes, balanced lighting, and natural proportions.',
      ],
    },
    featuredGuides: [
      {
        to: '/blog/how-to-take-passport-photo-at-home',
        label: 'Taking a Clean Portrait Photo at Home',
        description: 'Even daylight capture and shadow-free wall positioning.',
      },
      {
        to: '/blog/why-exam-photos-get-rejected',
        label: 'Why Online Application Photos Get Rejected',
        description: 'Avoid aspect stretching, glare, and repeated lossy compression.',
      },
    ],
    faqs: [
      {
        question: 'Can I always print Canada IRCC photos at home instead of visiting a studio?',
        answer:
          'Not for every stream. Some IRCC applications (such as certain PR card or paper filings) require the commercial photographer’s name, address, and capture date stamped on the back. Always check your official canada.ca checklist.',
      },
      {
        question: 'Where do I verify the latest IRCC digital upload instructions?',
        answer:
          'Read the official IRCC guidance on canada.ca and inside your active GCKey, IRCC Portal, or PR Portal document checklist.',
      },
      {
        question: 'Why does Formzilo use manual configuration for Canada IRCC?',
        answer:
          'Formzilo withholds unverified numeric rules until formally verified against official notices. Manual entry keeps your export aligned strictly with your active checklist.',
      },
      {
        question: 'Should I re-compress a rejected file or start from the original photo?',
        answer:
          'Always start from the original capture. Re-compressing an already compressed file stacks JPEG artifacts and softens fine facial detail.',
      },
      {
        question: 'Are my IRCC photos uploaded to Formzilo servers?',
        answer:
          'No. All image resizing and framing run locally inside your browser tab with zero server uploads.',
      },
    ],
  },
];
