import {parseImportedApplicationData} from '../utils/examTracker.js';
import {calculateDateDifference,calculateAttendance,calculatePercentage} from '../utils/studentCalculators.js';
import {expect,it} from 'vitest';
import {buildQrPayload,upiAmount} from '../utils/qrGeneratorEngine.js';
import {summarizeUpiDetails} from '../utils/everydayUtilities.js';

it('T098 distinguishes open payment from invalid amounts and never rounds silently',()=>{
  const fields={upiId:'test@example'};
  for(const amount of ['0','-12','1.005','NaN','2e2','0.00','0xFF']){
    expect(upiAmount(amount)).toBeNull();
    expect(buildQrPayload('upi',{...fields,amount})).toBe('');
    expect(summarizeUpiDetails({...fields,amount}).valid).toBe(false);
  }
  expect(buildQrPayload('upi',fields)).not.toContain('am=');
  expect(buildQrPayload('upi',{...fields,amount:'012.1'})).toContain('am=12.10');
  expect(summarizeUpiDetails({...fields,amount:'012.1'}).amountText).toBe('₹12.10');
  expect(buildQrPayload('upi',{upiId:'bad'})).toBe('');
});
it('T099 switching to an open network omits the previous password',()=>{
  expect(buildQrPayload('wifi',{ssid:'A;B',password:'synthetic',encryption:'nopass'})).toBe('WIFI:T:nopass;S:A\\;B;;');
});

it('T111 and T113 distinguish undefined percentages and exact attendance boundaries',()=>{
  expect(calculatePercentage({mode:'marks-to-pct',a:1,b:0}).result).toBeNull();
  expect(calculatePercentage({mode:'pct-change',a:0,b:3}).result).toBeNull();
  expect(calculateAttendance({attended:7,total:10,targetPct:80}).classesNeeded).toBe(5);
});
it('T115 counts complete calendar months without negative days or DST offsets',()=>{
  expect(calculateDateDifference('2024-01-31','2024-03-01')).toMatchObject({months:1,days:1,totalDays:30});
  expect(calculateDateDifference('2024-02-29','2025-02-28')).toMatchObject({years:1,months:0,days:0,totalDays:365});
  expect(calculateDateDifference('2023-02-29','2024-02-29')).toBeNull();
  expect(calculateDateDifference('2024-02-29','2024-02-01',true)).toMatchObject({months:1,days:0,totalDays:29});
});
it('T022 backups cannot authenticate dates or merge independent exam rows',()=>{
  const exam={exam:'Sample',dateVerified:true,lastDate:'2027-12-31',checklist:{feePaid:'false'}};
  const parse=rows=>parseImportedApplicationData(JSON.stringify({savedExams:rows}));
  expect(parse([exam,{}]).ok).toBe(false);
  expect(parse([{...exam,id:'a'},{...exam,id:'a'}]).ok).toBe(false);
  const {savedExams}=parse([exam,exam]);
  expect(savedExams[0].id).not.toBe(savedExams[1].id);
  expect(savedExams[0]).toMatchObject({dateVerified:false,checklist:{feePaid:false}});
});
