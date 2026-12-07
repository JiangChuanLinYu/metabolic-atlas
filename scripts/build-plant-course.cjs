const fs=require('fs');const records=require('./plant-course-records.json');
const structures=fs.existsSync('scripts/plant-structures.json')?require('./plant-structures.json'):{};
const runtime=`
for(const r of plantCourseRecords)courseReactions.push(r);
for(const [name,ids] of Object.entries(plantAtlasData.bindings.molecules)){
 if(!courseMetabolites[name])courseMetabolite(name,[]);courseMetabolites[name].ids.push(...ids.map(id=>id+1000000));
}
for(const [id,names] of Object.entries(plantAtlasData.bindings.groups)){
 mapCompoundGroups[Number(id)+1000000]=names;
 for(const name of names)if(!courseMetabolites[name])courseMetabolite(name,[]);
}
for(const r of plantCourseRecords)for(const name of r.metabolites)if(!courseMetabolites[name])courseMetabolite(name,[]);
for(const [name,structure]of Object.entries(plantStructures)){if(!courseMetabolites[name])courseMetabolite(name,[]);Object.assign(courseMetabolites[name],structure);}
`;
fs.writeFileSync('dist/plant-course.js','const plantCourseRecords = '+JSON.stringify(records)+';\nconst plantStructures = '+JSON.stringify(structures)+';\n'+runtime);
fs.writeFileSync('dist/plant-routes.js',`
// Only reactions bound to the supplied plant diagram participate in this graph.
const plantBaseEdges=[...routeEdges];
function addPlantRoute(reaction,from,to,pathway,reversible=false,condition){
 const start=routeEdges.length;routeStep(reaction,from,to,pathway,reversible);
 for(const e of routeEdges.slice(start)){
  e.cells=['C₃ Photosynthetic Cell'];
  if(condition)e.condition=condition;
 }
}
for(const r of plantCourseRecords){
 if(!r.objects.length)continue;
 if(r.sharedId){
  for(const edge of plantBaseEdges.filter(e=>e.reaction===r.sharedId)){
   const pathway=edge.pathway==='Glycogen Metabolism'?'Starch & Sucrose Metabolism':edge.pathway;
   if((!edge.cells||edge.cells.includes('C₃ Photosynthetic Cell'))&&plantAtlasData.availablePathways.includes(pathway)){
    addPlantRoute(r.id,edge.from,edge.to,pathway,false,edge.condition);
   }
  }
 }else if(r.pathway&&!r.transport&&!r.proposed&&r.metabolites.length>1){
  addPlantRoute(r.id,r.metabolites[0],r.metabolites[1],r.pathway,r.reversible,r.routeCondition);
 }
 if(r.sharedId)enzymeAliases[r.id]=[...(enzymeAliases[r.sharedId]||[]),r.name];
}
addPlantRoute('plant-gs','NH4+','Glutamine','Nitrogen Assimilation');
addPlantRoute('plant-rubisco-c','CO2','3-Phosphoglycerate','Calvin–Benson Cycle');
addPlantRoute('plant-icl','Isocitrate','Succinate','Glyoxylate Cycle');
addPlantRoute('plant-arginase','Arginine','Urea','Urea Cycle');
addPlantRoute('plant-asl','Argininosuccinate','Fumarate','Urea Cycle');
for(const product of ['Phenylalanine','Tyrosine']){
 addPlantRoute('plant-aromatic-summary','Phosphoenolpyruvate',product,'Aromatic Amino Acid Biosynthesis');
}
for(const product of ['Tryptophan','Phenylalanine','Tyrosine']){
 addPlantRoute('plant-aromatic-summary','Erythrose 4-phosphate',product,'Aromatic Amino Acid Biosynthesis');
}
addPlantRoute('plant-sps','Fructose 6-phosphate','Sucrose 6-phosphate','Starch & Sucrose Metabolism');
Object.assign(compoundAliases,{
 'Ribulose 1,5-bisphosphate':['RuBP','Ru1,5BP'],
 'Ribulose 5-phosphate':['Ru5P'],
 '2-Phosphoglycolate':['2PGly','2-phosphoglycolic acid'],
 'ADP-Glucose':['ADPG'], 'Sucrose 6-phosphate':['S6P'],
 'Nitrate':['NO3','NO3-'],'Nitrite':['NO2','NO2-'],
 'Glyoxylate':['Glyox'],'Glycolate':['Glycolic acid'],
 'Plastoquinone':['PQ'],'Plastoquinol':['PQH2']
});
Object.assign(enzymeAliases,{
 'plant-pepc':['PEPC'],
 'plant-shared-me':['ME'],
 'plant-rubisco-c':['Rubisco','RuBisCO','RBC'], 'plant-prk':['PRK'],
 'plant-nr':['NR','NIA'], 'plant-nir':['NiR'], 'plant-gs':['GS','GLN'],
 'plant-gogat':['GOGAT','Fd-GOGAT'],'plant-agpase':['AGPase','AGP'],
 'plant-sps':['SPS'],'plant-spp':['SPP'],'plant-icl':['ICL'], 'plant-ms':['MLS','MS'],
 'plant-psii':['PSII','PS2'],'plant-psi':['PSI','PS1'],'plant-fnr':['FNR'],
 'plant-pyd1-u':['PYD1'],'plant-pyd2-u':['PYD2'],'plant-pyd3-u':['PYD3']
});
Object.assign(routeMapObjects,{
 'plant-pepc':[1050566,1050608,1000061,1000073,1000271,1000272,1000274,1000276,1000277,1000278,1000279,1000281,1000283,1000310],
 'plant-shared-me':[1050571,1000287,1000303,1000304,1000305,1000306,1000307,1000308,1000309]
});
`);
console.log('Built plant course and route data');
