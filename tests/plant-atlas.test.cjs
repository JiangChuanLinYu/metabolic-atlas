const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});for(const f of ['atlas-data','muscle-data','plant-data','course-data','map-update','muscle-course','plant-course','availability','route-data','route-update','muscle-routes','plant-routes'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),c);
vm.runInContext("const state={group:'Plant',cell:'C₃ Photosynthetic Cell'};function available(p){return plantAtlasData.availablePathways.includes(p)&&isPathwayAvailable(p,state.group,state.cell)}",c);
vm.runInContext(fs.readFileSync('dist/route-search.js','utf8').replace(/initRouteSearch\(\);\s*$/,''),c);const run=s=>vm.runInContext(s,c);
test('plant layers are complete, independently namespaced and reachable by select-all',()=>{
 const unhighlighted = new Set([74, 105, 158, 210053, 210078, 224061, 224062, 224063]);
 const a=run('plantAtlasData');assert.equal(a.objects.length,1261);assert.equal(new Set(a.objects.map(o=>o.id)).size,1261);
 for(const o of a.objects){assert.equal(o.id,o.sourceId+1000000);assert.ok(fs.existsSync('dist/'+o.asset));for(const k of ['x','y','width','height'])assert.ok(Number.isFinite(o[k]));if(!o.background&&!o.referenceLink&&!unhighlighted.has(o.sourceId))assert.ok(o.pathways.some(p=>run('available('+JSON.stringify(p)+')')),String(o.sourceId));}
 for(const p of ['Light Reactions','Calvin–Benson Cycle','Photorespiration','Urea Cycle','Nitrogen Assimilation','Glyoxylate Cycle'])assert.ok(a.availablePathways.includes(p));
 for(const p of ['Arginine Metabolism','Ketone Body Metabolism','Cori Cycle','Cholesterol Metabolism'])assert.ok(!a.availablePathways.includes(p));
});
test('plant clicks never inherit animal reaction meanings or hormonal regulation',()=>{
 const {a,r,m}=run('({a:plantAtlasData,r:courseReactions,m:courseMetabolites})');
 for(const o of a.objects){const rs=r.filter(r=>r.objects.includes(o.id)),ms=Object.values(m).filter(m=>m.ids.includes(o.id));assert.ok(rs.length+ms.length<=1,'ambiguous '+o.sourceId);if(o.referenceLink||o.background)assert.equal(rs.length+ms.length,0);}
 for(const r of run('plantCourseRecords')){assert.ok(r.cells.includes('C₃ Photosynthetic Cell'));assert.ok(!r.regulation.some(e=>/insulin|glucagon|epinephrine/i.test(e.m)));}
 assert.equal(r.find(r=>r.objects.includes(1012049)).id,'plant-rubisco-c');assert.equal(r.find(r=>r.objects.includes(1012195)).id,'plant-gs');
});
test('plant route graph includes carbon fixation, sugar entry and nitrogen assimilation',()=>{
 const find=(a,b)=>run('findRoutes('+JSON.stringify(a)+','+JSON.stringify(b)+',routeEdges.filter(routeEdgeInCurrentCell)).routes');
 for(const [a,b]of [['Ribulose 1,5-bisphosphate','3-Phosphoglycerate'],['Nitrate','Glutamate'],['Galactose','Pyruvate'],['Mannose','Pyruvate'],['Isocitrate','Glyoxylate']])assert.ok(find(a,b).length,a+' to '+b);
 assert.equal(find('Acetyl-CoA','Acetoacetate').length,0);
 const rs=run('courseReactions'),edges=run('routeEdges.filter(routeEdgeInCurrentCell)');for(const e of edges){const r=rs.find(r=>r.id===e.reaction);assert.ok(r&&r.metabolites.includes(e.from)&&r.metabolites.includes(e.to),e.reaction);assert.ok(!r.proposed);}
});
test('new plant structures are locally available and retain source links',()=>{
 const structures=run('plantStructures');assert.ok(Object.keys(structures).length>=70);for(const s of Object.values(structures)){assert.ok(fs.existsSync('dist/'+s.structureImage));assert.match(s.structureUrl,/pubchem.ncbi.nlm.nih.gov/);}
});
test('plant urea recycling and nitrate assimilation highlight their own nitrogen sources',()=>{
 const edges=run('routeEdges.filter(routeEdgeInCurrentCell)');
 const find=run('findRoutes');
 assert.ok(find('Arginine','Urea',edges).routes.some(route=>route.some(edge=>edge.pathway==='Urea Cycle')));
 assert.ok(find('Urea','Glutamine',edges).routes.some(route=>route.some(edge=>edge.reaction==='plant-urease')&&route.some(edge=>edge.reaction==='plant-gs')));
 const get=id=>run('plantAtlasData').objects.find(o=>o.sourceId===id);
 assert.deepEqual(Array.from(get(228).pathways),['Nitrogen Assimilation']);
 assert.deepEqual(Array.from(get(223).pathways),['Urea Cycle']);
 assert.ok(get(12195).pathways.includes('Urea Cycle'));
 assert.ok(!edges.some(edge=>edge.reaction==='plant-urease'&&edge.pathway==='Nitrogen Assimilation'));
 assert.ok(find('Erythrose 4-phosphate','Tyrosine',edges).routes.some(route=>route.some(edge=>edge.reaction==='plant-aromatic-summary')));
 assert.match(get(12353).text,/^6 reduced/);
});
test('PEPC search connects plant PEP to oxaloacetate and lights both labels and the new arrow',()=>{
 const edges=run("routeEdges.filter(routeEdgeInCurrentCell).filter(e=>e.reaction==='plant-pepc')");
 assert.equal(edges.length,1);
 const routes=run('findRoutes')('Phosphoenolpyruvate','Oxaloacetate',edges).routes;
 assert.equal(routes.length,1);
 run('atlasData=plantAtlasData');
 const highlighted=run('routeObjectIds')(routes);
 for(const id of [1050566,1000276,1000277,1000278,1000283,1000274,1000061,1000073]){
  assert.ok(highlighted.includes(id));
  assert.ok(run('atlasData').objects.find(o=>o.id===id).pathways.includes('Anaplerotic Reactions'));
 }
 assert.equal(run("resolveQuery('PEPC')[0].id"),'plant-pepc');
 assert.equal(run("routeEdges.filter(routeEdgeInCurrentCell).some(e=>e.reaction==='plant-shared-pepck'||e.reaction==='plant-shared-me'&&e.from==='Pyruvate')"),false);
});

