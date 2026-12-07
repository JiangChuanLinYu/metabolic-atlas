
const updatedRouteRows=[
 ['pepck','Oxaloacetate','Phosphoenolpyruvate','Gluconeogenesis'],
 ['pepck','Phosphoenolpyruvate','Oxaloacetate','Anaplerotic Reactions'],
 ['g6pase','Glucose 6-phosphate','Glucose','Gluconeogenesis'],
 ['udpg','Glucose 1-phosphate','UDP-Glucose','Glycogen Metabolism',true],
 ['gly-synth','UDP-Glucose','Glycogen','Glycogen Metabolism'],
 ['debranch','Glycogen','Glucose','Glycogen Metabolism'],
 ['frk','Fructose','Fructose 1-phosphate','Fructose Metabolism'],
 ['f1ald','Fructose 1-phosphate','Dihydroxyacetone phosphate','Fructose Metabolism',true],
 ['f1ald','Fructose 1-phosphate','Glyceraldehyde','Fructose Metabolism',true],
 ['triokinase','Glyceraldehyde','Glyceraldehyde 3-phosphate','Fructose Metabolism'],
 ['mannose-hk','Mannose','Mannose 6-phosphate','Mannose Metabolism'],
 ['mpi','Mannose 6-phosphate','Fructose 6-phosphate','Mannose Metabolism',true],
 ['gal-entry','Galactose','UDP-Galactose','Galactose Metabolism'],
 ['gal-entry','UDP-Galactose','UDP-Glucose','Galactose Metabolism',true],
 ['acl','Citrate','Acetyl-CoA','Fatty Acid Biosynthesis'],
 ['acl','Citrate','Oxaloacetate','Fatty Acid Biosynthesis'],
 ['me','L-Malate','Pyruvate','Fatty Acid Biosynthesis'],
 ['me','Pyruvate','L-Malate','Anaplerotic Reactions'],
 ['fas','Acetyl-CoA','Palmitate','Fatty Acid Biosynthesis'],
 ['fas','Malonyl-CoA','Palmitate','Fatty Acid Biosynthesis'],
 ['gpat','Glycerol 3-phosphate','Phosphatidate','Triacylglycerol Metabolism'],
 ['pap','Phosphatidate','Diacylglycerol','Triacylglycerol Metabolism'],
 ['dgat','Diacylglycerol','Triacylglycerol','Triacylglycerol Metabolism'],
 ['chol-start','Acetyl-CoA','Acetoacetyl-CoA','Cholesterol Metabolism'],
 ['chol-start','Acetoacetyl-CoA','HMG-CoA','Cholesterol Metabolism'],
 ['chol-isoprene','Mevalonate','Activated isoprene','Cholesterol Metabolism'],
 ['chol-squalene','Activated isoprene','Squalene','Cholesterol Metabolism'],
 ['chol-final','Squalene','Cholesterol','Cholesterol Metabolism'],
 ['acat','Cholesterol','Cholesteryl ester','Cholesterol Metabolism'],
 ['chol-bile','Cholesterol','Bile acids','Cholesterol Metabolism'],
 ['prpps','Ribose 5-phosphate','PRPP','Purine Biosynthesis'],
 ['purines','PRPP','5-Phosphoribosylamine','Purine Biosynthesis'],
 ['pur-ring','5-Phosphoribosylamine','IMP','Purine Biosynthesis'],
 ['amp-synth','IMP','Adenylosuccinate','Purine Biosynthesis'],
 ['adsl','Adenylosuccinate','AMP','Purine Biosynthesis'],
 ['impdh','IMP','XMP','Purine Biosynthesis'],
 ['gmps','XMP','GMP','Purine Biosynthesis'],
 ['atcase','Aspartate','Carbamoyl aspartate','Pyrimidine Biosynthesis'],
 ['atcase','Carbamoyl phosphate','Carbamoyl aspartate','Pyrimidine Biosynthesis'],
 ['pyr-ring','Carbamoyl aspartate','UMP','Pyrimidine Biosynthesis'],
 ['ump-kinases','UMP','UTP','Pyrimidine Biosynthesis'],
 ['ctps','UTP','CTP','Pyrimidine Biosynthesis'],
 ['rnr','ADP','dADP','Deoxyribonucleotide Biosynthesis'],
 ['rnr','GDP','dGDP','Deoxyribonucleotide Biosynthesis'],
 ['rnr','CDP','dCDP','Deoxyribonucleotide Biosynthesis'],
 ['rnr','UDP','dUDP','Deoxyribonucleotide Biosynthesis'],
 ['ndpk','dUDP','dUTP','Deoxyribonucleotide Biosynthesis',true],
 ['dutpase','dUTP','dUMP','Deoxyribonucleotide Biosynthesis'],
 ['tyms','dUMP','dTMP','Deoxyribonucleotide Biosynthesis'],
 ['pur-deg','AMP','Hypoxanthine','Purine Degradation'],
 ['pur-deg','GMP','Xanthine','Purine Degradation'],
 ['xo','Hypoxanthine','Xanthine','Purine Degradation'],
 ['xo','Xanthine','Uric acid','Purine Degradation'],
 ['pyr-deg','Thymine','Propionyl-CoA','Pyrimidine Degradation'],
 ['pyr-deg','Propionyl-CoA','L-Methylmalonyl-CoA','Pyrimidine Degradation'],
 ['pyr-deg','L-Methylmalonyl-CoA','Succinyl-CoA','Pyrimidine Degradation']
];
updatedRouteRows.forEach(row=>routeStep(...row));
for(const [id,,substrates,product] of hepaticAminoAcidDegradation){
 for(const substrate of substrates){
  routeStep(id,substrate,product,'Amino Acid Catabolism');
  routeEdges.at(-1).cells=['Hepatocyte'];
 }
}
routeStep('shmt','Serine','Glycine','Amino Acid Catabolism',true);
for(const edge of routeEdges.slice(-2))edge.cells=['Hepatocyte'];
// Per-reaction map positions include the participant labels next to each drawn
// arrow, so a query does not light every occurrence of pyruvate or oxaloacetate.
const routeMapObjects={
 pc:[592,608,221,222,223,224,225,226,227,229,
     10592,10608,10012,10022,10221,10222,10223,10224,10226,10227,
     1050592,1050608,1000262,1000263,1000264,1000265,1000266,1000270,1000282],
 pepck:[566,256,257,258,259,261,262,263,264,
        10566,10124,10257,10258,10259,10261,10262,10263,10264],
 me:[571,408,410,411,412,413,414,
     10571,10408,10410,10411,10412,10413,108001]
};
for(const edge of routeEdges){
 if(edge.pathway==='Anaplerotic Reactions'&&edge.reaction==='pepck'){
  edge.cells=['Hepatocyte','Skeletal Muscle Cell'];
  edge.condition='课件所示的羧化方向，实际净通量取决于细胞条件。';
 }
 if(edge.pathway==='Anaplerotic Reactions'&&edge.reaction==='me'){
  edge.condition='还原羧化方向，取决于底物和 NADPH 供应。';
 }
}
compoundAliases.Bicarbonate=['HCO3','HCO3-','HCO₃⁻'];
Object.assign(compoundAliases,{'Fructose':['Fru'],'Fructose 1-phosphate':['F1P'],'Mannose':['Man'],'Mannose 6-phosphate':['M6P'],'Galactose':['Gal'],'UDP-Glucose':['UDPG'],'UDP-Galactose':['UDPGal'],'Palmitate':['C16:0'],'Phosphatidate':['PA'],'Diacylglycerol':['DAG'],'Triacylglycerol':['TAG','TG'],'Ubiquinone':['Q','CoQ'],'Ubiquinol':['QH2'],'Adenylosuccinate':['AdSucc'],'Carbamoyl aspartate':['Carbamoylaspartate'],'Methylene-THF':['5,10-methylene-THF'],'N-Acetylglutamate':['NAG']});
Object.assign(enzymeAliases,{pepck:['PEPCK','PCK'],g6pase:['G6Pase','G6PC'],udpg:['UGPase'],frk:['KHK','Fructokinase'],f1ald:['ALDOB'],triokinase:['TKFC'],mpi:['MPI','PMI'],complex1:['Complex I','Complex 1','CI'],complex3:['Complex III','Complex 3','CIII'],complex4:['Complex IV','Complex 4','CIV'],gpd2:['GPD2'],ucp:['UCP1','Thermogenin'],acl:['ACLY','ACL'],me:['ME','ME1'],fas:['FAS','FASN','KS','KR','HD','ER','AT','MT','TE'],gpat:['GPAT'],pap:['PAP','Lipin'],dgat:['DGAT'],acat:['ACAT','SOAT'],prpps:['PRPPS'],gmps:['GMPS'],adsl:['ADSL'],cps2:['CPS2','CPS-II'],ctps:['CTPS'],dutpase:['DUT','dUTPase'],tyms:['TYMS','TS'],dhfr:['DHFR'],shmt:['SHMT'],xo:['XO','XOR'],nags:['NAGS']});

