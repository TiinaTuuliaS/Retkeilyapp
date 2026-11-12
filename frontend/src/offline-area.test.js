import test from 'node:test';
import assert from 'node:assert/strict';
import { areaKey, cachedData, inside } from './offline-area.js';

test('legacy UKK key remains compatible; local areas do not require a park page', () => {
  assert.equal(areaKey({parkSlug:'ukk'}), 'ukk');
  assert.equal(areaKey({areaKey:'hervanta',parkSlug:null}), 'hervanta');
});
test('separate areas merge without losing locations and newer overlapping snapshots win', () => {
  const old = {savedAt:'2026-11-01',data:{'/locations':[{id:1,name:'old'},{id:2}],'/parks':[{slug:'ukk'}],'/parks/ukk':{name:'UKK'}}};
  const newer = {savedAt:'2026-11-12',data:{'/locations':[{id:1,name:'new'},{id:96},{id:97}],'/parks':[]}};
  assert.deepEqual(cachedData([newer,old],'/locations'), [{id:1,name:'new'},{id:2},{id:96},{id:97}]);
  assert.deepEqual(cachedData([old,newer],'/parks'), [{slug:'ukk'}]);
  assert.deepEqual(cachedData([newer],'/parks'), []);
  assert.equal(cachedData([newer],'/parks/ukk'), undefined);
  assert.deepEqual(cachedData([old],'/parks/ukk'), {name:'UKK'});
});
test('the two nearby test sites fit the Hervanta bounds; UKK does not', () => {
  const b=[23.77,61.425,23.84,61.465];
  assert.ok(inside({latitude:61.448408964714964,longitude:23.813704684100333},b));
  assert.ok(inside({latitude:61.44591713532,longitude:23.802002168841824},b));
  assert.equal(inside({latitude:68.33,longitude:27.43},b),false);
});
