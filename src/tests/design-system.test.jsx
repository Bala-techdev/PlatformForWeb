import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Chip, DataTable, FilterGroup, ProgressBar, Tabs, Toast, Tooltip } from '../components/ui/index.jsx';
import { BeforeAfterPreview, DownloadButton, ValidationResult } from '../components/ui/ToolControls.jsx';
import { FileDropZone } from '../components/FileDropZone.jsx';

let host, root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});
const render = node => act(() => root.render(node));
const key = value => act(() => document.activeElement.dispatchEvent(
  new KeyboardEvent('keydown', { key: value, bubbles: true })
));

it('moves focus and selection together without remounting the output canvas', () => {
  function Preview() {
    const [mode, change] = useState('split');
    return <>
      <Tabs label="Mode" tabs={['split', 'after', 'before'].map(id => ({ id, label: id }))}
        activeId={mode} panelId="preview" onChange={change} />
      <BeforeAfterPreview id="preview" label="Result" mode={mode} original="Input"><canvas /></BeforeAfterPreview>
    </>;
  }
  render(<Preview />);
  const canvas = host.querySelector('canvas');
  host.querySelector('button').focus();
  for (const [pressed, expected] of [['End','before'], ['ArrowRight','split'], ['ArrowLeft','before'], ['Home','split']]) {
    key(pressed);
    expect(document.activeElement.textContent).toBe(expected);
    expect(host.querySelectorAll('[role="tab"][tabindex="0"]')).toHaveLength(1);
    expect(document.activeElement.getAttribute('aria-selected')).toBe('true');
    expect(host.querySelector('canvas')).toBe(canvas);
    expect(canvas.parentElement.hidden).toBe(expected === 'before');
  }
});

it('associates file instructions, pressed filters and a labelled scroll region', () => {
  render(<><FileDropZone label="Select PDF" hint="PDF only" enablePaste={false} />
    <FilterGroup label="Categories"><Chip active>PDF</Chip></FilterGroup>
    <DataTable label="Rows"><tbody><tr><td>1</td></tr></tbody></DataTable></>);
  const input = host.querySelector('input');
  expect(document.getElementById(input.getAttribute('aria-describedby')).textContent).toBe('PDF only');
  expect(host.querySelector('[role="group"] button').getAttribute('aria-pressed')).toBe('true');
  expect(host.querySelector('[role="region"]').tabIndex).toBe(0);
  expect(host.querySelector('table').getAttribute('aria-label')).toBe('Rows');
});

it('keeps progress semantics within range and blocks empty downloads', () => {
  for (const [value, pct] of [[-1,0],[NaN,0],[36.7,37],[101,100]]) {
    render(<><ProgressBar value={value} /><DownloadButton blob={new Blob()} /></>);
    const track = host.querySelector('[role="progressbar"]');
    expect(track.getAttribute('aria-valuenow')).toBe(String(pct));
    expect(track.firstChild.style.width).toBe(pct + '%');
    expect(host.querySelector('button').disabled).toBe(true);
  }
});

it('connects keyboard hints and permits Escape dismissal', () => {
  render(<Tooltip text="Details"><button>Info</button></Tooltip>);
  const button = host.querySelector('button');
  const tip = document.getElementById(button.getAttribute('aria-describedby'));
  act(() => button.focus());
  key('Escape');
  expect(tip.hidden).toBe(true);
  expect(document.activeElement).toBe(button);
});

it('communicates validation without color and dismisses a live notification', () => {
  const dismiss = vi.fn();
  render(<><ValidationResult check={{ pass: false, label: 'Size', fix: 'Resize' }} />
    <Toast message="Saved" onDismiss={dismiss} /></>);
  expect(host.textContent).toContain('Needs attention');
  expect(host.querySelector('[role="status"]').textContent).toContain('Saved');
  host.querySelector('button').click();
  expect(dismiss).toHaveBeenCalledOnce();
});

it('opens Tools at either end, wraps through links and restores focus on Escape', () => {
  render(<MemoryRouter><LanguageProvider initialLanguage="en"><ThemeProvider>
    <Navbar />
  </ThemeProvider></LanguageProvider></MemoryRouter>);
  const trigger = host.querySelector('[aria-haspopup="menu"]');
  trigger.focus();
  for (const direction of ['ArrowDown', 'ArrowUp']) {
    key(direction);
    const menu = host.querySelector('[role="menu"]');
    const links = Array.from(menu.querySelectorAll('[role="menuitem"]'));
    expect(links.length).toBeGreaterThan(1);
    expect(document.activeElement).toBe(direction === 'ArrowDown' ? links[0] : links.at(-1));
    key('Home');
    key('ArrowUp');
    expect(document.activeElement).toBe(links.at(-1));
    key('ArrowDown');
    expect(document.activeElement).toBe(links[0]);
    key('End');
    expect(document.activeElement).toBe(links.at(-1));
    key('Escape');
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(host.contains(menu)).toBe(false);
  }
});
