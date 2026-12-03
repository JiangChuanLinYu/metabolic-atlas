// Muscle-specific reactions; hepatic ketogenesis and bacterial GS regulation
// are not substituted for these records.
courseReaction('glycerol-kinase','Glycerol kinase','Glycerol + ATP → glycerol 3-phosphate + ADP',['Glycerol','ATP','Glycerol 3-phosphate','ADP'],'Atlas',1);
courseReaction('fatty-acyl-synthetase','Fatty acyl-CoA synthetase','Fatty acids + CoA-SH + ATP → fatty acyl-CoA + AMP + PPi',['Fatty acids','CoA-SH','ATP','Fatty acyl-CoA','AMP','PPi'],'Atlas',1);
courseReaction('lipoprotein-lipase','Lipoprotein lipase','Triacylglycerol + 3 H₂O → glycerol + 3 fatty acids',['Triacylglycerol','Glycerol','Fatty acids'],'Atlas',1);
courseReaction('odd-chain','Propionyl-CoA to succinyl-CoA','Propionyl-CoA → D-methylmalonyl-CoA ⇌ L-methylmalonyl-CoA → succinyl-CoA',['Propionyl-CoA','D-Methylmalonyl-CoA','L-Methylmalonyl-CoA','Succinyl-CoA'],'Atlas',1);
courseReaction('muscle-bdh','β-Hydroxybutyrate dehydrogenase','D-β-Hydroxybutyrate + NAD⁺ ⇌ acetoacetate + NADH + H⁺',['D-β-Hydroxybutyrate','NAD+','Acetoacetate','NADH'],'Ch17',53);
courseReaction('muscle-scot','Succinyl-CoA:acetoacetate CoA transferase (SCOT)','Acetoacetate + succinyl-CoA → acetoacetyl-CoA + succinate',['Acetoacetate','Succinyl-CoA','Acetoacetyl-CoA','Succinate'],'Ch17',53);
courseReaction('muscle-thiolase','Acetoacetyl-CoA thiolase','Acetoacetyl-CoA + CoA-SH → 2 acetyl-CoA',['Acetoacetyl-CoA','CoA-SH','Acetyl-CoA'],'Ch17',53);
courseReaction('muscle-ck','Creatine kinase','Phosphocreatine + ADP + H⁺ ⇌ creatine + ATP',['Phosphocreatine','ADP','Creatine','ATP'],'Atlas',1);
courseReaction('creatinine-spontaneous','Creatinine formation','Creatine → creatinine + H₂O; phosphocreatine → creatinine + Pi',['Creatine','Phosphocreatine','Creatinine','Pi'],'Atlas',1);
courseReaction('muscle-gs','Muscle glutamine synthetase','Glutamate + ATP + NH₄⁺ → glutamine + ADP + Pi',['Glutamate','ATP','NH4+','Glutamine','ADP','Pi','γ-Glutamyl phosphate'],'Ch18',16);
courseReaction('muscle-gpd1','Cytosolic glycerol 3-phosphate dehydrogenase','DHAP + NADH + H⁺ ⇌ glycerol 3-phosphate + NAD⁺',['Dihydroxyacetone phosphate','NADH','Glycerol 3-phosphate','NAD+'],'Ch19-I',79);
courseReaction('glut4','GLUT4','Extracellular glucose ⇌ intracellular glucose',['Glucose'],'Atlas',1,[],[effect('Insulin','activates','胰岛素促进 GLUT4 转位到肌细胞膜，增加葡萄糖摄取。','https://www.uniprot.org/uniprotkb/P01308/entry','UniProt：Insulin')]);
courseReaction('glutathione-reductase','Glutathione reductase','GSSG + NADPH + H⁺ → 2 GSH + NADP⁺',['GSSG','NADPH','GSH','NADP+'],'Atlas',1);
for(const id of ['muscle-bdh','muscle-scot','muscle-thiolase','muscle-ck','creatinine-spontaneous','muscle-gs','muscle-gpd1','glut4','glutathione-reductase'])courseReactions.find(r=>r.id===id).cells=['Skeletal Muscle Cell'];
for(const [name,ids] of Object.entries(muscleAtlasData.bindings.molecules)){
 if(!courseMetabolites[name])courseMetabolite(name,[]);
 courseMetabolites[name].ids.push(...ids.map(id=>id+10000));
}
for(const [id,objects] of Object.entries(muscleAtlasData.bindings.reactions)){
 const reaction=courseReactions.find(r=>r.id===id);
 if(!reaction)throw new Error('Missing muscle reaction '+id);
 reaction.objects.push(...objects.map(id=>id+10000));
}
for(const [id,names] of Object.entries(muscleAtlasData.bindings.groups))mapCompoundGroups[Number(id)+10000]=names;
for(const r of courseReactions)for(const name of r.metabolites)if(!courseMetabolites[name])courseMetabolite(name,[]);
courseMetabolites.Phosphocreatine.reference=['Ch13',32];
courseMetabolites.Creatine.reference=['Ch13',32];
courseMetabolites['γ-Glutamyl phosphate'].reference=['Ch18',16];

for(const [name,file,cid] of [['Creatine','creatine',586],['Phosphocreatine','phosphocreatine',9548602],['Creatinine','creatinine',588]]){courseMetabolites[name].structureImage='assets/structures/'+file+'.png';courseMetabolites[name].structureUrl='https://pubchem.ncbi.nlm.nih.gov/compound/'+cid;}
