const muscleRouteRows=[
 ['aldh','Acetaldehyde','Acetate','Acetate Metabolism'],
 ['acss','Acetate','Acetyl-CoA','Acetate Metabolism'],
 ['muscle-bdh','D-β-Hydroxybutyrate','Acetoacetate','Ketone Body Metabolism',true],
 ['muscle-scot','Acetoacetate','Acetoacetyl-CoA','Ketone Body Metabolism'],
 ['muscle-thiolase','Acetoacetyl-CoA','Acetyl-CoA','Ketone Body Metabolism'],
 ['muscle-ck','Phosphocreatine','Creatine','Creatine Phosphate System',true],
 ['creatinine-spontaneous','Creatine','Creatinine','Creatine Phosphate System'],
 ['creatinine-spontaneous','Phosphocreatine','Creatinine','Creatine Phosphate System'],
 ['muscle-gs','Glutamate','Glutamine','Nitrogen Transport'],
 ['muscle-gpd1','Dihydroxyacetone phosphate','Glycerol 3-phosphate','NADH Shuttles',true]
];
for(const row of muscleRouteRows){const start=routeEdges.length;routeStep(...row);for(const e of routeEdges.slice(start))e.cells=['Skeletal Muscle Cell'];}
Object.assign(compoundAliases,{Creatine:['Cr'],Phosphocreatine:['PCr','Creatine phosphate'],Creatinine:['Crn'],'γ-Glutamyl phosphate':['gamma-glutamyl phosphate'],GSH:['Reduced glutathione'],GSSG:['Oxidized glutathione']});
Object.assign(enzymeAliases,{'muscle-ck':['CK','CPK','Creatine kinase'],'muscle-scot':['SCOT','OXCT1','Thiophorase'],'muscle-bdh':['BDH1'],'muscle-gs':['GS','GLUL'],'muscle-gpd1':['GPD1'],glut4:['GLUT4'],'glutathione-reductase':['GSR','GR']});
