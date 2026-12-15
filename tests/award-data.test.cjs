const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

// Exercise the actual extension data reader without loading BGA or the UI.
let source = fs.readFileSync(require('node:path').join(__dirname, '..', 'content.js'), 'utf8');
source = source.replace("  window.setInterval(update, CHECK_INTERVAL_MS);", "  globalThis.testRead = getWatchData;\n  globalThis.testLocalRead = getLocalWatchData;\n  window.setInterval(update, CHECK_INTERVAL_MS);");
const trackers = {};
const document = {
  getElementById(id) { return trackers[id] || null; },
  querySelector() { return null; },
  addEventListener() {}, dispatchEvent() {},
};
const context = {document, Event: class {}, location: {origin:'https://boardgamearena.com'}, window: {setInterval() {}, addEventListener() {}}, console};
vm.createContext(context);
vm.runInContext(source, context);

const maps = [
  ['Landlord', 'Banker', 'Scientist', 'Thermalist', 'Miner'],
  ['Cultivator', 'Magnate', 'Space Baron', 'Eccentric', 'Contractor'],
  ['Celebrity', 'Industrialist', 'Desert Settler', 'Estate Dealer', 'Benefactor'],
  ['Traveller', 'Landscaper', 'Highlander', 'Promoter', 'Blacksmith'],
];
for (const names of maps) {
  const token_types = {milestone_1: {name: 'Example', min: 3, num: 1}};
  const info = {};
  names.forEach((name, i) => { const id = `award_${i + 1}`; token_types[id] = {name, num: i + 1, r: name === 'Benefactor' ? 'tr' : name === 'Miner' ? 's+u' : 'complex'}; info[id] = {counter: i + 2, vp: 5, q: 0}; });
  context.gameui = {player_id: 1, gamedatas: {players: {'1': {name: 'You', color: 'ff0000'}, '2': {name: 'Them', color: '008000'}}, token_types}, cachedProgressTable: {'1': {operations: [{type: 'fund', args: {info}}]}, '2': {operations: [{type: 'fund', args: {info}}]}}};
  const rows = context.testRead().awardRows;
  assert.equal(rows.length, 2);
  assert.deepEqual(Array.from(rows[0].awards, a => a.name), names);
  assert.deepEqual(Array.from(rows[0].awards, a => a.counter), [2, 3, 4, 5, 6]);
  delete context.gameui.cachedProgressTable['2'];
  const missing = context.testRead().awardRows;
  assert.equal(missing.length, 2, 'missing progress must not drop a player');
  assert.equal(missing[1].awards[0].counter, null, 'missing is unknown, not zero');
  if (names.includes('Miner')) {
    trackers.tracker_s_ff0000 = {dataset: {state: '4'}};
    trackers.tracker_u_ff0000 = {dataset: {state: '3'}};
    assert.equal(context.testRead().awardRows[0].awards[4].counter, 7, 'Miner sums live steel and titanium');
    delete trackers.tracker_s_ff0000; delete trackers.tracker_u_ff0000;
  }
  if (names.includes('Benefactor')) {
    trackers.tracker_tr_ff0000 = {dataset: {state: '27'}};
    assert.equal(context.testRead().awardRows[0].awards[4].counter, 27, 'Benefactor follows live TR');
    delete trackers.tracker_tr_ff0000;
    assert.equal(context.testRead().awardRows[0].awards[4].counter, 6, 'falls back to BGA counter');
  }
}
trackers.milestone_1 = {querySelector: () => ({id: 'marker_008000_3'})};
trackers.award_1 = {querySelector: () => ({id: 'marker_ff0000_0'})};
context.gameui.cachedProgressTable['1'].operations.push({type:'claim',args:{info:{milestone_1:{c:3,q:7}}}});
const claimed = context.testRead();
assert.equal(claimed.milestoneRows[0].milestones[0].taken, true);
assert.equal(claimed.milestoneRows[0].milestones[0].ownerColor, '008000');
assert.equal(claimed.awardRows[0].awards[0].funded, true);
assert.equal(claimed.awardRows[0].awards[0].ownerColor, 'ff0000');
console.log('Award data: four maps, all 20 awards, missing players, and Benefactor live-TR fallback passed.');

