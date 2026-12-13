export const UNVERIFIED_RULE_MESSAGE =
  'Confirm final values in the active official notification or portal instructions.';

function summarizeSlotsForFaq(exam) {
  if (!exam || !Array.isArray(exam.slots) || exam.slots.length === 0) {
    return 'Check the active official notification for exact dimensions and KB limits.';
  }
  const parts = exam.slots.map(
    (s) =>
      `${s.label}: ${s.widthPx} × ${s.heightPx} px, ${s.minKB} KB – ${s.maxKB} KB (${s.dpi} DPI ${s.outputFormat || 'JPG'})`
  );
  return `Standard ${exam.name} baseline specifications in Formzilo are ${parts.join('; ')}. Always confirm final requirements in your active official notification or portal instructions before submitting.`;
}

export function getExamPublicContent(exam, rulesVerified) {
  if (rulesVerified) {
    return {
      overview: exam.overview,
      guideSteps: exam.guideSteps,
      rejectionReasons: exam.rejectionReasons,
      FAQs: exam.FAQs,
    };
  }

  return {
    overview: [
      `${exam.name} applicants should use the current official notification as the source of truth for photo, signature, and document requirements. Formzilo is an independent browser utility, not an examination authority.`,
      'The preset can help prepare files, but its settings are not an approval or a guarantee of acceptance. Compare every output with the active application instructions before submission.',
      'Keep an untouched copy of each original document. Use a clear, correctly oriented source image, review the exported file, and make sure the application portal accepts its actual format and size.',
    ],
    guideSteps: [
      'Open the current official notification or application instructions and note the required format, dimensions, file-size range, and any image-specific directions.',
      'Select the matching document tab in the workspace and choose a source file from your device.',
      'Adjust the crop and output controls to match the official instructions; do not treat an unverified preset as an official specification.',
      'Review the downloaded file and compare it with the portal requirements before uploading.',
    ],
    rejectionReasons: [
      {
        reason: 'The file does not match the active portal instructions.',
        fix: UNVERIFIED_RULE_MESSAGE,
      },
      {
        reason: 'The image is blurry, poorly lit, or difficult to read.',
        fix: 'Start with a clear source captured in even light, then inspect the exported preview at normal size.',
      },
      {
        reason: 'The wrong document or image format was selected.',
        fix: 'Check the file type requested by the current application and export a genuine file in that format.',
      },
    ],
    FAQs: [
      {
        question: `What are the ${exam.name} photo${exam.slots?.some((s) => s.documentType === 'signature') ? ' and signature' : ''} size and KB limits?`,
        answer: summarizeSlotsForFaq(exam),
      },
      {
        question: 'Where can I find the exact photo and signature rules?',
        answer: 'Open the current official notification or application instructions linked from the exam authority. Requirements may change between application cycles.',
      },
      {
        question: 'What if my file is still too large?',
        answer: 'Check the active portal limit first, then reduce image dimensions or compression quality gradually and inspect the result for readability.',
      },
      {
        question: 'Does Formzilo guarantee that my upload will be accepted?',
        answer: 'No. The tool prepares a file, but only the application portal and its current instructions determine acceptance.',
      },
      {
        question: 'Are my photos and signatures uploaded?',
        answer: 'The supported image preparation steps run in your browser. Review the privacy page and verify network activity in your browser developer tools if you want to check the workflow yourself.',
      },
      {
        question: 'Can I use the preset without checking the notice?',
        answer: 'Treat an unverified preset as a convenience only. Confirm all required values in the current official notification before submitting.',
      },
    ],
  };
}

export function getVerifiedSlotRules(ruleSummary, slot) {
  const prefix = slot.documentType || slot.id;
  const getRule = (suffix) => {
    const rule = ruleSummary?.rules?.find((item) => item.ruleKey === `${prefix}-${suffix}`);
    return rule?.evaluation?.effectiveStatus === 'verified' ? rule : null;
  };

  return {
    dimensions: getRule('dimensions'),
    fileSize: getRule('file-size'),
    dpiFormat: getRule('dpi-format'),
  };
}
