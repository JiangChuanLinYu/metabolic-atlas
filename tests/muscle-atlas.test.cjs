const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});
for(const file of ['atlas-data','muscle-data','course-data','map-update','muscle-course','route-data','route-update','muscle-routes','availability'])vm.runInContext(fs.readFileSync('dist/'+file+'.js','utf8'),c);
vm.runInContext("const state={cell:'Skeletal Muscle Cell',group:'Animal'};function available(p){return isPathwayAvailable(p,state.group,state.cell)&&muscleAtlasData.availablePathways.includes(p)}",c);
vm.runInContext(fs.readFileSync('dist/route-search.js','utf8').replace(/initRouteSearch\(\);\s*$/,''),c);
const run=s=>vm.runInContext(s,c);
test('muscle diagram has independent IDs, complete assets and reviewed memberships',()=>{
 const data=run('muscleAtlasData');assert.equal(data.objects.length,815);
 for(const o of data.objects){assert.ok(o.id>=10000);assert.ok(fs.existsSync('dist/'+o.asset));assert.ok(o.background||o.referenceLink||o.pathways.length);for(const k of ['x','y','width','height'])assert.ok(Number.isFinite(o[k]));}
 assert.deepEqual(Array.from(data.objects.filter(o=>o.background).map(o=>o.sourceId)),[4]);
 assert.equal(data.objects.find(o=>o.sourceId===180).text,'GLUT4');
 assert.ok(!data.availablePathways.includes('Gluconeogenesis'));assert.ok(!data.availablePathways.includes('Urea Cycle'));
});
test('muscle bindings do not inherit unrelated liver ID meanings',()=>{
 const {objects,reactions,molecules}=run('({objects:muscleAtlasData.objects,reactions:courseReactions,molecules:courseMetabolites})');
 for(const o of objects){const rs=reactions.filter(r=>r.objects.includes(o.id)),ms=Object.values(molecules).filter(m=>m.ids.includes(o.id));assert.ok(rs.length+ms.length<=1,'ambiguous '+o.id);if(o.referenceLink)assert.equal(rs.length+ms.length,0);}
 assert.equal(reactions.find(r=>r.objects.includes(10353)).id,'muscle-ck');
 assert.equal(reactions.find(r=>r.objects.includes(10127)).id,'muscle-scot');
 assert.equal(reactions.find(r=>r.objects.includes(10356)).id,'muscle-gs');
 assert.ok(!reactions.find(r=>r.id==='gs').objects.some(id=>id>=10000));
 for(const name of ['Creatine','Phosphocreatine','Creatinine'])assert.ok(fs.existsSync('dist/'+molecules[name].structureImage));
});
test('muscle queries include ketone utilization and creatine but exclude hepatic glucose production',()=>{
 const find=(a,b)=>run('findRoutes('+JSON.stringify(a)+','+JSON.stringify(b)+',routeEdges.filter(routeEdgeInCurrentCell)).routes');
 for(const [a,b] of [['Phosphocreatine','Creatine'],['Glutamate','Glutamine'],['D-β-Hydroxybutyrate','Acetyl-CoA']])assert.ok(find(a,b).length,a+' to '+b);
 assert.equal(find('Pyruvate','Glucose').length,0);
 assert.equal(find('Acetyl-CoA','Acetoacetate').length,0);
 assert.equal(run("routeEdges.filter(routeEdgeInCurrentCell).some(e=>e.reaction==='ketone')"),false);
 run('atlasData=muscleAtlasData');const ids=run("routeObjectIds(findRoutes('Phosphocreatine','Creatine',routeEdges.filter(routeEdgeInCurrentCell)).routes)");assert.ok(ids.length);assert.ok(ids.every(id=>id>=10000));
});

test('select-all covers corrected muscle objects and leaves only explicitly excluded branches gray',()=>{
 const data=run('muscleAtlasData');
 const excluded=new Set(['Gluconeogenesis','Aromatic Amino Acid Biosynthesis']);
 for(const o of data.objects){if(o.background||o.referenceLink)continue;
  assert.ok(o.pathways.some(p=>data.availablePathways.includes(p))||o.pathways.every(p=>excluded.has(p)), 'unreachable muscle object '+o.sourceId);
 }
 for(const id of [148,154,172,333,344,346,862,385,384,425,431,839,896,893,226]){
  const o=data.objects.find(o=>o.sourceId===id);assert.ok(o.pathways.some(p=>run('available('+JSON.stringify(p)+')')),String(id));
 }
 for(const [id,reaction] of [[148,'glut4'],[344,'ald'],[385,'ant'],[839,'chol-start']])assert.equal(run('courseReactions.find(r=>r.objects.includes('+ (id+10000) +')).id'),reaction);
 assert.ok(run("findRoutes('Acetate','Acetyl-CoA',routeEdges.filter(routeEdgeInCurrentCell)).routes.length"));
});
