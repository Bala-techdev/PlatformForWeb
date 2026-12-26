import {afterEach, expect, it, vi} from 'vitest';
import {CUSTOMER_KEY, customerStorage, installCustomerBoundary} from '../utils/customerSession.js';
import {readCompatStorage, writeCompatStorage} from '../utils/localStorageCompat.js';

afterEach(()=>{
  localStorage.clear();
  vi.restoreAllMocks();
});

it('isolates current and legacy drafts while preserving device preferences',()=>{
  localStorage.setItem('examsnap.resumes.v1','personal');
  localStorage.setItem(CUSTOMER_KEY,'active:1:synthetic');
  expect(readCompatStorage('formzilo.resumes.v1','examsnap.resumes.v1')).toBeNull();
  writeCompatStorage('formzilo.resumes.v1','customer','examsnap.resumes.v1');
  expect(readCompatStorage('formzilo.resumes.v1')).toBe('customer');
  expect(localStorage.getItem('formzilo.resumes.v1')).toBeNull();
  expect(localStorage.getItem('examsnap.resumes.v1')).toBe('personal');
  writeCompatStorage('formzilo.theme','dark');
  expect(localStorage.getItem('formzilo.theme')).toBe('dark');
});

it('never falls back to personal drafts when the marker cannot be read',()=>{
  vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw new Error('denied')});
  expect(customerStorage()).toBeNull();
});

it('refuses late writes even before the other tab receives its storage event',()=>{
  localStorage.setItem(CUSTOMER_KEY,'active:1:first');
  installCustomerBoundary(()=>{},0);
  writeCompatStorage('formzilo.profile.v1','Alpha');
  localStorage.setItem(CUSTOMER_KEY,'active:2:second');
  writeCompatStorage('formzilo.profile.v1','late Alpha');
  expect(customerStorage()).toBeNull();
  expect(localStorage.getItem('formzilo.profile.v1')).toBeNull();
});
