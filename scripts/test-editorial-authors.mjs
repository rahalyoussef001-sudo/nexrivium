import assert from 'node:assert/strict';
import {isEditorialPseudonym,pseudonymCopy,articleAuthorSchema} from '../src/lib/editorial-authors.ts';
for(const [name,slug] of [['Alex Mercer','alex-mercer'],['David Chen','david-chen'],['Elena Rostova','elena-rostova'],['Marcus Vance','marcus-vance']]) {
  assert.equal(isEditorialPseudonym(name),true);
  assert.equal(isEditorialPseudonym(null,slug),true);
  const schema=articleAuthorSchema({authorName:name,authorSlug:slug,authorRole:'Unverified expert title'},'https://nexrivium.com');
  assert.equal(schema['@type'],'Organization');
  assert.equal(schema['@id'],'https://nexrivium.com/#org');
  assert.equal('jobTitle' in schema,false);
  assert.equal('sameAs' in schema,false);
}
assert.equal(isEditorialPseudonym('New Contributor','new-contributor'),false);
assert.equal(articleAuthorSchema({authorName:'New Contributor',authorSlug:'new-contributor'},'https://nexrivium.com')['@type'],'Person');
assert.equal(articleAuthorSchema({},'https://nexrivium.com')['@type'],'Organization');
assert.match(pseudonymCopy('fr').label,/Pseudonyme/);
assert.match(pseudonymCopy('en').bio,/not a personal expert profile/);
console.log('PASS editorial authors: confirmed pseudonyms, organization credit, no invented credentials, unknown bylines preserved');
