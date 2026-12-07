
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});for(const f of ['atlas-data.js','course-data.js','map-update.js','route-data.js','route-update.js','availability.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),c);
vm.runInContext(fs.readFileSync('dist/route-search.js','utf8').replace(/initRouteSearch\(\);\s*$/,''),c);
const run=code=>vm.runInContext(code,c);
test('aliases resolve enzymes and compounds without silently resolving ambiguity',()=>{
 assert.equal(run("resolveQuery('g6p')[0].name"),'Glucose 6-phosphate');
 assert.equal(run("resolveQuery('PFK-1')[0].id"),'pfk');
 assert.equal(run("resolveQuery('G3P').length"),2);
 assert.equal(run("resolveQuery('PGM').length"),2);
});
test('routes respect directions, enumerate alternatives and exclude cofactor shortcuts',()=>{
 assert.ok(run("findRoutes('Glucose 6-phosphate','Pyruvate',routeEdges).routes.length")>=2);
 assert.equal(run("findRoutes('Pyruvate','Glucose',routeEdges.filter(e=>isPathwayAvailable(e.pathway,'Animal','Skeletal Muscle Cell'))).routes.length"),0);
 assert.equal(run("routeEdges.some(e=>['ATP','NADH','NAD+'].includes(e.from))"),false);
 assert.equal(run("findRoutes('Arginine','Urea',routeEdges.filter(e=>isPathwayAvailable(e.pathway,'Animal','Hepatocyte'))).routes.length"),1);
 for(const path of run("findRoutes('Glucose 6-phosphate','Pyruvate',routeEdges).routes")){
  const names=[path[0].from,...path.map(e=>e.to)];assert.equal(new Set(names).size,names.length);
 }
});
test('search reports truncation rather than claiming all routes',()=>{
 assert.equal(run("findRoutes('Glucose 6-phosphate','Pyruvate',routeEdges,1).truncated"),true);
 assert.equal(run("findRoutes('Glucose 6-phosphate','Pyruvate',routeEdges,200,1).truncated"),true);
});
test('every edge resolves to a curated reaction and names its actual participants',()=>{
 for(const e of run('routeEdges')){
  const r=run('courseReactions').find(r=>r.id===e.reaction);assert.ok(r,e.reaction);
  assert.ok(r.metabolites.includes(e.from),e.reaction+': '+e.from);assert.ok(r.metabolites.includes(e.to),e.reaction+': '+e.to);
 }
});
test('hepatic anaplerotic routes highlight the matching arrows and nearby substrates',()=>{
 for(const [enzyme,from,to,ids] of [
  ['pc','Pyruvate','Oxaloacetate',[592,608,225,229]],
  ['pepck','Phosphoenolpyruvate','Oxaloacetate',[566,256,257,262,263,264]],
  ['me','Pyruvate','L-Malate',[571,408,410,411,412,413]]
 ]){
  const edges=run('routeEdges').filter(e=>e.pathway==='Anaplerotic Reactions'&&e.reaction===enzyme);
  const routes=run('findRoutes')(from,to,edges).routes;
  assert.equal(routes.length,1,enzyme);
  const highlighted=run('routeObjectIds')(routes);
  for(const id of ids){
   assert.ok(highlighted.includes(id),enzyme+' '+id);
   assert.ok(run('atlasData').objects.find(o=>o.id===id).pathways.includes('Anaplerotic Reactions'));
  }
 }
});
test('the glutamate connector follows AST in the NADH shuttle and glutamate search',()=>{
 const edge=run('routeEdges').find(e=>e.reaction==='ast'&&e.from==='Glutamate'&&e.to==='α-Ketoglutarate');
 assert.ok(run('routeObjectIds')([[edge]]).includes(265));
 const connector=run('atlasData').objects.find(o=>o.id===265);
 assert.ok(connector.pathways.includes('NADH Shuttles'));
 assert.ok(!connector.pathways.includes('Oxidative Phosphorylation'));
 assert.equal(run('routeEdges').some(e=>e.reaction==='ast'&&e.from==='Glutamate'&&e.to==='Aspartate'),false);
});
test('animal glucose-to-pyruvate search selects glycolysis and nearby labels only',()=>{
 const animal=vm.createContext({});
 for(const file of ['atlas-data','muscle-data','course-data','map-update','muscle-course','route-data','route-update','muscle-routes','availability','cell-atlases','route-search']){
  vm.runInContext(fs.readFileSync('dist/'+file+'.js','utf8').replace(/initRouteSearch\(\);\s*$/,''),animal);
 }
 const runAnimal=source=>vm.runInContext(source,animal);
 runAnimal("const state={group:'Animal',cell:'Hepatocyte'}; function available(path){return isPathwayAvailable(path,state.group,state.cell)&&(!atlasData.availablePathways||atlasData.availablePathways.includes(path));}");
 for(const [cell,offset] of [['Hepatocyte',0],['Skeletal Muscle Cell',10000]]){
  runAnimal('state.cell='+JSON.stringify(cell)+';atlasData=atlasForCell();');
  const routes=runAnimal("findFocusedRoutes('Glucose','Pyruvate',routeEdges.filter(routeEdgeInCurrentCell)).routes");
  assert.equal(routes.length,1);
  assert.deepEqual(Array.from(routes[0],edge=>edge.reaction),['hk','pgi','pfk','ald','gapdh','pgk','pgm','eno','pk']);
  const ids=runAnimal('routeObjectIds')([routes[0]]);
  for(const id of [520,522,529,543,571])assert.ok(ids.includes(id+offset));
  for(const id of [94,123,133,359,360,361,362,363,364,511,512,592,608])assert.ok(!ids.includes(id+offset),String(id));
 }
});