// Final greenery can arrive while BGA's cached claim/fund summaries stay stale.
context.gameui.gamedatas.token_types = {
  milestone_1: {name:'Gardener', min:3, num:1, r:'forest'},
  milestone_2: {name:'Mayor', min:3, num:2, r:'city'},
  award_1: {name:'Landlord', num:1, r:'land'}
};
delete trackers.milestone_1; delete trackers.award_1;
const stale = {milestone_1:{c:1,q:2}, milestone_2:{c:1,q:2}};
const fund = {award_1:{counter:2,q:0}};
for (const id of ['1','2']) context.gameui.cachedProgressTable[id] = {operations:[{type:'claim',args:{info:stale}},{type:'fund',args:{info:fund}}]};
trackers.tracker_forest_ff0000 = {dataset:{state:'1'}};
trackers.tracker_city_ff0000 = {dataset:{state:'1'}};
trackers.tracker_land_ff0000 = {dataset:{state:'2'}};
assert.equal(context.testRead().awardRows[0].awards[0].counter, 2);
trackers.tracker_forest_ff0000.dataset.state = '2';
trackers.tracker_land_ff0000.dataset.state = '3';
let finalPlacement = context.testRead();
assert.equal(finalPlacement.milestoneRows[0].milestones[0].count, 2, 'greenery follows live tracker');
assert.equal(finalPlacement.awardRows[0].awards[0].counter, 3, 'land follows live tracker');
assert.equal(finalPlacement.milestoneRows[1].milestones[0].count, 1, 'other player falls back to their own cached count');
trackers.tracker_forest_ff0000.dataset.state = '3';
trackers.tracker_land_ff0000.dataset.state = '4';
finalPlacement = context.testRead();
assert.equal(finalPlacement.milestoneRows[0].milestones[0].count, 3, 'successive placements keep updating');
assert.equal(finalPlacement.awardRows[0].awards[0].counter, 4);
console.log('Final greenery: live and stale tracker updates passed.');

const localSnapshot = {
  schemaVersion: 1, mode: 'recorded', spectatedSeatId: '1',
  players: [{seatId:'1',name:'You',color:'#ff0000'},{seatId:'2',name:'Them',color:'#008000'}],
  milestones: [{id:'milestones:mayor',name:'Mayor',ownerSeatId:'2',ownerKnown:true,
    scores:[{seatId:'1',value:null,known:false},{seatId:'2',value:null,known:false}]}],
  awards: [{id:'awards:benefactor',name:'Benefactor',ownerSeatId:'1',ownerKnown:true,
    scores:[{seatId:'1',value:36,known:true},{seatId:'2',value:36,known:true}]}],
};
const localRows = context.testLocalRead(localSnapshot);
assert.equal(localRows.source, 'local');
assert.equal(localRows.ownId, '1');
assert.deepEqual(Array.from(localRows.milestoneRows, row => row.milestones[0].count), [null, null]);
assert.equal(localRows.milestoneRows[1].milestones[0].taken, true);
assert.deepEqual(Array.from(localRows.awardRows, row => row.awards[0].counter), [36, 36]);
assert.equal(localRows.awardRows[0].awards[0].funded, true);
console.log('Local replay adapter: unknown stays unknown and recorded owner/counters map to both seats.');

const branchSnapshot = {...localSnapshot, mode:'local-play', milestones:[
  {id:'milestones:mayor',name:'Mayor',ownerSeatId:null,ownerKnown:true,
    scores:[{seatId:'1',value:2,known:true},{seatId:'2',value:null,known:false}]},
]};
const branchRows = context.testLocalRead(branchSnapshot);
assert.equal(branchRows.source, 'local-play');
assert.deepEqual(Array.from(branchRows.milestoneRows, row => row.milestones[0].count), [2, null]);
assert.equal(branchRows.milestoneRows[1].milestones[0].label, 'Unknown in current local branch');
assert.equal(branchRows.milestoneRows[0].milestones[0].taken, false, 'an unclaimed native milestone remains open');
console.log('Local branch adapter: current native values are distinct from archive values and unknown stays unknown.');