test('plant cell background preserves cropped source pixels without Office clip paths',()=>{
 const a=run('plantAtlasData'),o=a.objects.find(o=>o.sourceId===373),svg=fs.readFileSync('dist/'+o.asset,'utf8');assert.match(svg,/viewBox=/);assert.match(svg,/data:image\/png;base64/);assert.ok(!svg.includes('clipPath'));assert.ok(o.background);
});
test('plant IMP connector is hidden unless Purine Degradation is selected',()=>{
 const source=fs.readFileSync('dist/atlas.js','utf8');
 const elements=new Map();
 function element(){
  return {style:{},dataset:{},classList:{toggle(){}},append(){},replaceChildren(){},setAttribute(){}};
 }
 const host=element();
 host.append=child=>elements.set(Number(child.dataset.id),child);
 host.querySelector=selector=>elements.get(Number(selector.match(/\d+/)[0]));
 const document={createElement:element,getElementById:id=>id==='atlas-map'?host:element()};
 const context=vm.createContext({document,requestAnimationFrame(){},available:()=>true,
  atlasData:{...run('plantAtlasData'),objects:run('plantAtlasData.objects.filter(o=>o.sourceId===114)')}});
 vm.runInContext(source.slice(0,source.indexOf('function setAtlasZoom')),context);
 for(const [selection,hidden] of [['Anaplerotic Reactions',true],['Purine Degradation',false],['',true]]){
  vm.runInContext('atlasSelection.clear();'+(selection?'atlasSelection.add('+JSON.stringify(selection)+');':'')+'renderAtlas();',context);
  assert.equal(elements.get(1000114).hidden,hidden);
 }
});
test('plant anaplerotic highlighting retains the cofactor arrows and excludes neighboring reactions',()=>{
 const objects=run('plantAtlasData.objects');
 for(const id of [279,282,302,310]){
  const arrow=objects.find(o=>o.sourceId===id);
  assert.ok(arrow.pathways.includes('Anaplerotic Reactions'));
  assert.match(fs.readFileSync('dist/'+arrow.asset,'utf8'),/stroke="#0000FF" stroke-width="1\.8"/);
 }
 for(const id of [313,314,315,316,317,318,320]){
  assert.ok(!objects.find(o=>o.sourceId===id).pathways.includes('Anaplerotic Reactions'));
 }
});

test('plant highlights separate sterol synthesis, nitrogen assimilation and TAG oxidation', () => {
 const objects = new Map(run('plantAtlasData').objects.map(object => [object.sourceId, object]));
 const shows = (id, pathway) => objects.get(id).pathways.includes(pathway);
 const tag = 'Triacylglycerol Metabolism';
 const oxidation = 'Fatty Acid β-Oxidation';
 assert.deepEqual(Array.from(objects.get(6).pathways), ['Pentose Phosphate Pathway']);
 assert.ok(!shows(13009, 'Aromatic Amino Acid Biosynthesis'));
 assert.ok(shows(50566, 'Aromatic Amino Acid Biosynthesis'));
 assert.ok(!shows(92, 'Nitrogen Assimilation'));
 assert.ok(shows(228, 'Nitrogen Assimilation'));
 for (const id of [419, 420, 421, 422, 423, 424, 425, 98001]) {
  assert.ok(shows(id, 'Phytosterol Biosynthesis'));
  assert.ok(!shows(id, 'Fatty Acid Biosynthesis'));
 }
 for (const id of [50577, 50578, 50579, 50580, 50583]) assert.ok(!shows(id, tag));
 for (const id of [112, 113, 118, 119, 120, 175]) assert.ok(shows(id, oxidation) && shows(id, tag));
 assert.ok(!shows(50596, tag));
 assert.ok(!shows(50616, tag));
});
