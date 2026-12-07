const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});for(const f of ['atlas-data','muscle-data','plant-data','course-data','map-update','muscle-course','plant-course'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),c);
const review=require('../scripts/reviewed-reaction-groups.json');
for(const [cell,groups]of Object.entries(review))test(cell+' reviewed reaction arrows and labels highlight together',()=>{
 const a=vm.runInContext(cell==='atlas'?'atlasData':cell+'AtlasData',c);
 for(const group of groups)for(const id of group.ids){const o=a.objects.find(o=>(o.sourceId??o.id)===id);assert.deepEqual(Array.from(o.pathways).sort(),[...group.pathways].sort(),group.name+' '+id);}
});
test('reused arrow IDs no longer open unrelated enzyme details',()=>{
 const rs=vm.runInContext('courseReactions',c);const expected=[[344,'ald'],[346,'ald'],[333,'tpi'],[668,'idh'],[181,'fas'],[693,'aa-glu-family'],[10668,'idh'],[1000344,'plant-shared-ald'],[1050668,'plant-shared-idh'],[1012091,'plant-plastid-pgm'],[1210059,'plant-ndpk'],[1210043,'plant-rnr'],[1210044,'plant-udp-kinase']];
 for(const [id,r]of expected)assert.deepEqual(Array.from(rs.filter(r=>r.objects.includes(id)),r=>r.id),[r]);
 for(const id of [273,274])assert.equal(rs.some(r=>r.objects.includes(id)),false);
});
test('aldolase arrows are included in gluconeogenesis, not the fructose-specific cleavage',()=>{
 const a=vm.runInContext('atlasData',c);for(const id of [344,346,347]){const o=a.objects.find(o=>o.id===id);assert.ok(o.pathways.includes('Gluconeogenesis'));assert.ok(!o.pathways.includes('Fructose Metabolism'));}
 for(const id of [343,348,349]){const o=a.objects.find(o=>o.id===id);assert.ok(o.pathways.includes('Fructose Metabolism'));assert.ok(!o.pathways.includes('Gluconeogenesis'));}
});
test('MPC transport highlights for its entry pathways without selecting PDH',()=>{
 for(const [cell,id,pdh]of [['atlas',591,595],['muscle',591,606],['plant',50591,50595]]){
  const a=vm.runInContext(cell==='atlas'?'atlasData':cell+'AtlasData',c);
  const get=id=>a.objects.find(o=>(o.sourceId??o.id)===id);
  assert.ok(get(id).pathways.includes('Anaplerotic Reactions'));
  if(cell!=='muscle')assert.ok(get(id).pathways.includes('Gluconeogenesis'));
  assert.ok(!get(pdh).pathways.includes('Gluconeogenesis'));
 }
});
test('PEP connector highlights as visual context and remains outside reaction bindings',()=>{
 const a=vm.runInContext('atlasData',c),o=a.objects.find(o=>o.id===255);
 assert.ok(o.referenceLink);
 assert.deepEqual(Array.from(o.pathways),[]);
 assert.deepEqual(Array.from(o.referenceHighlightPathways),['Gluconeogenesis','Cori Cycle','Glucose–Alanine Cycle']);
 assert.equal(vm.runInContext('courseReactions',c).some(r=>r.objects.includes(255)),false);
});
test('hepatic blood glucose follows its GLUT2 diagram rather than glycolysis',()=>{
 const a=vm.runInContext('atlasData',c),get=id=>a.objects.find(o=>o.id===id);
 assert.deepEqual(Array.from(get(521).pathways),Array.from(get(180).pathways));
 assert.ok(!get(521).pathways.includes('Glycolysis'));
 assert.ok(get(522).pathways.includes('Glycolysis'));
});
test('galactose entry arrows include PFK and exclude an unrelated purine binding',()=>{
 for(const name of ['atlasData','muscleAtlasData']){
  const a=vm.runInContext(name,c),get=id=>a.objects.find(o=>(o.sourceId??o.id)===id);
  assert.deepEqual(Array.from(get(520).pathways),Array.from(get(537).pathways));
 }
 const a=vm.runInContext('atlasData',c),o=a.objects.find(o=>o.id===914);
 assert.deepEqual(Array.from(o.pathways),['Galactose Metabolism']);
 assert.equal(vm.runInContext('courseReactions',c).some(r=>r.objects.includes(914)),false);
});

test('hepatic NADH shuttles show both sides of MAS',()=>{
 const a=vm.runInContext('atlasData',c),get=id=>a.objects.find(o=>o.id===id);
 const pathway='NADH Shuttles';
 for(const id of [78,96,97,102,103,104,106,107,108,109,111,112,113,116,128,129,131,132,139,170,242,608,609,632,666,667,670]){
  assert.ok(get(id).pathways.includes(pathway), 'missing shape '+id);
 }
 for(const id of [105,130]){
  const link=get(id);
  assert.ok(link.referenceLink);
  assert.ok(link.referenceHighlightPathways.includes(pathway));
  assert.equal(vm.runInContext('courseReactions',c).some(r=>r.objects.includes(id)),false);
 }
 for(const id of [198,199,200,201,202,203,204,205,206,207,208,209,211,212,213,214,215,216,615]){
  assert.ok(!get(id).pathways.includes(pathway), 'unrelated shape '+id);
 }
});
test('plant gluconeogenesis includes MDH cofactor and DIC without PPP or PEPC',()=>{
 const a=vm.runInContext('plantAtlasData',c),get=id=>a.objects.find(o=>o.sourceId===id);
 for(const id of [50632,401,412])assert.ok(get(id).pathways.includes('Gluconeogenesis'));
 for(const id of [313,314,315,316,317,318,320]){
 assert.deepEqual(Array.from(get(id).pathways),['Pentose Phosphate Pathway']);
 }
 for(const id of [277,278,279,408,409])assert.ok(!get(id).pathways.includes('Gluconeogenesis'));
 const rs=vm.runInContext('courseReactions',c);
 assert.deepEqual(Array.from(rs.filter(r=>r.objects.includes(1013011)),r=>r.id),['plant-rpe']);
});
test('plant gluconeogenesis does not imply undrawn free glucose or mitochondrial PEP synthesis',()=>{
 const a=vm.runInContext('plantAtlasData',c),get=id=>a.objects.find(o=>o.sourceId===id);
 for(const id of [50522,271,275])assert.ok(!get(id).pathways.includes('Gluconeogenesis'));
 assert.ok(get(50522).pathways.includes('Glycolysis'));
 assert.ok(get(275).referenceLink);
 assert.ok(!get(275).referenceHighlightPathways.includes('Gluconeogenesis'));
 assert.ok(get(50529).pathways.includes('Gluconeogenesis'));
});
