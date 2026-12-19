// 第三次跑台考範圍（由 tools/build_units.mjs 產生）
export const REGIONS = [
 {
  "id": "back",
  "name": "脊髓"
 },
 {
  "id": "abd",
  "name": "腹部"
 },
 {
  "id": "pelvis",
  "name": "骨盆與會陰"
 },
 {
  "id": "hn",
  "name": "頭頸部"
 },
 {
  "id": "joint",
  "name": "關節"
 }
];

export const UNITS = [
 {
  "id": "spinal-cord",
  "region": "back",
  "title": "Spinal Cord",
  "page": "46",
  "dissector": "18-22",
  "structures": "Membranes\nDura mater\nArachnoid mater\nDenticulate ligament\nNerve\nVentral root of spinal n.\nDorsal root of spinal n.\nSpinal ganglion (Dorsal root ganglion)\nConus medullaris\nCauda equina\nTerminal filum\nArtery\nAnterior spinal a. ★\nPosterior spinal a. ★",
  "order": 1,
  "videos": []
 },
 {
  "id": "post-abd-wall",
  "region": "abd",
  "title": "Posterior Abdominal Wall and Viscera",
  "page": "45",
  "dissector": "131-140",
  "structures": "Muscle\nPsoas minor m.\nPsoas major m.\nIliacus m.\nQuadratus lumborum m.\nTransverses abdominis m.\nNerve\nLumbar plexus:\nSubcostal n.\nIliohypogastric n.\nIlioinguinal n.\nGenitofemoral n.\nLateral cutaneous n. of thigh\nFemoral n.\nSuprarenal gland\nKidney\nFibrous capsule\nRenal cortex\nRenal medulla (renal pyramid and renal column)\nRenal papilla\n→ Minor calices\n→ Major calices\n→ Renal pelvis\n→ Ureter\nObturator n.\nLumbosacral trunk\nSympathetic trunk\nArtery\nBlood supply of suprarenal gland:\nSuperior suprarenal a.\nMiddle suprarenal a.\nInferior suprarenal a.\nBranch of Abdominal Aorta\nInferior phrenic a.\nCeliac trunk\nSuperior mesenteric a.\nInferior mesenteric a.\nCommon iliac a.\n→ internal and external iliac a.\nRenal a.\nVein\nLeft testicular v.\n→ Left renal v.\n→ IVC\nRight testicular v.\n→ IVC\nRight renal v.\n→ IVC\nTesticular a. / Ovarian a.\nLumbar a.",
  "order": 2,
  "videos": []
 },
 {
  "id": "pelvic-wall",
  "region": "pelvis",
  "title": "Pelvis – Pelvic Wall",
  "page": "47",
  "dissector": "160-164, 178-182",
  "structures": "Muscle\nLevator ani m.\nCoccygeus m. ★\nObturator internus m.\nPiriformis m.\nNerve\nLumbosacral trunk\nS1 spinal n.\nS2 spinal n.\nS3 spinal n.\nSympathetic trunk\nArtery\nAnterior division of internal iliac a.:\nObturator a.\nUmbilical a.\n→ Superior vesical a.\n→ medial umbilical ligament\nInferior vesical a.\nInternal pudendal a. (臀區觀察)\nMiddle rectal a.\nInferior gluteal a. (臀區觀察)\nFemale: Uterine a.\nVaginal a. ★\nPosterior division of internal iliac a.:\nIliolumbar a.\nLateral sacral a.\nSuperior gluteal a.",
  "order": 3,
  "videos": []
 },
 {
  "id": "pelvic-cavity",
  "region": "pelvis",
  "title": "Pelvis – Pelvic Cavity",
  "page": "49",
  "dissector": "154-159, 171-177",
  "structures": "Pelvic cavity (Male)\nProstatic gland\nDuctus deferens\n→ Ampulla\nSeminal vesicle\nUreter\nUrinary bladder\n→ Trigone\n→ Orifice of ureter\nInternal urethral orifice\nUrethra\n→ Prostatic urethra\n→ Membranous urethra\n→ Spongy urethra\nPelvic cavity (Female)\nUterus\nCervix of uterus\nUterine tube\nFimbria\nOvary\nVagina\nFornix of vagina\nLigament\nProper ovarian ligament\nSuspensory ligament of ovary\nBroad ligament\nRound ligament\nUterosacral ligament ★",
  "order": 4,
  "videos": []
 },
 {
  "id": "ext-genital",
  "region": "pelvis",
  "title": "External Genital Organ",
  "page": "49",
  "dissector": "146-147, 165-166",
  "structures": "Male\nScrotum\nCremaster muscle\nTunica vaginalis\nTunica albuginea\nTestis\nEpididymis\nDuctus deferens\nContents of spermatic cord\n→ Ductus deferens\n→ Testicular a. ★\n→ Artery to ductus deferens ★\n→ Pampiniform venous plexus\n→ Genital br. of genitofemoral n. ★\nFemale (Outer structure)\nMons pubis\nLabium majus\nLabium minus\nPrepuce of clitoris\nGlans of clitoris",
  "order": 5,
  "videos": []
 },
 {
  "id": "anal-triangle",
  "region": "pelvis",
  "title": "Perineum – Anal Triangle",
  "page": "50-51",
  "dissector": "141-145",
  "structures": "Anal Triangle\nMuscle\nGluteus maximus m.\nLevator ani m.\nExternal anal sphincter m.\nObturator internus m.\nSuperficial transverse perineal m.\nNerve\nPudendal n.\n→ Inferior rectal n.\nArtery\nInternal pudendal a.\n→ Inferior rectal a.\nSacrotuberous ligament",
  "order": 6,
  "videos": []
 },
 {
  "id": "urogenital-triangle",
  "region": "pelvis",
  "title": "Perineum – Urogenital Triangle",
  "page": "50-51",
  "dissector": "148-153, 165-170",
  "structures": "Urogenital Triangle (Male)\nMuscle\nSuperficial transverse perineal m.\nIschiocavernosus m.\nBulbospongiosus m.\nPenis structure\nCrus of penis\nBulb of penis\nCorpus cavernosum\nCorpus spongiosum → Urethra\nGlans of penis\nNerve\nPudendal n.\n→ Perineal n.\n→ Posterior scrotal n.\n→ Dorsal n. of penis ★\nVessel\nInternal pudendal a.\n→ Perineal a. → Posterior scrotal a.\n→ Dorsal a. of penis\n→ Deep a. of penis ★\nDeep dorsal v. of penis\nUrogenital Triangle (Female)\nMuscle\nSuperficial transverse perineal m.\nIschiocavernosus m.\nBulbospongiosus m.\nCrus of clitoris\nVestibular bulb\nNerve\nPudendal n.\n→ Perineal n.\n→ Posterior labial n.\n→ Dorsal n. of clitoris ★\nVessel\nInternal pudendal a.\n→ Perineal a. → Posterior labial a.\n→ Dorsal a. of clitoris ★\n→ Deep a. of clitoris ★\nDeep dorsal v. of clitoris",
  "order": 7,
  "videos": []
 },
 {
  "id": "parotid-temporal",
  "region": "hn",
  "title": "Parotid Region and Temporal Region",
  "page": "48",
  "dissector": "252-253, 256-257",
  "structures": "Gland\nParotid gland\nParotid duct\nNerve\nBranches of facial n. :\n1. Temporal br.\n2. Zygomatic br.\n3. Buccal br.\n4. Mandibular br.\n5. Cervical br.\nAuriculotemporal n.\nArtery\nSuperficial temporal a.\nTransverse facial a. ★\nMuscle\nTemporalis m.\nMasseter m.",
  "order": 8,
  "videos": []
 },
 {
  "id": "infratemporal",
  "region": "hn",
  "title": "Masseteric and Infratemporal Region",
  "page": "48",
  "dissector": "256-262",
  "structures": "Masseteric Muscle\nTemporalis m.\nMasseter m.\nLateral pterygoid m. (局部破壞)\nMedial pterygoid m.\nBranch of CN5-3\nAnterior division\nDeep temporal n.\nBuccal n.\nMasseteric n. ★\nPosterior division\nAuriculotemporal n.\nLingual n.\nChorda tympani n.\nInferior alveolar n.\n→ mylohyoid n. ★\nBranch of maxillary a.\nFirst part\nMiddle meningeal a.\nAccessory meningeal a. ★\nInferior alveolar a.\nSecond part\nDeep temporal a.\nBuccal a.\nMasseteric a. ★",
  "order": 9,
  "videos": []
 },
 {
  "id": "bisection-head",
  "region": "hn",
  "title": "Bisection of Head",
  "page": "49",
  "dissector": "283-285",
  "structures": "",
  "order": 10,
  "videos": []
 },
 {
  "id": "nasal-palate",
  "region": "hn",
  "title": "Nasal Cavity, Palate and Tonsil",
  "page": "53",
  "dissector": "290-299",
  "structures": "Nasal septum\nSphenoethmoidal recess\nSuperior concha\nSuperior meatus\nMiddle concha\nMiddle meatus\nEthmoidal bulla\nSemilunar hiatus\nInferior concha\nInferior meatus\nNerve\nPterygopalatine ganglion ★\nGreater palatine n.\nLesser palatine n.\nNasopalatine n. ★\nNerve to pterygoid canal ★\nArtery\nSphenopalatine a. ★\nDescending palatine a.\n→ Greater palatine a.\n→ Lesser palatine a.",
  "order": 11,
  "videos": []
 },
 {
  "id": "pharynx-mouth",
  "region": "hn",
  "title": "Pharynx, Mouth and Tongue",
  "page": "54, 55",
  "dissector": "286-289, 294-302",
  "structures": "Muscle\nSuperior pharyngeal constrictor m.\nMiddle pharyngeal constrictor m.\nInferior pharyngeal constrictor m. ★\nPalatopharyngeus m.\nSalpingopharyngeus m.\nStylopharyngeus m.\nLevator veli palatini m.\nNerve\nGlossopharyngeal n.\nSuperior laryngeal n. (posterior view)\n→ Internal laryngeal n. (posterior view)\n→ External laryngeal n. (posterior view)\nAccessory n.\nHypoglossal n. ★\nSympathetic trunk\nSuperior cervical ganglion\nVessels\nNasal pharynx\nOpening of auditory tube\nTorus tubarius\nSalpingopharyngeal fold\nPharyngeal tonsil ★\nOral pharynx\nSoft palate\nUvula\nPalatoglossal arch\nPalatopharyngeal arch\nPalatine tonsil ★\nLaryngeal pharynx\nEpiglottis\nPiriform fossa/recess\ncontain ：internal laryngeal n. ★\nSuperior laryngeal a. ★\nRecurrent laryngeal n. ★\nCommon carotid a.\n→ Internal carotid a.\n→ External carotid a.\n→ Ascending pharyngeal a.\n→ Occipital a.\n→ Posterior auricular a.\nExternal jugular v.\nMuscle of tongue\nHyoglossus m.\nGenioglossus m.\nStyloglossus m.\nPalatoglossus m.\nNerve\nLingual n.\nGlossopharyngeal n.\nHypoglossal n.\nArtery\nLingual a.\n→ Dorsal lingual a.\n→ Sublingual a.\n→ Deep lingual a.\nSubmandibular duct\nSublingual gland\nLingual tonsil",
  "order": 12,
  "videos": []
 },
 {
  "id": "larynx",
  "region": "hn",
  "title": "Larynx",
  "page": "56",
  "dissector": "303-306",
  "structures": "Muscle\nPosterior cricoarytenoid m.\nArytenoids m.\nCricothyroid m.\nVocalis m. ★\nInterior of larynx\nVestibular fold\nVocal fold\nVentricle\nVestibule\nCartilages of larynx\nEpiglottic cartilage\nThyroid cartilage\nCricoid cartilage\nArytenoid cartilage (模型)",
  "order": 13,
  "videos": []
 },
 {
  "id": "ear",
  "region": "hn",
  "title": "Ear",
  "page": "57",
  "dissector": "307-317",
  "structures": "Muscle\nTensor tympani m. ★\nStapedius m. ★\nNerve\nFacial n.\nVestibulocochlear n.\nGeniculum of facial n.\nChorda tympani n. ★\nGreater petrosal n. ★\nAuditory ossicles\nMalleus bone\nIncus bone\nStapes bone",
  "order": 14,
  "videos": []
 },
 {
  "id": "cv-joint",
  "region": "joint",
  "title": "Craniovertebral Joint",
  "page": "",
  "dissector": "16-17, 283-284",
  "structures": "",
  "order": 15,
  "videos": []
 },
 {
  "id": "joints-ul",
  "region": "joint",
  "title": "Joints of Upper Limb",
  "page": "52",
  "dissector": "65-72",
  "structures": "Shoulder joint\nTendon of long head of biceps brachii m.\nTransverse ligament\nCoracoacromial ligament\nCoracoclavicular ligament\nElbow joint (模型)\nRadial collateral ligament\nUlnar collateral ligament\nAnnular ligament",
  "order": 16,
  "videos": []
 },
 {
  "id": "joints-ll",
  "region": "joint",
  "title": "Joints of Lower Limb",
  "page": "52",
  "dissector": "222-228",
  "structures": "Knee joint\nPatellar ligament\nTibial collateral ligament\nFibular collateral ligament\nAnterior cruciate ligament\nPosterior cruciate ligament\nMedial meniscus\nLateral meniscus\nHip joint (模型)\nIliofemoral ligament\nPubofemoral ligament\nIschiofemoral ligament\nArticular surface of head of femur\nLigament of head of femur\nAnkle joint\nMedial ligament (Deltoid ligament)\nLateral ligament\nFoot joint\nLong plantar ligament\nShort plantar ligament",
  "order": 17,
  "videos": []
 }
];
