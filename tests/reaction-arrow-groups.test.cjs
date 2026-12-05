const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});for(const f of ['atlas-data','muscle-data','plant-data','course-data','map-update','muscle-course','plant-course'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),c);
const review=require('../scripts/reviewed-reaction-groups.json');
for(const [cell,groups]of Object.entries(review))test(cell+' reviewed reaction arrows and labels highlight together',()=>{
 const a=vm.runInContext(cell==='atlas'?'atlasData':cell+'AtlasData',c);
 for(const group of groups)for(const id of group.ids){const o=a.objects.find(o=>(o.sourceId??o.id)===id);assert.deepEqual(Array.from(o.pathways).sort(),[...group.pathways].sort(),group.name+' '+id);}
});
test('reused arrow IDs no longer open unrelated enzyme details',()=>{
 const rs=vm.runInContext('courseReactions',c);const expected=[[344,'ald'],[346,'ald'],[333,'tpi'],[668,'idh'],[181,'fas'],[693,'aa-glu-family'],[10668,'idh'],[1000344,'plant-shared-ald'],[1050668,'plant-shared-idh'],[1012091,'plant-plastid-pgm'],[1210059,'plant-ndpk'],[1210043,'plant-udp-kinase']];
 for(const [id,r]of expected)assert.deepEqual(Array.from(rs.filter(r=>r.objects.includes(id)),r=>r.id),[r]);
 for(const id of [273,274])assert.equal(rs.some(r=>r.objects.includes(id)),false);
});
test('aldolase arrows are included in gluconeogenesis, not the fructose-specific cleavage',()=>{
 const a=vm.runInContext('atlasData',c);for(const id of [344,346,347]){const o=a.objects.find(o=>o.id===id);assert.ok(o.pathways.includes('Gluconeogenesis'));assert.ok(!o.pathways.includes('Fructose Metabolism'));}
 for(const id of [343,348,349]){const o=a.objects.find(o=>o.id===id);assert.ok(o.pathways.includes('Fructose Metabolism'));assert.ok(!o.pathways.includes('Gluconeogenesis'));}
});
