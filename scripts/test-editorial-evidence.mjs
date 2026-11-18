import assert from 'node:assert/strict';
import { displayCoverSource, hasMeasuredEvidence, personalAuthorSameAs, measurementApprovals } from '../src/lib/editorial-evidence.ts';

assert.equal(hasMeasuredEvidence('<p>A rate of 8,000Hz corresponds to 0.125ms. It is not a Nexrivium hardware benchmark.</p>'), false);
assert.equal(hasMeasuredEvidence('<p>We measured click latency at 12.4 ms on a 360Hz display using our test protocol.</p>'), false);
const falseClaim = '<p>We measured nothing. This is not a test. The manufacturer advertises 144 Hz.</p>';
assert.equal(displayCoverSource('Nexrivium Tested', falseClaim), null);
assert.equal(displayCoverSource('Nexrivium Tested'), null);
assert.deepEqual(measurementApprovals, {}, 'No historical measurement is automatically certified');
const approval = {approved:true, reviewedBy:'Editorial reviewer', reviewedAt:'2026-11-16', protocolUrl:'/review-methodology#protocol', resultsUrl:'/hardware/test-results'};
assert.equal(hasMeasuredEvidence(approval), true);
assert.equal(displayCoverSource('Nexrivium Tested', approval), 'Nexrivium Tested');
for (const key of Object.keys(approval)) {
  assert.equal(hasMeasuredEvidence({...approval, [key]:undefined}), false, key);
}
assert.equal(displayCoverSource('Nexrivium Tested', '<p>Spec sheet only. Not a Nexrivium hardware benchmark.</p>'), null);
assert.equal(displayCoverSource('Photo: publisher', '<p>Any body</p>'), 'Photo: publisher');
assert.deepEqual(personalAuthorSameAs('@Nexrivium'), []);
assert.deepEqual(personalAuthorSameAs('@elena_pc'), ['https://twitter.com/elena_pc']);
assert.deepEqual(personalAuthorSameAs(null), []);
console.log('PASS editorial evidence: Tested gating and personal sameAs');
