const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});
for(const name of ['atlas-data','muscle-data','course-data','map-update','muscle-course'])vm.runInContext(fs.readFileSync('dist/'+name+'.js','utf8'),c);
for(const name of ['atlasData','muscleAtlasData'])test(name+' sugar entry selections continue through glycolysis without unrelated arrows',()=>{
 const data=vm.runInContext(name,c),find=id=>data.objects.find(o=>(o.sourceId??o.id)===id),has=(id,p)=>find(id).pathways.includes(p);
 for(const p of ['Galactose Metabolism','Mannose Metabolism'])for(const id of [530,533,537,543,549,557,563,566,571,572])assert.ok(has(id,p),p+' missing '+id);
 for(const id of [282,370,281,698,529,531,532])assert.ok(has(id,'Galactose Metabolism'));
 assert.ok(has(370,'Glycogen Metabolism'));assert.ok(!has(370,'Mannose Metabolism'));
 for(const p of ['Galactose Metabolism','Mannose Metabolism'])for(const id of [522,528,702,540])assert.ok(!has(id,p),'unrelated branch '+id);
 const reactions=vm.runInContext('courseReactions',c);
 for(const [id,r] of [[370,'udpg'],[369,'mpi'],[371,'mannose-hk']])assert.deepEqual(Array.from(reactions.filter(r=>r.objects.includes(find(id).id)),r=>r.id),[r]);
});