routeStep('aa-serine','3-Phosphoglycerate','Serine','Amino Acid Biosynthesis');
routeStep('aa-glycys','Serine','Glycine','Amino Acid Biosynthesis');
routeStep('aa-glycys','Serine','Cysteine','Amino Acid Biosynthesis');
routeStep('aa-asn','Aspartate','Asparagine','Amino Acid Biosynthesis');
for(const name of ['Tryptophan','Phenylalanine','Tyrosine'])routeStep('aa-aromatic','Phosphoenolpyruvate',name,'Aromatic Amino Acid Biosynthesis');
for(const name of ['Glutamine','Proline','Arginine'])routeStep('aa-glu-family','Glutamate',name,'Amino Acid Biosynthesis');
Object.assign(compoundAliases,{'Serine':['Ser'],'Glycine':['Gly'],'Asparagine':['Asn'],'Tryptophan':['Trp'],'Phenylalanine':['Phe'],'Tyrosine':['Tyr'],'Proline':['Pro'],'Cysteine':['Cys']});

routeStep('adh','Ethanol','Acetaldehyde','Ethanol Metabolism',true);
routeStep('aldh','Acetaldehyde','Acetate','Ethanol Metabolism');
routeStep('acss','Acetate','Acetyl-CoA','Ethanol Metabolism');
Object.assign(compoundAliases,{'Acetate':['AcO','Acetate']});
Object.assign(enzymeAliases,{adh:['ADH'],aldh:['ALDH','ALDH1','ALDH2'],acss:['ACSS','ACSS2'],agc:['AGC1','AGC2'],ogc:['OGC'],ant:['ANT'],pic:['PiC'],g6pt:['G6PT'],'citrate-carrier':['CIC','SLC25A1'],glut2:['GLUT2']});
