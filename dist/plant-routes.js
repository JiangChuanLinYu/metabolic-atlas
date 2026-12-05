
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
  addPlantRoute(r.id,r.metabolites[0],r.metabolites[1],r.pathway,r.reversible);
 }
 if(r.sharedId)enzymeAliases[r.id]=[...(enzymeAliases[r.sharedId]||[]),r.name];
}
addPlantRoute('plant-gs','NH4+','Glutamine','Nitrogen Assimilation');
addPlantRoute('plant-rubisco-c','CO2','3-Phosphoglycerate','Calvin–Benson Cycle');
addPlantRoute('plant-icl','Isocitrate','Succinate','Glyoxylate Cycle');
addPlantRoute('plant-arginase','Arginine','Urea','Arginine Metabolism');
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
 'plant-rubisco-c':['Rubisco','RuBisCO','RBC'], 'plant-prk':['PRK'],
 'plant-nr':['NR','NIA'], 'plant-nir':['NiR'], 'plant-gs':['GS','GLN'],
 'plant-gogat':['GOGAT','Fd-GOGAT'],'plant-agpase':['AGPase','AGP'],
 'plant-sps':['SPS'],'plant-spp':['SPP'],'plant-icl':['ICL'], 'plant-ms':['MLS','MS'],
 'plant-psii':['PSII','PS2'],'plant-psi':['PSI','PS1'],'plant-fnr':['FNR'],
 'plant-pyd1-u':['PYD1'],'plant-pyd2-u':['PYD2'],'plant-pyd3-u':['PYD3']
});
