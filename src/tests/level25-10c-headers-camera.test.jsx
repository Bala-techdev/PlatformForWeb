import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageEditorPanel, createInitialSlotState } from '../components/ImageEditorPanel.jsx';

const SLOT = {
  id: 'photo',
  label: 'Passport Photo',
  documentType: 'photo',
  widthPx: 200,
  heightPx: 230,
  minKB: 20,
  maxKB: 50,
  dpi: 200,
  outputFormat: 'JPG',
  requiresNameDate: false,
};

describe('Level 25.10C — ImageEditorPanel camera policy, denial, error & cleanup', () => {
  let container;
  let root;
  const origMediaDevices = navigator.mediaDevices;
  const origFeaturePolicy = document.featurePolicy;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    Object.defineProperty(navigator, 'mediaDevices', {
      value: origMediaDevices,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(document, 'featurePolicy', {
      value: origFeaturePolicy,
      configurable: true,
      writable: true,
    });
    vi.restoreAllMocks();
  });

  async function mountPanel() {
    await act(async () => {
      root.render(
        <ImageEditorPanel
          slot={SLOT}
          examSlug="custom"
          state={createInitialSlotState()}
          onStateChange={() => {}}
        />
      );
    });
  }

  function clickButtonByText(pattern) {
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      pattern.test(b.textContent || '') || pattern.test(b.getAttribute('aria-label') || '')
    );
    expect(btn, `Missing button matching ${pattern}`).toBeTruthy();
    return btn;
  }

  it('handles feature-policy camera denial without calling getUserMedia', async () => {
    const getUserMedia = vi.fn();
    Object.defineProperty(document, 'featurePolicy', {
      value: { allowsFeature: (name) => name !== 'camera' },
      configurable: true,
    });
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
      writable: true,
    });

    await mountPanel();
    await act(async () => {
      clickButtonByText(/Take Photo/i).click();
    });

    expect(getUserMedia).not.toHaveBeenCalled();
    expect(container.textContent).toMatch(/In-page camera unavailable/i);
  });

  it('handles getUserMedia permission denial cleanly', async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError'));
    Object.defineProperty(document, 'featurePolicy', {
      value: { allowsFeature: (name) => name === 'camera' },
      configurable: true,
    });
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
      writable: true,
    });

    await mountPanel();
    await act(async () => {
      clickButtonByText(/Take Photo/i).click();
    });

    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(getUserMedia).toHaveBeenCalledWith(
      expect.objectContaining({ audio: false, video: expect.objectContaining({ facingMode: 'user' }) })
    );
    expect(container.textContent).toMatch(/Camera unavailable or permission denied/i);
  });

  it('opens stream when camera=(self) allowed and stops every track on close and unmount', async () => {
    const stopA = vi.fn();
    const stopB = vi.fn();
    const getUserMedia = vi.fn().mockResolvedValue({
      getTracks: () => [{ stop: stopA }, { stop: stopB }],
    });
    Object.defineProperty(document, 'featurePolicy', {
      value: { allowsFeature: (name) => name === 'camera' },
      configurable: true,
    });
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
      writable: true,
    });

    await mountPanel();
    await act(async () => {
      clickButtonByText(/Take Photo/i).click();
    });

    const closeBtn = clickButtonByText(/Close camera/i);
    await act(async () => {
      closeBtn.click();
    });
    expect(stopA).toHaveBeenCalledTimes(1);
    expect(stopB).toHaveBeenCalledTimes(1);

    // Also verify unmount stops any active stream tracks.
    stopA.mockClear();
    stopB.mockClear();
    await act(async () => {
      clickButtonByText(/Take Photo/i).click();
    });
    await act(async () => {
      root.unmount();
    });
    expect(stopA).toHaveBeenCalledTimes(1);
    expect(stopB).toHaveBeenCalledTimes(1);
    // Re-create root so afterEach unmount is harmless
    root = createRoot(container);
  });
});
